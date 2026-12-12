# language: es
Característica: Agregar tareas
  Como alguien con mucho por hacer
  Quiero agregar tareas desde la lista o pidiéndoselas al agente
  Para anotar lo que tengo que hacer de la forma que más me acomode en el momento

  Escenario: Agregar una tarea desde la lista
    Cuando agrego "comprar leche" desde la lista
    Entonces mi lista muestra "comprar leche"

  @webapp
  Escenario: Escribir una tarea en la caja
    Cuando escribo "comprar leche" en la caja y presiono Enter
    Entonces mi lista muestra "comprar leche"
    Y la caja está vacía

  @webapp
  Escenario: La caja avisa cuando no pudo agregar la tarea
    Dado que mis tareas no se pueden guardar ahora
    Cuando escribo "comprar leche" en la caja y presiono Enter
    Entonces veo "No pude agregar la tarea. Intenta otra vez."
    Y la caja todavía dice "comprar leche"

  Escenario: Agregar una tarea con el agente
    Cuando le pido al agente que agregue "llamar al dentista"
    Entonces mi lista muestra "llamar al dentista"

  Escenario: Un título en blanco no se agrega desde la lista
    Cuando intento agregar "   " desde la lista
    Entonces mi lista está vacía

  Escenario: El agente no agrega una tarea con el título en blanco
    Cuando le pido al agente que agregue "   "
    Entonces mi lista está vacía
