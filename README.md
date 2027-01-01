# Bingo Familiar 2.9 MQTT · Locutor original de la versión 2.5

Descomprime el ZIP en la carpeta publicada de GitHub Pages. Mantén index.html en la raíz y actualiza todos los archivos. Cierra las pestañas antiguas y comprueba que en el inicio aparezca 2.9. Las salas anteriores ya no sirven.

En Jugar en familia, escribe tu nombre y pulsa Crear sala. Toca el número para copiarlo. Los invitados introducen las seis cifras y eligen jugar o ver la partida en la tele. Antes de aceptar, compara la referencia que aparece en ambos dispositivos por voz o por un canal de confianza. Rechaza las solicitudes desconocidas o con referencias distintas.

El número caduca a los diez minutos o al empezar la partida. Puedes renovarlo en Invitar · QR. El número sirve para solicitar acceso. El navegador intercambia la clave privada de sala de forma cifrada al aceptar. Si compartes el enlace privado o el QR, permiten acceder directamente y siguen siendo válidos aunque renueves el número.

Las salas usan WebSockets seguros y MQTT con EMQX y Mosquitto. Los mensajes de la sala se cifran en el navegador con AES-GCM. La invitación incluye la clave compartida. Cualquiera que la tenga puede leer y enviar mensajes de la partida. Compártela solo con gente de confianza. Los servidores públicos pueden ver metadatos de conexión y no garantizan disponibilidad. No se necesita cuenta. Los dispositivos deben compartir al menos un servidor accesible por los puertos 8084 o 8081. Si no entra, comprueba HTTPS, fecha y hora automáticas, conexión y que la persona con el bombo siga en la sala. Evita que dos móviles creen salas distintas. Si hay una partición de red prolongada, comprueba quién lleva el bombo antes de continuar.

## Juego y locución


Antes de empezar, abre Locutor y selecciona Original (bromas para adultos). Recupera la bienvenida y las frases de 27 bolas de la primera entrega disponible. Las otras 63 se cantan sin frases. Pulsa la bola para repetir el dicho.

En horizontal, abre Ajustes de partida para cambiar el ritmo, el marcado o la voz. Al cerrar los ajustes vuelves al tablero. En grupos grandes solo se desplaza la lista de jugadores.

La lista de jugadores y el tablero ocupan bloques independientes. Si no caben, desplaza el panel lateral para ver el resto. La franja de bolas se adapta al espacio disponible.

Extrae todo el paquete antes de abrir index.html. Si actualizas la web, publica los archivos juntos y recarga todas las pantallas antes de crear sala.

El juego calcula cuánto espacio queda para los cartones tras dibujar la cabecera, la bola y los botones de premio. Cuando no caben con casillas legibles, aparecen botones numerados para cambiar de cartón. Un punto indica números pendientes de marcar. Una marca de verificación indica que el último número está presente y marcado. La lectura fácil sigue disponible con cinco números por fila.

En horizontal la bola y los botones de premio quedan a un lado y los cartones al otro. En vertical la bola queda encima de los cartones. Las listas, los paneles de ajustes y los diálogos largos se pueden desplazar. Con una pantalla muy baja, texto ampliado o teclado abierto también puede ser necesario desplazar la zona de cartones.

La prueba node pruebas/movil.test.js comprueba el cálculo del espacio y el selector de cartones con medidas simuladas. Queda pendiente la inspección visual en dispositivos reales.

# Bingo Familiar 2.0
Extrae todo el ZIP. Para publicar la web conserva los archivos de la aplicación en la misma carpeta. Actualiza todos los dispositivos antes de crear sala.

## Campeonato familiar
1. En Jugar en familia, crea una sala y abre Campeonatos. Ponle nombre y elige 3, 5, 10 o 20 rondas. Se necesitan al menos dos jugadores conectados. Elige la modalidad de cada ronda en Ajustes.
2. Al terminar la primera ronda se guarda el campeonato en los navegadores que reciben el resultado. Una ronda anulada o de práctica no suma puntos. Cada victoria vale 3 y cada premio de línea 1. Gran final duplica los puntos, pero no se activa sola. Bola de oro puede sumar 1 punto adicional. En Equipos la clasificación permanente sigue siendo individual.
3. Para continuar otro día, crea otra sala con el dispositivo que tenga la clasificación más reciente. Desde Campeonatos abre el historial y pulsa Continuar en esta sala. Si has cambiado de dispositivo, importa antes una copia actualizada. Utiliza el mismo perfil para acumular puntos. Los participantes de la nueva sala verán los nombres y la clasificación anterior. Los saldos son propios de cada sala.
4. Si hay empate en puntos, gana quien tenga más victorias. Si siguen empatados comparten el título. Los campeonatos terminados quedan en Campeonatos en el menú.
5. Usa una única sala por campeonato en cada momento. El historial reside en cada navegador. No hay servidor central que combine dos campeonatos jugados simultáneamente. Haz copias al final de cada sesión.

## Multijugador
El anfitrión comprueba que cada canto recibido corresponda a la ronda y bola actuales. Si el aviso llega tarde, comprueba el cartón y vuelve a cantar si procede. La suplencia conserva la clasificación de la última copia recibida.
Las pruebas de campeonato se ejecutan con node pruebas/copa.test.js.

## Historial de versiones
# Bingo Familiar 1.8
Actualiza todos los dispositivos antes de abrir una sala.

- Al conectarte se recuperan resultados que falten de las últimas 100 rondas de la sala actual. Se solicitan hasta tres por intercambio mientras el anfitrión esté conectado y conserve esos resultados. Quienes entren en la sala, incluida la televisión, pueden recibir los nombres y resultados de esas rondas. No se envían partidas de otras salas ni de práctica mediante esta función.
- Desde Inicio, Liga y perfiles, Sincronizar y guardar copia, genera un QR del perfil activo en la versión web. Escanéalo en el otro móvil y confirma la importación. El QR contiene nombre e identificador. Compártelo solo con tu propio dispositivo. Selecciona después el perfil importado. Usa el archivo si has abierto el juego desde el disco.
- Guardar copia exporta un JSON con todos los perfiles locales e históricos de familia y práctica de ese navegador. Guarda ese archivo en un lugar privado. Para unir historiales, abre Leer copia en el segundo dispositivo, revisa el resumen e importa. Repite en sentido contrario para devolver al primero los datos que le faltaban.
- Importar conserva las rondas existentes. Un nombre repetido con otro identificador recibe un sufijo. Una copia de liga no restaura la partida en curso, los cartones ni el saldo. No existe una cuenta central ni sincronización en la nube.
- Pruebas mediante node pruebas/sincro.test.js.

# Bingo Familiar 1.7
Todos deben actualizar el juego antes de crear sala. Desde la sala o el Panel, quien lleva el bombo abre Bombo y relevo y elige una persona de confianza. La opción es voluntaria. El suplente debe dejar abierta su pantalla y comprobar en el Panel el mensaje de copia recibida. Solo esa persona recibe una copia de recuperación con los cartones, los saldos y el estado de la ronda. Las bolas futuras se excluyen.

Tras 15 segundos sin contacto, si sigue conectado al servicio, el suplente intenta ocupar el mismo código de sala. Solo toma el control si queda libre. Si lo consigue, la ronda se pausa en la última copia recibida. Se vuelve a sortear el orden de los números pendientes. Comprobad la última bola y pulsad Seguir. El anterior anfitrión puede volver desde su sesión guardada como jugador. El nuevo responsable debe elegir otro suplente.

El relevo necesita una copia reciente y conexión con el servidor. Los intentos automáticos caducan tras 60 segundos sin contacto. Si se desconectan ambos dispositivos, se suspende la pestaña, se pierde el último mensaje o el servidor retiene el código, puede no completarse o faltar algún cambio reciente. Salir de la sala voluntariamente la cierra. Para una salida prevista usa Pasar el bombo ahora.
Prueba de red simulada mediante node pruebas/relevo.test.js.

# Bingo Familiar 1.6
En el inicio o en el Panel de partida abre Lectura fácil y marca la primera opción. Se guarda en este navegador. Muestra un cartón grande, sin huecos, con las cinco cifras de cada fila en el orden original. En Exprés, el borde dorado señala los objetivos aunque las columnas se vean desplazadas.
Los botones numerados cambian de cartón. Un punto indica que quedan números sin marcar y una marca de verificación indica que el último número está presente y marcado. El aviso de premio permite ir al cartón correspondiente. Para reclamar hay que pulsar Línea, Doble línea o Bingo. En las modalidades automáticas el resultado lo determina el juego.
Se pueden desactivar por separado los avisos, la vibración, la voz lenta y la reducción de movimiento. La voz lenta solo se aplica cuando hay locución. La vibración depende del equipo y de los permisos del navegador. La pantalla de televisión conserva su formato.
Pruebas adicionales mediante node pruebas/acceso.test.js.

# Bingo Familiar 1.5
Selecciona Modalidad de juego en Ajustes o en la práctica. Todos los dispositivos deben cargar la misma versión antes de crear sala.

- Equipos. Reparto automático entre Azul y Rojo según cantidad de cartones. Cada línea da 1 punto al equipo y cada bingo 3 por ganador. El resultado colectivo es por ronda. Premios y liga siguen siendo individuales.
- Doble línea. Después de adjudicar la primera línea se habilita el canto de dos filas del mismo cartón. El importe reservado a línea se divide entre ambos premios. El bingo recibe las partes sin adjudicar.
- Bola de oro. Si el cartón ganador contiene el número especial, su titular gana 1 punto adicional de liga.
- Relámpago. Termina en la bola 30 y cuenta los aciertos del mejor cartón de cada persona, independientemente de las marcas manuales.
- Supervivencia. Cada 10 bolas se elimina a las personas con menos aciertos en su mejor cartón, excepto si todos empatan. Gana la última persona o se reparte el premio entre quienes sigan en juego en la bola 90.
- Gran final. Dobla los puntos de liga sin cambiar los importes. Se puede seleccionar para cualquier ronda.

Las dos modalidades de aciertos se resuelven automáticamente. Equipos y Supervivencia requieren al menos dos participantes. Pruebas adicionales con node pruebas/modos.test.js.

# Bingo Familiar 1.4
En el menú, Liga y perfiles permite crear y elegir el nombre que se usará en el siguiente acceso. Usa el mismo navegador y el mismo nombre para conservar la identidad. Cambiar de navegador, limpiar los datos o usar otro nombre genera un perfil distinto. La liga es local. Cada pantalla conserva los resultados que recibe, sin sincronización de históricos ni cuentas externas. Se recomienda usar siempre la misma tele o equipo para registrar la liga completa.
Tres puntos por bingo y uno por línea para cada ganador. Desempate por bingos. Semana desde el lunes, mes y año naturales. Práctica separada. Los trofeos se calculan para el periodo seleccionado. La ficha muestra las diez últimas rondas del periodo.
Actualiza todos los dispositivos antes de jugar. Pruebas adicionales mediante node pruebas/liga.test.js.

# Bingo Familiar 1.3
El anfitrión puede abrir Invitar · QR. En la tele se muestra el QR al conectar con la sala. Requiere una dirección HTTPS accesible desde los demás dispositivos. Al abrir el archivo local se comparte el código completo de 32 caracteres. El QR se crea sin enviar la dirección a otro servicio.
La clasificación de la tele muestra hasta seis personas por página y rota cada siete segundos. Al terminar, pulsa Ver cartones premiados y bolas para repasar los resultados.
Extrae todo el ZIP antes de abrir index.html. Para actualizar la web conserva juntos todos los archivos de la aplicación.

# Bingo Familiar 1.2
Elige Locutor en el menú, en práctica o en la sala. El anfitrión elige el estilo antes de empezar. En el Panel puedes ajustar la velocidad y los efectos de este aparato. Toca la bola grande para volver a escucharla, incluso en silencio. La voz depende de las voces instaladas en el navegador.
Actualiza todos los dispositivos antes de crear sala.

# Versión 1.1
Para jugar, extrae el ZIP y abre index.html. Para publicar, sube los archivos juntos y actualiza todas las pantallas antes de crear sala.
Los participantes desconectados al inicio descansan sin pagar. Si se corta la conexión del anfitrión, espera a recuperar la conexión y pulsa Seguir. Para cambiar el anfitrión usa Pasar el bombo antes de salir.
Para recuperar el saldo usa Volver a la sala en el mismo navegador. Salir expresamente y volver a entrar por nombre crea una ficha nueva.
Pruebas del motor con Node 22 desde la carpeta del juego mediante node pruebas/motor.test.js.

# Bingo Familiar

Bingo de 90 bolas para jugar en familia. Cada persona entra desde su móvil u ordenador con un código de sala.

## Jugar
1. Una persona pulsa **Jugar en familia** y **Crear sala**.
2. Comparte el enlace o el código completo de 32 caracteres (hasta 20 personas por sala).
3. Cada persona elige en su pantalla cuántos cartones juega, de 1 a 4. Puede cambiarlo antes de cada partida. También puede elegir hasta 6 números por cartón, pedirlos nuevos o quedarse con los mismos.
4. Quien creó la sala ajusta el ritmo, la modalidad y los premios, y empieza la partida cuando todos han dado su OK.

Quien crea la sala lleva el bombo: su pantalla debe seguir abierta. Puede pasárselo a otra persona desde la sala o desde el Panel, sin cortar la partida.

Para ver la partida en una tele o un ordenador, abre el juego allí, pulsa **Jugar en familia**, escribe el código y elige **Ver la sala en una tele**. Al pulsar **Cerrar por hoy** sale la clasificación de la noche. Si alguien pierde la conexión o recarga, vuelve a su sitio con los mismos cartones.

Cada pantalla puede tener su tema (Noche, Navidad, Nochevieja, Feria, Playa, Casino o Claro, con números más grandes): botón **Tema** en el menú, al entrar en una sala o en el Panel. Del 1 de diciembre al 7 de enero sale Navidad si no se ha elegido otro, y Nochevieja el 31 de diciembre y el 1 de enero.

## Reglas
Cuatro modalidades: clásico, exprés (una figura), del revés (gana el último en tachar) e intercambio (los cartones cambian de manos tras la línea).

En el clásico: cartones de 15 números (5 por fila), un premio de línea y otro de bingo por partida. Hay que cantar; si varias personas lo tienen, comparten el premio.

Bote acumulado (clásico e intercambio): un 10 % de cada partida se guarda para quien cante bingo en la bola límite o antes. El límite depende de los cartones en juego y sube una bola por cada partida sin ganador. Al cerrar por hoy, lo que quede se devuelve. Se cambia o se quita en Ajustes.

## Instalar
Abierto desde su página web, el menú ofrece instalarlo y queda con su icono en la pantalla de inicio. En iPhone: Safari → Compartir → «Añadir a pantalla de inicio».

## Publicar en GitHub Pages
Settings → Pages → Deploy from a branch → `main`, carpeta `/ (root)`.

## Archivos
- `motor.js`: reglas, sin pantalla ni red.
- `temas.js`: los dibujos de cada tema; sus colores están en `estilo.css`.
- `frases.js`: las frases de cada número y las que pueden soltar los jugadores; se puede editar a mano.
- `locutor.js`: guion de la presentación, los cantos y el cierre.
- red.js gestiona las salas MQTT, las confirmaciones y el relevo.
- `juego.js`, `estilo.css`: pantallas.
- `pruebas/`: `node pruebas/motor.test.js`.

Las tipografías Cinzel e Inter tienen licencia SIL Open Font License 1.1.
