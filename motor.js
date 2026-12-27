// Reglas del bingo español de 90 bolas. Sin pantalla ni red: solo estado y normas.
const Motor=(()=>{
const COLORES=8,CADA=3,MAX=20,ESPERA=8000,FALSA=3500;
// Azar sin sesgo a partir del generador criptográfico del navegador
const azar=n=>{const t=2**32-2**32%n,b=new Uint32Array(1);do crypto.getRandomValues(b);while(b[0]>=t);return b[0]%n};
const baraja=l=>{for(let i=l.length-1;i>0;i--){const j=azar(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
// Columna 0: 1-9, columna 1: 10-19 … columna 8: 80-90
const decena=c=>c===0?[1,9]:c===8?[80,90]:[c*10,c*10+9];
const columna=n=>n===90?8:n/10|0;

// Números pedidos para un cartón: hasta 6, no más de 3 de la misma decena y solo una decena con 3.
// Con esos topes siempre se puede completar un cartón válido, sea cual sea la modalidad
const PEDIR=6,porColumna=l=>Array.from({length:9},(_,c)=>l.filter(n=>columna(n)===c));
const vale=l=>Array.isArray(l)&&l.length<=PEDIR&&new Set(l).size===l.length&&l.every(n=>Number.isInteger(n)&&n>0&&n<91)&&(c=>c.every(x=>x.length<4)&&c.filter(x=>x.length===3).length<2)(porColumna(l));

// Un cartón son 27 casillas (3 filas de 9): 15 números, 5 por fila, de 1 a 3 por columna. 0 = hueco
// unaDeTres: exactamente una columna con tres números, para que la figura «columna» sea igual de difícil para todos
// fijos: números que ha pedido la persona; el resto sale al azar
function carton(unaDeTres=false,fijos=[]){
 const mios=porColumna(fijos);
 for(;;){
  const cuenta=mios.map(l=>Math.max(1,l.length));for(let k=cuenta.reduce((a,b)=>a+b,0);k<15;){const c=azar(9);if(cuenta[c]<3){cuenta[c]++;k++}}
  if(unaDeTres&&cuenta.filter(n=>n===3).length!==1)continue;
  const filas=cuenta.map(n=>baraja([0,1,2]).slice(0,n).sort());
  if([0,1,2].some(f=>filas.filter(x=>x.includes(f)).length!==5))continue;
  const r=Array(27).fill(0);
  filas.forEach((fs,c)=>{const [a,z]=decena(c),ns=[...mios[c],...baraja(Array.from({length:z-a+1},(_,i)=>a+i).filter(n=>!mios[c].includes(n)))].slice(0,fs.length).sort((x,y)=>x-y);fs.forEach((f,i)=>r[f*9+c]=ns[i])});
  return r}}
const numeros=c=>c.filter(Boolean),fila=(c,f)=>c.slice(f*9,f*9+9).filter(Boolean);
const bolas=S=>S.orden.slice(0,S.n);
// Modalidades. En exprés y del revés hay un solo premio, sin línea
const FIGURAS=['esquinas','x','fila','columna'],conLinea=S=>!['expres','reves','supervivencia','flash'].includes(S.ops.modo);
// Números que hay que completar para cada figura; la fila vale cualquiera de las tres
function metas(c,figura){const [a,b,d]=[0,1,2].map(f=>fila(c,f)),esq=[a[0],a[4],d[0],d[4]];
 return figura==='esquinas'?[esq]:figura==='x'?[[...esq,b[2]]]:figura==='fila'?[a,b,d]
  :figura==='columna'?[...Array(9).keys()].map(k=>[c[k],c[k+9],c[k+18]]).filter(l=>l.every(Boolean)):[numeros(c)]}
// Devuelve el cartón premiado y la fila, o null
function premio(cartones,salidas,tipo,figura){const s=new Set(salidas);
 for(const c of cartones){
  if(tipo==='doble'){if([0,1,2].filter(f=>fila(c,f).every(n=>s.has(n))).length>=2)return{c};continue}if(tipo==='bingo'){if(metas(c,figura).some(l=>l.every(n=>s.has(n))))return{c}}
  else for(let f=0;f<3;f++)if(fila(c,f).every(n=>s.has(n)))return{c,f}}
 return null}

// Premios en céntimos. La línea se redondea a 50 céntimos si no se aleja más de un 5 % del bote de lo que toca,
// y si no a 10, 5 o 1. El resto es para el bingo, así que siempre se reparte todo
const redondea=(total,pct)=>{const ideal=total*pct/100;for(const paso of [50,10,5,1]){const l=Math.round(ideal/paso)*paso;if(paso===1||(l>0&&l<total&&Math.abs(l-ideal)<=total*.05))return l}};
// guarda: porcentaje que se aparta del bingo para el bote acumulado
function reparte(precio,cartones,pct=25,guarda=0){const total=precio*cartones;if(!total)return null;const linea=redondea(total,pct),hucha=guarda?redondea(total,guarda):0;return{total,linea,bingo:total-linea-hucha,...(hucha?{hucha}:{})}}
// Bote acumulado: se lo lleva quien cante bingo en esta bola o antes. Con c cartones en juego la probabilidad ronda
// una de cada cinco partidas, y el límite sube una bola por cada partida seguida en que nadie se lo lleva
const limite=(c,racha=0)=>{for(let n=15;;n++){let p=1;for(let i=0;i<15;i++)p*=(n-i)/(90-i);if(1-(1-p)**c>=.2)return Math.min(90,n+racha)}};
const acumulado=S=>S.bote?.limite&&S.n<=S.bote.limite?(S.hucha||0)+S.bote.hucha:0;
// Lo que vale un premio: si nadie cantó línea, se suma al bingo
const valor=(S,tipo)=>!S.bote?0:tipo==='linea'?S.bote.linea:tipo==='doble'?S.bote.doble:S.bote.bingo+(S.linea?0:S.bote.linea)+(S.doble?0:S.bote.doble||0);
// Entre varios ganadores, los céntimos sueltos son para quien cantó antes
const partes=(v,n)=>Array.from({length:n},(_,i)=>Math.floor(v/n)+(i<v%n?1:0));
function cuentas(S){if(!S.bote)return;for(const j of S.jug)j.saldo=(j.saldo||0)-S.bote.precio*(j.paga??j.cartones.length);
 for(const t of ['linea','doble','bingo'])if(S[t])partes(valor(S,t),S[t].length).forEach((v,i)=>{S[t][i].gana=v;const j=jugador(S,S[t][i].pid);if(j)j.saldo+=v});
 if(!S.bote.hucha)return;const van=S.jug.reduce((t,j)=>t+(j.paga||0),0),cae=acumulado(S);S.hucha=(S.hucha||0)+S.bote.hucha;
 for(const j of S.jug)j.puesto=(j.puesto||0)+S.bote.hucha*(j.paga||0)/van;
 if(!cae){S.racha=(S.racha||0)+1;return}
 partes(cae,S.bingo.length).forEach((v,i)=>{S.bingo[i].extra=v;const j=jugador(S,S.bingo[i].pid);if(j)j.saldo+=v});S.hucha=S.racha=0;S.bote.cae=cae;for(const j of [...S.jug,...S.idos||[]])j.puesto=0}
// Al cerrar por hoy, lo que quede en el bote acumulado vuelve a cada persona según lo que puso
function devuelve(S){const h=S.hucha||0,l=[...S.jug,...S.idos||[]].filter(j=>j.puesto),t=l.reduce((a,j)=>a+j.puesto,0);S.devuelto=0;if(!h||!t)return;
 const v=l.map(j=>Math.floor(h*j.puesto/t+1e-9));let resto=h-v.reduce((a,b)=>a+b,0);l.forEach((j,i)=>{j.saldo=(j.saldo||0)+v[i]+(resto-->0?1:0);j.puesto=0});S.devuelto=h;S.hucha=S.racha=0}
// Quien se va con cuentas pendientes se apunta aparte, y las recupera si vuelve desde su sesión original
const baja=(S,l)=>{for(const j of l)if((j.saldo||j.puesto||j.est?.partidas)&&!j.bot)(S.idos||=[]).push({pid:j.pid,nombre:j.nombre,color:j.color,est:j.est,saldo:j.saldo,puesto:j.puesto||0,lineas:j.lineas,bingos:j.bingos});S.jug=S.jug.filter(j=>!l.includes(j))};
// c: cartones en juego entre todos
const bote=(ops,c,racha)=>{const p=ops.precio||0;if(conLinea({ops})){const r=reparte(p,c,ops.pct,ops.hucha);if(r&&ops.modo==='doble'){r.doble=Math.floor(r.linea/2);r.linea-=r.doble}return r?.hucha?{...r,limite:limite(c,racha)}:r}return p*c?{total:p*c,linea:0,bingo:p*c}:null};
const sala=ops=>({fase:'sala',ronda:0,ops:{cartones:2,ritmo:5,marcado:'mano',modo:'clasico',figura:'sorpresa',cambio:'derecha',precio:20,pct:25,...ops},jug:[],orden:[],n:0,pausa:false,linea:null,bingo:null,canto:null,cantos:0,bote:null,idos:[]});
const jugador=(S,pid)=>S.jug.find(j=>j.pid===pid);
// Cada persona elige de 1 a 4 cartones para la siguiente partida; quien no elige juega con los que marque la sala
const cuantos=(S,j)=>j.quiere||S.ops.cartones,todos=S=>S.jug.reduce((t,j)=>t+cuantos(S,j),0);
function elige(S,pid,n){const j=jugador(S,pid);if(!j||![1,2,3,4].includes(n)||j.quiere===n)return false;j.quiere=n;return true}
// Cartones de la siguiente partida: nuevos al azar, los mismos que se acaban de jugar o nuevos con los números pedidos
const suyos=j=>j.cartones.length?j.cartones:j.previos||[],unaTres=c=>metas(c,'columna').length===1;
function trae(S,pid,m,nums){const j=jugador(S,pid);if(!j||!['azar','mismos','numeros'].includes(m)||(m==='mismos'&&!suyos(j).length))return false;
 if(m==='numeros'){if(!Array.isArray(nums)||nums.length>4||!nums.every(vale))return false;j.nums=nums.map(l=>[...l].sort((a,b)=>a-b));if(!j.nums.some(l=>l.length))m='azar'}j.trae=m;return true}
const limpia=t=>String(t??'').replace(/\s+/g,' ').trim().slice(0,16)||'Jugador';
function entra(S,pid,nombre,bot=false){
 let j=jugador(S,pid);if(j){j.fuera=false;return j}
 if(S.jug.length>=MAX)return null;
 const base=limpia(nombre);let n=base,i=2;while([...S.jug,...S.idos||[]].some(x=>x.pid!==pid&&x.nombre.toLowerCase()===n.toLowerCase()))n=base.slice(0,13)+' '+i++;
 const usados=S.jug.map(x=>x.color),libre=[...Array(COLORES).keys()].find(c=>!usados.includes(c));
 j={pid,nombre:n,color:libre??S.jug.length%COLORES,lineas:0,bingos:0,cartones:[],falla:-1,bot,fuera:false,saldo:0};const d=S.idos?.findIndex(x=>x.pid===pid)??-1;if(d>=0)Object.assign(j,S.idos.splice(d,1)[0],{color:j.color});S.jug.push(j);return j}
// En mitad de una partida se conserva la ficha del jugador, marcada como fuera
function sale(S,pid){const j=jugador(S,pid);if(!j)return;if(S.fase==='sala'||!j.cartones.length)baja(S,[j]);else{j.fuera=true;reves(S)}}
const activo=(j,con)=>!j.fuera&&(j.bot||con(j.pid));
function empieza(S,con=()=>true){
 for(const j of S.jug){
  j.descansa=!activo(j,con);
  j.antesRonda={lineas:j.lineas,est:j.est?{...j.est}:null};
 }
 baja(S,S.jug.filter(j=>j.fuera));const vistos=new Set(),quedan=S.jug.map(j=>!j.descansa&&j.trae==='mismos'?suyos(j).slice(0,cuantos(S,j)):[]);
 // La figura «columna» exige una sola columna de tres: la sorpresa la evita si alguien conserva un cartón que no la tiene
 const figuras=quedan.flat().every(unaTres)?FIGURAS:FIGURAS.filter(f=>f!=='columna');
 S.figura=S.ops.modo==='expres'?(FIGURAS.includes(S.ops.figura)?S.ops.figura:figuras[azar(figuras.length)]):null;S.cambio=S.previa=null;S.avisos||=0;S.turno??=azar(1000);S.turno++;
 if(S.figura==='columna')quedan.forEach((l,i)=>quedan[i]=l.filter(unaTres));for(const c of quedan.flat())vistos.add(c.join());
 for(const [i,j] of S.jug.entries()){j.falla=-1;j.am={};j.out=0;j.previos=suyos(j);j.cartones=Array.from({length:j.descansa?0:cuantos(S,j)},(_,k)=>{let c=quedan[i][k];if(c)return c;do c=carton(S.figura==='columna',j.trae==='numeros'?j.nums?.[k]:[]);while(vistos.has(c.join()));vistos.add(c.join());return c});j.paga=j.cartones.length}
 S.doble=null;S.oro=S.ops.modo==='oro'?azar(90)+1:0;
 const grupos=[0,0];for(const j of S.jug){j.puntos=0;j.equipo=null}
 if(S.ops.modo==='equipos')for(const j of S.jug.filter(j=>j.paga).sort((a,b)=>b.paga-a.paga)){
  j.equipo=grupos[0]<=grupos[1]?0:1;grupos[j.equipo]+=j.paga
 }
 S.resultadoLiga=null;S.idRonda=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('');S.orden=baraja(Array.from({length:90},(_,i)=>i+1));S.n=0;S.ronda++;S.fase='juego';S.pausa=false;S.linea=S.bingo=S.canto=S.amarre=null;sinOk(S);
 const r=bote(S.ops,S.jug.reduce((n,j)=>n+j.paga,0),S.racha);S.bote=r&&{...r,precio:S.ops.precio}}
// Los números con frase la dicen al azar, más o menos una de cada tres veces. Lo decide el bombo para que todos vean y oigan lo mismo
function saca(S,ahora=Date.now()){if(S.fase!=='juego'||S.canto||S.n>=90)return 0;S.dicho=azar(CADA)?-1:azar(60);const b=S.orden[S.n++];if(competicion(S))corte(S,ahora);else{amarra(S);reves(S,ahora)}return b}
const competicion=S=>['supervivencia','flash'].includes(S.ops.modo);
function corte(S,t){
 S.amarre={n:S.n,l:[]};
 const l=S.jug.filter(j=>j.cartones.length&&!j.out&&!j.fuera),s=bolas(S);
 const mejor=j=>j.cartones.reduce((a,b)=>faltan([a],s,'bingo')<=faltan([b],s,'bingo')?a:b);
 for(const j of l)j.puntos=15-faltan(j.cartones,s,'bingo');
 if(!l.length)return;
 let ganan;
 if(S.ops.modo==='flash'){
  if(S.n<30)return;
  ganan=l.filter(j=>j.puntos===Math.max(...l.map(x=>x.puntos)))
 }else{
  if(S.n%10)return;
  const min=Math.min(...l.map(j=>j.puntos));
  if(l.some(j=>j.puntos>min))for(const j of l)if(j.puntos===min)j.out=S.n;
  ganan=l.filter(j=>!j.out);if(ganan.length>1&&S.n<90)return
 }
 S.canto={id:++S.cantos,tipo:'bingo',ok:true,gana:ganan.map(j=>({pid:j.pid,c:mejor(j)})),hasta:t+5000,dura:5000}
}
// Números que faltan en la fila (línea) o el cartón (bingo) más avanzado
const faltan=(cartones,salidas,tipo,figura)=>{const s=new Set(salidas),f=l=>l.filter(n=>!s.has(n)).length;return Math.min(...cartones.flatMap(c=>tipo==='bingo'?metas(c,figura).map(f):[0,1,2].map(i=>f(fila(c,i)))))};
// «¡Amarrao!»: a quién le falta uno desde esta bola. Se avisa una vez por jugador y premio
function amarra(S){const l=[];
 if(S.ops.modo==='reves')for(const j of S.jug){if(j.fuera||j.out||!j.cartones.length)continue;const v=vivos(S,j);if(!v){j.out=S.n;l.push({pid:j.pid,tipo:'fuera'})}else if(v===1&&!j.am?.vivo){(j.am||={}).vivo=true;l.push({pid:j.pid,tipo:'vivo'})}}
 else for(const j of S.jug)if(j.cartones.length&&!j.fuera)for(const t of conLinea(S)?['linea','bingo']:['bingo'])if(!S[t]&&!j.am?.[t]&&faltan(j.cartones,bolas(S),t,S.figura)===1){(j.am||={})[t]=true;l.push({pid:j.pid,tipo:t})}S.amarre={n:S.n,l}}
// Del revés: gana quien se queda solo con números vivos, o quienes terminan a la vez si no queda nadie
const vivos=(S,j)=>{const s=new Set(bolas(S));return j.cartones.reduce((t,c)=>t+numeros(c).filter(n=>!s.has(n)).length,0)};
function reves(S,ahora=Date.now()){
 if(S.ops.modo!=='reves'||S.fase!=='juego'||S.canto)return;
 const todos=S.jug.filter(j=>j.cartones.length),en=todos.filter(j=>!j.fuera&&!j.out);
 let g=en.length===1&&todos.length>1?en:null;if(!en.length){const u=Math.max(...todos.filter(j=>!j.fuera).map(j=>j.out));g=todos.filter(j=>!j.fuera&&j.out===u)}
 if(g?.length)S.canto={id:++S.cantos,tipo:'bingo',ok:true,gana:g.map(j=>({pid:j.pid,c:j.cartones.find(c=>faltan([c],bolas(S),'bingo'))||j.cartones[0]})),hasta:ahora+4000,dura:4000}}
// Intercambio: tras la línea, los cartones pasan a la persona siguiente o se cruzan entre dos al azar.
// Si no todos llevan los mismos, se cambian tantos como tenga quien menos, para que nadie pierda cartones que ha pagado
function cruza(S){const l=S.jug.filter(j=>j.cartones.length&&!j.fuera);if(l.length<2)return;
 const van=S.ops.cambio==='azar'?baraja([...l]).slice(0,2):l,c=van.map(j=>j.cartones),m=Math.min(...c.map(x=>x.length));S.cambio={id:++S.avisos,n:c.some(x=>x.length>m)?m:0,l:[]};
 van.forEach((j,i)=>{const k=(i+van.length-1)%van.length;j.cartones=S.cambio.n?[...c[k].slice(0,m),...c[i].slice(m)]:c[k];(j.am||={}).bingo=false;S.cambio.l.push({pid:j.pid,de:van[k].pid})})}
const tipos=S=>competicion(S)||S.ops.modo==='reves'?[]:conLinea(S)?[S.ops.modo==='doble'&&S.linea?'doble':'linea','bingo']:['bingo'];
const tiene=(S,pid,tipo)=>{if(!tipos(S).includes(tipo))return null;const j=jugador(S,pid);return j&&!j.fuera&&S.ops.modo!=='reves'&&(tipo==='bingo'||conLinea(S))?premio(j.cartones,bolas(S),tipo,S.figura):null};
// Cantar para el juego. Si es bueno se abre un plazo para que cante quien también lo tenga
function canta(S,pid,tipo,ahora){
 const j=jugador(S,pid),k=S.canto;
 if(S.fase!=='juego'||!j||j.fuera||!j.cartones.length||S.ops.modo==='reves'||!tipos(S).includes(tipo)||S[tipo])return false;
 if(j.falla===S.n&&S.n<90)return false;const p=premio(j.cartones,bolas(S),tipo,S.figura);
 if(k?.ok){if(k.tipo!==tipo||!p||k.gana.some(g=>g.pid===pid))return false;k.gana.push({pid,...p});k.hasta=Math.max(k.hasta,ahora+4000);return true}
 if(p){S.canto={id:++S.cantos,tipo,ok:true,gana:[{pid,...p}],hasta:ahora+ESPERA,dura:ESPERA};return true}
 if(k||j.falla===S.n)return false;
 j.falla=S.n;est(j).falsas++;S.canto={id:++S.cantos,tipo,ok:false,gana:[{pid}],hasta:ahora+FALSA,dura:FALSA};return true}
function puntuarTorneo(t,r){
 if(!t||r.practica||!r.filas.length||t.rondas.includes(r.id)||t.rondas.length>=t.meta)return t;
 const tabla=t.tabla.map(j=>({...j}));
 for(const f of r.filas){
  let j=tabla.find(x=>x.id===f.id);
  if(!j){j={id:f.id,nombre:f.nombre,p:0,b:0,l:0,pts:0};tabla.push(j)}
  j.p++;j.b+=Number(f.b);j.l+=Number(f.l);
  j.pts+=(3*Number(f.b)+Number(f.l))*(r.modo==='final'?2:1)+(f.bonus||0)
 }
 tabla.sort((a,b)=>b.pts-a.pts||b.b-a.b||a.nombre.localeCompare(b.nombre,'es'));
 return {...t,tabla,rondas:[...t.rondas,r.id]}
}
function cantoActual(s,m){return s.fase==='juego'&&!s.previa&&m.ronda===s.idRonda&&m.bola===s.n}

function cierra(S){const k=S.canto;if(!k)return;S.canto=null;if(!k.ok)return;
 S[k.tipo]=k.gana;for(const g of k.gana){const j=jugador(S,g.pid);if(j)j[k.tipo!=='bingo'?'lineas':'bingos']++}
 if(k.tipo==='linea'&&S.ops.modo==='cambio')cruza(S);
 if(k.tipo==='bingo'){
 for(const g of k.gana)g.bonus=S.oro&&g.c.includes(S.oro)?1:0;
 S.fase='fin';cuentas(S);apunta(S);
 S.resultadoLiga={id:S.idRonda,fecha:Date.now(),modo:S.ops.modo,n:S.n,practica:S.jug.some(j=>j.bot),
 filas:S.jug.filter(j=>j.perfil&&!j.bot&&j.cartones.length).map(j=>{
 const b=S.bingo.find(g=>g.pid===j.pid);
 return {id:j.perfil,nombre:j.nombre,b:!!b,bonus:b?.bonus||0,l:Number(!!S.linea?.some(g=>g.pid===j.pid))+Number(!!S.doble?.some(g=>g.pid===j.pid)),extra:!!b?.extra,casi:!b&&S.ops.modo!=='reves'&&faltan(j.cartones,bolas(S),'bingo',S.figura)===1}
 })};
 if(S.torneo&&!S.resultadoLiga.practica&&S.torneo.rondas.length<S.torneo.meta&&S.resultadoLiga.filas.length){
  S.torneo=puntuarTorneo(S.torneo,S.resultadoLiga);S.resultadoLiga.torneo=S.torneo
 }
 if(!S.resultadoLiga.practica&&S.resultadoLiga.filas.length)S.rondasSala=[...(S.rondasSala||[]),S.idRonda].slice(-100)
 }}
// La noche de cada persona: partidas, rachas con premio, veces que se quedó a un número y falsas alarmas
const est=j=>j.est||={partidas:0,racha:0,mejor:0,casi:0,falsas:0,botes:0};
function apunta(S){for(const j of S.jug){if(!j.cartones.length)continue;const e=est(j),en=l=>!!l?.some(g=>g.pid===j.pid),b=en(S.bingo);e.partidas++;
 e.racha=b||en(S.linea)||en(S.doble)?e.racha+1:0;e.mejor=Math.max(e.mejor,e.racha);if(b&&S.bote?.cae)e.botes++;
 if(!b&&S.ops.modo!=='reves'&&faltan(j.cartones,bolas(S),'bingo',S.figura)===1)e.casi++}}
// Clasificación al cerrar. Un título se lo lleva quien más destaque; si empatan más de dos, no se da
function noche(S){const l=[...S.jug.map(j=>({...j,i:S.jug.indexOf(j)})),...(S.idos||[]).map(j=>({...j,i:-1}))].filter(j=>j.est?.partidas).sort((a,b)=>b.bingos-a.bingos||b.lineas-a.lineas||(b.saldo||0)-(a.saldo||0));
 const igual=(a,b)=>a.bingos===b.bingos&&a.lineas===b.lineas,titulos=[];
 const da=(t,mide,min)=>{const m=Math.max(0,...l.map(mide)),q=l.filter(j=>mide(j)===m);if(m>=min&&q.length<3&&l.length>1)titulos.push({t,n:m,q:q.map(j=>j.nombre)})};
 da('racha',j=>j.est.mejor,2);da('lineas',j=>j.lineas,2);da('botes',j=>j.est.botes,1);da('casi',j=>j.est.casi,1);da('falsas',j=>j.est.falsas,1);da('gafe',j=>j.bingos+j.lineas?0:j.est.partidas,2);
 return{l:l.map(j=>({nombre:j.nombre,color:j.color||0,i:j.i,puesto:1+l.findIndex(x=>igual(x,j)),bingos:j.bingos,lineas:j.lineas,partidas:j.est.partidas,saldo:j.saldo||0})),titulos}}
// Reacciones: las ven todos durante unos segundos. Una por persona y segundo
function reacciona(S,pid,r,ahora=Date.now()){const j=jugador(S,pid);if(!j||j.fuera||!(Number.isInteger(r)&&r>=0&&r<40)||ahora-(j.reac||0)<1000)return false;
 j.reac=ahora;S.reac=[...(S.reac||[]).filter(x=>ahora-x.t<6000).slice(-11),{id:S.reacs=(S.reacs||0)+1,pid,r,t:ahora}];return true}
function despide(S){if(S.fase!=='adios')devuelve(S);S.fase='adios';S.canto=S.previa=null}
// El OK de cada persona antes de empezar. No se espera a quien lleva el bombo, a las máquinas ni a quien se ha desconectado
function listo(S,pid,si){const j=jugador(S,pid);if(!j||j.bot||j.fuera||S.fase==='juego'||!!j.listo===!!si)return false;j.listo=!!si;return true}
const esperan=(S,conectado=()=>true)=>S.fase==='juego'?[]:S.jug.filter(j=>!j.bot&&!j.fuera&&!j.listo&&j.pid!==S.jefe&&conectado(j.pid));
const sinOk=S=>{for(const j of S.jug)j.listo=false};
function alSala(S){
 if(S.fase==='juego')for(const j of S.jug)if(j.antesRonda){
  j.lineas=j.antesRonda.lineas;j.est=j.antesRonda.est;
 }
 for(const j of S.jug){delete j.antesRonda;delete j.descansa}
 S.cambio=S.amarre=null;S.pausa=false;S.doble=null;S.oro=0;for(const j of S.jug)j.equipo=null;S.previa=null;S.fase='sala';S.canto=S.linea=S.bingo=null;S.orden=[];S.n=0;S.bote=null;baja(S,S.jug.filter(j=>j.fuera));for(const j of S.jug){j.previos=suyos(j);j.cartones=[]}}
// Lo que puede ver cada persona: sus cartones y nunca las bolas que faltan ni el identificador de los demás
function vista(S,pid,conectado=()=>true){
 const quien=g=>{const j=jugador(S,g.pid);return{i:S.jug.indexOf(j),nombre:j?.nombre||'Alguien',color:j?.color||0,c:g.c,f:g.f,gana:g.gana||0,bonus:g.bonus||0,extra:g.extra||0}},yo=jugador(S,pid),k=S.canto,b=S.fase==='sala'?bote(S.ops,S.jug.filter(j=>activo(j,conectado)).reduce((n,j)=>n+cuantos(S,j),0),S.racha):S.bote,viva=S.fase==='sala'||S.fase==='juego';
 return{idRonda:S.idRonda,torneo:S.torneo||null,rondasSala:S.rondasSala||[],oro:S.oro||0,doble:S.doble?.map(quien)||null,resultadoLiga:S.resultadoLiga||null,fase:S.fase,ronda:S.ronda,ops:S.ops,bolas:bolas(S),dicho:S.dicho??-1,amarre:S.amarre&&{n:S.amarre.n,l:S.amarre.l.filter(a=>a.pid!==pid&&jugador(S,a.pid)).map(a=>({...quien(a),tipo:a.tipo}))},pausa:S.pausa,figura:S.figura||null,bote:b,hucha:{guardado:S.hucha||0,hay:viva&&b?.limite?(S.hucha||0)+b.hucha:0,limite:b?.limite||0,devuelto:S.devuelto||0},
  reac:(S.reac||[]).filter(x=>Date.now()-x.t<6000&&jugador(S,x.pid)).map(x=>({id:x.id,r:x.r,mia:x.pid===pid,nombre:jugador(S,x.pid).nombre,color:jugador(S,x.pid).color})),cambio:S.cambio?{id:S.cambio.id,n:S.cambio.n||0,de:quien({pid:S.cambio.l.find(x=>x.pid===pid)?.de}).nombre,entre:S.cambio.l.map(x=>quien(x).nombre),yo:S.cambio.l.some(x=>x.pid===pid)}:null,noche:S.fase==='adios'?noche(S):null,idos:(S.idos||[]).filter(d=>d.saldo).map(d=>({nombre:d.nombre,saldo:d.saldo})),linea:S.linea?.map(quien)||null,bingo:S.bingo?.map(quien)||null,
  turno:S.turno,previa:S.previa&&{cuenta:S.previa.cuenta},canto:k&&{id:k.id,visto:k.visto!==false,guion:k.guion,tipo:k.tipo,ok:k.ok,dura:k.dura,valor:k.ok?valor(S,k.tipo):0,extra:k.ok&&k.tipo==='bingo'?acumulado(S):0,gana:k.gana.map(quien)},
  jug:S.jug.map(j=>({equipo:j.equipo,puntos:j.puntos||0,nombre:j.nombre,color:j.color,lineas:j.lineas,bingos:j.bingos,saldo:j.saldo||0,bot:j.bot,con:!j.fuera&&(j.bot||conectado(j.pid)),bombo:!!S.jefe&&j.pid===S.jefe,listo:!!j.listo,espera:esperan(S,conectado).includes(j),juega:!!j.cartones.length,lleva:S.fase==='sala'?cuantos(S,j):j.cartones.length,out:j.out||0,vivos:S.ops.modo==='reves'&&S.fase==='juego'?vivos(S,j):0,am:S.fase!=='juego'||j===yo?'':j.am?.bingo?'bingo':j.am?.linea&&!S.linea?'linea':''})),
  yo:yo?{descansa:!!yo.descansa,bloqueado:yo.falla===S.n&&S.n<90,i:S.jug.indexOf(yo),cartones:yo.cartones,elige:cuantos(S,yo),trae:yo.trae||'azar',nums:yo.nums||[],puede:!!suyos(yo).length}:null}}
return{puntuarTorneo,cantoActual,baraja,tipos,competicion,azar,carton,columna,decena,numeros,fila,premio,sala,jugador,elige,trae,vale,PEDIR,reacciona,noche,limite,entra,sale,empieza,saca,faltan,metas,conLinea,bote,reparte,partes,tiene,canta,cierra,despide,listo,esperan,sinOk,alSala,vista,bolas,MAX}})();
if(typeof module!=='undefined')module.exports=Motor;
