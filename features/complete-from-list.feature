# language: es
Característica: Completar tareas desde la lista
  Como alguien que maneja sus tareas desde la lista
  Quiero marcar una tarea como hecha con un clic
  Para no tener que pedírselo al agente

  Escenario: Completar una tarea desde la lista
    Dado que agregué "comprar leche" desde la lista
    Cuando completo "comprar leche" desde la lista
    Entonces "comprar leche" está hecha

  @webapp
  Escenario: Marcar una tarea como hecha
    Dado que mi lista tiene "comprar leche"
    Cuando marco "comprar leche" como hecha
    Entonces "comprar leche" aparece tachada
    Y veo "Hechas: 1 de 1"

  @webapp
  Escenario: La lista avisa cuando no pudo completar la tarea
    Dado que mi lista tiene "comprar leche"
    Y que mis tareas no se pueden guardar ahora
    Cuando marco "comprar leche" como hecha
    Entonces veo "No pude completar la tarea. Intenta otra vez."
    Y "comprar leche" no aparece tachada
