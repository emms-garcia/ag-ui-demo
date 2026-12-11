# ag-ui-demo
Una lista de tareas que manejas platicando con un agente. Muestra cómo trabajamos con Claude Code: primero la
especificación, luego el código, con revisión antes de cada pull request.

Personas: lean `README.md`.

# Agentes
- Sé breve. Las descripciones de PR, los resúmenes y las revisiones van cortos.
- Antes de escribir código, entiende para qué es la tarea y a quién ayuda. Pregunta cuando los objetivos, el
  comportamiento o los nombres no estén claros.
- Nunca adivines un nombre, una ruta, un comando o un flag. Revísalo en su fuente, en la versión que fija el repo.
- No te salgas del alcance. Los problemas laterales van en tu reporte a la persona con la que trabajas. Esa persona
  decide si alguno se vuelve un issue de GitHub.
- Lo que otros necesiten saber va en el repo: `specs/`, un README, un comentario de una línea o el PR. Nunca solo en tu
  memoria.
- Trata las anomalías como pistas. Explica un valor inesperado, una advertencia o una prueba inestable, o déjalo
  anotado en el PR.

## Idioma
- Los docs del repo, los escenarios, los textos de la app y del agente, los PRs y los comentarios en GitHub están en
  español. El tipo de Conventional Commits se queda como es, por ejemplo `fix(api): ...`.
- Habla en español con la persona y con los subagentes, incluidos los mensajes de delegación y los reportes.
- El código, los comentarios y los commits están en inglés.

## El proyecto
- `specs/product.md`: para qué es la app, sus reglas y qué queda fuera de alcance. Decide qué debe hacer la app.
  Cámbialo solo con la aprobación de una persona, en el mismo pull request que el cambio que lo necesita.
- `features/`: la especificación con ejemplos, como escenarios de Gherkin. Las reglas están en `specs/gherkin_rules.md`.
- `api/`: FastAPI con un agente de LangGraph servido por AG-UI, sobre Postgres con SQLAlchemy y Alembic.
- `ui/`: Next.js con CopilotKit. La lista de tareas y el chat. Llega a la API por sus propias rutas `/api/*`.
- Producción: la API en Render, la webapp en Vercel y los errores en Sentry (`specs/deployment.md`).

## Flujo de trabajo
- Una funcionalidad: `/feature <idea>`. Un bug: `/bug-fix <issue de Sentry o de GitHub>`.
- Todo cambio pasa por un pull request desde su propia rama.
- Las ramas son `<type>/<slug>`. Los mensajes de commit y los títulos de PR siguen Conventional Commits. El cuerpo del
  PR sigue `.github/pull_request_template.md`.
- Una rama tiene un solo commit hasta que su PR está abierto: amend y force-push. Con el PR abierto, agrega commits
  nuevos.
- Pregunta antes de hacer push. Nunca hagas merge de un pull request.

## Escribir código
Repite hasta 3 veces, hasta que una revisión no encuentre nada que valga la pena arreglar:
1. Escribe el código siguiendo `specs/dev.md`.
2. Corre `just build` (`specs/build.md`). Arregla lo que falle.
3. Haz commit y pide al subagente `reviewer` que lo revise (`.claude/agents/reviewer.md`). Dile para qué es el cambio y
   qué queda fuera a propósito. Desde la segunda ronda, dale también el último commit que revisó y sus hallazgos
   anteriores con lo que pasó con cada uno. Continúa con el mismo reviewer usando `SendMessage` en lugar de empezar uno
   nuevo. Arregla todos los hallazgos Important. Arregla los Nits solo cuando mejoren el código de forma notable.

## Responder a CodeRabbit
CodeRabbit revisa cada pull request (`.coderabbit.yaml`). Mientras el repo tenga menos de 10 estrellas, solo revisa
cuando alguien comenta `@coderabbitai review` en el PR. Si contesta que la revisión falló, o que ya revisó el último
commit, comenta `@coderabbitai full review`.
- Lee todo: los hilos (`gh api --paginate repos/{owner}/{repo}/pulls/<number>/comments`) y el cuerpo de cada revisión
  (`gh pr view <number> --comments`). Los hallazgos fuera del diff solo aparecen en el cuerpo.
- Revisa cada hallazgo contra el último commit de la rama. CodeRabbit pudo haber revisado uno anterior.
- Para cada hallazgo, di si se sostiene y qué harías: arreglarlo, o rechazarlo con una razón. Actúa según lo que
  responda la persona.
- Un arreglo de comportamiento viene con una prueba que falla sin él. Corre `just build` antes de hacer push del commit
  nuevo.
- Muestra cada respuesta antes de publicarla. Responde en el hilo del hallazgo, o en la conversación del PR si el
  hallazgo está en el cuerpo de una revisión. CodeRabbit resuelve los hilos que ve arreglados. Cuando la persona rechaza
  un hallazgo en línea, responde con la razón y luego publica `@coderabbitai resolve` solo, como segunda respuesta en
  ese hilo.

## Despliegue
Lee `specs/deployment.md` antes de cambiar el CI, `render.yaml`, las migraciones o las variables de entorno, y cuando
estés depurando producción.
