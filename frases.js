// Frases de cada número. Si hay varias, separadas por « / », sale una al azar. La línea 1 es el número 1.
// Las que empiezan por * son picantes: solo salen si quien crea la sala lo elige.
const Frases=`El palito / El primero
El patito
La oreja / El tres, al revés
La sillita
Choca esos cinco / ¡Cinco! / *Por el piiiiiii te la piiiiiii
Media docena / La pera
La pipa / El siete, cohete / El siete de bastos
El bizcocho / Pinocho
La luna / El que se mueve
¡Diez de diez! / El debut / La bola diez
Los dos palitos / Las banderillas
Una docena / Las campanadas / ¡El que siempre sale!
El trece, que no crece / *¡Lagarto, lagarto! / *Mala suerte
San Valentín / El catorce
La niña bonita
Dulce dieciséis
El diecisiete, un buen cohete / *La desgracia
Mayoría de edad
El diecinueve, que nadie lo mueve
Una veintena / ¡Qué fiesta! / La fiesta
Veintiuno, el tuno / Veintiuno, blackjack
Los dos patitos
El veintitrés, ¡otra vez! / *El golpe / *¡Tejero!
Nochebuena
¡Navidad!
El veintiséis, ya lo ves / El veintiséis, que no ves
El veintisiete, ¡qué suerte! / La generación
El veintiocho, el bizcocho
El veintinueve, se mueve
La treintena / ¡Treinta! / Los treinta
Fin de mes
El treinta y dos, ¡adiós!
El treinta y tres, ¡qué estrés! / La edad de Cristo
El treinta y cuatro, al teatro
El treinta y cinco, ¡qué brinco!
El treinta y seis, ya lo ves / *El treinta y seis, la República
El treinta y siete, ¡qué cohete! / *El treinta y siete, qué paquete
El treinta y ocho, qué bizcocho
El treinta y nueve, se mueve
El cuarenta de mayo / ¡Cuarenta! / La cuarentena
El cuarenta y uno, el tuno
La respuesta a todo
El cuarenta y tres, al revés
Los dos patos / Las dos sillitas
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
Los gemelos / Dos cincos
El cincuenta y seis, ya lo ves
El cincuenta y siete, el cohete
El cincuenta y ocho, el bizcocho
El cincuenta y nueve, se mueve
Sesenta, la que no se sienta
El sesenta y uno, el tuno
El sesenta y dos, ¡adiós!
El sesenta y tres, al revés
El sesenta y cuatro, al teatro
Edad de jubilación
Las dos pipas / Los dos seises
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
Las dos banderillas / Los dos sietes
El setenta y ocho, el bizcocho
El setenta y nueve, se mueve
Ochenta, la vieja cuenta
El ochenta y uno, el tuno
El ochenta y dos, ¡adiós!
El ochenta y tres, al revés
El ochenta y cuatro, al teatro
El ochenta y cinco, ¡qué brinco!
El ochenta y seis, ya lo ves
El ochenta y siete, el cohete
Las gafas / Los dos bizcochos / Las dos calabazas / Los anteojos
El ochenta y nueve, se mueve
El abuelo / ¡El último!`.split('\n').map(l=>l.split(' / '));
if(typeof module!=='undefined')module.exports=Frases;
