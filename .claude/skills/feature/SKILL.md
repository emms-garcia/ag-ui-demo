---
name: feature
description: Da forma a una funcionalidad con la persona como escenarios de Gherkin, luego constrúyela, haz que la revisen y abre un pull request.
argument-hint: "[idea]"
disable-model-invocation: true
---

# Construir una funcionalidad, con la especificación primero

Idea: $ARGUMENTS

## 1. Preparar
- Antes que nada, repite la idea en una frase: qué cambia y a quién ayuda. Luego di en una línea qué sigue.
- `git fetch origin` y crea una rama desde `origin/main` llamada `feat/<kebab-case-name>`.
- Lee `specs/product.md`, `specs/gherkin_rules.md`, los archivos de `features/` que toca la idea y el código detrás de
  ellos.

## 2. Darle forma al comportamiento con la persona
- Revísala contra `specs/product.md` y di el resultado en una línea, aunque encaje. Cuando choca con una regla o con lo
  que está fuera de alcance, di con cuál, y pregunta si el producto debe cambiar. Si no, detente aquí.
- Haz preguntas hasta que el comportamiento esté claro, pocas a la vez. Cuando haya opciones, preséntalas y recomienda
  una.
- Saca los casos límite que el código deja ver: los datos que ya existen, las dos formas de cambiar tareas (la lista y
  el agente) y qué debe decir el agente.
- Luego haz un esbozo: la historia de usuario, cada escenario en una línea, cuáles son `@webapp`, y qué cambia en la
  base de datos, la API, el agente y la webapp.

## 3. Escribir los escenarios y detenerse
- Escríbelos en el archivo de features al que pertenecen, o en uno nuevo, con la etiqueta `@wip`
  (`specs/gherkin_rules.md`).
- Cuando el producto cambia, edita `specs/product.md` para que coincida.
- Muestra solo los escenarios nuevos o cambiados, tal como quedaron en el archivo, no un resumen. En un archivo nuevo,
  incluye también la historia de usuario. Muestra también cualquier edición a `specs/product.md`. **Detente y espera la
  aprobación de la persona.** Edita hasta que lo apruebe.
- Haz commit solo de eso: `test(<scope>): specify <feature>`.

## 4. Construir
- Sigue `AGENTS.md`, Escribir código: escribe, `just build`, revisión, hasta 3 rondas.
- Construye cada escenario y quítale su `@wip`. Las definiciones de pasos van en `api/tests/test_<feature>.py`, y las de
  `@webapp` en `ui/features/<feature>.test.tsx`.
- Un cambio de esquema lleva una migración (`just migration`).

## 5. Abrir el pull request
- Junta la rama en un solo commit con un asunto de Conventional Commits, como `feat(tasks): ...`.
- Pregunta antes de hacer push. Luego abre el PR con `gh`, con el cuerpo de `.github/pull_request_template.md`, en
  español. Empieza la descripción con los escenarios, uno por línea.
- Reporta el link del PR y lo que encontró el reviewer en cada ronda. Si el cambio toca la API, di que el preview de
  Vercel solo lo muestra después del merge (`specs/deployment.md`). Si cambia la webapp, di qué probar en el preview y
  qué debe pasar. Las pruebas no aplican estilos ni layout, así que el preview es donde se ven esos problemas.
- Comenta `@coderabbitai review` en el PR para empezar la revisión de CodeRabbit. Cuando llegue, respóndela
  (`AGENTS.md`, Responder a CodeRabbit).
