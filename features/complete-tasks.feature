# language: es
Característica: Completar tareas
  Como alguien con mucho por hacer
  Quiero marcar mis tareas como hechas desde la lista o pidiéndoselo al agente
  Para llevar el control de lo que ya hice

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

  Escenario: Completar una tarea con el agente
    Dado que el agente agregó "llamar al dentista"
    Cuando le pido al agente que complete "llamar al dentista"
    Entonces "llamar al dentista" está hecha

  Escenario: Completar con el agente una tarea agregada desde la lista
    Dado que agregué "comprar leche" desde la lista
    Cuando le pido al agente que complete "comprar leche"
    Entonces "comprar leche" está hecha
