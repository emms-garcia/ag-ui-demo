# Producto
Este archivo decide qué debe hacer la app. Los escenarios en `features/` son ejemplos de eso. Un cambio que lo
contradiga lo modifica en el mismo pull request, con la aprobación de una persona. Los agentes proponen cambios y nunca
los hacen por su cuenta.

## Qué es
Una lista de tareas para una persona. La maneja escribiendo en la lista o platicando con un agente, lo que le acomode en
el momento.

## Qué hace
- Una tarea tiene un título y está pendiente o hecha.
- La lista y el agente son dos formas de hacer lo mismo. El agente siempre ve la lista actual, incluidas las tareas que
  se agregaron desde la lista.
- Desde la lista, la persona puede agregar y completar tareas. Con el agente, puede agregarlas, completarlas y
  borrarlas.

## Reglas
- Una tarea es de su usuario. Nadie ve ni cambia las tareas de otro usuario.
- El agente solo cambia tareas cuando la persona se lo pide. Nunca borra una tarea por iniciativa propia.
- El agente se refiere a las tareas por su título, nunca por su id.
- Un título tiene de 1 a 200 caracteres y no está en blanco.
- Las tareas se guardan. Las conversaciones no. Recargar la página, reiniciar la API o desplegar empieza el chat de
  nuevo.

## Fuera de alcance por ahora
- Iniciar sesión y tener más de un usuario. La app tiene un solo usuario precargado.
- Prioridades, fechas límite, recordatorios, tareas recurrentes y compartir tareas.
- Editar el título de una tarea.
- Regresar a pendiente una tarea hecha, desde la lista o con el agente.
