# language: es
Característica: Cargar la lista
  Como alguien con mucho por hacer
  Quiero saber si mi lista todavía está cargando o no pudo cargar
  Para no creer que mis tareas se perdieron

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
