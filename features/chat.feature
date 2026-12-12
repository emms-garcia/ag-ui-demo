# language: es
Característica: Chat
  Como alguien que platica con el agente
  Quiero saber cuando el agente no pudo responder
  Para no quedarme esperando una respuesta que no va a llegar

  @webapp
  Escenario: El chat avisa cuando el agente falla
    Cuando el agente falla al responder
    Entonces el chat dice "No pude responder. Intenta otra vez."

  @webapp
  Escenario: El aviso se quita cuando vuelvo a escribir
    Dado que el agente falló al responder
    Cuando le vuelvo a escribir al agente
    Entonces el chat ya no dice "No pude responder. Intenta otra vez."

  @webapp
  Escenario: Cerrar el aviso
    Dado que el agente falló al responder
    Cuando cierro el aviso
    Entonces el chat ya no dice "No pude responder. Intenta otra vez."
