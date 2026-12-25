// Frases de los números. Una línea por número: «número – frase». Si hay varias, separadas por « / », sale una al azar.
// Los números que no están se cantan sin frase.
const Frases=Array.from({length:90},()=>[]);
for(const l of `1 – El más pequeño
2 – El patito
3 – El revés de la E
4 – La silla
5 – Por el culo te la hinco / ¡Choca esos cinco!
7 – El de la suerte
8 – El bizcocho
10 – El de Maradona
11 – Las dos piernas
13 – El de la mala suerte
15 – La niña bonita
18 – La mayoría de edad
20 – ¿Adónde?
22 – Los dos patitos
25 – Navidad
30 – La edad de Cristo menos tres
33 – La edad de Cristo
44 – Las dos sillas
55 – Los dos cincos
60 – La jubilación anticipada
66 – Las dos cerezas
67 – Six! Seven!
69 – Arriba y abajo / El erótico
77 – Las dos banderas
86 – La mierda
88 – Las dos gordas
90 – El abuelo`.split('\n')){const [,n,t]=l.match(/^(\d+) – (.+)$/)||[];if(n>0&&n<91)Frases[n-1]=t.split(' / ')}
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
