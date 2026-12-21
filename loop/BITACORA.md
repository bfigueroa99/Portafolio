# Bitácora del loop de Portafolio

Una entrada por iteración, al final, sin reescribir las de antes. Se lee por la cola (`tail -n 60`), nunca entera.
Los campos los exige `python3 loop/loop.py cierre N`; el formato está en LOOP.md §6.

## Loop 1 · PEDIDO · 2026-12-21
- Qué: `package-lock.json` sale del `.gitignore` y queda versionado; `LOOP.md` deja de marcar como provisionales las decisiones de la creación.
- Por qué: el dueño respondió el issue #12 (dev/master como están, directiva y lista de lo intocable valen, versionar el lock, rebasar los PR #8 a #11 a dev).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27 pruebas, check ok, pruebas 0/base 0, build ok, secretos, frontera); la revisión corrió `npm ci` y `npm ls --all` sin errores y vio las 157 entradas `resolved` en registry.npmjs.org.
- Rinde: producto (build reproducible)
- Skills: ninguna (cambio de configuración; verification-before-completion en el cierre)
- Revisión: subagente (sin hallazgos de peso; dos detalles corregidos: la nota del lock en §4 y L-1 cerrada)
- Issues: Refs #12
- PR: #18
- Siguiente: rebasar los PR #8, #9, #10 y #11 a dev (#12, punto 5), uno por iteración con su puerta.
