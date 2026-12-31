# Vigo Quest · Cartografía y modelo de Vigo

Abre [VigoReal.html](../VigoReal.html) en Chrome o Edge con WebGL 2. La descarga de datos se hace al construir el archivo. Después funciona sin conexión. Es una versión de exploración que comparte el personaje, el control por inclinación y las físicas con [la campaña original](../Vigo.html). El móvil reúne las cuatro misiones, el inventario y la Academia.

## Recorrido

Selecciona «Lugares» para saltar entre los lugares destacados. Arrastra para girar, usa la rueda para acercar la vista y V para alternar aire y calle. Usa WASD o joystick, B para montar en bici, Espacio para saltar, C para derrapar, F y X para hacer trucos. El botón ? permite activar la inclinación.

«Misiones → Bajada de Carral» comienza en Porta do Sol. Mantén W o pulsa Avanzar. El avance recto orienta al jugador hacia el siguiente tramo. Puedes cambiar de dirección manualmente. Baja por los cinco controles hasta Montero Ríos. El ejercicio utiliza las cotas del modelo redondeadas al metro y pide expresar el desnivel en notación científica cambiando de unidad. La clave es local y no se sincroniza con la campaña.

## Luces de Porta do Sol

En Misiones selecciona Luces de Porta do Sol y pulsa Empezar a pie. Avanza con W o Avanzar después de cada prueba. Las tres paradas trabajan el lado de un cuadrado, la diagonal y la suma de radicales. Las medidas del proyecto son ficticias. Hay 48 combinaciones de valores. La clave y la última variante se guardan en el navegador cuando permite almacenamiento local. En Misiones puedes recuperar la clave y alternar día y atardecer tras resolver los tres ejercicios.

Lugares permite visitar directamente O Sireno, las terrazas y Segunda República. Las escaleras transportan al personaje a pie. Los tramos siguen el terreno suavizado. El modelo interpreta [los dos tramos de Segunda República](https://cadenaser.com/emisora/2018/01/09/radio_vigo/1515514073_569758.html), la [ubicación de O Sireno](https://commons.wikimedia.org/wiki/Category:O_Sereo), los [bancos de la plaza](https://www.elespanol.com/treintayseis/vigo/20230511/puerta-sol-vigo-continua-transformacion-instalacion-nuevos-bancos/762924196_0.html) y las fotos de referencia. La figura, las dimensiones, los comercios, la iluminación y la colocación del mobiliario son recreaciones aproximadas.

Ejecuta node geo/prueba-sol.cjs para probar las tres paradas, los reintentos, la recompensa y la variación de preguntas.

## Procedencia

Fuente de los datos: [Ayuntamiento de Vigo](https://mapas-vigo.opendata.arcgis.com/). Los enlaces de la tabla son los servicios originales. Las fechas municipales son las de modificación de las fichas, no necesariamente las de levantamiento.

| Datos | Fecha o resolución | Uso |
|---|---|---|
| [Edificios 3D de Vigo en vectorial](https://www.arcgis.com/home/item.html?id=1196c4f7cdfa478eb9ac09b1fffc2576) | 24/04/2026 | 2.373 objetos intersectan el recorte. Se utilizan 2.361 con altura positiva, cota y geometría. Solo se piden OBJECTID, altura, z y la proyección horizontal del volumen. |
| [Viais de Vigo](https://www.arcgis.com/home/item.html?id=b58d99d98ff542d6954709bc75909b50) | 02/10/2018 | 193 entidades lineales con nombre, algunas con varios tramos. Nombres por proximidad, minimapa y apoyo al trazado del recorrido. |
| [Inventario Viales Definitivo](https://www.arcgis.com/home/item.html?id=703c3a2e171c4f75899b7aacc82e7182) | 15/06/2026 | 261 polígonos viarios para delimitar el pavimento. Las aceras y materiales son aproximaciones visuales. |
| [Ortofotos PNOA-MA © IGN–CNIG](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad) | Septiembre de 2023 en el punto consultado de Porta do Sol | Tres imágenes WMS de 4000 × 3000 píxeles. Resolución solicitada de 0,15 m en 600 × 450 m, 0,50 m en 2 × 1,5 km y 4 m para el paisaje de 16 × 12 km. |
| [MDT © IGN–CNIG](https://servicios.idee.es/wcs-inspire/mdt?service=WCS&request=GetCapabilities) | MDT02 y MDT25 | Reproyección de dos GeoTIFF geográficos a cuadrículas métricas de 2 y 25 m. Suavizado del relieve de primer plano. |

El distrito jugable ocupa 3 km² en ETRS89 / UTM 29N (EPSG:25829). Los límites este y norte son [521800, 4675600, 523800, 4677100]. El origen de Three.js es (522800, 4676350). X crece al este, Z al sur e Y hacia arriba. Una unidad equivale a un metro. Las vías y edificios del borde pueden prolongarse fuera del recorte. El fondo no es transitable.

El suelo usa el modelo del terreno. La cota de cubierta parte de z + altura con un mínimo sobre el terreno local para evitar edificios enterrados. La geometría reproduce las plantas y los patios disponibles. Las cubiertas llevan fotografía aérea. En torno a Porta do Sol se interpolan 3.335 muestras válidas de altura de 138 huellas del [MDSnE025 del IGN](https://wcs-mds.idee.es/mds?version=2.0.1&request=GetCapabilities&service=WCS), derivado de LiDAR a 2,5 m. Se reproyectan las celdas del huso 30 al 29, se suma el terreno y se filtran bordes y valores atípicos. El resto conserva la cubierta plana. Consulta las [fotografías de referencia](referencias/README.md). Fachadas, ventanas, balcones, señalización y la representación de O Sireno son interpretaciones. No se han medido peldaños, pasos elevados, accesos, mobiliario ni fachadas. El límite con el mar usa un umbral de altura. No es un mapa de navegación.

## Reutilización y ampliación

- [Aviso del Ayuntamiento](https://datos.vigo.org/es/aviso-legal/). El portal diferencia los datos propios y las aportaciones de terceros. Las fichas de las capas consultadas no identifican una licencia individual. Se atribuyen al Ayuntamiento según sus fichas. Para incorporar aportaciones de terceros hay que revisar sus condiciones propias.
- [Licencia IGN](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf) y [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Se indican origen y adaptaciones en la interfaz y aquí.
- El [gemelo digital del Concello](https://datos.vigo.org/es/xemelgo-dixital-de-vigo/) es una referencia para contrastar la volumetría. [Catastro INSPIRE](https://www.catastro.hacienda.gob.es/webinspire/) ofrece una segunda fuente para huellas y partes de edificios. Vigo figura en la oficina 54 y el código municipal catastral es 54057. No se mezclan sus datos con los del modelo.
- Para refinar tejados y árboles, el siguiente recurso recomendado es [la nube de puntos PNOA LiDAR](https://pnoa.ign.es/pnoa-lidar/productos-a-descarga). No se ha procesado la nube bruta. No se han incorporado teselas de [Google Maps o Street View](https://developers.google.com/maps/faq).

## Reproducir la versión

Instala las dependencias con npm ci y python -m pip install -r geo/requirements.txt. Ejecuta npm run build:geo. Para renovar las respuestas de los servicios usa python geo/prepare.py --refresh y luego node geo/build.cjs. Si se actualizan las fuentes, revisa las fechas, el número de entidades y las cotas de los controles antes de distribuir. El módulo geo/prepare.py conserva la caché en geo/cache y genera tile.json. Las imágenes originales están en mapa, detalle y fondo, y los GeoTIFF en dtm y relieve. La carpeta se excluye de Git.

Ejecuta npm run test:geo para recorrer la ruta en Chrome, probar el reintento y comprobar la clave con los datos actuales. Las capturas pruebaAire.png, pruebaRuta.png y pruebaMeta.png se regeneran en el directorio principal.
