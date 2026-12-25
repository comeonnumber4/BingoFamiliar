// Guion del locutor.
const Locutor={
 // Primera partida de la sala
 inicio:[
  '¡Muy buenas y bienvenidos a la mesa más disputada de la tarde! Cartones a la vista, fichas listas y prohibido mirar el cartón del vecino con cara de sospecha. Recordad: la primera bola siempre calienta motores, y el que cante premio tiene que hacerlo con ganas. ¿Todos listos? Pues… ¡arrancamos!',
  'Afilen los lápices y calienten los dedos: hoy el premio es la gloria, el postre y el título de campeón de la casa. ¡Primera bola en camino!'],
 // Partidas siguientes, por turno para que no se repitan seguidas
 previa:[
  '¡Hagan juego, señores! Aquí no se devuelve el dinero ni se admiten reclamaciones al árbitro.',
  '¡Atención, cazadores de números! El que cante bingo primero se lleva la gloria (y el postre).',
  'Recordad que el «¡bingo!» se grita, no se susurra con timidez.',
  'Afilen los lápices y calienten las muñecas, que hoy los cartones van a sudar.',
  'Si se os cae una ficha, no vale inventarse el número que faltaba.',
  'Si vais a hacer trampas, hacedlo con estilo para que no se note en la foto.',
  'Quien no tenga cartón que se vaya preparando para hacer el café de la siguiente ronda.',
  'Vamos a calentar motores: si sale el 90, todos saludamos al abuelo.',
  'Prometo cantar claro, salvo cuando me dé la risa.',
  'Hoy la suerte está repartida... pero a unos les ha tocado más que a otros.',
  '¡Oído al parche, que empieza el bingo!',
  '¡Que la suerte os acompañe!',
  '¡Bola que sale, bola que vale!',
  '¡Señoras y señores, hagan sus rezos!',
  '¡Silencio, que aquí se está jugando el futuro!',
  '¡La suerte está echada y el bombo en marcha!'],
 // Cuando a alguien le falta un número para el bingo, en la mitad de los avisos
 tension:['¡Atención, que hay gente a falta de una!','¡Se masca la tensión!','¡Vamos para bingo!'],
 // Lo primero que se oye cuando alguien canta línea o bingo. La voz lo dice de un tirón, a esta velocidad (1 es lo normal)
 canto:'¡Ain, ain, ain!',prisa:1.6,
 revisa:{
  linea:'¡Alto el bombo! Tenemos línea cantada. Un momento de silencio dramático mientras revisamos esos números…',
  bingo:'¡Y se acabó el suspense! ¡Tenemos BINGO! Que levante la mano el ganador para la revisión oficial…',
  bingo2:'¡Tenemos bingo, no borren los cartones!',
  var:'¡Cuidado, que aquí hay VAR! Comprobamos la última bola antes de celebrar…'},
 falsa:'¡Falsa alarma, seguimos jugando!',
 confirma:{
  linea:'Línea válida y aplauso para el valiente. Guardamos el momento, pero la partida sigue viva: ¡a por el cartón entero!',
  bingo:'¡Cartón cantado y revisado! Enhorabuena al campeón de esta ronda. Los demás, no os preocupéis: la revancha está a un bombo de distancia.'},
 cierre:'Y con este último cartón cerramos el chiringuito por hoy. Gracias a todos por la deportividad, por las risas y por no discutir demasiado con el árbitro. Recogemos fichas, repartimos premios y, si alguien quiere la revancha, ya sabe dónde está el bombo.',
 // Lo que se tarda en leer un texto en voz alta, en milisegundos
 dura:t=>600+t.length*72+(t.match(/[.!?…]+(\s|$)/g)||[]).length*300,
 // n: turno de la frase. La primera partida usa la bienvenida
 antes(ronda,n){const l=ronda===1?this.inicio:this.previa;return l[n%l.length]},
 // n: turno más bola, igual en todas las pantallas
 anima(n){return n%2?'':this.tension[n/2%this.tension.length]}};
if(typeof module!=='undefined')module.exports=Locutor;
