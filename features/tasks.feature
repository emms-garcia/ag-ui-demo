# language: es
Característica: Tareas
  Como alguien con mucho por hacer
  Quiero manejar mis tareas desde la lista o platicando con un agente
  Para llevar el control de la forma que más me acomode en el momento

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

  @webapp
  Escenario: Las tareas hechas aparecen tachadas
    Dado que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"
    Entonces "llamar al dentista" aparece tachada
    Y "comprar leche" no aparece tachada

  Escenario: Un título en blanco no se agrega desde la lista
    Cuando intento agregar "   " desde la lista
    Entonces mi lista está vacía

  Escenario: El agente no agrega una tarea con el título en blanco
    Cuando le pido al agente que agregue "   "
    Entonces mi lista está vacía

  Escenario: Agregar una tarea con el agente
    Cuando le pido al agente que agregue "llamar al dentista"
    Entonces mi lista muestra "llamar al dentista"

  Escenario: Completar una tarea con el agente
    Dado que el agente agregó "llamar al dentista"
    Cuando le pido al agente que complete "llamar al dentista"
    Entonces "llamar al dentista" está hecha

  Escenario: Completar con el agente una tarea agregada desde la lista
    Dado que agregué "comprar leche" desde la lista
    Cuando le pido al agente que complete "comprar leche"
    Entonces "comprar leche" está hecha

  Escenario: Borrar una tarea con el agente
    Dado que el agente agregó "llamar al dentista"
    Cuando le pido al agente que borre "llamar al dentista"
    Entonces mi lista está vacía

  Escenario: El agente ve las tareas agregadas desde la lista
    Dado que agregué "comprar leche" desde la lista
    Cuando le mando un mensaje al agente
    Entonces el agente ve "comprar leche"
