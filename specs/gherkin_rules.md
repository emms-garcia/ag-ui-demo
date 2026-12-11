# Reglas de Gherkin
Los escenarios en `features/` son la especificación. La gente los lee primero, así que describen comportamiento, no
implementación.

## Idioma
- Los escenarios se escriben en español, igual que el texto de la app. Cada archivo empieza con `# language: es`.
- Las palabras clave son `Característica`, `Escenario`, `Dado`, `Cuando`, `Entonces` e `Y`.

## Archivos
- Una `Característica` por archivo, con nombre en kebab-case, dentro de `features/`.
- Cada `Característica` empieza con una historia de usuario: `Como ...`, `Quiero ...`, `Para ...`.
- Máximo 12 escenarios por característica. Si necesita más, divídela.
- Sangría de 2 espacios. Una línea en blanco entre escenarios. Ninguna entre pasos.

## Escenarios
- Un comportamiento por escenario. Cada uno corre por su cuenta, sin depender de otro.
- Los pasos dicen lo que la persona hace y ve, nunca clics, llamadas HTTP, SQL ni nombres de clases.
- Usa ejemplos concretos, como "comprar leche", no "una tarea".
- `Dado`, `Cuando` y `Entonces` máximo una vez cada uno. Usa `Y` para más de lo mismo.
- Reutiliza la redacción de los pasos que ya existen (`grep -rn` en las definiciones de pasos) antes de escribir otros.
- Un bug fix agrega el escenario que reproduce el bug.

## Etiquetas
- `@wip`: todavía no está construido. Las dos suites de pruebas lo saltan. Etiqueta la `Característica` de un archivo
  nuevo, o cada `Escenario` nuevo en uno que ya existe. Quita la etiqueta en el cambio que lo construye. Nunca etiquetes
  `@wip` algo ya construido.
- `@webapp`: lo que solo hace la pantalla, como lo que muestra la lista o lo que hace el formulario. Lo revisan las
  pruebas de la webapp, en `ui/features/<feature>.test.tsx`. Las pruebas de la API lo saltan.
- Sin `@webapp`: lo que la API guarda, decide o responde. Lo revisan las pruebas de la API, en
  `api/tests/test_<feature>.py`.
- Un escenario que necesita las dos cosas se divide en uno `@webapp` y otro para la API.
