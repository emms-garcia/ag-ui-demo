---
name: bug-fix
description: Arregla un bug de producción a partir de un issue de Sentry o de GitHub. Primero lo reproduce con un escenario que falla, luego lo arregla, hace que lo revisen y abre un pull request.
argument-hint: "[ID o URL del issue de Sentry, o número del issue de GitHub]"
disable-model-invocation: true
---

# Arreglar un bug, con la prueba que falla primero

Bug: $ARGUMENTS

## 1. Reunir la evidencia
- Un ID o URL de un issue de Sentry: léelo con el servidor MCP de Sentry. Encuentra la organización y el proyecto con
  sus herramientas, y pregúntale a la persona cuando haya varios. Saca el stack trace del último evento con sus
  variables locales, el mensaje de error y los tags `release` y `environment`. Lee los breadcrumbs cuando el trace no
  alcance.
- Un número de issue de GitHub: `gh issue view <number> --comments`. Lee cualquier issue de Sentry que enlace.
- Revisa si `main` cambió el código que falla desde el release del evento:
  `git fetch origin && git log <release>..origin/main -- <file>`.
- Resume en pocas líneas: qué falló, en qué `file:line`, con qué datos y desde qué release.

## 2. Encontrar la causa raíz
- Lee el código en la línea que falla, y luego ve hacia atrás hasta entender por qué los datos se ven así. Un null es un
  síntoma. Encuentra qué lo escribió, y si otros caminos del código hacen lo mismo.
- Revisa el comportamiento esperado contra `specs/product.md` y `features/`. Cuando arreglarlo cambiaría lo que promete
  el producto, es una funcionalidad, no un bug: dilo y detente.
- Explica la causa raíz en dos o tres frases y propón el arreglo, incluido qué pasa con los datos que ya tiene
  producción. **Espera a que la persona esté de acuerdo antes de escribir código.**

## 3. Reproducirlo (rojo)
- `git fetch origin` y crea una rama desde `origin/main` llamada `fix/<kebab-case-name>`.
- Agrega un escenario que reproduzca el bug en la característica a la que pertenece, con datos de la misma forma que en
  producción. Reutiliza los pasos que ya existen cuando puedas. Sin `@wip`: describe un comportamiento que ya debería
  funcionar.
- Córrelo y muéstralo fallando con el mismo error que en Sentry. Si pasa, la reproducción está mal. Regresa al paso 2.

## 4. Arreglarlo (verde)
- Arregla la causa raíz, no el síntoma. Cuando producción ya tiene filas rotas, la migración también las arregla.
- Sigue `AGENTS.md`, Escribir código: escribe, `just build`, revisión, hasta 3 rondas.

## 5. Abrir el pull request
- Junta la rama en un solo commit con un asunto `fix(<scope>): ...`.
- Pregunta antes de hacer push. Luego abre el PR con `gh`, con el cuerpo de `.github/pull_request_template.md`, en
  español. La descripción nombra el issue de Sentry y la causa raíz. Pruebas muestra el escenario fallando antes del
  arreglo y pasando después. Agrega `Fixes #<number>` para un issue de GitHub.
- Deja el issue de Sentry como está. La persona lo resuelve cuando el arreglo ya esté desplegado.
- Comenta `@coderabbitai review` en el PR para empezar la revisión de CodeRabbit. Cuando llegue, respóndela
  (`AGENTS.md`, Responder a CodeRabbit).
