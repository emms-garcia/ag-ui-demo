# ag-ui-demo

Una lista de tareas que manejas platicando con un agente: LangGraph detrás de AG-UI, con una webapp de CopilotKit.

## Cómo trabajamos aquí
Los ingenieros manejan Claude Code con dos comandos. Corre `claude` en el repo y escribe uno:

- `/feature <idea>`: Claude pregunta por el comportamiento y lo escribe como escenarios en `features/`, con la etiqueta
  `@wip`. Espera tu aprobación, los construye, pide a un subagente reviewer que revise el cambio y abre un pull request.
- `/bug-fix <issue de Sentry o de GitHub>`: Claude lee el error en Sentry, lo reproduce con un escenario que falla, lo
  arregla, pide que lo revisen y abre un pull request.

En los dos, la especificación va primero. Tú decides qué debe hacer la app. `specs/product.md` dice para qué es y qué
queda fuera de alcance, y `features/` da ejemplos. Claude propone cambios a esos archivos y escribe el código.
Las reglas de ramas, commits y pull requests están en `AGENTS.md`, Flujo de trabajo, para Claude y para quien haga
commits a mano.

Antes de la primera vez necesitas `gh auth login`, Docker corriendo, `uv`, Node 26 y `just`. La primera vez que
`/bug-fix` lee Sentry, Claude Code te pide iniciar sesión.

Para correr la app en local, pon `GROQ_API_KEY=...` en `.env`, corre `just api` y `just ui`, y abre
http://localhost:3000. `just` lista las demás recetas.
