"""Pruebas de loop/loop.py y de la guardia. Cada guarda se prueba inyectándole la violación que dice ver.

No leen el reloj real (pasan --ahora / LOOP_AHORA) ni el entorno de quien las corre, y no dejan basura.
"""
import argparse
import importlib.util
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest import mock

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent


def cargar(nombre, ruta):
    spec = importlib.util.spec_from_file_location(nombre, ruta)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


loop = cargar("loop_portafolio", AQUI / "loop.py")
guardia = cargar("guardia_portafolio", RAIZ / ".claude/hooks/guardia.py")

AHORA = "2026-12-12T12:00:00Z"
ENV_GIT = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
ENV_GIT.update(GIT_AUTHOR_NAME="t", GIT_AUTHOR_EMAIL="t@t", GIT_COMMITTER_NAME="t", GIT_COMMITTER_EMAIL="t@t",
               GIT_COMMITTER_DATE="2026-12-12T11:00:00Z", GIT_AUTHOR_DATE="2026-12-12T11:00:00Z")


def g(cwd, *args):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, env=ENV_GIT)
    if r.returncode != 0:
        raise AssertionError(f"git {args}: {r.stderr}")
    return r.stdout.strip()


def entrada(n, modo, rinde="producto", revision="subagente", fecha="2026-12-10", **extra):
    campos = {"Qué": "x", "Por qué": "y", "Verificación": "z", "Rinde": rinde, "Skills": "ninguna",
              "Revisión": revision, "Issues": "sin pedidos", "PR": f"#{n}"}
    campos.update(extra)
    return {"n": n, "modo": modo, "fecha": fecha, "campos": campos}


class Bitacora(unittest.TestCase):
    TEXTO = """# Bitácora

## Loop 1 · CONTENIDO · 2026-12-12
- Qué: algo
- Por qué: porque
- Verificación: python3 loop/loop.py puerta → VERDE
- Rinde: producto
- Skills: ninguna
- Revisión: subagente
- Issues: sin pedidos
- PR: #12

## Loop 2 · PULIDO (retoma) · 2026-12-13
- Qué: otro
- Rinde: nada
"""

    def test_lee_entradas_y_campos(self):
        es = loop.entradas(self.TEXTO)
        self.assertEqual([e["n"] for e in es], [1, 2])
        self.assertEqual(es[1]["modo"], "PULIDO")
        self.assertEqual(es[0]["campos"]["PR"], "#12")
        self.assertEqual(loop.faltas_entrada(es[0]), [])

    def test_entrada_incompleta_se_rechaza(self):
        faltas = loop.faltas_entrada(loop.entradas(self.TEXTO)[1])
        self.assertTrue(any("Verificación" in f for f in faltas))
        self.assertTrue(any("PR" in f for f in faltas))

    def test_valores_fuera_de_lista(self):
        e = entrada(3, "CONTENIDO", rinde="mucho", revision="ninguna", PR="12")
        faltas = " ".join(loop.faltas_entrada(e))
        self.assertIn("Rinde", faltas)
        self.assertIn("Revisión", faltas)
        self.assertIn("#K", faltas)
        self.assertIn("modo desconocido", " ".join(loop.faltas_entrada(entrada(4, "INVENTADO"))))


class Mutaciones(unittest.TestCase):
    MEDIDO = "loop/7\n5 de 6 mutaciones detectadas\n"

    def faltas(self, dice, guardado=MEDIDO):
        return loop.faltas_mutaciones(entrada(7, "PRUEBAS", **{"Verificación": dice}), guardado)

    def test_la_bitacora_dice_lo_que_se_midio(self):
        self.assertEqual(self.faltas("puerta VERDE; 5 de 6 mutaciones detectadas"), [])
        self.assertEqual(self.faltas("puerta VERDE", ""), [])
        self.assertIn("5 de 6", self.faltas("Seis mutaciones, todas detectadas")[0])
        self.assertIn("5 de 6", self.faltas("una mutación detectada")[0])

    def test_lo_medido_en_otra_rama_no_vale(self):
        for guardado in ("", "loop/6\n5 de 6 mutaciones detectadas\n"):
            self.assertIn("no se corrió", self.faltas("5 de 6 mutaciones detectadas", guardado)[0])

    @unittest.skipUnless(loop.shutil.which("node"), "sin node")
    def test_distingue_detectada_sobrevive_y_no_aplicada(self):
        with tempfile.TemporaryDirectory() as d:
            raiz = Path(d)
            (raiz / "src").mkdir()
            (raiz / "test").mkdir()
            (raiz / "package.json").write_text('{"type": "module"}')
            (raiz / "src/x.js").write_text("export const dos = 1 + 1; // nota\n")
            (raiz / "test/x.test.js").write_text(
                "import test from 'node:test'; import a from 'node:assert'; import { dos } from '../src/x.js';\n"
                "test('x', () => a.equal(dos, 2));\n")
            una = lambda de, por: loop.mutar_una({"archivo": "src/x.js", "de": de, "a": por}, raiz)
            self.assertEqual(una("1 + 1", "1 + 2"), "detectada")
            self.assertEqual(una("// nota", "// otra"), "sobrevive")
            self.assertIn("0 veces", una("no está", "x"))
            self.assertIn("2 veces", una("1", "2"))
            self.assertIn("no cambia", una("1 + 1", "1 + 1"))
            self.assertIn("1 + 1", (raiz / "src/x.js").read_text())


class Turno(unittest.TestCase):
    def test_rama_propia_va_primero(self):
        modo, _ = loop.elegir_modo([], ["loop/3"], [{"number": 1, "title": "t"}], True)
        self.assertEqual(modo, "RAMAS")

    def test_pedido_antes_que_la_deuda(self):
        modo, motivo = loop.elegir_modo([], [], [{"number": 7, "title": "Cambia el correo"}], True)
        self.assertEqual(modo, "PEDIDO")
        self.assertIn("#7", motivo)

    def test_primera_iteracion_toma_el_de_mas_peso(self):
        self.assertEqual(loop.elegir_modo([], [], [], True)[0], "CONTENIDO")

    def test_deuda_rota_los_modos(self):
        ents = [entrada(1, "CONTENIDO"), entrada(2, "ACCESIBILIDAD"), entrada(3, "PRUEBAS"), entrada(4, "PULIDO")]
        # RENDIMIENTO y META nunca: deuda (4+6)*1 = 10; CONTENIDO: 3 desde × 3 = 9
        self.assertEqual(loop.elegir_modo(ents, [], [], True)[0], "RENDIMIENTO")

    def test_reposo_tras_dos_sin_valor_y_sin_cambios(self):
        ents = [entrada(1, "CONTENIDO", rinde="nada"), entrada(2, "PULIDO", rinde="loop")]
        self.assertEqual(loop.elegir_modo(ents, [], [], False)[0], "REPOSO")
        self.assertNotEqual(loop.elegir_modo(ents, [], [], True)[0], "REPOSO")
        self.assertNotEqual(loop.elegir_modo(ents, [], [{"number": 2, "title": "t"}], False)[0], "REPOSO")

    def test_merge_ajeno_despierta_el_reposo(self):
        self.assertTrue(loop.es_del_loop("Loop 4 · PULIDO: el dock en el teléfono (#20)"))
        self.assertTrue(loop.es_del_loop("Merge pull request #20 from bfigueroa99/loop/4"))
        self.assertTrue(loop.es_del_loop("loop 5: reclamo"))
        self.assertFalse(loop.es_del_loop("Merge pull request #9 from bfigueroa99/dot/terminal-entrada"))
        self.assertFalse(loop.es_del_loop("Cambia el correo de contacto"))

    def test_pedidos_solo_de_confianza_y_sin_freno(self):
        issues = [
            {"number": 1, "title": "a", "author_association": "NONE", "labels": []},
            {"number": 2, "title": "b", "author_association": "OWNER", "labels": [{"name": "loop:necesita-humano"}]},
            {"number": 3, "title": "c", "author_association": "OWNER", "labels": [], "pull_request": {}},
            {"number": 5, "title": "e", "author_association": "COLLABORATOR", "labels": []},
            {"number": 4, "title": "d", "author_association": "OWNER", "labels": []},
        ]
        self.assertEqual([i["number"] for i in loop.pedidos_abiertos(issues)], [4, 5])


class Validador(unittest.TestCase):
    def test_el_repo_pasa(self):
        with mock.patch.dict(os.environ, {"SKILLSF99": ""}):
            self.assertEqual(loop.validar(RAIZ), [])

    def copia(self, d):
        for ruta in ("LOOP.md", ".claude/skills/iteracion/SKILL.md", ".claude/settings.json", ".claude/hooks/guardia.py",
                     "loop/loop.py", "loop/BITACORA.md", "loop/LECCIONES.md", "loop/puerta_base.json",
                     "loop/protegidas.json", "loop/test_loop.py", "loop/humo.js"):
            p = Path(d, ruta)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes((RAIZ / ruta).read_bytes())

    def test_ve_la_tabla_de_modos_distinta(self):
        with tempfile.TemporaryDirectory() as d:
            self.copia(d)
            p = Path(d, "LOOP.md")
            p.write_text(p.read_text(encoding="utf-8").replace("| **META** | 1 |", "| **META** | 4 |"), encoding="utf-8")
            self.assertTrue(any("tabla de modos" in e for e in loop.validar(Path(d))))

    def test_ve_el_prompt_podrido(self):
        with tempfile.TemporaryDirectory() as d:
            self.copia(d)
            p = Path(d, "LOOP.md")
            t = p.read_text(encoding="utf-8").replace("Nadie mira:", "Corre cada 6 h (trig_abc). Nadie mira:")
            p.write_text(t, encoding="utf-8")
            errores = " ".join(loop.validar(Path(d)))
            self.assertIn("se pudre", errores)

    def test_ve_la_guardia_sin_registrar_y_permisos_flojos(self):
        with tempfile.TemporaryDirectory() as d:
            self.copia(d)
            Path(d, ".claude/settings.json").write_text(json.dumps({"permissions": {"deny": []}}), encoding="utf-8")
            errores = " ".join(loop.validar(Path(d)))
            self.assertIn("guardia", errores)
            self.assertIn("--force", errores)

    def test_ve_una_ruta_y_una_orden_que_no_existen(self):
        with tempfile.TemporaryDirectory() as d:
            self.copia(d)
            p = Path(d, ".claude/skills/iteracion/SKILL.md")
            p.write_text(p.read_text(encoding="utf-8") + "\nLee `loop/NOEXISTE.md` y corre `python3 loop/loop.py volar`.\n", encoding="utf-8")
            errores = " ".join(loop.validar(Path(d)))
            self.assertIn("NOEXISTE", errores)
            self.assertIn("volar", errores)

    def test_ve_una_skill_que_no_esta_en_el_catalogo(self):
        with tempfile.TemporaryDirectory() as d, tempfile.TemporaryDirectory() as sf:
            self.copia(d)
            Path(sf, "skills").mkdir()
            with mock.patch.dict(os.environ, {"SKILLSF99": sf}):
                self.assertTrue(any("tabla de skills" in e for e in loop.validar(Path(d))))


class Reclamar(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        t = Path(self.tmp.name)
        self.remoto = t / "remoto.git"
        g(t, "init", "-q", "--bare", "-b", "dev", str(self.remoto))
        self.a = t / "a"
        g(t, "clone", "-q", str(self.remoto), str(self.a))
        Path(self.a, "x").write_text("x")
        g(self.a, "add", "x")
        g(self.a, "commit", "-q", "-m", "inicio")
        g(self.a, "push", "-q", "origin", "HEAD:dev")
        self.b = t / "b"
        g(t, "clone", "-q", str(self.remoto), str(self.b))

    def tearDown(self):
        self.tmp.cleanup()

    def reclamar(self, repo, sesion):
        a = argparse.Namespace(modo="PULIDO", repo=str(repo), ahora=AHORA)
        out = io.StringIO()
        with mock.patch.dict(os.environ, {**ENV_GIT, "LOOP_SESION": sesion}), redirect_stdout(out):
            return loop.cmd_reclamar(a), out.getvalue().strip()

    def test_dos_sesiones_no_comparten_numero(self):
        self.assertEqual(self.reclamar(self.a, "s-a"), (0, "loop/1"))
        self.assertEqual(self.reclamar(self.b, "s-b"), (0, "loop/2"))

    def test_la_propia_se_retoma(self):
        self.reclamar(self.a, "s-a")
        codigo, salida = self.reclamar(self.a, "s-a")
        self.assertEqual(codigo, loop.RETOMAR)
        self.assertIn("loop/1", salida)

    def test_ajena_vigente_y_varada(self):
        self.reclamar(self.a, "s-a")
        g(self.b, "fetch", "-q", "origin")
        with mock.patch.dict(os.environ, {"LOOP_SESION": "s-b"}):
            vigente = loop.clasificar_ramas(argparse.Namespace(ahora=AHORA), self.b)
            vencida = loop.clasificar_ramas(argparse.Namespace(ahora="2026-12-13T12:00:00Z"), self.b)
        self.assertEqual(len(vigente["vigentes"]), 1)
        self.assertEqual(vigente["varadas"], [])
        self.assertEqual(vencida["varadas"], ["loop/1"])

    def test_sin_sesion_no_reclama(self):
        a = argparse.Namespace(modo="PULIDO", repo=str(self.a), ahora=AHORA)
        env = {k: v for k, v in ENV_GIT.items() if k not in ("LOOP_SESION", "CLAUDE_CODE_SESSION_ID")}
        with mock.patch.dict(os.environ, env, clear=True), redirect_stdout(io.StringIO()):
            self.assertEqual(loop.cmd_reclamar(a), loop.ENTORNO)


class Frontera(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        t = Path(self.tmp.name)
        remoto = t / "r.git"
        g(t, "init", "-q", "--bare", "-b", "dev", str(remoto))
        self.w = t / "w"
        g(t, "clone", "-q", str(remoto), str(self.w))
        (self.w / "loop").mkdir()
        (self.w / "test").mkdir()
        (self.w / "loop/loop.py").write_text("v1")
        (self.w / "test/a.test.js").write_text("t")
        g(self.w, "add", ".")
        g(self.w, "commit", "-q", "-m", "inicio")
        g(self.w, "push", "-q", "origin", "HEAD:dev")
        g(self.w, "fetch", "-q", "origin")

    def tearDown(self):
        self.tmp.cleanup()

    def frontera(self):
        with mock.patch.object(loop, "RAIZ", self.w), mock.patch.dict(os.environ, ENV_GIT):
            return loop.paso_frontera()

    def test_sin_tocar_pasa(self):
        self.assertEqual(self.frontera()[0], "verde")

    def test_tocar_la_puerta_pide_frontera(self):
        (self.w / "loop/loop.py").write_text("v2")
        g(self.w, "commit", "-q", "-am", "cambia la puerta")
        self.assertEqual(self.frontera()[0], "rojo")
        g(self.w, "commit", "-q", "--allow-empty", "-m", "nota\n\nFrontera: afloja nada, suma un paso")
        self.assertEqual(self.frontera()[0], "verde")

    def test_la_prueba_de_humo_es_parte_de_la_puerta(self):
        (self.w / "loop/humo.js").write_text("// ya no mira nada")
        g(self.w, "add", ".")
        g(self.w, "commit", "-q", "-m", "afloja la prueba de humo")
        estado, detalle = self.frontera()
        self.assertEqual(estado, "rojo")
        self.assertIn("loop/humo.js", detalle)

    def test_borrar_pruebas_pide_frontera_y_lo_sin_commitear_cuenta(self):
        (self.w / "test/a.test.js").unlink()
        self.assertEqual(self.frontera()[0], "rojo")


class PruebasEnOtraZona(unittest.TestCase):
    """L-3 (visto 3): una prueba de hora pasaba o fallaba según el TZ de la máquina (loop 25, #43). La puerta corre
    node --test en dos zonas, una a cada lado de UTC y ninguna la de Santiago, para que la hora local no se cuele."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.w = Path(self.tmp.name)
        (self.w / "test").mkdir()
        # Anota la diferencia con UTC de la zona en que corrió, y pasa solo si no es UTC (0) ni Santiago (180 o 240).
        (self.w / "test/zona.test.js").write_text(
            "import assert from 'node:assert/strict';\n"
            "import { appendFileSync } from 'node:fs';\n"
            "import test from 'node:test';\n"
            "test('zona', () => {\n"
            "  const d = new Date(0).getTimezoneOffset();\n"
            "  appendFileSync('zonas.txt', d + ' ');\n"
            "  assert.ok(![0, 180, 240].includes(d));\n"
            "});\n"
        )
        (self.w / "package.json").write_text('{"type": "module"}')

    def tearDown(self):
        self.tmp.cleanup()

    def pruebas(self, zona="UTC"):
        with mock.patch.object(loop, "RAIZ", self.w), mock.patch.dict(os.environ, {"TZ": zona}):
            return loop.paso_pruebas({"pruebas": 1})

    def test_corre_en_otra_zona_aunque_la_maquina_este_en_utc_o_en_santiago(self):
        for zona in ("UTC", "America/Santiago"):
            estado, detalle = self.pruebas(zona)
            self.assertEqual(estado, "verde", f"con TZ={zona}: {detalle}")

    def test_corre_a_los_dos_lados_de_utc(self):
        self.pruebas()
        # getTimezoneOffset: -540 en Tokio (UTC+9), 600 en Honolulu (UTC-10).
        self.assertEqual((self.w / "zonas.txt").read_text().split(), ["-540", "600"])

    def test_falla_si_falla_en_cualquiera_de_las_dos(self):
        # Solo falla al oeste de UTC: la medianoche UTC del 1 de marzo es 28 de febrero en Honolulu.
        (self.w / "test/oeste.test.js").write_text(
            "import assert from 'node:assert/strict';\n"
            "import test from 'node:test';\n"
            "test('oeste', () => assert.equal(new Date('2026-03-01').getDate(), 1));\n"
        )
        estado, detalle = self.pruebas()
        self.assertEqual(estado, "rojo")
        self.assertIn("Pacific/Honolulu", detalle)


class Navegador(unittest.TestCase):
    """La puerta abre el sitio en un navegador (#34, L-2 y L-4). Aquí va lo que hace con lo que contesta la prueba de
    humo; que la prueba vea un error de consola y una fila cortada lo comprueba ella misma en cada corrida."""

    def paso(self, codigo, salida, build="verde"):
        r = subprocess.CompletedProcess([], codigo, stdout=salida, stderr="")
        with mock.patch.object(loop, "sh", return_value=r) as sh:
            res = loop.paso_navegador(build)
        self.corrio = sh.called
        return res

    def test_verde_y_rojo(self):
        self.assertEqual(self.paso(0, "12 ventanas"), ("verde", "12 ventanas"))
        self.assertEqual(self.paso(1, "1 falla\nfila cortada"), ("rojo", "1 falla\nfila cortada"))
        # Un error de Node (sintaxis, un await que no termina) no es verde ni «no evaluado».
        self.assertEqual(self.paso(13, "")[0], "rojo")

    def test_sin_navegador_es_no_evaluado(self):
        self.assertEqual(self.paso(3, "no hay navegador"), ("no evaluado", "no hay navegador"))

    def test_sin_build_no_abre_la_build_vieja(self):
        self.assertEqual(self.paso(0, "12 ventanas", build="rojo")[0], "no evaluado")
        self.assertFalse(self.corrio)

    def puerta(self, navegador):
        verde = mock.Mock(return_value=("verde", "ok"))
        pasos = {f"paso_{p}": verde for p in ("loop", "check", "pruebas", "build", "secretos", "frontera")}
        out = io.StringIO()
        with tempfile.TemporaryDirectory() as d, redirect_stdout(out):
            sello = Path(d, "sello")
            with mock.patch.multiple(loop, **pasos, paso_navegador=mock.Mock(return_value=navegador),
                                     ruta_sello=lambda: sello,
                                     git=mock.Mock(return_value=subprocess.CompletedProcess([], 0, stdout="", stderr=""))):
                codigo = loop.cmd_puerta(argparse.Namespace())
            return codigo, out.getvalue(), sello.exists()

    def test_no_evaluado_se_dice_y_no_aprueba_ni_sella(self):
        codigo, salida, sello = self.puerta(("no evaluado", "no hay navegador"))
        self.assertEqual(codigo, loop.ENTORNO)
        self.assertIn("navegador: no evaluado: no hay navegador", salida)
        self.assertRegex(salida.splitlines()[-1], "no aprueba.*no evaluado: navegador")
        self.assertNotIn("VERDE", salida)
        self.assertFalse(sello)

    def test_con_todo_en_verde_sella(self):
        codigo, salida, sello = self.puerta(("verde", "12 ventanas"))
        self.assertEqual(codigo, loop.OK)
        self.assertIn("navegador: verde: 12 ventanas", salida)
        self.assertTrue(sello)

    def test_una_fila_cortada_deja_la_puerta_roja(self):
        codigo, salida, _ = self.puerta(("rojo", "1 falla\nfila cortada en Notas"))
        self.assertEqual(codigo, loop.ROJO)
        self.assertIn("fila cortada en Notas", salida)

    def test_un_navegador_que_no_contesta_no_tumba_el_contexto(self):
        with mock.patch.object(loop, "sh", side_effect=subprocess.TimeoutExpired("node", 120)):
            self.assertIn("120 s", loop.falta_navegador())

    def test_playwright_es_solo_de_desarrollo(self):
        paquete = json.loads((RAIZ / "package.json").read_text(encoding="utf-8"))
        self.assertIn("playwright", paquete["devDependencies"])
        self.assertNotIn("playwright", paquete["dependencies"])


class Guardia(unittest.TestCase):
    RAMAS = ["master", "dev", "gh-pages"]
    FRENA = [
        "git push --force origin loop/3",
        "git push -f origin loop/3",
        "git push origin +HEAD:loop/3",
        "git push origin HEAD:master",
        "git push origin HEAD:refs/heads/master",
        "git push origin HEAD:heads/dev",
        "git push origin master",
        "git push origin :master",
        "git push --delete origin dev",
        "git push --mirror origin",
        "git push --all origin",
        "git push origin 'HEAD:ma*'",
        "git push origin",
        "git -c alias.p=push p origin master",
        "git -c core.hooksPath=/dev/null commit -m x",
        "git config remote.origin.push HEAD:master",
        "git commit --no-verify -m x",
        "git commit -nm x",
        "git reset --hard origin/dev",
        "bash -lc 'git push origin HEAD:master'",
        "sh -c \"git push -f origin x\"",
        "{ git push origin HEAD:master; }",
        "if true; then git push origin HEAD:master; fi",
        "! git push origin HEAD:dev",
        "echo `git push origin HEAD:master`",
        "echo $(git push -f origin x)",
        "echo origin | xargs git push --force",
        "timeout -k 5 60 git push origin HEAD:master",
        "env A=1 git push origin HEAD:master",
        "cd /tmp && git push origin HEAD:master",
        "true || git push --force origin x",
        "rm -rf /",
        "rm -rf ~",
        "rm -r .git",
        "rm -fr ../x/.git",
        "git push --forc origin x",
        "git push --mirr origin",
        "git push --no-verify origin HEAD:loop/3",
        "git push origin HEAD",
        "git push",
        "gh api -X POST /v1/code/triggers # create_trigger",
    ]
    PASA = [
        "git push -u origin HEAD:loop/3",
        "git push -u origin loop/3",
        "git push --force-with-lease origin HEAD:loop/3",
        "git status",
        "git log --oneline origin/master",
        "git fetch origin master",
        "git checkout -B loop-base origin/dev",
        "git commit -m 'Arregla el dock (#12)' -F msg.txt",
        "rm -rf dist node_modules/.vite",
        "npm run build",
        "echo 'git push --force' > nota.txt",
    ]

    def test_frena(self):
        for c in self.FRENA:
            with self.subTest(c=c):
                self.assertIsNotNone(guardia.motivo(c, self.RAMAS), c)

    def test_pasa(self):
        for c in self.PASA:
            with self.subTest(c=c):
                self.assertIsNone(guardia.motivo(c, self.RAMAS), c)

    PUERTA_FRENA = [
        "python3 loop/loop.py puerta | tail -5",
        "python3 loop/loop.py puerta && git push -u origin HEAD:loop/3",
        "python3 loop/loop.py puerta; echo $?",
        "python3 loop/loop.py puerta 2>&1 | tee salida.txt",
        "npm run build && python3 loop/loop.py puerta",
        "echo $(python3 loop/loop.py puerta)",
        "bash -c 'python3 loop/loop.py puerta | tail'",
        "timeout 900 python3 loop/loop.py puerta || true",
        "python3 loop/loop.py puerta &",
        "python3 loop/loop.py puerta\necho $?",
        "(python3 loop/loop.py puerta); echo $?",
        "(python3 loop/loop.py puerta)|tail",
        "(python3 loop/loop.py puerta)&",
        "x=$(python3 loop/loop.py puerta)&&echo",
        'echo "$(python3 loop/loop.py puerta)"',
        "sh -c 'python3 loop/loop.py puerta' | tail",
        "python3 loop/loop.py puerta \\\n | tail",
    ]
    PUERTA_PASA = [
        "python3 loop/loop.py puerta",
        "timeout 900 python3 loop/loop.py puerta",
        "cd /home/user/portafolio && python3 loop/loop.py puerta",
        "python3 loop/loop.py puerta > salida.txt 2>&1",
        "python3 loop/loop.py --ahora 2026-12-24T00:00:00Z puerta",
        "python3 loop/loop.py cierre 3 | tail -5",
        "python3 loop/loop.py check && python3 loop/loop.py turno",
        "grep -n puerta LOOP.md | head",
        "cat >> loop/BITACORA.md <<'EOF'\n- Verificación: `python3 loop/loop.py puerta` → VERDE\nEOF",
        "git commit -F - <<E\nVerificación: python3 loop/loop.py puerta; luego cierre\nE\ngit push -u origin HEAD:loop/3",
        "python3 loop/loop.py puerta 2>&1 >| salida.txt",
    ]

    def test_la_puerta_va_sola(self):
        # LOOP.md §4: la puerta no se encadena con otra orden; su código es el de la línea entera
        for c in self.PUERTA_FRENA:
            with self.subTest(c=c):
                self.assertIsNotNone(guardia.motivo(c, self.RAMAS), c)
        for c in self.PUERTA_PASA:
            with self.subTest(c=c):
                self.assertIsNone(guardia.motivo(c, self.RAMAS), c)

    def test_tareas_programadas_y_mcp(self):
        self.assertIsNotNone(guardia.revisar({"tool_name": "mcp__claude-code-remote__create_trigger", "tool_input": {}}))
        self.assertIsNotNone(guardia.revisar({"tool_name": "mcp__github__push_files", "tool_input": {"branch": "master"}}))
        self.assertIsNone(guardia.revisar({"tool_name": "mcp__github__push_files", "tool_input": {"branch": "loop/4"}}))

    def test_como_hook(self):
        ruta = RAIZ / ".claude/hooks/guardia.py"
        env = {k: v for k, v in os.environ.items() if not k.startswith("PYTHON")}
        env["CLAUDE_PROJECT_DIR"] = str(RAIZ)
        mal = subprocess.run([sys.executable, str(ruta)], input=json.dumps({"tool_name": "Bash", "tool_input": {"command": "git push -f origin x"}}),
                             capture_output=True, text=True, env=env)
        self.assertEqual(mal.returncode, 2)
        self.assertIn("forzado", mal.stderr)
        bien = subprocess.run([sys.executable, str(ruta)], input=json.dumps({"tool_name": "Bash", "tool_input": {"command": "git status"}}),
                              capture_output=True, text=True, env=env)
        self.assertEqual(bien.returncode, 0)
        rota = subprocess.run([sys.executable, str(ruta)], input="no es json", capture_output=True, text=True, env=env)
        self.assertEqual(rota.returncode, 0)
        self.assertIn("dejo pasar", rota.stderr)


if __name__ == "__main__":
    unittest.main()
