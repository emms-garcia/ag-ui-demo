# Build

`just` es el único punto de entrada, en local y en el CI. `just` solo lista las recetas.

- `just build`: todo lo que corre el CI. `lint`, `test`, `ui-test` y `ui-build`.
- `just lint`: `ruff check`, `ruff format --check` y `pyright` en la API, y ESLint en la webapp. Las advertencias
  también lo hacen fallar (`pyright --warnings`, `eslint --max-warnings 0`).
- `just test [args]`: las pruebas de la API con la puerta de cobertura. Con argumentos de pytest, como `-k complete`,
  corre solo esas pruebas, sin la puerta.
- `just ui-test`: las pruebas de la webapp con Vitest y su puerta de cobertura.
- `just ui-build`: el build de producción de la webapp, que también revisa los tipos.
- `just api` y `just ui`: sirven la API en :8010 y la webapp en :3000.
- `just migrate` y `just migration "<mensaje>"`: aplican o crean migraciones de Alembic.

## Cómo funcionan las puertas
- `just test` levanta Postgres en Docker (`compose.yaml`, puerto 5433) y usa la base de datos `tasks_test`. Cada
  corrida baja las migraciones hasta el inicio y las vuelve a subir, así que una migración que no se revierte hace
  fallar el build.
- El CI (`.github/workflows/ci.yml`) corre `just build` en cada pull request y en `main`. El check `build` tiene que
  pasar antes de que un pull request pueda hacer merge.
- La cobertura debe ser 100% de líneas y ramas, en la API (pytest-cov, `[tool.coverage]` en `api/pyproject.toml`) y en
  la webapp (`coverage.thresholds` de Vitest en `ui/vitest.config.mts`). La mayor parte del código la escriben agentes,
  así que el código sin probar debe hacer fallar el build, en lugar de esperar a que alguien lo note en una revisión.
- El código que queda fuera de la cobertura dice por qué en un comentario de una línea: `# pragma: no cover` en la API,
  `coverage.exclude` en la webapp. Hoy son la configuración de Sentry y los archivos de Next.js que solo componen o
  configuran.
- Una puerta nueva debe fallar ante un error a propósito. Revísalo una vez al agregar o cambiar una.

## Versiones
- Python en `api/.python-version`, con las dependencias fijadas en `api/uv.lock` (`uv sync --locked`).
- Node en `engines` de `ui/package.json`, con las dependencias fijadas en `ui/package-lock.json` (`npm ci`).
- Las GitHub Actions van fijadas a una versión mayor, o a una versión completa cuando la action no publica tags de
  versión mayor.
