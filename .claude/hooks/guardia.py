#!/usr/bin/env python3
"""Guardia PreToolUse del loop: lee el comando entero y sale 2 con el motivo si es peligroso.

Un `deny` de settings.json calza con la forma escrita del comando; esta guardia desarma la línea
(separadores, subshells, `bash -c`, envoltorios como `timeout` o `xargs`) y mira cada orden.
Frena: push forzado (también `+refspec`), push o borrado de una rama protegida (loop/protegidas.json),
`--all` y `--mirror`, saltarse los hooks de git, `reset --hard`, `rm -r` de `/`, `~` o `.git`, las tareas
programadas y la puerta encadenada con otra orden (LOOP.md §4). Si la guardia misma revienta, deja pasar y lo dice: un hook que sale 2 trabaría todo Bash.
"""
from __future__ import annotations

import json
import os
import re
import shlex
import sys
from pathlib import Path

POR_DEFECTO = ["master", "dev", "gh-pages"]
ENVOLTORIOS = {"sudo", "nohup", "time", "command", "exec", "nice", "env", "timeout", "xargs", "stdbuf", "setsid"}
TAREAS = re.compile(r"(create|update|delete|fire)_trigger|CronCreate|CronDelete|send_later")


def protegidas() -> list[str]:
    raiz = Path(os.environ.get("CLAUDE_PROJECT_DIR") or Path(__file__).resolve().parents[2])
    try:
        return list(json.loads((raiz / "loop/protegidas.json").read_text(encoding="utf-8"))["ramas"])
    except (OSError, ValueError, KeyError, TypeError):
        return POR_DEFECTO


def trozos(linea: str) -> list[list[str]]:
    """Parte la línea en órdenes simples (listas de palabras), entrando en `bash -c` y en las comillas invertidas."""
    linea = re.sub(r"`([^`]*)`", r" ; \1 ; ", linea)
    linea = re.sub(r"\$\(([^()]*)\)", r" ; \1 ; ", linea)
    try:
        lex = shlex.shlex(linea, posix=True, punctuation_chars=";&|()<>")
        lex.whitespace_split = True
        lex.commenters = ""
        palabras = list(lex)
    except ValueError:
        palabras = linea.split()
    res, actual = [], []
    for p in palabras:
        if p and set(p) <= set(";&|()<>") or p in ("{", "}", "!", "then", "do", "else", "if", "while", "until", "fi", "done", "elif"):
            if actual:
                res.append(actual)
            actual = []
        else:
            actual.append(p)
    if actual:
        res.append(actual)
    salida = []
    for orden in res:
        orden = quitar_envoltorios(orden)
        if not orden:
            continue
        if Path(orden[0]).name in ("bash", "sh", "zsh", "dash") and any(re.fullmatch(r"-[a-zA-Z]*c[a-zA-Z]*", o) for o in orden[1:]):
            idx = next((i for i, o in enumerate(orden[1:], 1) if not o.startswith("-")), None)
            if idx is not None:
                salida += trozos(orden[idx])
                continue
        salida.append(orden)
    return salida


def quitar_envoltorios(orden: list[str]) -> list[str]:
    while orden:
        cab = Path(orden[0]).name
        if re.fullmatch(r"\w+=.*", orden[0]):
            orden = orden[1:]
        elif cab in ENVOLTORIOS:
            orden = orden[1:]
            while orden and (orden[0].startswith("-") or re.fullmatch(r"[\d.]+[smhd]?", orden[0]) or re.fullmatch(r"\w+=.*", orden[0])):
                if orden[0] in ("-k", "-s", "--kill-after", "--signal", "-n", "-I", "-u") and len(orden) > 1:
                    orden = orden[1:]
                orden = orden[1:]
        else:
            break
    return orden


def es_rama(destino: str, ramas: list[str]) -> bool:
    d = destino.lstrip("+")
    d = re.sub(r"^refs/heads/|^heads/", "", d)
    return any(d == r or (("*" in d) and re.fullmatch(d.replace("*", ".*"), r)) for r in ramas)


def motivo_git(args: list[str], ramas: list[str]) -> str | None:
    # opciones globales de git: -c, -C, --git-dir…
    i = 0
    while i < len(args) and args[i].startswith("-"):
        if args[i] == "-c" and i + 1 < len(args):
            if re.match(r"(alias\.|core\.hookspath|remote\..*\.push)", args[i + 1], re.I):
                return "git -c alias/hooksPath/remote.push: rodea la guardia"
            i += 2
        elif args[i] in ("-C", "--git-dir", "--work-tree") and i + 1 < len(args):
            i += 2
        else:
            i += 1
    if i >= len(args):
        return None
    sub, resto = args[i], args[i + 1:]
    if sub == "config" and any(re.match(r"(alias\.|core\.hookspath|remote\..*\.push)", r, re.I) for r in resto):
        return "git config de alias, hooksPath o remote.push: rodea la guardia"
    if sub == "commit" and any(r in ("-n", "--no-verify") or re.fullmatch(r"-[a-zA-Z]*n[a-zA-Z]*", r) and not r.startswith("--") for r in resto):
        return "commit sin hooks (--no-verify / -n)"
    if sub == "reset" and any(r == "--hard" for r in resto):
        return "git reset --hard: usa un worktree propio"
    if sub == "push":
        opciones = [r for r in resto if r.startswith("-")]
        posicionales = [r for r in resto if not r.startswith("-")]
        for o in opciones:
            if o.startswith("--force-with-lease") or o.startswith("--force-if-includes"):
                continue
            if o in ("-f", "--force") or re.fullmatch(r"--forc?e?", o) or re.fullmatch(r"-[a-zA-Z]*f[a-zA-Z]*", o):
                return "push forzado"
            if o in ("--all", "--mirror") or re.fullmatch(r"--mir(r|ro|ror)?", o):
                return "push --all/--mirror"
            if o == "--no-verify":
                return "push sin hooks"
        borrar = any(o in ("-d", "--delete") or re.fullmatch(r"--del(e|et|ete)?", o) for o in opciones)
        refspecs = posicionales[1:]
        for r in refspecs:
            if r.startswith("+"):
                return f"push forzado con +refspec ({r})"
            destino = r.split(":", 1)[1] if ":" in r else r
            if destino == "" and ":" in r:
                continue
            if r.startswith(":") and es_rama(r[1:], ramas):
                return f"borra la rama protegida {r[1:]}"
            if es_rama(destino, ramas):
                return f"{'borra' if borrar else 'empuja a'} la rama protegida {destino}"
            if destino in ("HEAD", "@") and ":" not in r:
                return "push de HEAD sin destino explícito: nombra la rama (HEAD:loop/N)"
        if not refspecs and posicionales:
            return "push sin refspec: nombra la rama (git push -u origin HEAD:loop/N)"
        if not posicionales:
            return "push sin remoto ni rama: nombra la rama"
    return None


REDIRECCIONES = {">", ">>", "<", "<<", "<<<", ">&", "&>", "&>>", ">|", "<&", "<>"}
SUSTITUCION = re.compile(r"\$\(([^()]*)\)|`([^`]*)`")
HEREDOC = re.compile(r"(?<!<)<<(?!<)-?\s*(['\"]?)(\w+)\1")


def sin_heredocs(linea: str) -> str:
    """Saca el cuerpo de cada heredoc: es texto (una bitácora, el cuerpo de un PR), no órdenes."""
    salida, esperando = [], []
    for fila in linea.split("\n"):
        if esperando:
            if fila.strip() == esperando[0]:
                esperando.pop(0)
            continue
        salida.append(fila)
        esperando = [m.group(2) for m in HEREDOC.finditer(fila)]
    return "\n".join(salida)


def segmentos(linea: str) -> list[list[str]]:
    """Las órdenes de la línea separadas solo por operadores de control: una redirección (`> x 2>&1`) no separa."""
    try:
        lex = shlex.shlex(linea.replace("\\\n", " ").replace("\n", " ; "), posix=True, punctuation_chars=";&|()<>")
        lex.whitespace_split = True
        lex.commenters = ""
        palabras = list(lex)
    except ValueError:
        palabras = linea.split()
    res, actual, saltar = [], [], False
    for p in palabras:
        if saltar:
            saltar = False
        elif p in REDIRECCIONES:
            saltar = True  # la palabra que sigue es su destino
        elif p and set(p) <= set(";&|()<>"):
            # operador de control, también pegado a un paréntesis (`);`, `)|`); en segundo plano su código se pierde
            res += [actual, ["&"]] if p.endswith("&") and not p.endswith("&&") else [actual]
            actual = []
        else:
            actual.append(p)
    res.append(actual)
    return [quitar_envoltorios(o) for o in res if o]


def es_puerta(orden: list[str]) -> bool:
    i = next((k for k, o in enumerate(orden) if Path(o).name == "loop.py"), None)
    if i is None:
        return False
    resto = orden[i + 1:]
    while resto and resto[0].startswith("-"):
        resto = resto[2:] if resto[0] == "--ahora" else resto[1:]
    return bool(resto) and resto[0] == "puerta"


def lleva_puerta(orden: list[str]) -> bool:
    """La orden es la puerta, o un `bash -c` cuyo guion la corre."""
    if es_puerta(orden):
        return True
    if Path(orden[0]).name in ("bash", "sh", "zsh", "dash") and any(re.fullmatch(r"-[a-zA-Z]*c[a-zA-Z]*", x) for x in orden[1:]):
        idx = next((i for i, x in enumerate(orden[1:], 1) if not x.startswith("-")), None)
        return idx is not None and any(lleva_puerta(o) for o in segmentos(sin_heredocs(orden[idx])))
    return False


def puerta_encadenada(comando: str) -> bool:
    """LOOP.md §4: la puerta va sola, para que el código de la línea sea el suyo. Solo un `cd` puede ir antes."""
    comando = sin_heredocs(comando)
    for m in SUSTITUCION.finditer(comando):  # `$(puerta)`: el código queda adentro, aun entre comillas
        if any(lleva_puerta(o) for o in segmentos(m.group(1) or m.group(2) or "")):
            return True
    ordenes = segmentos(SUSTITUCION.sub(" x ", comando))
    for o in ordenes:
        if Path(o[0]).name in ("bash", "sh", "zsh", "dash") and any(re.fullmatch(r"-[a-zA-Z]*c[a-zA-Z]*", x) for x in o[1:]):
            idx = next((i for i, x in enumerate(o[1:], 1) if not x.startswith("-")), None)
            if idx is not None and puerta_encadenada(o[idx]):
                return True
    pos = [i for i, o in enumerate(ordenes) if lleva_puerta(o)]
    if not pos:
        return False
    return len(pos) > 1 or pos[0] != len(ordenes) - 1 or any(o[0] != "cd" for o in ordenes[:pos[0]])


def motivo(comando: str, ramas: list[str]) -> str | None:
    if TAREAS.search(comando):
        return "las tareas programadas no se tocan desde el loop"
    if puerta_encadenada(comando):
        return "la puerta va sola en su comando, sin otra orden antes (salvo cd) ni después: su código es el de la línea"
    for orden in trozos(comando):
        cab = Path(orden[0]).name
        if cab == "git":
            m = motivo_git(orden[1:], ramas)
            if m:
                return m
        if cab == "rm" and any(re.fullmatch(r"-[a-zA-Z]*[rR][a-zA-Z]*|--recursive", o) for o in orden[1:]):
            for o in orden[1:]:
                if o in ("/", "/*", "~", "~/", "$HOME", ".git") or o.rstrip("/").endswith("/.git") or o == "..":
                    return f"rm -r de {o}"
    return None


def revisar(evento: dict) -> str | None:
    herramienta = evento.get("tool_name", "")
    entrada = evento.get("tool_input", {}) or {}
    if TAREAS.search(herramienta):
        return "las tareas programadas no se tocan desde el loop"
    ramas = protegidas()
    if herramienta == "Bash":
        return motivo(str(entrada.get("command", "")), ramas)
    if herramienta.startswith("mcp__github__") and re.search(r"push_files|create_or_update_file|delete_file", herramienta):
        rama = str(entrada.get("branch", ""))
        if es_rama(rama, ramas):
            return f"escritura del MCP de GitHub en la rama protegida {rama}"
    return None


def main() -> int:
    try:
        evento = json.load(sys.stdin)
        m = revisar(evento)
    except Exception as e:  # la guardia rota no traba la sesión, pero lo dice
        print(f"guardia: no pude revisar el comando ({e!r}); lo dejo pasar", file=sys.stderr)
        return 0
    if m:
        print(f"guardia del loop: {m}. LOOP.md, «Nunca».", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
