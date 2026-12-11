# language: es
Característica: Tareas hechas
  Como alguien con mucho por hacer
  Quiero ver cuántas de mis tareas están hechas
  Para saber de un vistazo cuánto me falta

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
