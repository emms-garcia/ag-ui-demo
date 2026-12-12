# Despliegue

## Pull requests
- El CI corre `just build`.
- Vercel despliega un preview de la webapp y lo enlaza en el PR. Los previews usan la API y la base de datos de
  producción, así que un PR que cambia la API solo funciona en su preview después del merge.
- Cada lado hace build solo cuando cambia su propia carpeta. Vercel se salta un build cuando `ui/` no cambió desde su
  último despliegue exitoso (`ui/vercel.json`), y Render ignora los cambios fuera de `api/` (`render.yaml`,
  `buildFilter`). Un cambio a `render.yaml` siempre despliega la API.

## Merge a `main`
- Render despliega la API cuando el CI pasa en `main` (`render.yaml`, `autoDeployTrigger: checksPass`). Corre las
  migraciones al arrancar, porque el plan gratuito no tiene paso previo al despliegue.
- Vercel despliega la webapp a producción.

## Configuración fuera del repo
- Render: `GROQ_API_KEY` y `SENTRY_DSN`. `DATABASE_URL` viene de la base de datos de Render.
- Vercel: `API_URL`, la URL de la API en Render, para Production y Preview.
- Los secretos nunca van en el repo. En local viven en `.env`, que git ignora.

## Depurar producción
- Errores: el proyecto de Sentry al que apunta `SENTRY_DSN`. El servidor MCP de Sentry lo encuentra después de iniciar
  sesión. Cada evento trae `environment` y `release`, que es el commit desplegado.
- Logs de la API: el servicio de la API en el dashboard de Render.
- Revisa si `main` cambió el código que falla desde el release del evento: `git log <release>..origin/main -- <file>`.

## Límites del plan gratuito
- La API se duerme tras 15 minutos sin uso. La primera petición después tarda cerca de un minuto.
- El Postgres gratuito de Render vence 30 días después de crearse. Vuelve a crearlo desde `render.yaml`. Sus datos son
  de demo.
- Las conversaciones viven en memoria, así que un despliegue o un reinicio las empieza de nuevo.

## Rollback
- Sin migraciones nuevas: vuelve a desplegar el despliegue anterior desde el dashboard de Render, y promueve el
  despliegue anterior en el de Vercel.
- Con una migración nueva, no lo regreses desde Render. El build anterior corre `alembic upgrade head` al arrancar, no
  conoce la revisión nueva y no arranca. Haz roll forward: un PR que revierte el código pero conserva la migración, o
  una migración nueva que la deshace. Esa migración también debe funcionar con el código anterior (`specs/dev.md`).
