# Bingo Familiar

Bingo de 90 bolas para jugar en familia. Cada persona entra desde su móvil u ordenador con un código de sala.

## Jugar
1. Una persona pulsa **Jugar en familia** y **Crear sala**.
2. Comparte el enlace o el código de cinco cifras (hasta 20 personas por sala).
3. Elige cartones, ritmo y forma de marcar, y empieza la partida.

Quien crea la sala lleva el bombo: su pantalla debe seguir abierta. Si alguien pierde la conexión o recarga, vuelve a su sitio con los mismos cartones.

## Reglas
Cuatro modalidades: clásico, exprés (una figura), del revés (gana el último en tachar) e intercambio (los cartones cambian de manos tras la línea).

En el clásico: cartones de 15 números (5 por fila), un premio de línea y otro de bingo por partida. Hay que cantar; si varias personas lo tienen, comparten el premio.

## Instalar
Abierto desde su página web, el menú ofrece instalarlo y queda con su icono en la pantalla de inicio. En iPhone: Safari → Compartir → «Añadir a pantalla de inicio».

## Publicar en GitHub Pages
Settings → Pages → Deploy from a branch → `main`, carpeta `/ (root)`.

## Archivos
- `motor.js`: reglas, sin pantalla ni red.
- `frases.js`: la frase de cada número; se puede editar a mano.
- `locutor.js`: guion de la presentación, los cantos y el cierre.
- `red.js`: salas. Usa el servidor público de PeerJS (`0.peerjs.com`) para reenviar los mensajes. Con `?senal=wss://tu-servidor` se puede usar otro.
- `juego.js`, `estilo.css`: pantallas.
- `pruebas/`: `node --test pruebas/*.test.js`.

Las tipografías Cinzel e Inter tienen licencia SIL Open Font License 1.1.
