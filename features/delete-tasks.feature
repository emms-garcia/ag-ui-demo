# language: es
Característica: Borrar tareas
  Como alguien con mucho por hacer
  Quiero borrar tareas desde la lista o pidiéndoselo al agente
  Para quitar lo que ya no tengo que hacer

  Escenario: Borrar una tarea desde la lista
    Dado que agregué "comprar leche" desde la lista
    Y que agregué "llamar al dentista" desde la lista
    Cuando borro "comprar leche" desde la lista
    Entonces mi lista muestra "llamar al dentista"

  @webapp
  Escenario: La tarea borrada sale de la lista
    Dado que mi lista tiene "comprar leche" y "llamar al dentista"
    Cuando borro "comprar leche" desde la lista
    Entonces mi lista ya no muestra "comprar leche"
    Y mi lista muestra "llamar al dentista"

  @webapp
  Escenario: La lista avisa cuando no pudo borrar la tarea
    Dado que mi lista tiene "comprar leche" y "llamar al dentista"
    Y que mis tareas no se pueden guardar ahora
    Cuando borro "comprar leche" desde la lista
    Entonces veo "No pude borrar la tarea. Intenta otra vez."
    Y mi lista muestra "comprar leche"

  Escenario: Borrar una tarea con el agente
    Dado que el agente agregó "llamar al dentista"
    Cuando le pido al agente que borre "llamar al dentista"
    Entonces mi lista está vacía
