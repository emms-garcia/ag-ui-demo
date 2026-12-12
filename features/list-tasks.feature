# language: es
Característica: Ver mis tareas
  Como alguien con mucho por hacer
  Quiero ver mis tareas y cuántas ya hice, y que el agente vea las mismas
  Para saber en todo momento cuánto me falta, platique con el agente o no

  @webapp
  Escenario: La lista avisa mientras carga
    Dado que mis tareas tardan en llegar
    Cuando abro mi lista
    Entonces veo "Cargando tus tareas…"
    Y no veo "Todavía no hay tareas"

  @webapp
  Escenario: La lista avisa cuando no pudo cargar
    Dado que mis tareas no cargan
    Cuando abro mi lista
    Entonces veo "No pude cargar tus tareas."
    Y no veo "Todavía no hay tareas"

  @webapp
  Escenario: Volver a intentar cargar la lista
    Dado que mis tareas no cargaron
    Cuando lo vuelvo a intentar y esta vez llega "comprar leche"
    Entonces mi lista muestra "comprar leche"

  @webapp
  Escenario: Las tareas hechas aparecen tachadas
    Dado que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"
    Entonces "llamar al dentista" aparece tachada
    Y "comprar leche" no aparece tachada

  @webapp
  Escenario: Ver cuántas tareas están hechas
    Dado que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"
    Entonces veo "Hechas: 1 de 2"

  @webapp
  Escenario: El conteo cambia cuando el agente completa una tarea
    Dado que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"
    Cuando le pido al agente que complete "comprar leche"
    Entonces veo "Hechas: 2 de 2"

  @webapp
  Escenario: El conteo cambia cuando agrego una tarea desde la lista
    Dado que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"
    Cuando escribo "pagar la luz" en la caja y presiono Enter
    Entonces veo "Hechas: 1 de 3"

  @webapp
  Escenario: Sin tareas no hay conteo
    Dado que no tengo tareas
    Entonces no veo cuántas tareas están hechas

  Escenario: El agente ve las tareas agregadas desde la lista
    Dado que agregué "comprar leche" desde la lista
    Cuando le mando un mensaje al agente
    Entonces el agente ve "comprar leche"
