# language: es
Característica: Borrar tareas desde la lista
  Como alguien que maneja sus tareas desde la lista
  Quiero borrar una tarea con un clic
  Para no tener que pedírselo al agente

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
