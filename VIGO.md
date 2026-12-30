# Vigo Quest · El contenedor perdido

Abre [Vigo.html](Vigo.html) en un navegador de escritorio con WebGL 2. El HTML funciona sin servidor y contiene la recreativa ÓRBITA. La plaza y el puerto son una interpretación a escala reducida, con una ruta directa entre ambos.

## Freestyle en el puerto

Pulsa **T** o el botón **Freestyle** para elegir una salida. También puedes llegar desde la plaza siguiendo la calle hasta el muelle y girando a la derecha para BMX o a la izquierda para parkour. El acceso rápido conserva el avance de la misión. Para reiniciar una pista pulsa T y vuelve a elegirla.

- **BMX.** Mantén W y Mayús. Al salir por el extremo alto de la rampa naranja, la bici despega sola. Pulsa **F** al despegar para hacer un mortal atrás o **X** para girar 360°. Deja espacio para aterrizar. Un giro incompleto corta la cadena y reduce la velocidad.
- **Derrape.** Toma velocidad en llano. Mantén **C** mientras giras con A o D. Al soltar C tras deslizarte más de 1,8 m a suficiente velocidad recibes un breve impulso.
- **Parkour.** Avanza a pie con W y Mayús para salvar la valla baja automáticamente. Pulsa **Espacio** al llegar al primer bloque y vuelve a saltar cerca del borde de cada plataforma. Para rebotar, salta hacia la pared de un bloque alto y pulsa Espacio otra vez al tocarla. Puedes rebotar una vez por salto.
- **Estilo.** Combina saltos, derrapes y trucos con menos de 4,5 segundos de separación. El multiplicador llega a ×5. El récord se guarda en el navegador y es independiente de los créditos y las claves de Matemáticas.

Los trucos también funcionan durante los encargos. En pantalla táctil utiliza los botones de salto, derrape, mortal y giro. La zona de entrenamiento es opcional.

## Primera partida

1. Camina hacia el marcador amarillo sobre Leo y pulsa E. Acepta el encargo.
2. Pulsa M para repasar las tres fichas en Academia. Puedes volver al juego con Esc.
3. Sigue el marcador. Pulsa E o toca el botón de interacción junto a la primera terminal. Clasifica la señal, empieza la prueba de parkour y avanza recto. Después de la valla pulsa Salto al llegar al primer bloque verde. Aterriza sobre él para desbloquear el lector.
4. Resuelve la operación de potencias en el lector. Si el exponente resultante es positivo, haz un giro de 360° en la rampa. Si es negativo, haz un mortal atrás. Pulsa el truco al despegar. El aterrizaje correcto desbloquea el contenedor. Cada prueba se puede reiniciar sin perder la respuesta.
5. Convierte el peso del contenedor a kilogramos y lleva el albarán al punto de entrega para ganar 500 créditos y una clave. «Otro encargo» inicia directamente otra variante. «Explorar» permite decidir cuándo volver a hablar con Leo.
6. Elige Recreativos en el móvil para marcar la máquina violeta en el mapa. Acércate y pulsa E. Completar ÓRBITA añade su clave y 150 créditos una sola vez. Sal con el botón de la esquina inferior izquierda. En el móvil puedes volver a marcar la misión.

## Jugar desde un teléfono

Abre el enlace HTTPS en el navegador. Arrastra el joystick amarillo para desplazarte y el escenario para mover la cámara. En ambas pruebas puedes pulsar **Avance automático** y concentrarte en el salto o la acrobacia. Los botones funcionan en vertical y horizontal.

En **Móvil → Controles → Activar inclinación**, mantén el teléfono en una postura cómoda y acepta el permiso de movimiento si te lo solicita. Mantén ▲ para avanzar e inclina el dispositivo lateralmente para dirigirlo. Al cambiar de orientación se toma una nueva referencia. Para ajustar el centro usa **Recalibrar**. **Solo joystick** desactiva el sensor.

El juego combina la aceleración con gravedad y, cuando está disponible, la velocidad de giro. No transmite ni guarda estas lecturas. El control táctil sigue disponible si no se recibe movimiento o se deniega el permiso.

## Controles y retos de habilidad

| Acción | Teclado o ratón |
|---|---|
| Movimiento respecto a la cámara | WASD o flechas |
| Girar la cámara | Arrastrar el fondo o usar Q y R |
| Montar y desmontar | B |
| Correr o pedalear más rápido | Mayús |
| Saltar | Espacio |
| Interactuar | E |
| Consultar móvil | M |
| Cerrar panel | Esc |

La bici conserva parte de la velocidad al soltar una tecla. Frena antes de una curva cerrada. Los aros dorados dan 10 créditos y 1,6 segundos de impulso. Los turquesa requieren un salto y dan 30 créditos y 2,3 segundos. Cada aro se cobra una vez por encargo. No es obligatorio recogerlos para completar la parte matemática. «Regresar a la plaza» recoloca al personaje sin reiniciar el encargo.

## Uso en clase

El itinerario trabaja números racionales e irracionales, producto y cociente de potencias, exponentes negativos y conversión de notación científica. ÓRBITA amplía la práctica con productos y sumas en notación científica. La misión no tiene límite de tiempo.

Antes de confirmar una respuesta, pide al alumno que explique qué propiedad ha usado. Después de la entrega, proponle repetir la ruta y comparar qué datos cambian y qué regla se mantiene.

Cada nuevo encargo cambia las respuestas correctas de las tres terminales y modifica el trazado de aros. Un fallo mantiene el mismo problema para aprovechar la pista. Los ejercicios se generan mediante plantillas, de modo que algunas variantes pueden reaparecer a largo plazo. La recreativa conserva su progreso por separado y genera ejercicios al volver a abrirla o pulsar Repetir.

El perfil es local al navegador. No hay cuentas ni registro docente. En ordenadores compartidos usa perfiles separados. El almacenamiento puede variar al mover el HTML o usar modo privado. Los créditos y las claves se coleccionan, todavía sin tienda ni premio externo.

## Desarrollo

- npm ci instala las dependencias de desarrollo.
- npm run build genera Vigo.html y Orbita.html a partir de las dos plantillas y sus módulos.
- npm test requiere Google Chrome. Valida 5000 series, recorre dos encargos, entra en la máquina y comprueba por separado la partida completa de ÓRBITA.
- ciudad.js contiene geometría, personajes y bicicleta. vigo.js gestiona controles, móvil, mapa y recompensas. freestyle.js simula el movimiento y define las pistas. retos.js y arcade-retos.js definen las variaciones matemáticas.
- [Plan de la campaña y guía de ÓRBITA](README.md).
