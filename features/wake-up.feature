# language: es
Característica: Despertar la app
  Como alguien que abre la app después de un rato
  Quiero saber que la app está despertando
  Para no creer que está rota

  @webapp
  Escenario: La app avisa mientras despierta
    Dado que la app está dormida
    Cuando abro la app
    Entonces veo "Despertando la app…"

  @webapp
  Escenario: El aviso se quita cuando la app despierta
    Dado que abrí la app mientras estaba dormida
    Cuando la app despierta
    Entonces ya no veo "Despertando la app…"
    Y puedo usar la app

  @webapp
  Escenario: La app avisa cuando no pudo despertar
    Dado que la app no despierta
    Cuando abro la app y pasan 2 minutos
    Entonces veo "No pude despertar la app."

  @webapp
  Escenario: Volver a intentar despertar la app
    Dado que la app no pudo despertar
    Cuando lo vuelvo a intentar y esta vez despierta
    Entonces puedo usar la app
