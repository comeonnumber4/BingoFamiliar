// Frases de los números. Una línea por número: «número – frase». Si hay varias, separadas por « / », sale una al azar.
const Frases=[['El más pequeño'], ['El patito'], ['La E del revés'], ['La silla'], ['¡Choca esos cinco!'], ['El caracol'], ['El de la suerte'], ['El bizcocho'], ['El globo'], ['Un diez en bingo'], ['Las dos piernas'], ['Las doce campanadas'], ['Hoy da suerte'], ['San Valentín'], ['La niña bonita'], ['Dulces dieciséis'], ['El uno y el siete'], ['La mayoría de edad'], ['A un paso del veinte'], ['Dos decenas'], ['¡Blackjack!'], ['Los dos patitos'], ['El día del libro'], ['Nochebuena'], ['Navidad'], ['El patito y el caracol'], ['El pato con bastón'], ['Los inocentes'], ['Febrero de bisiesto'], ['Tres decenas'], ['Fin de año'], ['Los dientes de una sonrisa'], ['La edad de Cristo'], ['El prefijo de España'], ['Tres y cinco, ¡qué brinco!'], ['Seis por seis'], ['La temperatura del cuerpo'], ['¡Qué calor!'], ['A las puertas del cuarenta'], ['Las cuarenta'], ['La silla y el lápiz'], ['Seis por siete'], ['La silla y el tres'], ['Las dos sillas'], ['Tres cuartos de hora'], ['La silla y el caracol'], ['La silla y el bastón'], ['Dos días en horas'], ['Siete al cuadrado'], ['Medio siglo'], ['El área misteriosa'], ['Las semanas del año'], ['Cinco y tres, míralo otra vez'], ['Seis por nueve'], ['Los dos cincos'], ['Siete por ocho'], ['Cinco y siete, ¡menudo banquete!'], ['Dos minutos para la hora'], ['Un minuto para la hora'], ['Una hora en minutos'], ['Una hora y un minuto'], ['El caracol y el pato'], ['Siete por nueve'], ['Las casillas del ajedrez'], ['El de la jubilación'], ['Las dos cerezas'], ['¡Seis y siete!'], ['El caracol y el bizcocho'], ['Arriba y abajo'], ['Siete decenas'], ['El bastón y el lápiz'], ['Tres días en horas'], ['El bastón y el tres'], ['El bastón y la silla'], ['Tres cuartos de cien'], ['El bastón y el caracol'], ['Las dos banderas'], ['El bastón y el ocho'], ['El vecino del ochenta'], ['La vuelta al mundo'], ['Nueve por nueve'], ['El ocho y el pato'], ['El ocho y el tres'], ['Siete docenas'], ['El ocho y la mano'], ['El ocho y el caracol'], ['El ocho y el bastón'], ['Las teclas del piano'], ['El penúltimo del bombo'], ['El abuelo']];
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
