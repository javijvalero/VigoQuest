# Vigo Quest · Matemáticas de 4.º de ESO

[Jugar a Vigo real](https://javijvalero.github.io/VigoQuest/VigoReal.html) · [Cartografía, LiDAR y recorrido](geo/README.md)

Desde el botón Móvil · Misiones o la tecla M puedes elegir cualquier misión en el mapa o en la lista, sin requisitos previos. Puedes cambiar de actividad en cualquier momento. En la recreativa, vuelve a Vigo con el botón inferior. El inventario y los avances se guardan por navegador y origen. Las partidas locales y las de GitHub Pages usan almacenamientos distintos.

| Misión | Objetivo | Créditos |
|---|---|---|
| Luces de Porta do Sol | Tres mediciones con radicales. Desbloquea el atardecer en Inventario. | 300 la primera vez |
| Bajada de Carral | Cinco controles y un desnivel en notación científica. | 200 la primera vez |
| El contenedor perdido | Señal, valla, salto al bloque, potencias, truco de BMX, carga y entrega. | 500 por entrega |
| Órbita | Pilota la nave de la recreativa y resuelve seis ejercicios. | 150 la primera vez |

Usa Avanzar o W. Para el salto de precisión pulsa Espacio o Saltar tras la valla. Espera al despegue de la bici y pulsa X para un giro o F para un mortal. El signo del exponente indica el truco. Puedes repetir una prueba sin repetir la pregunta. La pestaña Academia incluye las reglas. Las pistas también están en Lugares → Pistas del puerto.

El mapa permite viajar directamente. Al reanudar vuelves al último control o terminal completado. Órbita conserva la última etapa resuelta. Los guardados antiguos de la campaña, Órbita y Luces se reconocen automáticamente. La versión anterior de Carral no guardaba la clave.

GitHub Pages sirve index.html que abre VigoReal.html. Para jugar sin conexión descarga solo VigoReal.html y ábrelo con WebGL 2. La [campaña clásica](Vigo.html?clasico) queda disponible como referencia.

Para reconstruir instala las dependencias con npm ci y sigue [las instrucciones cartográficas](geo/README.md). Ejecuta npm run build antes de npm run build:geo para actualizar la recreativa integrada. npm test comprueba el juego clásico y la recreativa. npm run test:geo comprueba Carral, Luces y la integración del móvil en Chrome.

# Órbita · Matemáticas de 4.º de ESO

Abre [Orbita.html](Orbita.html) en un navegador con WebGL 2. El archivo incluye Three.js, los escenarios y las actividades. Se puede copiar solo ese HTML a otro ordenador. No hace falta conexión.

## 01 · Sector Orión | Jugable

La nave ha perdido su ruta. Elige un carril con las flechas del teclado o los botones de pantalla. Un impacto resta cinco metros de avance y el escudo destruye esa roca. No se pierden respuestas ni vidas. Al llegar a la bifurcación, selecciona una respuesta y confirma la ruta. Puedes repasar la explicación o volver a intentarlo sin repetir el vuelo.

| Reto | Objetivo | Pregunta de seguimiento para el aula |
|---|---|---|
| El mapa de los reales | Distinguir racionales, irracionales y reales | ¿Puede un decimal infinito ser racional? Da un ejemplo. |
| Señales irracionales | Clasificar raíces cuadradas | ¿Qué cambia entre √80 y √81? |
| Impulso de potencias | Combinar productos, cocientes y exponentes negativos | ¿Por qué 3⁻² es positivo? |
| Coordenadas científicas | Convertir decimales en notación científica | ¿Cómo cambia el exponente al multiplicar por 100? |
| Carga del reactor | Multiplicar y normalizar | ¿Por qué 30 × 10³ y 3 × 10⁴ valen lo mismo? |
| Salto final | Sumar tras igualar exponentes | ¿Qué resultado obtienes si restas la segunda cantidad? |

La clave provisional aparece tras seis aciertos. Es común a toda la clase y aún no activa un premio. El navegador intenta conservar el mayor número de retos completados en este archivo y perfil. Repetir inicia otra partida sin borrar ese máximo. El almacenamiento local puede variar al mover el HTML o usar modo privado. Para compartir equipo entre alumnos conviene usar perfiles distintos. El prototipo no identifica alumnos ni certifica resultados.

## Campaña propuesta | Misiones pendientes

### 02 · Las minas de cristal — Radicales

Extrae cristales con un taladro de índice ajustable. En la primera cámara, identifica índice, radicando y exponente y transforma raíces de cantidades positivas en potencias fraccionarias. Un segundo panel distingue la raíz principal de las soluciones de una ecuación. Por ejemplo, √16 vale 4, mientras que x² = 16 tiene dos soluciones reales. Compara con x² = −16 y x³ = −8.

En la fundición, simplifica y empareja radicales equivalentes. Combina minerales por producto y cociente y agrupa términos semejantes. Para reparar el ascensor, construye √8 + √18 = 5√2. En la salida, racionaliza 6/√3 y después una fracción que requiera el conjugado. El panel comprueba que el cociente se conserva y que el denominador queda sin radicales.

### 03 · La torre de señales — Logaritmos

Orienta antenas para reconstruir mensajes. Traduce entre logₐ(y) = x y aˣ = y, identifica la base, el argumento y el resultado y recupera el argumento con el antilogaritmo. Solo se admiten bases positivas distintas de 1 y argumentos positivos. Distingue log decimal y ln.

Para sincronizar frecuencias, descompón productos, cocientes y potencias. Una trampa ofrece separar el logaritmo de una suma. Desactívala probando un contraejemplo. Calcula log₂(12) con cambio de base. En el rescate final, una señal se duplica cada minuto. Averigua cuándo alcanza doce veces su intensidad inicial y distingue el instante exacto del primer minuto entero en que ya lo ha superado.

### 04 · El astillero — Polinomios y fracciones algebraicas

Segundo examen de la primera evaluación según el índice. Monta módulos con monomios y polinomios. Encaja áreas para demostrar identidades notables. Usa Ruffini para detectar raíces y factorizar x³ − 6x² + 11x − 6. Cada factor correcto abre una esclusa.

En los conductos, multiplica, divide, simplifica, suma y resta fracciones algebraicas. Conserva las restricciones originales. La puerta final acepta que (x² − 9)/(x − 3) se simplifica a x + 3 solo si se mantiene excluido x = 3.

### 05 · El núcleo — Ecuaciones polinómicas y no polinómicas

Equilibra cargas mediante ecuaciones de primer grado y calcula dimensiones con ecuaciones de segundo grado. Descarta medidas físicamente imposibles. Abre circuitos de grado superior a dos por factorización. En los paneles algebraicos con denominadores, marca antes los valores prohibidos.

Para desactivar la alarma, resuelve √(x + 2) = x y comprueba ambas candidatas en el enunciado original. El cierre combina una ecuación logarítmica con control del dominio y una exponencial. El jugador debe justificar qué soluciones son válidas antes de recibir la clave.

## Desarrollo

- Edita base.html para la interfaz y game.js para el escenario, los retos y la navegación.
- Con Node.js instalado, ejecuta npm ci y después npm run build para regenerar Orbita.html y Vigo.html.
- npm test usa Chrome local mediante Playwright. Recorre los seis retos, falla y reintenta cada uno, recarga y comprueba la recuperación de la clave.
- La distribución de Three.js incluye su licencia en THREE-LICENSE.txt.

