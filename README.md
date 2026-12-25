# Bingo Familiar

Bingo de 90 bolas para jugar en familia. Cada persona entra desde su móvil u ordenador con un código de sala.

## Jugar
1. Una persona pulsa **Jugar en familia** y **Crear sala**.
2. Comparte el enlace o el código de cinco cifras (hasta 20 personas por sala).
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
- `red.js`: salas. Usa el servidor público de PeerJS (`0.peerjs.com`) para reenviar los mensajes. Con `?senal=wss://tu-servidor` se puede usar otro.
- `juego.js`, `estilo.css`: pantallas.
- `pruebas/`: `node --test pruebas/*.test.js`.

Las tipografías Cinzel e Inter tienen licencia SIL Open Font License 1.1.
