# Escribir código

## General
- Sigue el código que ya existe. Busca algo parecido que haga lo mismo y copia su forma.
- Sin docstrings de módulo. Los docstrings son una línea en imperativo. Los comentarios son una línea que explica por
  qué, nunca qué.
- Las constantes de módulo van después de los imports, antes de las funciones y las clases.
- Las constantes de una funcionalidad se quedan en el módulo que las usa.
- Cambios pequeños, una funcionalidad o un arreglo cada uno.

## API (`api/`)
- Python 3.13, con tipos en todo. `ruff` y `pyright` deben pasar.
- `app/routers/` tiene los endpoints HTTP. `app/agent/` tiene el grafo de LangGraph y sus herramientas.
  `app/database.py` tiene los modelos de SQLAlchemy.
- Todo cambio de esquema lleva una migración de Alembic: `just migration "<qué hace>"`. El modelo y la migración deben
  coincidir en tipos, nulabilidad y valores por defecto. El ORM confía en el modelo y Postgres confía en la migración.
- En producción, las migraciones solo avanzan. Para deshacer una, escribe otra que la revierta.
- La API anterior sigue sirviendo mientras la nueva migra al arrancar, así que una migración debe funcionar con el
  código anterior. Si no, sepárala en dos despliegues: primero el código compatible y después la migración. Por
  ejemplo, antes de borrar una columna despliega el código que ya no la lee. Antes de volver obligatoria una columna,
  despliega el modelo que siempre la llena: SQLAlchemy manda `NULL` en una columna sin valor ni default, así que el
  default de Postgres no protege al código anterior.
- Las tareas son de un usuario. Toda consulta filtra por `current_user_id()`.
- Las herramientas del agente regresan una frase corta en español para el modelo, o JSON cuando leen datos. Una tarea
  que no existe es una respuesta, no una excepción.
- El agente consulta la lista con `list_tasks`, no en su prompt. La lista también cambia fuera del chat, y el modelo le
  creía más al historial que a una lista en el prompt.
- Al modelo solo le llega el historial reciente (`recent()` en `app/agent/graph.py`), para no pasar el límite de tokens
  por minuto de Groq. Empieza en un mensaje de la persona, así que ningún tool call pierde su resultado. El checkpoint
  guarda toda la conversación.

## Webapp (`ui/`)
- Next.js App Router con TypeScript y Tailwind. CopilotKit v2 (`@copilotkit/react-core/v2`).
- La lista de tareas muestra el estado compartido del agente (`useAgent`). Llega a la API por `/api/tasks`, que
  `next.config.ts` redirige.
- Los textos de la pantalla van en español.

## Pruebas
- El comportamiento empieza como un escenario en `features/` (`specs/gherkin_rules.md`).
- Escenarios de la API: definiciones de pasos en `api/tests/test_<feature>.py` con pytest-bdd, y las que usan varias
  features en `api/tests/conftest.py`. Corren el grafo y la base de datos reales. El modelo es `ScriptedChatModel` de
  `api/tests/fakes.py`, así que las pruebas nunca llaman a Groq.
- Escenarios `@webapp`: `ui/features/<feature>.test.tsx` con vitest-cucumber, sobre el agente falso de
  `ui/test/fake-agent.ts`. Revisa lo que muestra la pantalla, no qué mocks se llamaron.
- Las pruebas unitarias cubren los casos límite que los escenarios no cubren: `api/tests/test_*.py` y
  `ui/**/*.test.tsx`.
- En pruebas de pytest parametrizadas, pon cada id junto a su valor con `pytest.param(..., id=...)`.
- Sin líneas en blanco entre las instrucciones de una prueba.
- Toda prueba nueva debe fallar cuando el código que revisa está mal. Rompe el código una vez para verla fallar.
- La cobertura se queda en 100% de líneas y ramas (`specs/build.md`). Cubre el código nuevo con un escenario o una
  prueba unitaria, no con una exclusión.
