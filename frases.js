// Frases de cada número. Si hay varias, separadas por « / », sale una al azar. La línea 1 es el número 1.
const Frases=`El palito / El primero / El más pequeño
El patito
La oreja / El tres, al revés / El revés de la E
La sillita / La silla
Choca esos cinco / ¡Cinco! / Por el culo te la hinco
Media docena / La pera
La pipa / El siete, cohete / El siete de bastos / El de la suerte
El bizcocho / Pinocho
La luna / El que se mueve
¡Diez de diez! / El debut / La bola diez / El de Maradona
Los dos palitos / Las banderillas / Las dos piernas
Una docena / Las campanadas / ¡El que siempre sale!
El trece, que no crece / ¡Lagarto, lagarto! / El de la mala suerte
San Valentín / El catorce
La niña bonita
Dulce dieciséis
El diecisiete, un buen cohete / La desgracia
La mayoría de edad
El diecinueve, que nadie lo mueve
Una veintena / ¡Qué fiesta! / La fiesta / ¿Adónde?
Veintiuno, el tuno / Veintiuno, blackjack
Los dos patitos
El veintitrés, ¡otra vez! / El golpe / ¡Tejero!
Nochebuena
¡Navidad!
El veintiséis, ya lo ves / El veintiséis, que no ves
El veintisiete, ¡qué suerte! / La generación
El veintiocho, el bizcocho
El veintinueve, se mueve
La treintena / ¡Treinta! / Los treinta / La edad de Cristo menos tres
Fin de mes
El treinta y dos, ¡adiós!
El treinta y tres, ¡qué estrés! / La edad de Cristo
El treinta y cuatro, al teatro
El treinta y cinco, ¡qué brinco!
El treinta y seis, ya lo ves / El treinta y seis, la República
El treinta y siete, ¡qué cohete! / El treinta y siete, qué paquete
El treinta y ocho, qué bizcocho
El treinta y nueve, se mueve
El cuarenta de mayo / ¡Cuarenta! / La cuarentena
El cuarenta y uno, el tuno
La respuesta a todo
El cuarenta y tres, al revés
Los dos patos / Las dos sillitas / Las dos sillas
El cuarenta y cinco, ¡qué brinco! / Medio siglo menos cinco / El cuarenta y cinco
El cuarenta y seis, ya lo ves
El cuarenta y siete, el billete
El cuarenta y ocho, el bizcocho
El cuarenta y nueve, se mueve
Medio siglo / La mitad
El cincuenta y uno, el tuno
Las semanas del año
El cincuenta y tres, ¡qué estrés!
El cincuenta y cuatro, al teatro
Los gemelos / Los dos cincos
El cincuenta y seis, ya lo ves
El cincuenta y siete, el cohete
El cincuenta y ocho, el bizcocho
El cincuenta y nueve, se mueve
Sesenta, la que no se sienta / La jubilación anticipada
El sesenta y uno, el tuno
El sesenta y dos, ¡adiós!
El sesenta y tres, al revés
El sesenta y cuatro, al teatro
Edad de jubilación
Las dos pipas / Los dos seises / Las dos cerezas
El sesenta y siete, el billete
El sesenta y ocho, el bizcocho
¡Arriba y abajo! / El más bonito
Setenta, la cuenta
El setenta y uno, el tuno
El setenta y dos, ¡adiós!
El setenta y tres, al revés
El setenta y cuatro, al teatro
Bodas de diamante
El setenta y seis, ya lo ves
Las dos banderillas / Los dos sietes / Las dos banderas
El setenta y ocho, el bizcocho
El setenta y nueve, se mueve
Ochenta, la vieja cuenta
El ochenta y uno, el tuno
El ochenta y dos, ¡adiós!
El ochenta y tres, al revés
El ochenta y cuatro, al teatro
El ochenta y cinco, ¡qué brinco!
El ochenta y seis, ya lo ves / La mierda
El ochenta y siete, el cohete
Las gafas / Los dos bizcochos / Las dos calabazas / Los anteojos / Las dos gordas
El ochenta y nueve, se mueve
El abuelo / ¡El último!`.split('\n').map(l=>l.split(' / '));
// Lo que puede soltar cada jugador durante la partida, una frase por línea (hasta 36)
const Dichos=`¡Ese lo tengo!
¡Me falta uno!
¡Estoy a uno de línea!
¡Estoy a uno de bingo!
¡Ahora sale el que me faltaba!
¡No me sale ni uno!
¡Por arriba no tengo nada!
¡Ese ya ha salido!
¡Ese lo tenía en el cartón anterior!
¡No corras, que no me da tiempo!
¡Repite el último!
¡Remueve bien las bolas!
¡Cambia de mano!
¡Que alguien le dé cuerda al bombo!
¡Los míos se han quedado en la bolsa!
¡Este cartón está maldito!
¡Me han dado un cartón de otro bingo!
¡Qué mala suerte tengo!
¡Siempre le toca al mismo!`.split('\n');
if(typeof module!=='undefined')module.exports=Object.assign(Frases,{Dichos});
