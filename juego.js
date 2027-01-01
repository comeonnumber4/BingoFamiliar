{
const M=Motor,$=q=>document.querySelector(q),CLAVE='bingo-familiar-1';
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// color claro y oscuro de cada jugador y de cada decena de bolas
const COLOR=[['#529aff','#2456b8'],['#ff5869','#b3262f'],['#ffbf21','#b97b06'],['#26d68c','#177a49'],['#c07bff','#6d32b0'],['#ff8f3f','#b34d0b'],['#35d3e0','#117582'],['#ff7fc0','#ad2f73']];
const BOLA=['#f2c45a','#529aff','#ff5869','#26d68c','#c07bff','#ff8f3f','#35d3e0','#ff7fc0','#e8e2cf'];
// Frase que acompaña a la última bola, o nada si ese número no tiene o esta vez no toca
const estilo=()=>V?.ops?.locutor||pref.solo.locutor||'familiar',rapido=()=>estilo()==='rapido';
const frase=()=>Locutor.frase(V.bolas.at(-1),V.dicho,estilo(),Frases);
const RITMOS=[[0,'A mano'],[8,'Tranquilo'],[5,'Normal'],[3,'Rápido']],BOTS=['Rosario','Manolo','Carmela'];
const MODOS={clasico:['Clásico','Premio de línea y premio de bingo al completar un cartón.'],expres:['Exprés','Partidas cortas. Un solo premio para quien complete antes una figura del cartón.'],reves:['Del revés','Gana quien aguante más tiempo con algún número sin salir. Aquí no se canta: el juego avisa de quién va cayendo.'],cambio:['Intercambio','Como el clásico, pero al cantarse la línea cambian de manos los cartones.']};
const FIGURA={esquinas:['4 esquinas','las 4 esquinas'],x:['La X','la X: las 4 esquinas y el número del centro'],fila:['Una fila','una fila entera'],columna:['Una columna','la columna de tres números']};
Object.assign(MODOS,{
 equipos:['Equipos','Azul y Rojo se equilibran por cartones al empezar. Línea suma 1 y bingo 3 por ganador. Los premios y la liga siguen siendo individuales.'],
 doble:['Doble línea','Canta una fila y después dos filas completas del mismo cartón. El premio de línea se divide entre ambos cantos. Lo que quede sin cantar pasa al bingo.'],
 oro:['Bola de oro','Si el número dorado está en el cartón ganador, suma un punto extra en la liga.'],
 flash:['Relámpago','Tras 30 bolas gana quien tenga más aciertos en un solo cartón. El juego comprueba los números automáticamente.'],
 supervivencia:['Supervivencia','Cada 10 bolas se elimina a quienes tengan menos aciertos en su mejor cartón. Si todos empatan, siguen. Gana el último o se comparte al llegar a 90.'],
 final:['Gran final','Las líneas y los bingos valen el doble en la liga. El reparto de dinero se mantiene.']
});
const equipos=['Azul','Rojo'];
function marcador(){
 if(V.ops.modo==='oro')return '★ Oro '+V.oro+' · Bola '+V.bolas.length;
 if(V.ops.modo==='final')return 'Liga ×2 · Bola '+V.bolas.length;
 if(V.ops.modo==='flash')return V.bolas.length+' de 30';
 if(V.ops.modo==='supervivencia')return V.jug.filter(j=>j.juega&&j.con&&!j.out).length+' en juego · Bola '+V.bolas.length;
 if(V.ops.modo!=='equipos')return '';
 const p=[0,0];for(const g of V.linea||[])p[V.jug[g.i]?.equipo]+=1;for(const g of V.bingo||[])p[V.jug[g.i]?.equipo]+=3;
 const yo=V.jug[V.yo?.i]?.equipo;
 return (yo!=null?'Tu equipo · '+equipos[yo]+' · ':'')+'Azul '+p[0]+' – '+p[1]+' Rojo'+(V.bingo?(p[0]===p[1]?' · Empate':' · Gana '+equipos[Number(p[1]>p[0])]):'')
}
const modo=ops=>MODOS[ops.modo]?ops.modo:'clasico';
const AVISO={noencontrada:'Sin respuesta del bombo. Revisa la clave y la hora del móvil. La sala debe seguir abierta. Reintentando…',sinred:'No hay conexión MQTT. Abre el juego por HTTPS o prueba otra red. Reintentando…',conectando:'Conectando…',buscando:'Buscando la sala. Si no aparece, comprueba el código y que quien la creó tenga el juego abierto.',ausente:'Sin contacto con el bombo. Esperando la reconexión o el relevo.',junto:''};
// Reacciones rápidas: lo que se ve en el botón, lo que ven los demás y cómo se lee
const REAC=[['😂','😂','Me río'],['👏','👏','Aplauso'],['😱','😱','Susto'],['¡Uy!','¡Uy, por poco!','¡Uy, por poco!']];
let reacVista=0,reacMia=0,reacAbre=false;
const FIN={llena:'Esa sala ya está completa.',fuera:'Te han quitado de la sala.',cerrada:'Quien creó la sala la ha cerrado.'};

const lee=(s,k)=>{try{return JSON.parse(s.getItem(k))}catch{return null}};
let pref={nombre:'',voz:null,...lee(localStorage,CLAVE)};pref.solo={locutor:"familiar",breve:true,cartones:2,ritmo:5,marcado:'mano',modo:'clasico',figura:'sorpresa',cambio:'derecha',precio:20,pct:25,hucha:10,...pref.solo};
const guardaPref=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(pref))}catch{}};
let vista='menu',pestana='gente',o=null,S=null,red=null,V=null,marcas={},codIni='',aviso='',seguro='',proxima=0,vistaBola='',cantoVisto=0,amarreVisto='',cambioVisto='',previaVista='',despedido=false,botes={},instala=null;
const web=!!$('link[rel=manifest]')&&location.protocol!=='file:',suelta=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/.test(navigator.userAgent);
const mando=()=>!!S,tele=()=>!!o?.tele,solo=()=>S&&!o,YO=()=>o?.id||'yo';
const chico=matchMedia('(max-width:699px) and (orientation:portrait),(max-height:520px) and (orientation:landscape)'),panel=()=>(pref.pan??={m:false,d:true})[chico.matches?'m':'d'];
const conVoz=()=>pref.voz??(mando()||tele());

// La partida se guarda en la pestaña y, por si se cierra, en el navegador
function guarda(){if(!o&&!S)return;const t=JSON.stringify({o,S,marcas,t:Date.now()});try{sessionStorage.setItem(CLAVE,t);localStorage.setItem(CLAVE+'-sala',t)}catch{}}
function olvida(){try{sessionStorage.removeItem(CLAVE);localStorage.removeItem(CLAVE+'-sala')}catch{}}
const pendiente=()=>{const d=lee(localStorage,CLAVE+'-sala');return d&&(!d.o||/^[a-f0-9]{32}$/.test(d.o.cod))&&Date.now()-d.t<6*3600e3&&(d.o||d.S)?d:null};

// ---- Sonido: voz del aparato y golpes hechos al momento ----
let audio=null;const ctx=()=>{try{audio||=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch{}return audio};
function golpe(){
 if(pref.timbre==='suave'){nota(740,0,.24,.055,'sine');nota(1110,.04,.16,.025,'sine')}
 else if(pref.timbre==='madera'){nota(180,0,.07,.14);nota(250,.065,.09,.1)}
 else{nota(520,0,.09,.16,'sine');nota(300,.07,.12,.12,'sine')}
}
function nota(f,t=0,d=.18,v=.12,tipo='triangle'){const a=(pref.efectos??conVoz())&&ctx();if(!a||a.state!=='running')return;const g=a.createGain(),x=a.createOscillator(),i=a.currentTime+t;x.type=tipo;x.frequency.value=f;g.gain.setValueAtTime(v,i);g.gain.exponentialRampToValueAtTime(.001,i+d);x.connect(g).connect(a.destination);x.start(i);x.stop(i+d)}
function di(t,sigue=false,forzar=false){if(!t||(!forzar&&!conVoz()))return;if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return avisa('Este navegador no dispone de voz.');if(!sigue)speechSynthesis.cancel();const v=speechSynthesis.getVoices().find(v=>/^es[-_]ES/.test(v.lang));
 // Frase a frase: algunos navegadores cortan los textos largos
 for(const f of t.replace('BINGO','bingo').split(/(?<=[a-zñáéíóú)][.!?…]+)\s+|\s+(?=Six!)/i)){const ya=f===Locutor.canto,u=new SpeechSynthesisUtterance(ya?f.replace(/,/g,''):f);const en=/^(six|seven)!$/i.test(f)&&speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));u.lang=en?en.lang:'es-ES';if(en||v)u.voice=en||v;u.rate=facil()&&pref.lento!==false ? 0.8 : ya?Locutor.prisa:(pref.velocidad||1)*(rapido()?1.12:.95);speechSynthesis.speak(u)}}
const dicta=n=>di(Locutor.numero(n,estilo(),frase()));

// ---- Quien manda en la sala: lleva el bombo y comprueba los cantos ----
const nuevaVista=()=>{abreCanto();V=M.vista(S,YO(),p=>p===YO()||!red||red.conectado(p))};
function cambia(){nuevaVista();red?.publica();guarda();novedades();pintar()}
const textoPrevia=x=>Locutor.apertura(x);
// Cada canto se revisa con un poco de suspense: quien mira no sabe el resultado hasta que se confirma
function abreCanto(){const k=S.canto,t=Date.now();if(!k||k.visto!==undefined)return;
 if(M.competicion(S)||modo(S.ops)==='reves'){k.visto=true;return}
 k.visto=false;k.guion=!k.ok||!M.azar(6)?'var':k.tipo==='bingo'&&M.azar(2)?'bingo2':k.tipo;if(k.tipo==='doble')k.guion='linea';k.dura=Locutor.dura(Locutor.canto+' '+Locutor.revisa[k.guion]);k.revisa=t+k.dura;k.hasta=Infinity}
function confirma(){const k=S.canto;k.visto=true;k.dura=!k.ok?3500:k.tipo==='linea'?Locutor.dura(Locutor.confirma.linea)+3500:5000;k.hasta=Date.now()+k.dura;cambia()}
const tension=(l,n,ops)=>modo(ops)!=='reves'&&l.some(a=>a.tipo==='bingo')?Locutor.anima(n):'';
const tirar=()=>{proxima=Date.now()+S.ops.ritmo*1000;if(M.saca(S)){if(Locutor.frase(S.orden[S.n-1],S.dicho,S.ops.locutor,Frases)&&S.ops.ritmo)proxima+=1500;if(S.ops.locutor!=='rapido'&&S.amarre.l.length&&S.ops.ritmo){const t=tension(S.amarre.l,S.turno+S.n,S.ops);proxima+=2000+(t?Locutor.dura(t):0)}cambia()}};
function orden(pid,m){if(!S)return;let hay=false;
 if(m.a==='canta'&&!M.cantoActual(S,m)){if(pid===YO())avisa('Ha cambiado la bola. Comprueba el cartón.');return 'tarde'}
 if(m.a==='canta')hay=M.canta(S,pid,m.tipo,Date.now());else if(m.a==='cartones')hay=M.elige(S,pid,m.n);else if(m.a==='trae')hay=M.trae(S,pid,m.m,m.nums);else if(m.a==='listo')hay=M.listo(S,pid,m.si);else if(m.a==='reac')porReac=M.reacciona(S,pid,m.r)||porReac;else if(m.a==='sale'){M.sale(S,pid);hay=true}
 if(hay){if(m.a==='sale'&&o?.suplente===pid)delete o.suplente;cambia()}}
// Las reacciones salen juntas cada poco, para no llenar la red de mensajes
let firmaCon='',porReac=false,vaReac=0;
// La bola siguiente espera a que termine la voz. Hay aparatos que dicen que siguen hablando cuando ya han callado:
// por eso la espera tiene un tope, y si se llega a él dos veces seguidas deja de esperarse
let vozColgada=0;const habla=t=>{if(!conVoz()||!window.speechSynthesis?.speaking){vozColgada=0;return false}if(vozColgada>1)return false;if(t>proxima+6000){vozColgada++;return false}return true};
let boteVisto=0,cediendo='';
function pulso(){if(!S||cediendo)return;const t=Date.now();
 if(porReac&&t-vaReac>350){porReac=false;vaReac=t;cambia()}
 if(red&&S.fase==='juego'&&red.estado()!=='junto'){
  if(!S.corte){S.corte=t;S.pausa=true;cambia()}return
 }
 if(S.corte&&S.fase==='juego'){
  if(S.pausa)return;
  for(const x of [S.previa,S.canto])if(x)for(const k of ['hasta','revisa'])if(x[k])x[k]+=t-S.corte;
  delete S.corte;cambia();return
 }
 if(red){const f=S.jug.map(j=>j.pid===YO()||red.conectado(j.pid)?1:0).join('');for(const j of S.jug)if(j.pid!==YO()&&!j.bot&&!red.conectado(j.pid))j.listo=false;if(f!==firmaCon){firmaCon=f;return cambia()}}
 if(S.canto?.visto===false&&t>=S.canto.revisa)return confirma();
 if(S.canto&&S.canto.visto!==false&&t>=S.canto.hasta){const x=S.cambio?.id;M.cierra(S);proxima=t+Math.max(1500,S.ops.ritmo*500)+(S.cambio?.id!==x?3500:0);return cambia()}
 if(S.fase!=='juego'||S.pausa)return;
 if(S.previa){if(t<S.previa.hasta)return;S.previa.cuenta=S.previa.cuenta?S.previa.cuenta-1:5;S.previa.hasta=t+1000;if(S.previa.cuenta)return cambia();S.previa=null;return tirar()}
 for(const b of S.jug.filter(j=>j.bot))for(const tipo of S.canto?.ok?[S.canto.tipo]:M.tipos(S))if(!S[tipo]&&M.tiene(S,b.pid,tipo)){
  const k=b.pid+tipo;botes[k]||=t+1500+M.azar(3000);if(t>=botes[k]&&M.canta(S,b.pid,tipo,t))return cambia()}
 if(!S.canto&&S.ops.ritmo&&S.n<90&&t>=proxima&&!habla(t))tirar()}
setInterval(pulso,200);

function respaldo(pid){
 if(!S||!o?.retorno||o.suplente!==pid||!M.jugador(S,pid)||S.fase==='adios')return;
 const t=S.corte||Date.now(),antes=o.id,mio=o.retorno.id;
 // Copia solo las bolas públicas. La reserva nunca recibe el sorteo futuro.
 const P=JSON.parse(JSON.stringify({...S,orden:M.bolas(S)},(k,v)=>['pid','jefe','de'].includes(k)?v===pid?antes:v===antes?mio:v:v));
 P.jefe=antes;const acks={...o.acks};delete acks[pid];delete acks[mio];
 return {S:P,t,acks,id:antes,cod:o.cod,v:o.v}
}
function recupera(d,ahora){
 const s=d.S;
 if(s.fase==='juego'){
  const vistas=new Set(s.orden);
  s.orden.push(...M.baraja(Array.from({length:90},(_,i)=>i+1).filter(n=>!vistas.has(n))));
  s.pausa=true;s.corte=ahora;
  for(const x of [s.canto,s.previa])if(x)for(const k of ['hasta','revisa'])if(x[k])x[k]=ahora+Math.max(3000,x[k]-d.t);
 }
 d.t=ahora;return s
}
function conecta(canal){
 reacVista=0; red?.cierra();red=null;if(!o)return;
 if(o.rol==='anfitrion')red=Red.anfitrion(o,{respaldo,compartir:l=>Liga.comparte(S?.rondasSala||[],l),vista:p=>M.vista(S,p,q=>q===YO()||red.conectado(q)),orden,cambio(){const j=S.jug[0];if(j&&!j.bot&&!M.jugador(S,o.id)&&j.pid.startsWith('bingofamiliar-'))j.pid=S.jefe=o.id;nuevaVista();pintar();guarda()},
  entra(p,n,id){const nuevo=!M.jugador(S,p),j=M.entra(S,p,n);Liga.asigna(S,j,id);if(j&&nuevo)setTimeout(cambia);return!!j},desplazado(x){o={...x,v:-1};S=null;V=null;vista='sala';$('#bombo')?.close();avisa('Otra persona lleva ya el bombo. Sigues en la partida.');conecta();guarda();pintar()}},canal);
 else red=Red.invitado(o,{hereda,tarde:()=>avisa('El canto llegó tarde. Revisa el cartón y vuelve a cantar.'),pendientes:()=>Liga.pendientes(V?.rondasSala||[]),recibirLiga:l=>{
 if(Liga.recibe(V?.rondasSala||[],l)&&$('#liga[open]')&&!$('#copias[open]'))abreLiga()
 },nombre:()=>o.alias||pref.nombre,cambio:pintar,recibe(e){V=e;vista=e.fase==='sala'?'sala':'juego';guarda();novedades();pintar()},fin(x){if(x==='cerrada'&&V?.fase==='adios'){red=null;return olvida()}aviso=FIN[x];deja()}});
 nuevaVistaSi()}
// Pasar el bombo: la otra persona recibe la partida entera, se queda con el código de la sala y sigue donde estaba.
// Las dos se intercambian el identificador, así que nadie pierde sus cartones ni sus cuentas
function cede(pid){const j=S&&M.jugador(S,pid);if(!j||cediendo)return;cediendo=j.nombre;delete o.suplente;red.publica();const mio=o.id+'-'+Red.clave(12),yo={rol:'invitado',cod:o.cod,id:mio,tok:Red.clave(12),par:o.id,q:[],sig:1,v:0},
  P=JSON.parse(JSON.stringify(S).replaceAll(`"${pid}"`,'"@"').replaceAll(`"${o.id}"`,`"${mio}"`).replaceAll('"@"',`"${o.id}"`)),acks={...o.acks};delete acks[pid];
 o.antes=yo;guarda();red.cede(pid,{S:P,cod:o.cod,id:o.id,v:o.v,acks,t:Date.now()},()=>{const n=cediendo;cediendo='';S=null;o=yo;$('#bombo')?.close();conecta();guarda();pintar();avisa(`${n} lleva ahora el bombo. Ya puedes salir si quieres.`)},
  ()=>{const n=cediendo;cediendo='';delete o.antes;$('#bombo')?.close();avisa(`${n} no responde, así que sigues llevando el bombo.`);proxima=Date.now()+1500;cambia()})}
function hereda(d,canal){if(canal)recupera(d,Date.now());const antes={...o,q:[]},t=Date.now()-d.t;o={rol:'anfitrion',cod:d.cod,id:d.id,tok:d.tok||Red.clave(12),v:d.v+(canal?1000000:1),usada:true,acks:d.acks||{},antes};S=d.S;S.jefe=o.id;
 // Los relojes de los dos aparatos pueden no ir a la par
 for(const x of [S.canto,S.previa])if(x)for(const k of ['hasta','revisa'])if(x[k])x[k]+=t;S.reac=[];for(const j of S.jug)j.reac=0;
 proxima=Date.now()+4000;reacAbre=false;vista=S.fase==='sala'?'sala':'juego';conecta(canal);cambia();avisa(canal?'Relevo automático. Ahora llevas el bombo.':'Ahora llevas tú el bombo. Deja el juego abierto en tu pantalla.')}
function suplencia(pid){
 if(!o||!S||cediendo||!red)return;
 const j=M.jugador(S,pid);
 if(pid&&(!j||j.bot||j.fuera||pid===o.id||!red.conectado(pid)))return avisa('Elige a alguien conectado.');
 if(pid){
  o.suplente=pid;
  o.retorno||={...Red.sala('invitado',o.cod),alias:M.jugador(S,o.id)?.nombre,perfil:M.jugador(S,o.id)?.perfil};
 }else{delete o.suplente}
 cambia();eligeBombo();avisa(pid?'Suplente: '+j.nombre:'Relevo desactivado')
}
function eligeBombo(){let d=$('#bombo');if(!d){d=document.createElement('dialog');d.id='bombo';document.body.append(d);d.addEventListener('cancel',ev=>{if(cediendo)ev.preventDefault()})}
 const l=S.jug.filter(j=>j.pid!==o.id&&!j.bot&&!j.fuera&&red?.conectado(j.pid));
 d.innerHTML=cediendo?`<h2>Pasando el bombo</h2><p>Esperando a que ${esc(cediendo)} lo reciba…</p>`:`<h2>Relevo automático</h2><p>Elige a alguien de confianza. Su dispositivo recibirá cartones y cuentas, sin las bolas pendientes. Debe mantener la pantalla abierta. Tras 15 segundos sin contacto intentará asumir el mando si la sala queda libre.</p>
 <p><b>${o.suplente?esc(M.jugador(S,o.suplente)?.nombre||'Suplente')+(red.conectado(o.suplente)?' · conectado':' · sin conexión'):'Sin suplente'}</b></p>
 <div class="bt lista">${l.map(j=>`<button data-a="suplente" data-t="${esc(j.pid)}" aria-pressed="${o.suplente===j.pid}">Elegir a ${esc(j.nombre)}</button>`).join('')}${o.suplente?'<button data-a="suplente">Desactivar relevo</button>':''}</div>
 <h2>Pasar el bombo ahora</h2><p>${l.length?'La partida sigue donde está, y quien elijas tendrá que dejar el juego abierto en su pantalla.':'Ahora mismo no hay nadie más conectado.'}</p><div class="bt lista">${l.map(j=>`<button data-a="cede" data-t="${j.pid}">${esc(j.nombre)}</button>`).join('')}</div><form method="dialog" class="bt"><button>Cancelar</button></form>`;if(!d.open)d.showModal()}
// Elegir números: un tablero por cartón. Lo que no se elige sale al azar
let eligiendo=null;
function abreNumeros(){const l=(V?.yo?.nums?.length?V.yo.nums:pref.nums)||[];eligiendo={k:0,n:V?.yo?.elige||pref.solo.cartones,l:[0,1,2,3].map(i=>M.vale(l[i])?[...l[i]]:[])};pintaNumeros();$('#numeros').showModal()}
function pintaNumeros(mal=''){let d=$('#numeros');if(!d){d=document.createElement('dialog');d.id='numeros';d.setAttribute('aria-label','Elegir números');document.body.append(d)}const {k,n,l}=eligiendo,s=l[k],foco=d.contains(document.activeElement)?document.activeElement.dataset:null;
 d.innerHTML=`<div class="cabeza"><h2 tabindex="-1" autofocus>Mis números</h2>${n>1?`<div class="cartas">${Array.from({length:n},(_,i)=>`<button data-a="carta" data-t="${i}" class="${i===k?'p':''}" aria-pressed="${i===k}" aria-label="Cartón ${i+1}, ${l[i].length} números">${i+1}${l[i].length?'<i>✓</i>':''}</button>`).join('')}</div>`:''}</div><p class="${mal?'mal':''}" role="status">${mal||`${n>1?`Cartón ${k+1}: `:''}${s.length?`${s.length} de ${M.PEDIR}. El resto sale al azar.`:`elige hasta ${M.PEDIR}. El resto sale al azar.`}`}</p><div class="tabla">${Array.from({length:90},(_,i)=>`<button data-a="num" data-t="${i+1}" class="${s.includes(i+1)?'si':''}" aria-pressed="${s.includes(i+1)}" style="--c:${BOLA[M.columna(i+1)]}">${i+1}</button>`).join('')}</div><div class="bt"><button data-a="azaroso" ${s.length?'':'disabled'}>Borrar</button><button class="p" data-a="guardaNumeros">Listo</button></div>`;
 if(foco?.a)d.querySelector(`[data-a="${foco.a}"]${foco.t?`[data-t="${foco.t}"]`:''}`)?.focus({preventScroll:true})}
const nuevaVistaSi=()=>{if(S)nuevaVista()};
function deja(){ultimaFicha='';quitaFiesta();fiestaVista='';$('#amarre').className='';red=null;o=S=V=null;marcas={};botes={};seguro='';vista='menu';olvida();if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);vela(false);pintar()}
function pide(m){S?orden(YO(),m):red?.manda(m)}

// La pantalla no se apaga mientras se juega
let candado=null;async function vela(si){try{if(!si){await candado?.release();candado=null}else if(!candado||candado.released)candado=await navigator.wakeLock?.request('screen');if(!navigator.wakeLock)sinVela()}catch{sinVela()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&V)vela(true)});

let falloLiga=false;
let eraSuplente=false;
function novedades(){
 const enReserva=!!red?.preparado?.();
 if(enReserva!==eraSuplente){eraSuplente=enReserva;if(enReserva)avisa('Eres suplente. Mantén esta pantalla abierta.')}
 if(V?.resultadoLiga&&Liga.registrar(V.resultadoLiga)===false&&!falloLiga){falloLiga=true;avisa('No se pudo guardar la liga en este navegador.')}
 if(!V)return;vela(true);
 {const k=V.fase==='fin'?'fin'+V.ronda:V.fase;if(fiestaVista&&k!==fiestaVista){quitaFiesta();if(V.fase==='fin'&&V.bingo?.length)fiesta()}fiestaVista=k}
 for(const x of V.reac||[])if(x.id>reacVista){reacVista=x.id;if(!x.mia)muestra(x)}
 const n=V.bolas.at(-1),kb=V.ronda+':'+V.bolas.length;
 if(n&&kb!==vistaBola&&V.fase==='juego'&&!V.canto){golpe();dicta(n)}
 const qb=(V.hucha?.limite||0)-V.bolas.length;
 // Si coincide con un «¡Amarrao!» se dice en la bola siguiente. Quien lleva el bombo espera a que acabe de oírse
 if(n&&kb!==vistaBola&&V.hucha?.hay&&qb>0&&qb<=5&&boteVisto!==V.ronda&&V.fase==='juego'&&!V.canto&&!V.amarre?.l.length){boteVisto=V.ronda;const q=`${qb>1?`Quedan ${qb} bolas`:'Queda 1 bola'} para ganar el bote de ${eur(V.hucha.hay)}`;letrero('¡Bote a la vista!',[[q,'Hay que cantar bingo a tiempo']],true);if(!rapido()&&S?.ops.ritmo)proxima+=Locutor.dura('¡Bote a la vista! '+q+'.')}
 vistaBola=kb;
 const am=V.amarre;if(am?.l.length&&am.n===V.bolas.length&&V.fase==='juego'&&!V.canto&&amarreVisto!==kb){amarreVisto=kb;amarrao(am.l)}
 if(V.canto||V.fase!=='juego')$('#amarre').className='';
 const kp=V.previa&&V.fase==='juego'?V.ronda+':'+V.previa.cuenta:'';if(kp&&kp!==previaVista){const c=V.previa.cuenta;if(c)nota(c===1?880:587,0,.15);if(!rapido())di(c?String(c):textoPrevia(V))}previaVista=kp;
 if(!rapido()&&V.fase==='adios'&&!despedido)di((V.noche?.l[0]?.bingos&&V.noche.l[1]?.puesto!==1?`La corona de la noche es para ${V.noche.l[0].nombre}. `:'')+Locutor.cierre);despedido=V.fase==='adios';
 const k=V.canto,ki=k?V.ronda+':'+k.id+':'+k.visto:0;
 if(k&&ki!==cantoVisto){cantoVisto=ki;const q=k.gana.map(g=>g.nombre).join(' y ');
  if(!k.visto){nota(392,0,.2);nota(392,.25,.35);if(!rapido())di(estilo()==='humor'?Locutor.canto+' '+(Locutor.revisa[k.guion]||''):'Comprobando el cartón. Si lo tienes, canta ahora.')}
  else if(k.ok){[523,659,784,1047].forEach((f,i)=>nota(f,i*.12,.35));di(`${(M.competicion(V)||modo(V.ops)==='reves')?'':k.guion==='bingo2'?'¡Bingo correcto! ':'¡Confirmado! '}¡${k.tipo==='doble'?'Doble línea de':k.tipo==='linea'?'Línea de':(M.competicion(V)||modo(V.ops)==='reves')?(k.gana[1]?'Ganan':'Gana'):'Bingo de'} ${q}!${k.valor?` Premio: ${enVoz(k.valor)}.`:''}${k.extra?` ¡Y se lleva el bote acumulado: ${enVoz(k.extra)}!`:''} ${(M.competicion(V)||modo(V.ops)==='reves')||rapido()||estilo()==='clasico'?'':Locutor.confirma[k.tipo]||''}`)}else{nota(220,0,.25,.15,'sawtooth');nota(165,.22,.4,.15,'sawtooth');if(!rapido())di(Locutor.falsa)}}
 // Cartones nuevos: al empezar llegan limpios, y tras un intercambio con lo que ya había salido marcado
 const r=V.ronda+'-'+(V.yo?.cartones[0]?.join('')||'');if(marcas.r!==r)marcas={r,m:V.yo?.cartones.map(c=>c.filter(n=>V.bolas.includes(n)))||[]};
 const c=V.cambio,kc=c?V.ronda+':'+c.id:'';if(c&&V.fase==='juego'&&kc!==cambioVisto)letrero('¡Cambio!',[[c.yo?c.n?`Te ${c.n>1?`llegan ${c.n} cartones`:'llega un cartón'} de ${esc(c.de)}`:`Ahora tienes los cartones de ${esc(c.de)}`:`Han cambiado cartones ${c.entre.map(esc).join(' y ')}`,c.yo?'Lo que ya había salido está marcado':V.yo?'Tú sigues con los tuyos':'']],true);cambioVisto=kc}

// ---- Dinero (en céntimos): el juego solo hace las cuentas ----
const eur=c=>(c/100).toLocaleString('es-ES',c%100?{minimumFractionDigits:2}:{})+'\u00a0€',signo=c=>(c>0?'+':c<0?'−':'')+eur(Math.abs(c));
const enVoz=c=>{const e=c/100|0,s=c%100,t=s===1?'1 céntimo':s+' céntimos';return e?`${e===1?'un euro':e+' euros'}${s?' con '+s:''}`:t};

// ---- Dibujo ----
const bola=(n,cl='')=>`<span class="bola ${cl}" style="--c:${BOLA[M.columna(n)]}"><b>${n}</b></span>`;
const punto=i=>`style="--t:${COLOR[i][0]};--u:${COLOR[i][1]}"`;
const opc=(l,v)=>l.map(([k,t])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${t}</option>`).join('');
const campo=(k,t,l,v,x='')=>`<label ${x}><span>${t}</span><select data-o="${k}" ${x==='off'?'disabled':''}>${opc(l,v)}</select></label>`;
const GUARDA=[[0,'No'],[10,'10 %'],[20,'20 %']],PRECIOS=[[0,'Gratis'],...[5,10,20,25,50,100,200].map(c=>[c,eur(c)])],REPARTOS=[20,25,30,40,50].map(p=>[p,`${p} / ${100-p}`]);
// Los cartones que juega cada cual: se cambian en la sala, al acabar una partida o mientras se espera
const mios=t=>`<div class="mis" role="group" aria-label="${t}"><span>${t}${V.ops.precio?`<small>Pones ${eur(V.ops.precio*V.yo.elige)}</small>`:''}</span>${[1,2,3,4].map(n=>`<button data-a="mis" data-t="${n}" class="${V.yo.elige===n?'p':''}" aria-pressed="${V.yo.elige===n}" aria-label="${n} ${n>1?'cartones':'cartón'}">${n}</button>`).join('')}</div>`;
// Marcar a mano o en automático lo decide cada persona en su aparato; quien no elige sigue lo que marque la sala
const marcado=()=>solo()?V.ops.marcado:pref.marca||V.ops.marcado;
const miMarca=()=>`<div class="mis mar" role="group" aria-label="Marcar mis números"><span>Marcar números</span>${[['mano','A mano'],['solo','Automático']].map(([k,t])=>`<button data-a="marcar" data-t="${k}" class="${marcado()===k?'p':''}" aria-pressed="${marcado()===k}">${t}</button>`).join('')}</div>`;
// Con qué cartones se juega la próxima: en la sala, en dos casillas; al acabar o mientras se espera, en botones
const TRAE=()=>[['azar','Al azar'],...(V.yo.puede?[['mismos','Los mismos']]:[]),...(V.yo.trae==='numeros'?[['numeros','Mis números'],['editar','Cambiar números…']]:[['editar','Elegir números…']])];
const casillas=()=>`<div class="par"><label><span>Marcar números</span><select data-m="marcar">${opc([['mano','A mano'],['solo','Automático']],marcado())}</select></label><label><span>Cartones</span><select data-m="trae">${opc(TRAE(),V.yo.trae)}</select></label></div>`;
const reparto=()=>`<div class="trae" role="group" aria-label="Cartones de la próxima partida">${[['azar','Nuevos'],['mismos','Los mismos'],['numeros','Mis números']].filter(([k])=>k!=='mismos'||V.yo.puede).map(([k,t])=>`<button data-a="trae" data-t="${k}" class="${V.yo.trae===k?'p':''}" aria-pressed="${V.yo.trae===k}">${t}</button>`).join('')}</div>`;
const resumen=(ops,b)=>b?`<p class="bote">${b.linea?`Línea <b>${eur(b.linea)}</b>${b.doble!=null?` · Doble <b>${eur(b.doble)}</b>`:''} Bingo <b>${eur(b.bingo)}</b>`:`Premio único <b>${eur(b.bingo)}</b>`}<small>${V?`Entre todos ponéis ${eur(b.total)}`:`Cada persona pone ${eur(ops.precio*ops.cartones)}`}</small>${b.limite?`<small class="hu">Bote acumulado: ${eur((V?.hucha?.guardado||0)+b.hucha)} hasta la bola ${b.limite}</small>`:''}</p>`:'';
// Todos los ajustes de la partida, pensados para verse enteros en la pantalla de un móvil
const ajustes=(ops,b)=>{const m=modo(ops);return`<div class="aj"><section class="pn" aria-label="Modalidad"><label class="tipoPartida"><span>Modalidad de juego</span><select data-modo="si">${opc(Object.entries(MODOS).map(([id,[t]])=>[id,t]),m)}</select></label><p>${MODOS[m][1]}</p>${m==='expres'?campo('figura','Figura',[['sorpresa','Sorpresa: una distinta cada ronda'],...Object.entries(FIGURA).map(([k,[t]])=>[k,t])],ops.figura):m==='cambio'?campo('cambio','Cómo se cambian',[['derecha','Todos al de la derecha'],['azar','Dos al azar entre sí']],ops.cambio):''}</section><section class="pn" aria-label="Ajustes y premios"><div class="dos">${campo('ritmo','Ritmo de las bolas',RITMOS,ops.ritmo)}${campo('marcado',V?'Marcado base':'Marcar los números',[['mano','A mano'],['solo','Automático']],ops.marcado)}${campo('precio','Precio del cartón',PRECIOS,ops.precio||0)}</div><div class="tres">${campo('cartones',V?'Cartones base':'Cartones',[1,2,3,4].map(n=>[n,n]),ops.cartones)}${campo('pct','Línea / bingo',REPARTOS,ops.pct||25,ops.precio&&M.conLinea({ops})?'':'off')}${campo('hucha','Acumulado',GUARDA,ops.hucha||0,ops.precio&&M.conLinea({ops})?'':'off')}</div>${resumen(ops,b)}</section></div>`};
// El bombo: jaula de alambre con las bolas dentro
const bombo=()=>{const bs=[[-46,38,0],[-16,52,1],[17,50,2],[47,36,3],[-32,14,4],[1,22,5],[33,10,7],[-58,8,6],[60,4,0]];
 return`<svg class="bombo" viewBox="-130 -112 260 250" aria-hidden="true"><defs><radialGradient id="gj" cx=".36" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".45" stop-color="#9db7ff" stop-opacity=".1"/><stop offset="1" stop-color="#050a1c" stop-opacity=".5"/></radialGradient><linearGradient id="go" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#e2a636"/><stop offset="1" stop-color="#8a5a12"/></linearGradient>${BOLA.map((c,i)=>`<radialGradient id="b${i}" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".75"/></radialGradient>`).join('')}</defs>
 <ellipse cx="0" cy="128" rx="104" ry="9" fill="#0007"/><path d="M-100 0 L-74 124 M100 0 L74 124" stroke="url(#go)" stroke-width="10" stroke-linecap="round"/><rect x="-92" y="117" width="184" height="12" rx="6" fill="url(#go)"/>
 <circle r="88" fill="#0b1330"/><g class="dentro">${bs.map(([x,y,c],i)=>`<g class="bb" style="--d:${-i*.37}s"><circle cx="${x}" cy="${y}" r="17" fill="#081024"/><circle cx="${x}" cy="${y}" r="17" fill="url(#b${c})"/><circle cx="${x}" cy="${y}" r="9.500" fill="#fffdf4"/></g>`).join('')}</g>
 <circle r="88" fill="url(#gj)"/><g fill="none" stroke="url(#go)" stroke-width="2.500">${[0,1,2,3,4,5].map(i=>`<ellipse class="mer" rx="88" ry="88" style="--d:${-i}s;--s:${Math.cos(i*Math.PI/6).toFixed(2)}"/>`).join('')}<ellipse rx="76" ry="9" cy="-44"/><ellipse rx="88" ry="11"/><ellipse rx="76" ry="9" cy="44"/><circle r="89" stroke-width="5"/></g>
 <circle cx="-94" r="9" fill="url(#go)"/><circle cx="94" r="9" fill="url(#go)"/><g class="mani"><path d="M94 0 V34 H116" fill="none" stroke="url(#go)" stroke-width="7" stroke-linejoin="round"/><circle cx="119" cy="34" r="8" fill="#b3262f"/></g></svg>`};
const guirnalda=()=>`<div class="suelo" aria-hidden="true"><svg viewBox="0 0 1200 150" preserveAspectRatio="xMidYMin slice"><path d="M-20 8 Q180 120 400 26 T800 26 T1220 8" fill="none" stroke="#0a1026" stroke-width="3"/>${Array.from({length:26},(_,i)=>{const t=i/25,x=-20+1240*t,y=58+34*Math.sin(t*Math.PI*6-1.570),c=BOLA[i%8];return`<g class="luz" style="--d:${-(i%5)*.6}s"><circle cx="${x}" cy="${y}" r="20" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x-2}" cy="${y-2}" r="2.500" fill="#fff"/></g>`}).join('')}</svg></div>`;
const ATRAS='<button class="atras" data-a="menu"><span aria-hidden="true">‹</span> Atrás</button>';
const cab=(b,t='',at='')=>`<header>${at}<h1 class="${t?'tit':''}">Bingo Familiar</h1>${t?`<strong class="turno">${t}</strong>`:''}<nav>${b}</nav></header>`;
const botones=()=>`<button data-a="sonido">Locutor</button><button data-a="reglas">Reglas</button><button data-a="salir">Salir</button>`;
const vozYreglas=()=>`${red?.preparado?.()?'<p>Suplente del bombo · copia recibida</p>':''}<div class="bt">${etiquetaFacil()}<button data-a="sonido">Locutor</button><button data-a="voz" aria-pressed="${conVoz()}">${conVoz()?'Voz: sí':'Voz: no'}</button><button data-a="temas">Tema</button><button data-a="reglas">Reglas</button></div>`;
// En la partida, la cabecera solo lleva lo urgente; el resto va en el panel
const reacs=()=>REAC.map(([e,,t],i)=>`<button data-a="reac" data-t="${i}" aria-label="${t}">${e}</button>`).join('')+'<button data-a="dichos" aria-label="Decir una frase">💬</button>';
const botonesJuego=()=>`${solo()?'':`<span class="rx${reacAbre?' si':''}">${reacs()}<button class="ce" data-a="reacs" aria-label="Cerrar reacciones">✕</button></span><button class="ab" data-a="reacs" aria-label="Reacciones">😀</button>`}${mando()&&V.fase==='juego'?V.ops.ritmo||V.pausa?`<button data-a="pausa">${V.pausa?'Seguir':'Pausa'}</button>`:`<button class="p" data-a="saca" ${V.canto||V.previa||V.bolas.length>89?'disabled':''}>Sacar bola</button>`:''}<button data-a="panel" aria-expanded="${panel()}">${panel()?'Ocultar':'Panel'}</button><button data-a="salir">Salir</button>`;
const banda=()=>{let t=o&&red?AVISO[red.estado()]:'';
 if(red?.estado()==='ausente'&&red.preparado?.())t='Sin contacto. Intentando recuperar el bombo…';
 if(!t&&S?.corte&&S.pausa&&S.fase==='juego')t='Bombo en pausa. Comprueba la última bola y pulsa Seguir.';
 return t?`<div class="banda" role="status">${t}</div>`:''};
const premios=j=>{const l=[];if(j.equipo!=null)l.push(equipos[j.equipo]);if(M.competicion(V)&&j.juega)l.push(j.out?'Fuera':j.puntos+' aciertos');if(!solo()&&j.lleva&&['sala','juego'].includes(V.fase))l.push(j.lleva+(j.lleva>1?' cartones':' cartón'));if(!l.length||V.fase!=='sala'||j.lineas||j.bingos)l.push(j.lineas+(j.lineas===1?' línea':' líneas'),j.bingos+(j.bingos===1?' bingo':' bingos'));if(j.bombo&&V.fase==='sala')l.push('lleva el bombo');return`<span class="pr">${l.join(' · ')}</span>`};
const dinero=()=>V.bote||V.hucha?.guardado||V.idos.length||V.jug.some(j=>j.saldo);
// Quién ha dado ya su OK para empezar
const falta=()=>solo()?0:V.jug.filter(j=>j.espera).length,diceOk=j=>solo()||V.fase==='juego'||j.bombo||!j.con?'':j.espera?'<em class="ok">Falta su OK</em>':'<em class="ok si">✓ OK</em>';
const botonOk=()=>{const y=V.jug[V.yo.i],n=falta();return`<button data-a="listo" class="${y.listo?'dado':'p'}" aria-pressed="${y.listo}">${y.listo?`✓ OK dado${n?` · ${n>1?'faltan':'falta'} ${n}`:''}`:'Dar el OK'}</button>`};
const gente=(quitar)=>`<ul class="gente">${V.jug.map((j,i)=>`<li ${punto(j.color)} class="${j.con?'':'off'}"><i>${esc(j.nombre[0].toUpperCase())}</i><span class="q"><b>${esc(j.nombre)}${i===V.yo?.i?' (tú)':''}</b>${j.con?premios(j):(V.fase==='sala'?'<span class="pr">Sin conexión · no juega esta ronda</span>':'<span class="pr">Sin conexión</span>')}${diceOk(j)}</span>${modo(V.ops)==='reves'&&V.fase==='juego'&&j.juega?`<span class="am${j.out?' ko':''}">${j.out?'Fuera':j.vivos===1?'Queda 1':'Quedan '+j.vivos}</span>`:j.am&&j.con?`<span class="am">A 1 de ${j.am==='linea'?'línea':'bingo'}</span>`:''}${dinero()?`<span class="sal ${j.saldo>0?'mas':j.saldo<0?'men':''}">${signo(j.saldo)}</span>`:''}${quitar&&i!==V.yo?.i&&!j.bot?`<button data-a="quita" data-i="${i}">${seguro==='q'+i?'¿Seguro?':'Quitar'}</button>`:''}</li>`).join('')}${dinero()?V.idos.map(d=>`<li class="off" ${punto(0)}><i>${esc(d.nombre[0].toUpperCase())}</i><span class="q"><b>${esc(d.nombre)}</b><span class="pr">Ya no está</span></span><span class="sal">${signo(d.saldo)}</span></li>`).join(''):''}${V.hucha?.guardado?`<li class="hucha"><i>★</i><span class="q"><b>Bote acumulado</b></span><span class="sal">${eur(V.hucha.guardado)}</span></li>`:''}</ul>`;
// fila: resalta la línea premiada. sal: bolas que han salido
function carton(c,k,{sal,marca,color=0,toca=false,fila=-1,mini=false,meta=null,cerca=null}){
 return`<div class="carton${mini?' mini':''}${cerca?.todo?' casi':''}" ${punto(color)}>${c.map((n,i)=>{const f=i/9|0;if(mini&&fila>=0&&f!==fila)return'';const br=cerca?.f[f]?' br':'';if(!n&&cerca&&facil())return '';if(!n)return`<span class="h${br}"></span>`;const m=marca.has(n),cl=(m?'m':'')+(f===fila||meta?.pre?.has(n)?' pre':'')+(meta?.ob?.has(n)?' ob':'')+(br||(cerca?.n.has(n)?' br':''))+(cerca?.q.has(n)?' busca':'');
  return toca?`<button class="${cl}" aria-label="Número ${n}, fila ${f+1}${meta?.ob?.has(n)?', objetivo':''}" data-n="${n}" data-k="${k}" aria-pressed="${m}">${n}</button>`:`<span class="${cl}">${n}</span>`}).join('')}</div>`}
// Lo que está a un número (o completo y sin cantar), según lo que cada persona lleva marcado: así no delata un número que se le ha pasado
function aUno(c,marca){const r={f:[],n:new Set(),q:new Set(),todo:false};if(V.fase!=='juego'||(M.competicion(V)||modo(V.ops)==='reves'))return r;
 const casi=l=>{const x=l.filter(n=>!marca.has(n));if(x.length>1)return false;for(const n of x)r.q.add(n);return true};
 for(const l of M.metas(c,V.figura))if(casi(l)){if(V.figura)for(const n of l)r.n.add(n);else r.todo=true}
 if(V.ops.modo==='doble'&&V.linea&&!V.doble&&[0,1,2].some(f=>M.fila(c,f).every(n=>marca.has(n))))for(let f=0;f<3;f++){const l=M.fila(c,f);if(l.some(n=>!marca.has(n)))r.f[f]=casi(l)}
 if(!r.todo&&M.conLinea(V)&&!V.linea)for(const f of [0,1,2])r.f[f]=casi(M.fila(c,f));return r}
// Números de la figura: los que hay que conseguir y, en el cartón ganador, los conseguidos
const objetivo=c=>V.figura&&V.figura!=='fila'?{ob:new Set(M.metas(c,V.figura).flat())}:null;
const lograda=c=>{if(!V.figura)return null;const s=new Set(V.bolas),l=M.metas(c,V.figura).find(l=>l.every(n=>s.has(n)));return l?{pre:new Set(l)}:null};
// Al acabar una partida, en todas las pantallas a la vez; se quita sola o al tocarla
let fiestaVista='',tf=0;const quitaFiesta=()=>{clearTimeout(tf);const f=$('#fiesta');f?.remove();return!!f};
function fiesta(){quitaFiesta();const g=V.bingo,l=[...new Set(g.map(x=>x.nombre))],mio=g.some(x=>x.i===V.yo?.i&&V.yo.i>=0),largo=Math.max(...l.map(n=>n.length)),z=(i,j)=>{const x=Math.sin((i+j)*127.1+3.7)*43758.5;return x-Math.floor(x)},d=document.createElement('div');
 d.id='fiesta';d.dataset.a='fiesta';d.setAttribute('role','status');d.style.setProperty('--nom',Math.min(26,118/Math.max(largo,3)).toFixed(1)+'vw');
 const total=g.reduce((t,x)=>t+(x.gana||0)+(x.extra||0),0);
 d.innerHTML=`<div class="destellos" aria-hidden="true">${[0,1,2,3].map(i=>`<i style="--i:${i};--c:${BOLA[i+1]}">${Array.from({length:16},(_,j)=>`<b style="--a:${j*22.5}deg"></b>`).join('')}</i>`).join('')}</div><div class="mon" aria-hidden="true">${Array.from({length:34},(_,i)=>`<u style="left:${(z(i,0)*96).toFixed(1)}%;--w:${(26+z(i,9)*30).toFixed(0)}px;--z:${(z(i,20)*80-40).toFixed(0)}deg;--g:${(z(i,30)*1100+500).toFixed(0)}deg;--d:${(z(i,70)*2.2).toFixed(2)}s;--v:${(1.9+z(i,33)*1.6).toFixed(2)}s;--q:${(z(i,50)*92).toFixed(0)}%">${total?'€':'★'}</u>`).join('')}</div><div class="g">${(M.competicion(V)||modo(V.ops)==='reves')?(l.length>1?'¡Ganan!':'¡Gana!'):'¡Bingo!'}</div>${l.slice(0,4).map(n=>`<h2${l.length>1?` style="font-size:min(var(--nom),${(56/Math.min(l.length,4)).toFixed(0)}vh,15vmax)"`:''}>${esc(n)}</h2>`).join('')}${l.length>4?`<p>y ${l.length-4} más</p>`:''}${total?`<div class="d">${eur(total)}</div>`:''}${mio?`<p>${l.length>1?'¡Has ganado con '+(l.length-1)+' más!':'¡Has ganado!'}</p>`:''}<small>Ronda ${V.ronda} · ${V.bolas.length} bolas · Ver resultado</small>`;
 document.body.append(d);[1319,1568,2093,1760,2349].forEach((f,i)=>{nota(f,.15+i*.13,.12,.07,'sine');nota(f*1.5,.2+i*.13,.1,.04,'sine')});tf=setTimeout(quitaFiesta,5500)}
const ganan=(g,t)=>t==='doble'?'¡Doble línea de '+nombres(g)+'!':(M.competicion(V)||modo(V.ops)==='reves')?`¡${g.length>1?'Ganan':'Gana'} ${nombres(g)}!`:`¡${t==='linea'?'Línea':'Bingo'} de ${nombres(g)}!`;
const nombres=g=>{const l=[...new Set(g.map(x=>esc(x.nombre)))];return l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0]};
const confeti=()=>`<div class="conf" aria-hidden="true">${Array.from({length:40},(_,i)=>{const z=j=>{const x=Math.sin((i+j)*127.1+3.7)*43758.5;return x-Math.floor(x)};return`<u style="left:${(z(0)*100).toFixed(1)}%;background:${BOLA[i%8]};--x:${(z(9)*90-45).toFixed(0)}px;--g:${(z(20)*900+300).toFixed(0)}deg;--d:${(z(70)*1.4).toFixed(2)}s;--v:${(2.4+z(33)*1.8).toFixed(2)}s"></u>`}).join('')}</div>`;

const pista=()=>M.competicion(V)?MODOS[modo(V.ops)][1]:marcador()?marcador():V.figura?`Gana quien complete ${FIGURA[V.figura][1]}.`:(M.competicion(V)||modo(V.ops)==='reves')?'Gana quien más tarde en tacharlo todo.':V.hucha?.hay?`Bote acumulado de ${eur(V.hucha.hay)} para quien cante bingo hasta la bola ${V.hucha.limite}.`:'Atentos a vuestros cartones.';
function zonaBola(){const k=V.canto,n=V.bolas.at(-1);
 const salta=mando()?'<button data-a="salta" class="salta">Saltar</button>':'';
 if(V.previa&&V.fase==='juego')return V.previa.cuenta?{k:'c'+V.previa.cuenta,b:`<span class="bola grande cuenta" style="--c:#f2c45a"><b>${V.previa.cuenta}</b></span>`,d:`<strong>La primera bola sale en ${V.previa.cuenta}</strong><p>${pista()}</p>`}:`<div class="canto previa"><p>${textoPrevia(V)}</p>${salta}</div>`;
 if(k&&!k.visto)return`<div class="canto revisa"><strong><small>${esc(k.gana[0].nombre)}:</small> ${k.tipo==='doble'?'¡Doble línea!':k.tipo==='linea'?'¡Líneaaaa!':'¡Bingoooo!'}</strong><p><b>${Locutor.canto}</b> ${k.guion==='var'?'Aquí hay VAR: comprobando…':'Revisando los números…'} Si alguien más lo tiene, que cante ahora.</p>${salta}<div class="plazo"><i style="animation-duration:${k.dura}ms"></i></div></div>`;
 if(k)return`<div class="canto ${k.ok?'ok':'mal'}"><strong>${k.ok?`${ganan(k.gana,k.tipo)}${k.valor?` ${eur(k.valor)}`:''}`:`Falsa alarma de ${nombres(k.gana)}`}</strong>${k.ok?`${carton(k.gana[0].c,0,{sal:null,marca:new Set(V.bolas),color:k.gana[0].color,fila:k.tipo==='linea'?k.gana[0].f:-1,mini:k.tipo==='linea',meta:lograda(k.gana[0].c)})}<p>${(M.competicion(V)||modo(V.ops)==='reves')?(M.competicion(V)?'Resultado por aciertos del mejor cartón.':'Es quien más ha aguantado.'):(k.extra?`¡Y se lleva el bote acumulado de ${eur(k.extra)}! `:'')+'Si alguien más lo tiene, que cante ahora.'}</p>`:`<p>Ese ${k.tipo==='doble'?'cartón no tiene dos filas completas':k.tipo==='linea'?'cartón no tiene línea':V.figura?'cartón no tiene la figura':'cartón no está completo'}. El juego sigue.</p>`}<div class="plazo"><i style="animation-duration:${k.dura}ms"></i></div></div>`;
 if(!n)return{k:'?',b:'<span class="bola gris"><b>?</b></span>',d:`<strong>Va a salir la primera bola</strong><p>${pista()}</p>`};
 return{k:V.ronda+':'+V.bolas.length,b:`<button class="repite" data-a="repite" aria-label="Repetir el número ${n}" title="Repetir número">${bola(n,'grande nueva')}<span aria-hidden="true">↻</span></button>`,d:`${frase()?`<em>${frase()}</em>`:''}<strong>${V.pausa?'Partida en pausa':marcador()|| (V.bolas.length===90?'Han salido todas':'Bola '+V.bolas.length+(V.hucha?.hay&&V.bolas.length<=V.hucha.limite?' · bote hasta la '+V.hucha.limite:' de 90'))}</strong><div class="ult" aria-label="Bolas anteriores">${V.bolas.slice(-6,-1).reverse().map(x=>bola(x)).join('')}</div>`}}
// El bombo se queda quieto en su sitio y solo se cambia la bola: así cada una sale rodando una vez y no se repite al pausar o al marcar
let rodada='';const ESCENA=()=>`<div class="sale"><div class="esc"><div class="jaula">${bombo()}</div><div id="zbol"></div></div><div class="dat" id="zdat"></div></div>`;
function pintaBola(){const x=zonaBola();if(typeof x==='string')return pon('zbola',x);const h=ESCENA(),nueva=antes.zbola!==h;
 if(nueva){pon('zbola',h);delete antes.zbol;delete antes.zdat}
 if(nueva||x.k!==rodada){const gira=x.k!==rodada&&x.k!=='?';pon('zbol',gira?x.b:x.b.replace(' nueva',''));if(gira){const j=$('.jaula');j.classList.remove('gira');void j.offsetWidth;j.classList.add('gira');if(!x.k.startsWith('c'))Espectaculo.mezcla(j)}rodada=x.k}
 pon('zdat',x.d)}
const misMarcas=k=>marcado()==='solo'?new Set(V.bolas):new Set(marcas.m?.[k]||[]);
function zonaCartones(){if(!V.yo?.cartones.length)return'<div class="pn"><h2>Partida en marcha</h2><p>' + (V.yo?.descansa?'Estabas sin conexión al empezar. Esta ronda no cuenta para ti.':'Has entrado con la partida empezada. Juegas en la siguiente.') + '</p>'+(V.yo?mios('Mis cartones')+reparto():'')+'</div>';
 const c=V.jug[V.yo.i]?.color||0;if(facil())return ampliado(c);return V.yo.cartones.map((x,k)=>carton(x,k,{marca:misMarcas(k),cerca:aUno(x,misMarcas(k)),color:c,toca:marcado()==='mano'&&V.fase==='juego',meta:objetivo(x)})).join('')}
function zonaCantar(){if(!V.yo?.cartones.length)return'';
 if(M.competicion(V)){const j=V.jug[V.yo.i];return `<div class="vida"><strong>${j.out?'Eliminado en la bola '+j.out:'Mejor cartón · '+j.puntos+' de 15'}</strong><small>${V.ops.modo==='flash'?'Final en la bola 30':'Corte cada 10 bolas'}</small></div>`}
 if(modo(V.ops)==='reves'){const j=V.jug[V.yo.i];return`<div class="vida${j.out?' no':''}"><strong>${j.out?`Lo has tachado todo en la bola ${j.out}`:`Sigues dentro: ${j.vivos===1?'te queda 1 número':`te quedan ${j.vivos} números`}`}</strong>${V.bote?`<small>Premio: ${eur(V.bote.bingo)}</small>`:''}</div>`}
 if(V.yo.bloqueado)return '<div class="vida"><strong>Podrás cantar en la próxima bola</strong></div>';
 const k=V.canto,auto=marcado()==='solo'||facil()&&pref.guia!==false,tengo=t=>M.premio(V.yo.cartones,V.bolas,t,V.figura);
 return M.tipos(V).map(t=>{const no=V.yo.bloqueado||V[t]||V.previa||(k&&(k.tipo!==t||k.gana.some(g=>g.i===V.yo.i)))||V.fase!=='juego';return`<button class="canta ${t==='doble'?'linea':t}${!no&&auto&&tengo(t)?' ya':''}" data-a="canta" data-t="${t}" ${no?'disabled':''}>${t==='doble'?(V.doble?'Doble de '+nombres(V.doble):'¡Doble línea!'):t==='linea'?(V.linea?`Línea de ${nombres(V.linea)}`:'¡Línea!'):'¡Bingo!'}${V.figura?`<small>${FIGURA[V.figura][0]}${V.bote?' · '+eur(V.bote.bingo):''}</small>`:V.bote&&!V[t]?`<small>${eur(V.bote[t]+(t==='bingo'&&V.fase==='fin'&&!V.linea?V.bote.linea:0))}${t==='bingo'&&V.fase==='juego'&&V.hucha?.hay&&V.bolas.length<=V.hucha.limite?`<span class="mb"> + bote ${eur(V.hucha.hay)}</span>`:''}</small>`:''}</button>`}).join('')}
const zonaPanel=()=>{const s=new Set(V.bolas),u=V.bolas.at(-1);return`<div class="tablero" aria-label="Bolas que han salido">${Array.from({length:90},(_,i)=>`<span class="${s.has(i+1)?'s':''}${u===i+1?' u':''}" style="--c:${BOLA[M.columna(i+1)]}">${i+1}</span>`).join('')}</div>`};
const zonaMando=()=>vozYreglas()+(V.torneo?botonCopa():'')+(V.yo?miMarca():'')+(mando()&&V.fase==='juego'?`<label class="ritmo">Ritmo de las bolas<select data-o="ritmo">${opc(RITMOS,V.ops.ritmo)}</select></label><div class="bt"><button data-a="corta">${seguro==='corta'?'¿Seguro?':'Terminar partida'}</button>${o?'<button data-a="bombo">Bombo y relevo</button>':''}</div>`:'');
// La noche en resumen: puestos y títulos de broma
const TITULO={racha:['En racha',n=>`${n} partidas seguidas con premio`],lineas:['Cazalíneas',n=>`${n} líneas cantadas`],botes:['Rompebotes',n=>n>1?`${n} botes acumulados`:'se llevó el bote acumulado'],casi:['Casi, casi',n=>`${n>1?n+' veces':'una vez'} a un número del bingo`],falsas:['Dedo rápido',n=>n>1?`${n} falsas alarmas`:'una falsa alarma'],gafe:['Gafe de la noche',n=>`${n} partidas y ningún premio`]};
const clasifica=()=>{const n=V.noche;if(!n?.l.length)return dinero()?'<h3>Cuentas finales</h3>'+gente():'';const plata=n.l.some(j=>j.saldo);
 return`<h3>Clasificación de la noche</h3><ol class="noche">${n.l.map(j=>`<li ${punto(j.color)}><i class="m${j.bingos+j.lineas?j.puesto:0}">${j.puesto}</i><span class="q"><b>${esc(j.nombre)}${j.i>=0&&j.i===V.yo?.i?' (tú)':''}</b><span class="pr">${j.bingos} ${j.bingos===1?'bingo':'bingos'} · ${j.lineas} ${j.lineas===1?'línea':'líneas'} en ${j.partidas} ${j.partidas===1?'partida':'partidas'}</span></span>${plata?`<span class="sal ${j.saldo>0?'mas':j.saldo<0?'men':''}">${signo(j.saldo)}</span>`:''}</li>`).join('')}</ol>${n.titulos.length?`<ul class="titulos">${n.titulos.map(t=>`<li><b>${TITULO[t.t][0]}</b><span>${nombres(t.q.map(nombre=>({nombre})))}<small>${TITULO[t.t][1](t.n)}</small></span></li>`).join('')}</ul>`:''}`};
const zonaFin=()=>{if(V.fase==='adios')return`<div class="velo"><div class="caja fin adios"><h2>¡Hasta la próxima!</h2>${V.torneo?tablaCopa(V.torneo):''}${clasifica()}${V.hucha?.devuelto?`<p>Los ${eur(V.hucha.devuelto)} que quedaban en el bote acumulado vuelven a quienes los pusieron.</p>`:''}<p>${Locutor.cierre}</p><div class="final"><div class="bt">${mando()?'<button data-a="sala">Una más</button>':''}<button class="p" data-a="fuera">Salir</button></div></div></div></div>`;
 if(V.fase!=='fin')return'';const g=V.bingo,mio=g.some(x=>x.i===V.yo?.i&&V.yo.i>=0);
 return`<div class="velo"><div class="caja fin"><div class="podio">${confeti()}${carton(g[0].c,0,{marca:new Set(V.bolas),color:g[0].color,meta:lograda(g[0].c)})}</div><h2>${mio?((M.competicion(V)||modo(V.ops)==='reves')?'¡Has ganado!':'¡Bingo! Has ganado'):ganan(g,'bingo')}</h2>${marcador()?`<p><b>${marcador()}</b></p>`:''}${V.doble?`<p>Doble línea · ${nombres(V.doble)}</p>`:''}${V.oro?`<p>${g.some(x=>x.bonus)?'Punto extra · '+nombres(g.filter(x=>x.bonus)):'Ningún cartón ganador tenía el oro.'}</p>`:''}${V.torneo?tablaCopa(V.torneo):''}<div class="filaLiga"><button data-a="repaso">Ver cartones y bolas</button><button data-a="liga">Liga y trofeos</button></div>${solo()||tele()?'':`<div class="rx fija">${reacs()}</div>`}<p>${g.length>1?`Premio compartido entre ${nombres(g)}. `:''}${V.figura?`Figura: ${FIGURA[V.figura][0].replace(/^[LU]/,x=>x.toLowerCase())}. `:''}Con ${V.bolas.length} bolas.${!M.conLinea(V)?'':V.linea?V.bote?'':` La línea fue de ${nombres(V.linea)}.`:V.bote?' Nadie cantó línea y su premio se suma al bingo.':' Nadie cantó línea.'}${V.bote?.cae?` ¡Ha caído el bote acumulado de ${eur(V.bote.cae)}!`:V.bote?.hucha?` El bote acumulado sube a ${eur(V.hucha.guardado)}.`:''}</p>${V.bote?`<ul class="cobros">${[['Línea',V.linea],['Doble línea',V.doble],[M.conLinea(V)?'Bingo':'Premio',g],['Bote acumulado',V.bote.cae?g:null,'extra']].flatMap(([t,l,k='gana'])=>(l||[]).map(x=>`<li>${t}: <b>${esc(x.nombre)}</b><strong>${eur(x[k])}</strong></li>`)).join('')}</ul><h3>Cuentas de la sala</h3>`:''}${gente()}<div class="final">${V.torneo&&V.torneo.rondas.length>=V.torneo.meta?(mando()?'<div class="bt"><button data-a="sala">Volver a la sala</button><button class="p" data-a="cierre">Cerrar por hoy</button></div>':'<p>Campeonato terminado</p>'):(V.yo?(solo()?'':mios('Próxima partida'))+reparto():'')+(mando()?`<div class="bt">${falta()?`<button data-a="empieza">${falta()>1?`Faltan ${falta()} OK`:'Falta 1 OK'}</button>`:'<button class="p" data-a="empieza">Otra partida</button>'}<button data-a="sala">${solo()?'Volver al menú':'Ajustes'}</button>${solo()?'':'<button data-a="cierre">Cerrar por hoy</button>'}</div>`:V.yo?`<div class="bt">${botonOk()}</div>`:'<p>Esperando a que empiece otra partida.</p>')}</div></div></div>`};

// Solo se toca el trozo de pantalla que cambia, para no cortar animaciones ni perder el foco
const antes={};function pon(id,h){const d=$('#'+id);if(d&&antes[id]!==h){antes[id]=h;const a=d.contains(document.activeElement)?document.activeElement.dataset:null;d.innerHTML=h;if(a)(a.n?d.querySelector(`[data-n="${a.n}"][data-k="${a.k}"]`):a.a?d.querySelector(`[data-a="${a.a}"]${a.t?`[data-t="${a.t}"]`:''}`):null)?.focus({preventScroll:true})}}
let capa='';function base(k,h){if(capa===k)return;capa=k;for(const x in antes)delete antes[x];$('#app').innerHTML=h;document.body.className='v-'+k.split(' ')[0];mira?.disconnect();if($('#zcar'))mira?.observe($('#zcar'));scrollTo(0,0)}
let door=null
function closeDoor(){
 if(door){door.stop();door=null}
}
function number40(){
 let n
 do{n=crypto.getRandomValues(new Uint32Array(1))[0]}while(n>=4294000000)
 return String(n%1000000).padStart(6,'0')
}
function pretty40(pin){return pin.slice(0,3)+' '+pin.slice(3)}
let lobbyKey='',lastDoor=''
function hostingB(){return !!(o&&S&&o.rol==='anfitrion'&&vista==='sala'&&V?.fase==='sala')}
function syncDoor(){
 if(hostingB()){
  if(lobbyKey!==o.cod){lobbyKey=o.cod;renew40()}
  show40()
 }else{
  lobbyKey=''
  if(door&&(door.owner||vista!=='online'))closeDoor()
  if(vista!=='online')$('#acceso29')?.close()
 }
}
function modalB(html){
 let dialog=$('#acceso29')
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='acceso29';dialog.setAttribute('aria-label','Acceso a la sala')
  dialog.addEventListener('cancel',ev=>{ev.preventDefault();if(!door?.owner)cancel40()})
  document.body.append(dialog)
 }
 dialog.innerHTML=html
 if(!dialog.open)dialog.showModal()
}
function cancel40(){closeDoor();$('#acceso29')?.close()}
function renew40(){
 if(!hostingB())return
 if(!crypto.subtle||typeof WebSocket==='undefined')return avisa('Abre el juego por HTTPS')
 startDoor(true,number40())
}
function show40(){
 if(!hostingB())return
 const active=door?.ready&&door.owner,number=active?pretty40(door.pin):door?'··· ···':'Renovar'
 for(let b of document.querySelectorAll('[data-number29]'))b.textContent=number
 if($('#time29'))$('#time29').textContent=active?'Caduca en '+Math.max(1,Math.ceil((door.end-Date.now())/60000))+' min':door?'Conectando…':'Código caducado'
 const g=door&&[...door.guests.values()].find(x=>x.name&&!x.answer)
 if(!g){lastDoor='';$('#acceso29')?.close();return}
 if(g.id===lastDoor&&$('#acceso29')?.open)return
 lastDoor=g.id
 modalB('<h2>'+esc(g.name)+'</h2><p>'+(g.tv?'Quiere ver la partida en TV.':'Quiere jugar al bingo.')+'</p><p>Comprueba que esta referencia aparece en su pantalla.</p><div class="big40">'+g.check+'</div><div class="bt"><button class="p" data-door="yes">Aceptar</button><button data-door="no">Rechazar</button></div>')
}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-door]');if(!b)return
 const k=b.dataset.door
 if(k==='cancel')return cancel40()
 if(!hostingB())return
 if(k==='new'||k==='copy'&&!door)return renew40()
 if(k==='copy'){
  if(!door.ready)return
  try{await navigator.clipboard.writeText(door.pin);avisa('Número copiado');if($('#time29'))$('#time29').textContent='Número copiado'}
  catch{avisa('Comparte las seis cifras que ves en pantalla.')}
 }else if(k==='yes'||k==='no')door?.decide(lastDoor,k==='yes')
})
function startDoor(owner,pin,tvMode=false){
 closeDoor()
 if(typeof crypto==="undefined"||!crypto.subtle||typeof WebSocket==='undefined')return avisa('Abre el juego por HTTPS')
 const enc=new TextEncoder(),dec=new TextDecoder(),sub=crypto.subtle
 const topic='bf29/access/'+pin,id=Red.randomHex(),guests=new Map()
 const start=Date.now(),end=start+(owner?600000:90000)
 let wires=[],timer,readyAt=0,rx=Promise.resolve(),active=true,remote=null,local=null,next=0,attempts=[],approved=false
 const d=door={owner,pin,id,guests,start,end,ready:false,warn:'',stop,decide}
 function stop(){active=false;clearInterval(timer);for(let w of wires)w.close()}
 function finish(message){
  if(!active)return
  closeDoor()
  if(owner){show40();return}
  modalB('<h2>'+esc(message)+'</h2><button data-door="cancel">Volver</button>')
 }
 function send(type,to,content){
  if(!active)return
  let data=enc.encode(JSON.stringify({type,to,from:id,content}))
  for(let w of wires)w.send(topic,data)
 }
 async function keys(){
  let pair=await sub.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey'])
  return {key:pair.privateKey,pub:await sub.exportKey('jwk',pair.publicKey)}
 }
 async function agree(mine,other,guest,leader){
  const pk=await sub.importKey('jwk',other,{name:'ECDH',namedCurve:'P-256'},false,[])
  const key=await sub.deriveKey({name:'ECDH',public:pk},mine.key,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const pair=owner?[other,mine.pub]:[mine.pub,other]
  const tag=[topic,guest,leader,...pair.map(p=>p.x+'.'+p.y)].join('/')
  const fp=new Uint8Array(await sub.digest('SHA-256',enc.encode(tag)))
  return {key,tag,check:Array.from(fp.slice(0,4),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase().replace(/^(.{4})/,'$1 ')}
 }
 async function seal(g,kind,value){
  let iv=crypto.getRandomValues(new Uint8Array(12))
  let bytes=await sub.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(g.tag+'/'+kind)},g.key,enc.encode(JSON.stringify(value)))
  return Array.from(iv).concat(Array.from(new Uint8Array(bytes)))
 }
 async function unseal(g,kind,v){
  if(!Array.isArray(v)||v.length>512)throw Error()
  return JSON.parse(dec.decode(await sub.decrypt({name:'AES-GCM',iv:new Uint8Array(v.slice(0,12)),additionalData:enc.encode(g.tag+'/'+kind)},g.key,new Uint8Array(v.slice(12)))))
 }
 async function decide(who,yes){
  let g=guests.get(who)
  if(!owner||!active||!g||!g.name||g.answer||g.busy||!hostingB())return
  g.busy=true
  try{
   g.answer=await seal(g,'answer',yes?{room:o.cod}:{denied:true})
   send('answer',who,g.answer);show40()
  }catch(err){g.busy=false;d.warn='No se pudo responder. Inténtalo otra vez.';show40()}
 }
 async function handle(p){
  if(!active||!p||p.from===id||!/^[a-f0-9]{32}$/.test(p.from)||p.to!==id&&p.to!=='*')return
  const {type,content,from}=p
  if(owner){
   if(type==='probe'){if(d.ready||id<from)send('occupied',from,1);return}
   if(type==='occupied'&&p.to===id){renew40();return}
   if(!d.ready||!hostingB())return
   let g=guests.get(from)
   if(type==='knock'){
    if(!g){
     attempts=attempts.filter(t=>Date.now()-t<60000)
     if(attempts.length>=24||guests.size>=32){send('busy',from,1);return}
     attempts.push(Date.now())
     const mine=await keys()
     g=Object.assign(await agree(mine,content,from,id),{id:from,pub:mine.pub,until:Date.now()+95000})
     if(!active)return
     guests.set(from,g)
    }
    send('hello',from,g.pub)
   }else if(type==='request'&&g){
    if(g.answer){send('answer',from,g.answer);return}
    if(!g.name){
     let info=await unseal(g,'request',content)
     g.tv=!!info.tv;g.name=String(info.name||'Jugador').slice(0,14)
     show40()
    }
   }
  }else if(type==='busy'&&!remote)finish('Demasiadas solicitudes. Prueba en un minuto.')
  else if(type==='hello'&&local){
   if(remote){if(remote.id!==from)finish('Hay dos salas con ese número. Pide un código nuevo.');return}
   remote=Object.assign(await agree(local,content,id,from),{id:from})
   remote.request=await seal(remote,'request',{name:tvMode?'Televisión':pref.nombre,tv:tvMode})
   send('request',from,remote.request)
   if(active)modalB('<small>SALA '+pretty40(pin)+'</small><h2>Esperando permiso</h2><p>Compara esta referencia con el anfitrión. No tienes que escribirla.</p><div class="big40">'+remote.check+'</div><button class="dark" data-door="cancel">Cancelar</button>')
  }else if(remote&&from===remote.id&&type==='answer'){
   let info=await unseal(remote,'answer',content)
   if(!active||approved)return
   if(info.denied)return finish('El anfitrión rechazó la solicitud')
   if(/^[a-f0-9]{32}$/.test(info.room)){approved=true;cancel40();if(vista!=='online'||!$('#cod'))return;$('#cod').value=info.room;ACC[tvMode?'tele':'unirme']();pintar()}
  }
 }
 function changed(){
  if(!active)return
  if(wires.some(w=>w.online)){
   if(owner){send('probe','*',1);if(!readyAt)readyAt=Date.now()+800}
   else if(local)send('knock','*',local.pub)
  }else{readyAt=0;d.ready=false}
  if(owner)show40()
 }
 function tick(){
  if(!active)return
  let now=Date.now()
  if(now>=d.end)return finish('La solicitud ha caducado')
  if(owner){
   if(readyAt&&now>=readyAt)d.ready=true
   for(let [k,g] of guests)if(g.until<now)guests.delete(k)
   show40()
  }else{
   if(!remote&&now-start>20000)return finish(wires.some(w=>w.online)?'No se encontró la sala. Revisa el número.':'No se pudo conectar a MQTT')
   if(now>=next&&local){
    next=now+2300
    if(!remote)send('knock','*',local.pub)
    else if(remote.request)send('request',remote.id,remote.request)
   }
  }
 }
 if(!owner){
  modalB('<h2>Buscando la sala</h2><div class="big40">'+pretty40(pin)+'</div><button class="dark" data-door="cancel">Cancelar</button>')
  keys().then(k=>{local=k;tick()}).catch(()=>finish('No se pudo iniciar el cifrado'))
 }
 wires=Red.brokers.map(url=>Red.mqttWire(url,topic,bytes=>{
  if(bytes.length>2048)return
  rx=rx.then(()=>handle(JSON.parse(dec.decode(bytes)))).catch(()=>{})
 },changed))
 timer=setInterval(tick,400)
 if(owner)show40()
}


function limpiaClave(v){
 let t=String(v||'').trim().replace(/\*\*/g,'')
 let m=t.match(/#s=([^\s&]+)/i)
 return (m?m[1]:t).replace(/[\s\u200b\u2010-\u2015-]/g,'').toLowerCase()
}
function bloques(c){return c.match(/.{1,4}/g)?.join('-')||''}
function estadoClave(){
 const campo=$('#cod');if(!campo)return
 let c=limpiaClave(campo.value),larga=/^[a-f0-9]{32}$/.test(c),valida=larga||/^\d{6}$/.test(c)
 $('#gruposB').textContent=larga?'Invitación privada':pretty40((c.replace(/[^0-9]/g,'')+'······').slice(0,6))



 $('#cantidadB').textContent=larga?'Enlace listo':valida?'Código completo':/[^0-9]/.test(c)||c.length>6?'Revisa el código o pega la invitación completa':c.length+' de 6 cifras'
 for(let b of document.querySelectorAll('[data-a="tele"],[data-a="unirme"]'))b.disabled=!valida
}
function accesoB(){
 return `<div class="menu sala accesoB"><h2>${codIni?'Invitación recibida':'Jugar en familia'}</h2>
 <label>Tu nombre<input id="nombre" maxlength="16" autocomplete="nickname" value="${esc(pref.nombre)}"></label>
 ${codIni?'':'<button class="p" data-a="crear">Crear sala</button>'}
 <label>Código de seis cifras o enlace<input id="cod" inputmode="numeric" type="text" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Escribe el número o pega el enlace" value="${esc(codIni)}"></label>
 <div id="gruposB"></div><small id="cantidadB" aria-live="polite"></small>
 <div class="editaB"><button data-b="pega">Pegar</button><button data-b="borra">⌫ Borrar</button><button data-b="limpia">Limpiar</button></div>
 <div id="teclasB">${Array.from('1234567890',v=>'<button data-b="'+v+'">'+v+'</button>').join('')}</div>
 <button class="p" data-a="unirme">Unirme a la sala</button><button data-a="tele">Ver la sala en una tele</button></div>`
}
document.addEventListener('input',e=>{if(e.target.id==='cod')estadoClave()})
document.addEventListener('click',async e=>{
 const k=e.target.closest('[data-b]')?.dataset.b;if(!k)return
 const campo=$('#cod')
 if(k==='copiar'){
  try{await navigator.clipboard.writeText(bloques(o.cod));e.target.textContent='Clave copiada'}catch{e.target.textContent='Mantén pulsada la clave para copiar'}
  return
 }
 if(!campo)return
 const v=limpiaClave(campo.value)
 if(k==='pega'){
  try{let t=await navigator.clipboard.readText();if(!t)throw Error();campo.value=t}
  catch{campo.focus();campo.select();$('#cantidadB').textContent='Mantén pulsado el campo y elige Pegar';return}
 }else campo.value=k==='limpia'?'':k==='borra'?v.slice(0,-1):v.length<6?v+k:v
 estadoClave()
})

function pintar(){
 const dc=$('#campeonato[open]');if(dc&&V&&dc.dataset.fase!==V.fase)dc.close();
 document.documentElement.classList.toggle('facil',facil());
 document.documentElement.classList.toggle('quieto',facil()&&pref.quieto!==false);
 avisarFacil();if(V?.fase==='juego'){$('#copias[open]')?.close();$('#liga[open]')?.close()}if(V?.fase!=='fin')$('#repaso[open]')?.close();if(V?.fase!=='sala')$('#invitarQR[open]')?.close();pinta();syncDoor();historial()}
function pinta(){
 if(vista==='menu'){const p=pendiente();base('menu','<div id="z"></div>');
  pon('z',guirnalda()+`<div class="menu"><h1>Bingo Familiar</h1><p>2.9 · Salas MQTT cifradas</p><div class="heroes">${[22,7,0,15,90].map(n=>n?bola(n,'hero'):bombo()).join('')}</div>${aviso?`<p class="av" role="status">${aviso}</p>`:''}
  <div class="bt">${p?`<button class="p" data-a="vuelve">${p.o?`Volver a mi sala`:'Continuar partida'}</button>`:''}<button class="${p?'':'p'}" data-a="online">Jugar en familia</button><button data-a="solo">Practicar con la máquina</button><button data-a="liga">Liga y perfiles</button>${botonCopa()}${etiquetaFacil()}<button data-a="reglas">Reglas</button><button data-a="temas">Tema</button><button data-a="sonido">Locutor</button>${instala?'<button data-a="instalar">Instalar en este dispositivo</button>':''}</div>${web&&!suelta&&!instala&&(iphone||android)?`<p class="ios">${iphone?'Para instalarlo con su icono: abre esta página en Safari, toca Compartir y luego «Añadir a pantalla de inicio».':'Para instalarlo con su icono: abre el menú ⋮ de Chrome y toca «Instalar aplicación» o «Añadir a pantalla de inicio».'}</p>`:''}</div>`)}
 else if(vista==='online'){base('online','<div id="z"></div>');
  pon('z',cab('<button data-a="temas">Tema</button><button data-a="reglas">Reglas</button>','',ATRAS)+accesoB());estadoClave()}
 else if(vista==='solo'){base('solo','<div id="z"></div>');
  pon('z',cab('<button data-a="sonido">Locutor</button><button data-a="reglas">Reglas</button>','Practicar',ATRAS)+`<main class="hoja"><p class="lema">Juegas contra ${BOTS.slice(0,2).join(', ')} y ${BOTS[2]}.</p>${ajustes(pref.solo,M.bote(pref.solo,4*pref.solo.cartones))}<div class="bt pie"><button data-a="numeros">Mis números${pref.numsSolo?': sí':''}</button><button class="p" data-a="practica">Empezar</button></div></main>`)}
 else if(tele()&&['sala','juego'].includes(vista)){base('tele','<div id="zc"></div><div id="zb"></div><main><section id="zbola"></section><section id="zgen"></section><section id="zpan"></section></main><div id="zfin"></div>');
  const sala=!V||V.fase==='sala',dir=location.protocol==='file:'?'':location.host+location.pathname.replace(/index\.html$/,'');$('main').className=sala?'espera':'';
  pon('zc',cab(`<button data-a="voz" aria-pressed="${conVoz()}">${conVoz()?'Voz: sí':'Voz: no'}</button><button data-a="salir">Salir</button>`,sala?'Sala '+'privada':(V.pausa?'En pausa':modo(V.ops)==='clasico'?'Partida '+V.ronda:MODOS[modo(V.ops)][0])+' · sala '+'privada'));pon('zb',banda());
  if(sala)pon('zbola',`<div class="invita">${V?Espectaculo.qr():''}<div><p>Escanea el QR privado o pide al anfitrión las seis cifras.</p><p>${V?'La partida empieza cuando lo decida quien lleva el bombo.':'Buscando la sala…'}</p></div></div>`);if(!sala)pintaBola();
  pon('zgen',!V?'':`${!sala&&V.bote?`<p class="premios">${M.conLinea(V)?`<span class="${V.linea?'ya':''}">Línea <b>${eur(V.bote.linea)}</b></span>${V.bote.doble!=null?`<span>Doble <b>${eur(V.bote.doble)}</b></span>`:''}`:''}<span>${M.conLinea(V)?'Bingo':'Premio'} <b>${eur(V.bote.bingo)}</b></span>${V.hucha?.hay&&V.bolas.length<=V.hucha.limite?`<span>Bote <b>${eur(V.hucha.hay)}</b></span>`:''}</p>`:''}${sala?gente():Espectaculo.ranking()}`);
  pon('zpan',sala?'':zonaPanel());pon('zfin',V?zonaFin():'')}
 else if(vista==='sala'){base('sala','<div id="zc"></div><div id="zb"></div><main class="hoja"><div id="zs"></div><div id="zg"></div><div id="zo"></div><div id="zp"></div></main>');
  const m=V&&mando();$('main').className='hoja '+(m?'jefe '+pestana:'');
  pon('zc',cab(botones()));pon('zb',banda());
  pon('zs',`${m?'<button class="num29" data-door="copy" aria-label="Copiar código de sala"><small>Código</small><span data-number29>··· ···</span></button>':'<div class="cod"><small>Sala familiar</small></div>'}${m?`<button data-a="invita">Invitar · QR</button><div class="pes">${[['gente',`Personas (${V.jug.length})`],['ajus','Ajustes']].map(([k,t])=>`<button data-a="pestana" data-t="${k}" aria-pressed="${pestana===k}">${t}</button>`).join('')}</div>`:`<p>${V?'Empezamos cuando todos deis el OK.':'Entrando…'}</p>`}`);
  pon('zg',V?`${V.yo?`<div class="pn fijo">${m||V.torneo?botonCopa():''}${mios('Mis cartones')}${casillas()}${m&&V.jug.length>1?'<button class="pasa" data-a="bombo">Bombo y relevo</button>':''}</div>`:''}<div class="pn"><h2>${V.jug.length===1?'1 persona':V.jug.length+' personas'}</h2>${gente(m)}</div>`:'');
  pon('zo',!V?'':m?ajustes(V.ops,V.bote):`<div class="pn"><h2>${MODOS[modo(V.ops)][0]}</h2><p>${MODOS[modo(V.ops)][1]}${modo(V.ops)==='expres'?` Figura: ${FIGURA[V.ops.figura]?.[0]||'sorpresa'}.`:''}</p><p>Ritmo ${RITMOS.find(r=>r[0]===V.ops.ritmo)?.[1].toLowerCase()}.</p>${resumen(V.ops,V.bote)}</div>`);
  pon('zp',m?`<div class="bt pie"><button class="${falta()?'':'p'}" data-a="empieza">${falta()>1?`Faltan ${falta()} por dar el OK`:falta()?`Falta el OK de ${esc(V.jug.find(j=>j.espera).nombre)}`:V.jug.length>1?'Empezar partida':'Empezar sin esperar a nadie'}</button></div>`:V?.yo?`<div class="bt pie">${botonOk()}</div>`:'')}
 else if(vista==='juego'&&V){base('juego','<div id="zc"></div><div id="zb"></div><main><section id="zbola" aria-live="off"></section><section id="zcar"></section><section id="zcan"></section><aside><div class="pa"><button class="abreMando" data-a="ajustesPanel" aria-expanded="false" aria-controls="zman">Ajustes de partida</button><div id="zman"></div><h2>Jugadores</h2><div id="zgen"></div></div><div class="pa"><h2>Bolas que han salido</h2><div id="zpan"></div></div></aside></main><div id="zfin"></div>');
  {const m=$('main');m.classList.toggle('con',panel());m.classList.toggle('sin',!panel())}
  pon('zc',cab(botonesJuego(),V.pausa?'En pausa':modo(V.ops)==='clasico'?'Partida '+V.ronda:MODOS[modo(V.ops)][0]));pon('zb',banda());pintaBola();pon('zcar',zonaCartones());pon('zcan',zonaCantar());pon('zman',zonaMando());pon('zpan',zonaPanel());pon('zgen',gente());pon('zfin',zonaFin());ajusta()}}
// Los cartones ocupan todo el hueco libre: se prueban de una a cuatro columnas y gana la que deja las casillas más grandes
// Se reserva espacio para las pestañas únicamente cuando hacen falta.
function medidaCartones(w,h,n,manual){
 const W=Math.max(0,w-6),H=Math.max(0,h-8),min=manual?29:25;
 let mejor=null;
 for(let c=1;c<=n;c++){
  const filas=Math.ceil(n/c),cw=Math.min(84,((W-8*(c-1))/c-26)/9);
  const ch=Math.min(104,((H-8*(filas-1))/filas-14)/3,cw*1.27);
  if(cw<min-1||ch<min)continue;
  const valor=Math.min(ch,cw)+.07*ch;
  if(!mejor||valor>mejor.valor)mejor={c,cw,ch,valor,paginas:false}
 }
 if(mejor)return mejor;
 const paginas=n>1,cw=Math.max(1,Math.min(74,(W-26)/9)),ch=Math.max(26,Math.min(cw*1.35,(H-14-(paginas?54:0))/3));
 return {c:1,cw,ch,paginas}
}
let indiceMovil=0,claveMovil='';
function distribuye(z,n){
 const m=medidaCartones(z.clientWidth,z.clientHeight,n,marcado()==='mano');
 if(claveMovil!==(V.idRonda||marcas.r)){indiceMovil=0;claveMovil=V.idRonda||marcas.r}
 indiceMovil=Math.min(indiceMovil,n-1);
 const todos=Array.from(z.querySelectorAll(':scope > .carton'));
 todos.forEach((c,i)=>{c.hidden=m.paginas&&i!==indiceMovil});
 let barra=z.querySelector('.pagMovil');
 if(m.paginas){
  if(!barra){barra=document.createElement('div');barra.className='pagMovil';barra.setAttribute('role','group');barra.setAttribute('aria-label','Cambiar de cartón');z.prepend(barra)}
  const html='<b>Cartón</b>'+V.yo.cartones.map((c,i)=>{
   const num=V.bolas.at(-1),esta=c.includes(num),falta=marcado()==='mano'&&c.some(x=>x&&V.bolas.includes(x)&&!misMarcas(i).has(x));
   return `<button data-a="cambiarPagina" data-t="${i}" aria-pressed="${i===indiceMovil}" aria-label="Cartón ${i+1}${falta?', por marcar':''}${esta?', contiene el '+num:''}" class="${falta?'pendiente':''}">${i+1}${falta?' •':esta?' ✓':''}</button>`
  }).join('');
  if(barra.innerHTML!==html){const foco=barra.contains(document.activeElement);barra.innerHTML=html;if(foco)barra.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 }else barra?.remove();
 z.style.setProperty('--n',m.c);z.style.setProperty('--cw',(Math.floor(m.cw*10)/10)+'px');z.style.setProperty('--ch',(Math.floor(m.ch*10)/10)+'px')
}

function escena(z,n){
 const b=$('#zbola'),main=$('main'),w=b.clientWidth,lateral=matchMedia('(max-height:520px) and (orientation:landscape)').matches;
 let alto,tam,amplia=false;
 if(lateral){
  b.style.removeProperty('--alto');amplia=true;
  tam=Math.max(45,Math.min(112,(w-16)/2.18,(b.clientHeight-94)*.85))
 }else{
  const total=b.offsetHeight+z.clientHeight,base=w<560?Math.max(92,Math.min(126,w*.27)):130;
  const reserva=facil()?284:Math.min(510,n*118+10);
  alto=Math.max(base,Math.min(w<560?144:192,total-reserva));
  tam=Math.min(alto-24,w<560?Math.max(62,(w-36)*.255):142);
  b.style.setProperty('--alto',Math.floor(alto)+'px')
 }
 main.classList.toggle('amplia',amplia);b.style.setProperty('--lb',Math.floor(tam)+'px')
}
function ajusta(){const z=$('#zcar');if(!z)return;const n=z.querySelectorAll('.carton').length;escena(z,n);if(facil()&&n){
 const w=Math.min(620,z.clientWidth-12),h=Math.max(36,Math.min(104,(z.clientHeight-138)/3,w/5));
 z.style.setProperty('--altoFacil',h+'px');return
}if(n)distribuye(z,n)}
let rafAjuste=0;
function reajustar(){if(!rafAjuste)rafAjuste=requestAnimationFrame(()=>{rafAjuste=0;ajusta()})}
const mira=window.ResizeObserver&&new ResizeObserver(reajustar);chico.addEventListener?.('change',()=>pintar());
addEventListener('resize',reajustar);window.visualViewport?.addEventListener('resize',reajustar);
document.fonts?.ready.then(reajustar);

// Una reacción aparece unos segundos en la cabecera, sobre el título: así no tapa bolas, cartones ni botones
function muestra(x){const f=Dichos[x.r-REAC.length];if(!f&&!REAC[x.r])return;let c=$('#reac');if(!c){c=document.createElement('div');c.id='reac';c.setAttribute('role','status');document.body.append(c)}const e=document.createElement('div');e.style.cssText=`--t:${COLOR[x.color][0]};--u:${COLOR[x.color][1]}`;if(f){e.className='fr';c.replaceChildren()}e.innerHTML=`<b>${f||REAC[x.r][chico.matches?0:1]}</b><span></span>`;e.lastChild.textContent=x.nombre;c.append(e);while(c.children.length>3)c.firstChild.remove();setTimeout(()=>e.remove(),f?4500:3200);nota(880,0,.07,.07,'sine')}
// Aviso a los demás de que a alguien le falta un número
function abreDichos(){let e=$('#dichos');if(!e){e=document.createElement('dialog');e.id='dichos';e.setAttribute('aria-label','Decir una frase');e.innerHTML=`<div class="cabeza"><h2 tabindex="-1" autofocus>Decir una frase</h2><button data-a="cierraDichos" aria-label="Cerrar">✕</button></div><div class="lista">${Dichos.map((t,i)=>`<button data-a="dicho" data-t="${i+REAC.length}">${t}</button>`).join('')}</div>`;document.body.append(e)}e.showModal()}
let ta=0;function amarrao(l){
 const por=['linea','bingo','fuera','vivo'].map(t=>[t,l.filter(a=>a.tipo===t)]).filter(([,g])=>g.length).map(([t,g])=>{const v=g.length>1,q=nombres(g);if(t==='fuera')return[t,`${q} ${v?'lo han':'lo ha'} tachado todo`,v?'Quedan fuera':'Queda fuera'];if(t==='vivo')return[t,`A ${q} ${v?'les':'le'} queda 1 número`,'Si sale, fuera'];return[t,`${nombres(g)} ${v?'están amarrados':'está amarrado'}`,`Le${v?'s':''} falta 1 para ${t==='linea'?'la línea':V.figura?'la figura':'el bingo'}`]}),re=(M.competicion(V)||modo(V.ops)==='reves'),ti=!re?'¡Amarrao!':por[0][0]==='fuera'?'¡Fuera!':'¡Al límite!';
 const an=estilo()==='humor'&&l.some(x=>x.tipo==='bingo')?['¡Que nadie respire!','¡El bombo tiene la última palabra!','¡Se admiten soplidos de suerte!'][V.bolas.length%3]:estilo()==='clasico'||rapido()?'':tension(l,V.turno+V.bolas.length,V.ops);// En pantalla va corto, para no tapar la bola; la voz lo dice entero
 letrero(ti,por.map(([t,a,b])=>re?[a+'.',b]:[nombres(l.filter(x=>x.tipo===t))+':',b.toLowerCase()]).concat(an&&por.length<2?[[an,'']]:[]));
 nota(440,.15,.12);nota(660,.28,.2);const d=document.createElement('i');d.innerHTML=por.map(([t,a])=>re?a:`${a} para ${t==='linea'?'línea':V.figura?'la figura':'bingo'}`).join('. ');if(!rapido())di(ti+' '+d.textContent+(an?'. '+an:''),true)}
function letrero(ti,l,habla){const e=$('#amarre');e.innerHTML=`<strong>${ti}</strong><div>${l.map(([a,b])=>`<p><b>${a}</b> ${b}</p>`).join('')}</div>`;e.className='si';clearTimeout(ta);ta=setTimeout(()=>e.className='',4500);if(habla&&!rapido()){const d=document.createElement('i');d.innerHTML=l[0][0];di(ti+' '+d.textContent,true)}}
let tn=0;function avisa(t){const d=$('#nota');d.textContent=t;d.className='si';clearTimeout(tn);tn=setTimeout(()=>d.className='',2600)}
function reglas(){const c=[4,0,23,0,41,0,67,72,0,0,15,0,36,0,58,0,78,0,9,0,28,0,45,0,69,0,90];
 $('#reglas').innerHTML=`<h2 tabindex="-1" autofocus>Cómo se juega</h2><ul><li>Cada cartón tiene 15 números del 1 al 90, cinco en cada una de sus tres filas.</li><li>Las bolas salen del bombo de una en una y no se repiten. Toca la bola grande para volver a escucharla, incluso con la voz silenciada. Marca en tus cartones los números que vayan saliendo. Si no caben todos, toca los botones numerados para cambiar de cartón. Un punto indica que quedan números por marcar. La señal ✓ indica que el último número está en ese cartón y está marcado.</li><li><b>Línea:</b> completa los cinco números de una fila y canta. Solo hay un premio de línea por partida.</li><li><b>Bingo:</b> completa los 15 números de un cartón y canta. Ahí termina la partida.</li><li>Hay que cantar: si no pulsas el botón, el premio puede llevárselo otra persona.</li><li><b>¡Amarrao!</b> Cuando a alguien le falta un solo número para la línea o el bingo, el juego avisa a los demás.</li><li>En tus cartones brilla la fila a la que le falta un número, y el cartón entero cuando le falta uno para el bingo. Cuenta lo que tienes marcado.</li><li>En la sala, el botón 💬 de las reacciones sirve para soltar una frase, que sale unos segundos en todas las pantallas.</li><li>Cada persona elige también si marca sus números a mano o en automático, en la sala o en el Panel.</li><li>Antes de cada partida, cada persona da su OK. Hasta que no estén todos, el bombo no arranca. Si se cambian la modalidad o los premios, hay que darlo otra vez.</li><li>Cada persona elige si juega con 1, 2, 3 o 4 cartones. Puede cambiarlo antes de cada partida y paga los que juega.</li><li>Para la partida siguiente, cada persona puede pedir cartones nuevos, quedarse con los mismos o elegir hasta 6 números para cada cartón; el resto sale al azar. En la figura de la columna, un cartón guardado que no tenga justo una columna de tres se cambia por otro.</li><li><b>Premios:</b> quien crea la sala pone el precio del cartón. El bote se reparte entre la línea y el bingo con cifras redondas. Si nadie canta línea, su premio se suma al bingo. El juego lleva las cuentas; el dinero os lo dais vosotros.</li><li><b>Bote acumulado:</b> en Clásico e Intercambio, una parte de cada partida se guarda. Se la lleva quien cante bingo antes de que pase la bola que marca el juego, que depende de cuántos cartones haya. Si nadie lo consigue, el bote crece y la próxima vez hay una bola más de margen. Al cerrar por hoy, lo que quede vuelve a quienes lo pusieron.</li><li>Al cantar se para el bombo y se comprueba el cartón. Durante unos segundos puede cantar quien también lo tenga, y comparten el premio.</li><li>Si cantas sin tenerlo es una falsa alarma: el juego sigue y no puedes volver a cantar hasta la próxima bola. Si ya salió la última, puedes corregir el canto.</li></ul><h2>Modalidades</h2><ul>${Object.values(MODOS).map(([t,d])=>`<li><b>${t}:</b> ${d}</li>`).join('')}<li><b>En el intercambio</b>, si no todos llevan los mismos cartones, se cambian tantos como tenga quien menos.</li><li><b>Figuras del exprés:</b> las 4 esquinas son el primer y el último número de las filas de arriba y de abajo. La X añade el número central de la fila del medio. También puede tocar una fila o la columna de tres números. En tu cartón van con borde dorado.</li></ul>${carton(c,0,{marca:new Set([15,36,58,78,10,23,90].filter(n=>c.includes(n))),color:1})}<p>Quien crea la sala lleva el bombo, así que tiene que dejar el juego abierto en su pantalla. Si tiene que irse, puede pasárselo a otra persona desde la sala o desde el Panel.</p><form method="dialog" class="bt"><button class="p">Cerrar</button></form>`;$('#reglas').showModal()}

function nombreOk(){const i=$('#nombre');pref.nombre=i.value.trim();guardaPref();if(!pref.nombre){i.focus();avisa('Escribe tu nombre.');return false}return true}
function empieza(){indiceMovil=0;ultimaFicha='';
 if(S.torneo){
  const t=S.torneo,guardado=Liga.torneos().find(x=>x.id===t.id);
  if(t.rondas.length>=t.meta){M.alSala(S);S.torneo=null;M.sinOk(S);vista='sala';cambia();return avisa('Campeonato terminado. Elige otro o juega libre.')}
  if(guardado&&(guardado.rondas.length>t.rondas.length||guardado.rondas.some((id,i)=>t.rondas[i]!==id)))return avisa('Hay otra versión del campeonato. Vuelve a la sala y retoma la última.');
  if(S.jug.filter(j=>!j.fuera&&!j.bot&&(j.pid===YO()||red?.conectado(j.pid))).length<2)return avisa('Para el campeonato hacen falta dos jugadores conectados.')
 }
 if(['equipos','supervivencia'].includes(S.ops.modo)&&S.jug.filter(j=>!j.fuera&&(j.bot||j.pid===YO()||red?.conectado(j.pid))).length<2)return avisa('Hacen falta dos participantes.');delete S.corte;botes={};M.empieza(S,p=>p===YO()||!red||red.conectado(p));S.previa=S.ops.locutor==='rapido'?{cuenta:3,hasta:Date.now()+1000}:{cuenta:0,hasta:Date.now()+Locutor.dura(textoPrevia(S))};vista='juego';cambia()}
// ---- Salir y botón de atrás del aparato ----
function sale(){const s=solo();if(o){if(S)red?.cierra();else red?.adios()}aviso='';deja();if(s){vista='solo';pintar()}}
function preguntaSalir(){if(solo()&&V.fase==='fin')return sale();let d=$('#salida');if(!d){d=document.createElement('dialog');d.id='salida';d.setAttribute('aria-label','Salir');document.body.append(d)}
 const otros=o&&S&&V?.jug.length>1;d.innerHTML=`<h2 tabindex="-1" autofocus>${solo()?'¿Dejar la partida?':'¿Salir de la sala?'}</h2><p>${solo()?'Esta partida de práctica se pierde.':otros?'Llevas el bombo: si sales, la sala se cierra para todos. Si quieres que sigan jugando, pasa antes el bombo a otra persona desde la sala o desde el Panel.':S?'La sala se cierra.':tele()?'Esta pantalla deja de mostrar la partida.':'Los demás siguen jugando sin ti.'}</p><div class="bt"><button data-a="sale">${solo()?'Dejarla':'Salir'}</button><button class="p" data-a="queda">Seguir aquí</button></div>`;if(!d.open)d.showModal()}
// Lo que hace «atrás»: cierra lo que esté abierto encima y, si no hay nada, vuelve a la pantalla anterior
function atras(){const d=[...document.querySelectorAll('dialog[open]')].pop();if(d)return d.close();if(quitaFiesta())return;
 if(reacAbre)reacAbre=false;else if(vista==='juego'&&chico.matches&&panel())ACC.panel();
 else if(vista==='online'||vista==='solo')ACC.menu();else if(V?.fase==='adios')sale();else if(vista!=='menu')preguntaSalir()}
// Fuera del menú hay siempre un paso de más en el historial. «Atrás» gasta ese paso en vez de cerrar el juego; en el menú se quita, y ahí sí sale
let volviendo=0;const paso=()=>!!history.state?.paso;
function historial(){if(volviendo)return;const dentro=vista!=='menu'||!!$('dialog[open]');
 try{if(dentro&&!paso()&&navigator.userActivation?.hasBeenActive!==false)history.pushState({paso:1},'');
  else if(!dentro&&paso()){volviendo=setTimeout(()=>{volviendo=0},800);history.back()}}catch{}}
addEventListener('popstate',()=>{const nuestro=volviendo;clearTimeout(volviendo);volviendo=0;if(!nuestro&&!paso())atras();
 if(location.hash&&vista!=='online')history.replaceState(history.state,'',location.pathname+location.search);pintar()});
document.addEventListener('close',()=>historial(),true);
// ---- Tema de cada pantalla. Si nadie ha elegido, manda la fecha (temas.js) ----
const tema=()=>Temas.LISTA[pref.tema]?pref.tema:Temas.delDia(new Date());
function ponTema(){const t=tema();Temas.pinta(t);$('meta[name=theme-color]')?.setAttribute('content',Temas.LISTA[t][2])}
function abreTemas(){let d=$('#temas');if(!d){d=document.createElement('dialog');d.id='temas';d.setAttribute('aria-label','Tema');document.body.append(d)}
 d.innerHTML=`<h2 tabindex="-1" autofocus>Tema</h2><p>${Temas.LISTA[tema()][1]} Solo cambia en esta pantalla.</p><div class="lt">${Object.entries(Temas.LISTA).map(([k,[n]])=>`<button data-a="tema" data-t="${k}" aria-pressed="${k===tema()}"><i class="t-${k}" ${Temas.mini(k)} aria-hidden="true">${k==='claro'?'48':k==='noche'?'12':''}</i><b>${n}</b></button>`).join('')}</div><form method="dialog" class="bt"><button class="p">Listo</button></form>`;if(!d.open)d.showModal()}
function audioPanel(){
 let d=$('#sonido');
 if(!d){d=document.createElement('dialog');d.id='sonido';d.setAttribute('aria-label','Locutor y sonido');document.body.append(d)}
 const ops=V?.ops||pref.solo,edita=!V||(mando()&&V.fase==='sala');
 const sel=(k,t,l,v)=>`<label>${t}<select data-audio="${k}">${opc(l,v)}</select></label>`;
 d.innerHTML=`<h2>Locutor y sonido</h2>${edita?sel('locutor','Estilo de la partida',Locutor.estilos,estilo())+sel('breve','Bienvenida familiar y humorística',[[1,'Breve'],[0,'Completa']],ops.breve===false?0:1):`<p>Locutor de la sala · ${Locutor.estilos.find(x=>x[0]===estilo())?.[1]}</p>`}
 <h3>En este dispositivo</h3>
 ${sel('voz','Voz',[['auto','Según mi papel'],['si','Activada'],['no','Silenciada']],pref.voz==null?'auto':pref.voz?'si':'no')}
 <small>Por defecto se oye en la tele, al llevar el bombo y al practicar.</small>
 ${sel('velocidad','Velocidad de voz',[[.8,'Pausada'],[1,'Normal'],[1.2,'Ágil']],pref.velocidad||1)}
 ${sel('efectos','Efectos de sonido',[['auto','Igual que la voz'],['si','Activados'],['no','Silenciados']],pref.efectos==null?'auto':pref.efectos?'si':'no')}
 ${sel('timbre','Sonido de la bola',[['original','Clásico'],['suave','Campanilla'],['madera','Madera']],pref.timbre||'original')}
 <form method="dialog" class="bt"><button type="button" data-a="prueba">Probar voz</button><button class="p">Listo</button></form>`;
 if(!d.open)d.showModal()
}
document.addEventListener('change',ev=>{
 const k=ev.target.dataset.audio;if(!k)return;const v=ev.target.value;
 if(k==='locutor'||k==='breve'){
  if(V&&(!mando()||V.fase!=='sala'))return;
  pref.solo[k]=k==='breve'?v==='1':v;
  if(S){S.ops[k]=pref.solo[k];cambia()}
 }else if(k==='velocidad')pref.velocidad=+v;
 else if(k==='timbre')pref.timbre=v;
 else {pref[k]=v==='auto'?null:v==='si';if(k==='voz'&&!conVoz())window.speechSynthesis?.cancel()}
 guardaPref();pintar()
});
const Espectaculo=(()=>{
 let cache='',svg='',frame=0;
 function enlace(){
  if(!/^https?:$/.test(location.protocol)||['localhost','127.0.0.1','[::1]'].includes(location.hostname))return '';
  return location.href.split('#')[0]+'#s='+o.cod
 }
 function qr(url=enlace()){
  if(!url)return '';
  if(cache===url)return svg;
  try{
   const q=new QRLocal(-1,0);q.addData(url);q.make();let n=q.getModuleCount(),path='';
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))path+='M'+x+' '+y+'h1v1h-1z';
   cache=url;svg=`<svg class="qrLocal" role="img" aria-label="Escanea para ${url.includes('#perfil=')?'importar el perfil':'entrar en la sala '+o.cod}" viewBox="-4 -4 ${n+8} ${n+8}" shape-rendering="crispEdges"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path fill="#10182e" d="${path}"/></svg>`;return svg
  }catch{return ''}
 }
 function invita(){
  let d=$('#invitarQR');if(!d){d=document.createElement('dialog');d.id='invitarQR';d.setAttribute('aria-label','Invitar a la sala');document.body.append(d)}
  d.innerHTML=`<h2>Invitar a la sala</h2><div class="big40" data-number29></div><small id="time29"></small><div class="editaB"><button data-door="copy">Copiar número</button><button data-door="new">Renovar</button></div>${qr()||''}<p>El QR y el enlace privado permiten entrar sin pedir permiso.</p><form method="dialog" class="bt"><button type="button" class="p" data-a="copiar">Compartir invitación</button><button>Cerrar</button></form>`;d.showModal();show40()
 }
 function mezcla(j){
  cancelAnimationFrame(frame);
  if((facil()&&pref.quieto!==false)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const bolas=[...j.querySelectorAll('.bb')].map((g,i)=>{
   let a=g.querySelector('circle');g.style.animation='none';
   return {g,x:+a.getAttribute('cx'),y:+a.getAttribute('cy'),u:+a.getAttribute('cx'),v:+a.getAttribute('cy'),dx:Math.sin(i*7+1)*195,dy:-280-145*Math.cos(i*3)}
  });
  let inicio=performance.now(),paso=0;
  function pinta(t){
   if(!j.isConnected)return;
   const tiempo=Math.min(1.7,(t-inicio)/1000);
   while(paso<tiempo){
    paso+=1/120;
    for(const b of bolas){
     b.dy+=8;b.x+=b.dx/120;b.y+=b.dy/120;
     const r=Math.hypot(b.x,b.y);
     if(r>70){let x=b.x/r,y=b.y/r,v=Math.max(0,b.dx*x+b.dy*y);b.x=x*70;b.y=y*70;b.dx-=1.65*v*x;b.dy-=1.65*v*y}
    }
    bolas.forEach((a,i)=>{for(let k=0;k<i;k++){
     const b=bolas[k],d=Math.hypot(b.x-a.x,b.y-a.y)||.01;if(d>=34)continue;
     const x=(b.x-a.x)/d,y=(b.y-a.y)/d,h=(34-d)/2,v=.86*Math.max(0,(a.dx-b.dx)*x+(a.dy-b.dy)*y);
     a.x-=x*h;a.y-=y*h;b.x+=x*h;b.y+=y*h;a.dx-=x*v;a.dy-=y*v;b.dx+=x*v;b.dy+=y*v
    }});
   }
   for(const b of bolas)b.g.setAttribute('transform',`translate(${b.x-b.u} ${b.y-b.v})`);
   if(tiempo<1.7)frame=requestAnimationFrame(pinta)
  }
  frame=requestAnimationFrame(pinta)
 }
 function ranking(){
  const l=V.jug.slice().sort((a,b)=>b.bingos-a.bingos||b.lineas-a.lineas||b.saldo-a.saldo);
  const tam=6,n=Math.ceil(l.length/tam),p=n?Math.floor(Date.now()/7000)%n:0;
  return `<div class="tablaTV"><header><b>${V.torneo?'Copa · Ronda '+Math.min(V.torneo.meta,V.torneo.rondas.length+1)+'/'+V.torneo.meta:'Clasificación · Ronda '+V.ronda}</b><span>${n>1?(p+1)+' / '+n:'Bingos · Líneas'}</span></header>${l.slice(p*tam,p*tam+tam).map((j,i)=>`<div ${punto(j.color)}><b>${p*tam+i+1}</b><strong>${esc(j.nombre)}</strong><small>${!j.con?'Sin conexión':!j.juega?'En espera':j.equipo!=null?equipos[j.equipo]:(M.competicion(V)||modo(V.ops)==='reves')?(j.out?'Fuera':M.competicion(V)?j.puntos+' aciertos':j.vivos+' vivos'):j.am?'A 1 de '+(j.am==='linea'?'línea':V.figura?'figura':'bingo'):''}</small><span>${j.bingos} B · ${j.lineas} L</span></div>`).join('')}</div>`
 }
 function repaso(){
  const g=V.bingo;if(!g?.length)return;
  let d=$('#repaso');if(!d){d=document.createElement('dialog');d.id='repaso';d.setAttribute('aria-label','Cartones premiados');document.body.append(d)}
  d.innerHTML=`<form method="dialog"><button>Cerrar</button></form><h2>Ronda ${V.ronda} · ${V.bolas.length} bolas</h2>${[...(V.linea||[]).map(x=>[x,'Línea']),...(V.doble||[]).map(x=>[x,'Doble línea']),...g.map(x=>[x,V.ops.modo==='flash'?'Mejor cartón':(M.competicion(V)||modo(V.ops)==='reves')?'Superviviente':'Bingo'])].map(([x,t])=>`<h3>${t} · ${esc(x.nombre)}</h3>${carton(x.c,0,{marca:new Set(V.bolas),color:x.color,fila:x.f??-1,meta:lograda(x.c)})}`).join('')}<h3>Orden de extracción</h3><div class="ordenTV">${V.bolas.map(n=>bola(n)).join('')}</div>`;d.showModal()
 }
 return {qr,invita,mezcla,ranking,repaso,enlace}
})();


setInterval(()=>{if(tele()&&V?.fase==='juego'&&V.jug.length>6&&$('#zgen .tablaTV'))pintar()},1000);
let periodoLiga='todo',idLiga='',tipoLiga=false;
function abreLiga(){
 let d=$('#liga');if(!d){d=document.createElement('dialog');d.id='liga';d.setAttribute('aria-label','Liga familiar');document.body.append(d)}
 const ps=Liga.perfiles(),datos=Liga.historial().filter(r=>!!r.practica===tipoLiga),tabla=Liga.resumen(datos,periodoLiga);
 const personal=ps.find(x=>x.nombre.toLowerCase()===pref.nombre.toLowerCase());
 const yo=tabla.find(x=>x.id===idLiga)||tabla.find(x=>x.id===personal?.id)||tabla[0];
 const botones=(a,l,v)=>l.map(([k,t])=>`<button type="button" data-a="${a}" data-t="${k}" aria-pressed="${v===k}">${t}</button>`).join('');
 const puesto=j=>1+tabla.findIndex(x=>x.pts===j.pts&&x.b===j.b);
 const color=id=>punto(parseInt(id.slice(-2),36)%8);
 const medallas=yo?Liga.trofeos(yo):[];
 d.innerHTML=`<div class="cabLiga"><h2>Liga familiar</h2><form method="dialog"><button>Cerrar</button></form></div>
 ${!V?`<h3>Mi perfil en este dispositivo</h3><div class="filaLiga">${botones('usarPerfil',ps.map(p=>[p.id,esc(p.nombre)]),personal?.id)}</div><div class="nuevoLiga"><input id="nombreLiga" maxlength="16" placeholder="Nombre del jugador" aria-label="Nombre del jugador"><button data-a="crearPerfil">Crear perfil</button></div><small id="msgLiga" role="status"></small>`:''}
 ${!V?herramientasLiga(personal):''}<div class="filaLiga tipoLiga">${botones('tipoLiga',[['familia','En familia'],['solo','Práctica']],tipoLiga?'solo':'familia')}</div>
 <div class="filaLiga">${botones('periodoLiga',[['semana','Semana'],['mes','Mes'],['ano','Año'],['todo','Siempre']],periodoLiga)}</div>
 <p>3 puntos por victoria y 1 por cada premio de línea. Gran final duplica los puntos y el oro suma 1 extra. En caso de empate, cuentan los bingos. Cada ganador recibe los puntos completos.</p>
 ${tabla.length?`<div class="ligaLista">${tabla.map(j=>`<button data-a="fichaLiga" data-t="${esc(j.id)}" aria-pressed="${yo.id===j.id}" ${color(j.id)}><b>${puesto(j)}</b><i>${esc(j.nombre[0].toUpperCase())}</i><strong>${esc(j.nombre)}</strong><small>${j.b} B · ${j.l} L</small><b>${j.pts} pts</b></button>`).join('')}</div>
 <section class="fichaLiga"><h3>${esc(yo.nombre)} · ${yo.p} ${yo.p===1?'partida':'partidas'}</h3>
 <div class="datosLiga">${[[Math.round(100*yo.b/yo.p)+'%','Con bingo'],[yo.max,'Mejor racha'],[yo.record||'—','Récord en bolas'],[yo.casi,'A falta de una'],[yo.botes,'Botes'],[yo.l,'Líneas']].map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('')}</div>
 <p>La racha cuenta rondas seguidas con premio. El récord incluye Clásico e Intercambio.</p>
 <h3>Trofeos · ${medallas.filter(x=>x[1]).length} de 7</h3>
 <div class="medallas">${medallas.map(([t,ok],i)=>`<span class="${ok?'ganado':''}">${ok?'★':'☆'} ${t} · ${['1 bingo','5 bingos','3 líneas','3 premios seguidos','65 bolas o menos','1 bote','20 partidas'][i]}</span>`).join('')}</div>
 <h3>Últimas partidas</h3>${yo.ult.slice(0,10).map(r=>`<div class="histLiga"><span>${new Date(r.fecha).toLocaleDateString('es-ES')} · ${MODOS[r.modo]?.[0]||'Bingo'} · ${r.n} bolas</span><b>${[r.l===2?'Dos premios de línea':r.l?'Línea':'',r.b?'Bingo':''].filter(Boolean).join(' + ')||'Sin premio'}</b></div>`).join('')}</section>`:'<p class="vaciaLiga">No hay partidas en este periodo. La clasificación se actualiza al terminar cada ronda.</p>'}
 <p>La sala intenta recuperar las últimas 100 rondas al estar conectado. Para conservar tu identidad en otro dispositivo, importa el perfil antes de jugar.</p>`;
 if(!d.open)d.showModal()
}


const facil=()=>!!pref.facil&&!tele();
let paginaFacil=0,ultimaFicha='',avisosFaciles=new Set();
function acceso(){
 let d=$('#acceso');if(!d){d=document.createElement('dialog');d.id='acceso';d.setAttribute('aria-label','Lectura fácil');document.body.append(d)}
 const op=(k,t,si)=>`<label><input type="checkbox" name="${k}" ${si?'checked':''}>${t}</label>`;
 d.innerHTML=`<form><h2>Lectura fácil</h2>
 ${op('facil','Activar lectura fácil',pref.facil)}
 <p>Un cartón grande por pantalla, con cinco números por fila. Puedes cambiar de cartón sin perder tus marcas. Las figuras se señalan con un borde dorado.</p>
 <fieldset><legend>Ayudas al activar este modo</legend>
 ${op('guia','Avisar cuando pueda cantar',pref.guia!==false)}
 ${op('vibra','Vibrar al poder cantar',pref.vibra!==false)}
 ${op('lento','Leer más despacio si la voz está activa',pref.lento!==false)}
 ${op('quieto','Reducir las animaciones',pref.quieto!==false)}
 </fieldset><p>Solo cambia esta pantalla. La vibración depende del dispositivo. Puedes elegir marcado automático en los ajustes de partida.</p>
 <div class="bt"><button type="button" data-a="cancelarAcceso">Cancelar</button><button type="submit" class="p">Guardar</button></div></form>`;
 d.querySelector('form').onsubmit=ev=>{
  ev.preventDefault();for(const k of ['facil','guia','vibra','lento','quieto'])pref[k]=ev.target.elements[k].checked;
  guardaPref();d.close();pintar();avisa(pref.facil?'Lectura fácil activada':'Lectura fácil desactivada')
 };d.showModal()
}
const etiquetaFacil=()=>`<button data-a="acceso" aria-pressed="${facil()}">Lectura fácil${facil()?' ✓':''}</button>`;
function listosFacil(v){
 if(!v?.yo?.cartones?.length||v.fase!=='juego'||v.previa||v.yo.bloqueado)return [];
 const k=v.canto;
 return M.tipos(v).filter(t=>!v[t]&&(!k||k.tipo===t&&!k.gana.some(g=>g.i===v.yo.i))).flatMap(t=>{
  const p=M.premio(v.yo.cartones,v.bolas,t,v.figura);
  return p?[{t,i:v.yo.cartones.indexOf(p.c),nombre:t==='linea'?'línea':t==='doble'?'doble línea':'bingo'}]:[]
 })
}
function avisarFacil(){
 if(!facil()||!V?.yo?.cartones.length||V.fase!=='juego')return;
 const clave=(o?.cod||'solo')+'-'+marcas.r;
 if(ultimaFicha!==clave){ultimaFicha=clave;paginaFacil=0;avisosFaciles.clear()}
 const nuevo=listosFacil(V).reverse().find(x=>!avisosFaciles.has(x.t));if(!nuevo)return;
 for(const x of listosFacil(V))avisosFaciles.add(x.t);
 if(pref.vibra!==false)try{navigator.vibrate?.([150,90,180])}catch{}
 if(pref.guia!==false){
  const texto='Puedes cantar '+nuevo.nombre+' en el cartón '+(nuevo.i+1);
  avisa(texto);if(conVoz()&&!rapido())di(texto,true);
  if(pref.efectos===true||pref.efectos==null&&conVoz()){nota(740,.2,.16,.08,'sine');nota(980,.42,.2,.08,'sine')}
 }
}
function ampliado(c){
 const l=V.yo.cartones;paginaFacil=Math.min(paginaFacil,l.length-1);
 const k=paginaFacil,x=l[k],marca=misMarcas(k),n=V.bolas.at(-1),premios=pref.guia!==false?listosFacil(V):[];
 const guia=premios.at(-1);
 const tabs=l.map((a,i)=>{
  const sale=a.includes(n),falta=marcado()==='mano'&&a.some(v=>v&&V.bolas.includes(v)&&!misMarcas(i).has(v));
  return `<button data-a="verFicha" data-t="${i}" aria-pressed="${i===k}" aria-label="Cartón ${i+1}${sale?', contiene el '+n:''}${falta?', pendiente de marcar':''}">${i+1}${falta?' •':sale?' ✓':''}</button>`
 }).join('');
 const faltan=x.filter(v=>v&&V.bolas.includes(v)&&!marca.has(v));
 return `<div class="fichaGrande"><div class="pags"><b>Cartón ${k+1} de ${l.length}</b>${l.length>1?tabs:''}</div>
 ${carton(x,k,{marca,cerca:aUno(x,marca),color:c,toca:marcado()==='mano'&&V.fase==='juego',meta:objetivo(x)})}
 <div class="ayudaFicha" role="status">${guia?`<button data-a="verFicha" data-t="${guia.i}">Puedes cantar ${guia.nombre} · Cartón ${guia.i+1}</button>`:faltan.length?'Por marcar · '+faltan.join(', '):l.length>1&&marcado()==='mano'&&l.some((a,i)=>a.some(v=>v&&V.bolas.includes(v)&&!misMarcas(i).has(v)))?'• Revisa los otros cartones':marcado()==='solo'?'Marcado automático':'Marcado manual'}</div></div>`
}


let porImportar=null;
function dialogoCopia(){
 let d=$('#copias');if(!d){d=document.createElement('dialog');d.id='copias';d.setAttribute('aria-label','Transferir datos');document.body.append(d);d.addEventListener('close',()=>porImportar=null)}
 return d
}
function previsualiza(datos){
 const plan=Liga.preparar(datos),d=dialogoCopia();porImportar=datos;
 d.innerHTML=`<h2>Revisar la copia</h2><p>${plan.nuevos.length} perfiles nuevos · ${plan.rondas.length} partidas nuevas · ${plan.repetidas} ya guardadas</p>
 ${plan.nuevos.length?'<p>'+plan.nuevos.map(p=>esc(p.nombre)).join(', ')+'</p>':''}
 <p>Se conservan los datos actuales. Si dos perfiles diferentes tienen el mismo nombre, se añade un número para distinguirlos.</p>
 <form method="dialog" class="bt"><button>Cancelar</button>${plan.nuevos.length||plan.rondas.length?'<button type="button" class="p" data-a="unirDatos">Importar</button>':''}</form>`;
 if(!d.open)d.showModal()
}
function desdeQR(){
 if(!location.hash.startsWith('#perfil='))return;
 const valor=location.hash.slice(8);history.replaceState(history.state,'',location.pathname+location.search);
 try{const p=JSON.parse(decodeURIComponent(valor));abreLiga();previsualiza({formato:'BingoFamiliar/1',perfiles:[p],rondas:[]})}catch{avisa('No se pudo leer el perfil.')}
}
function herramientasLiga(personal){
 return `<details class="copiaLiga"><summary>Sincronizar y guardar copia</summary>
 <p>El QR transfiere el nombre y el identificador de tu perfil activo. Muéstralo solo en tu otro dispositivo. Para llevarte también las estadísticas, usa la copia completa.</p>
 ${personal&&/^https?:$/.test(location.protocol)&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)?`<button data-a="qrPerfil" data-t="${personal.id}">QR de ${esc(personal.nombre)}</button>`:'<p>Para mostrar un QR selecciona un perfil en la versión web. También puedes usar un archivo local.</p>'}
 <p>El archivo incluye todos los perfiles locales y los resultados de familia y práctica de este navegador. No contiene cartones, saldos ni credenciales de sala.</p>
 <div class="filaLiga"><button data-a="exportarLiga">Guardar copia</button><button data-a="importarLiga">Leer copia</button></div><input hidden type="file" id="archivoLiga" accept=".json,application/json"><p role="status" id="errorLiga"></p></details>`
}
function tablaCopa(t){
 if(!t)return '';
 const final=t.rondas.length>=t.meta,lista=t.tabla;
 const puesto=j=>1+lista.findIndex(x=>x.pts===j.pts&&x.b===j.b);
 const nombre=j=>esc(j.nombre)+(lista.some(x=>x!==j&&x.nombre===j.nombre)?' · '+esc(j.id.slice(-4)):'');
 return `<section class="copa"><h3>${esc(t.nombre)}</h3><p>${final?'Campeonato terminado':t.rondas.length+' de '+t.meta+' rondas completadas'}</p><progress value="${t.rondas.length}" max="${t.meta}" aria-label="Rondas completadas"></progress>
 ${final?`<strong>🏆 ${lista.filter(j=>puesto(j)===1).map(nombre).join(' · ')}</strong>`:''}
 ${lista.length?`<div class="tablaCopa"><table><thead><tr><th>Puesto</th><th>Jugador</th><th>Rondas</th><th>B</th><th>L</th><th>Pts</th></tr></thead><tbody>${lista.map(j=>`<tr><td>${puesto(j)}</td><th>${nombre(j)}</th><td>${j.p}</td><td>${j.b}</td><td>${j.l}</td><td>${j.pts}</td></tr>`).join('')}</tbody></table></div>`:''}</section>`
}
function botonCopa(){
 const t=V?.torneo;
 return `<button class="btnCopa" data-a="copa">${t?esc(t.nombre)+' · '+t.rondas.length+'/'+t.meta:'Campeonatos'}</button>`
}
function abrirCopa(){
 let d=$('#campeonato');if(!d){d=document.createElement('dialog');d.id='campeonato';d.setAttribute('aria-label','Campeonatos');document.body.append(d)}
 d.dataset.fase=V?.fase||'';const edita=!!(S&&o&&S.fase==='sala'),t=V?.torneo,lista=Liga.torneos().filter(x=>x.id!==t?.id);
 d.innerHTML=`<div class="cabLiga"><h2>Campeonatos</h2><form method="dialog"><button>Cerrar</button></form></div>
 <p>3 puntos por victoria y 1 por cada premio de línea. Gran final duplica los puntos y Bola de oro puede sumar uno más. En caso de empate ganan quienes tengan más victorias. Si persiste, comparten el título.</p>
 ${t?tablaCopa(t):''}
 ${edita?(t?`<button data-a="libre">Pasar a partida libre</button><p>Las rondas terminadas se conservan.</p>`:`<form id="nuevaCopa"><label>Nombre del campeonato<input required maxlength="36" id="tituloCopa" placeholder="Copa de Navidad"></label><label>Rondas<select id="metaCopa">${opc([3,5,10,20].map(n=>[n,n]),5)}</select></label><button class="p">Crear campeonato</button></form><p>Se guardará al terminar la primera ronda. Juega cada campeonato en una sola sala a la vez. Al retomarlo, los nuevos participantes podrán ver la clasificación anterior.</p>`):!V?'<p>Crea una sala en Jugar en familia y pulsa Campeonatos para empezar o continuar.</p>':''}
 ${(!V||edita)&&lista.length?'<h3>Historial de este dispositivo</h3>'+lista.map(x=>`<details><summary>${esc(x.nombre)} · ${x.rondas.length}/${x.meta}${x.rondas.length===x.meta?' · Finalizado':''}</summary>${tablaCopa(x)}${edita&&!t&&x.rondas.length<x.meta?`<button class="p" data-a="retomarCopa" data-t="${esc(x.id)}">Continuar en esta sala</button>`:''}</details>`).join(''):''}`;
 const f=d.querySelector('#nuevaCopa');if(f)f.onsubmit=e=>{e.preventDefault();const nombre=$('#tituloCopa').value.trim();if(!nombre)return $('#tituloCopa').focus();activarCopa({id:Red.clave(20),nombre,meta:+$('#metaCopa').value,tabla:[],rondas:[]})};
 if(!d.open)d.showModal()
}
function activarCopa(t){
 if(!S||!o||S.fase!=='sala')return;
 S.torneo=t;M.sinOk(S);$('#campeonato')?.close();cambia()
}

const ACC={
 cambiarPagina(d){indiceMovil=+d.t;const z=$('#zcar');distribuye(z,V.yo.cartones.length);z.scrollTop=0},

 copa:abrirCopa,libre(){activarCopa(null)},
 retomarCopa(d){const t=Liga.torneos().find(x=>x.id===d.t);if(t&&t.rondas.length<t.meta)activarCopa(t)},

 qrPerfil(d){
  const p=Liga.perfiles().find(x=>x.id===d.t);if(!p)return;
  const url=location.origin+location.pathname+'#perfil='+encodeURIComponent(JSON.stringify(p));
  const caja=dialogoCopia();caja.innerHTML=`<h2>${esc(p.nombre)}</h2>${Espectaculo.qr(url)||'<p>Usa la copia en archivo.</p>'}<p>Escanea en tu otro móvil y confirma la importación. No incluye partidas.</p><form method="dialog"><button>Cerrar</button></form>`;caja.showModal()
 },
 exportarLiga(){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(Liga.copia())],{type:'application/json'}));a.download='Bingo_Liga_'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}catch{$('#errorLiga').textContent='No se pudo exportar la liga.'}},
 importarLiga(){const i=$('#archivoLiga'),msg=$('#errorLiga');i.value='';i.onchange=async()=>{const f=i.files[0];if(!f)return;
  try{if(f.size>16000000)throw Error();const datos=JSON.parse(await f.text());if(i.isConnected&&$('#liga').open)previsualiza(datos)}catch{msg.textContent='Archivo incompatible o demasiado grande. Selecciona una copia JSON de Bingo Familiar.'}};i.click()},
 unirDatos(){if(!porImportar)return;try{const r=Liga.importar(porImportar);$('#copias').close();abreLiga();$('#msgLiga').textContent='Importación completada · '+r.nuevos.length+' perfiles y '+r.rondas.length+' partidas. Selecciona el perfil que quieras usar.'}catch(e){$('#copias p').textContent=e.message}},


 acceso,cancelarAcceso(){$('#acceso').close()},
 verFicha(d){paginaFacil=+d.t;pon('zcar',zonaCartones());$('#zcar').scrollTop=0;$('#zcar .pags [aria-pressed=true]')?.focus({preventScroll:true})},

 liga(){tipoLiga=!!solo();idLiga='';abreLiga()},
 periodoLiga(d){periodoLiga=d.t;abreLiga()},tipoLiga(d){tipoLiga=d.t==='solo';abreLiga()},
 fichaLiga(d){idLiga=d.t;abreLiga();$('#liga .fichaLiga')?.scrollIntoView({block:'nearest'})},
 usarPerfil(d){const p=Liga.perfiles().find(x=>x.id===d.t);if(!p)return;pref.nombre=p.nombre;guardaPref();idLiga=p.id;abreLiga();$('#msgLiga').textContent='Perfil activo · '+p.nombre},
 crearPerfil(){const nombre=$('#nombreLiga').value.trim();if(!nombre)return $('#msgLiga').textContent='Escribe un nombre.';const p=Liga.perfil(nombre);if(!Liga.perfiles().some(x=>x.id===p.id))return $('#msgLiga').textContent='No se ha podido guardar el perfil.';ACC.usarPerfil({t:p.id})},

 invita:Espectaculo.invita,repaso:Espectaculo.repaso,

 sonido:audioPanel,
 prueba(){golpe();const n=estilo()==='original'?10:22;di(Locutor.numero(n,estilo(),Locutor.frase(n,1,estilo(),Frases)),false,true)},
 repite(){const n=V?.bolas.at(-1);if(n&&!V.canto){avisa('Última bola · '+n);di(estilo()==='original'?Locutor.numero(n,estilo(),frase()):'El '+n,false,true)}},

 temas:abreTemas,tema(d){pref.tema=d.t;guardaPref();ponTema();abreTemas()},fiesta:quitaFiesta,
 ajustesPanel(){const b=$('.abreMando'),abre=b.getAttribute('aria-expanded')!=='true';
  b.setAttribute('aria-expanded',String(abre));b.textContent=abre?'Cerrar ajustes':'Ajustes de partida'},
 panel(){const k=chico.matches?'m':'d';pref.pan={...pref.pan,[k]:!panel()};guardaPref()},
 menu(){vista='menu';codIni='';aviso=''},online(){aviso='';vista='online'},solo(){aviso='';vista='solo'},reglas,
 voz(){pref.voz=!conVoz();guardaPref();if(pref.voz)di('Voz activada');else window.speechSynthesis?.cancel()},
 bombo:eligeBombo,suplente(d){suplencia(d.t)},cede(d){cede(d.t);eligeBombo()},
 tele(){const c=limpiaClave($('#cod').value);if(/^\d{6}$/.test(c))return startDoor(false,c,true);if(!/^[a-f0-9]{32}$/.test(c)){$('#cod').focus();return avisa('Escribe el código de la sala que quieres ver.')}olvida();o={...Red.sala('invitado',c),tele:true};S=V=null;marcas={};codIni='';vista='sala';document.documentElement.requestFullscreen?.().catch(()=>{});history.replaceState(history.state,'',location.pathname+location.search);guarda();conecta()},
 crear(){if(!nombreOk())return;olvida();o=Red.sala('anfitrion');S=M.sala(pref.solo);S.jefe=o.id;Liga.asigna(S,M.entra(S,o.id,pref.nombre),Liga.perfil(pref.nombre).id);marcas={};vista='sala';history.replaceState(history.state,'',location.pathname+location.search);conecta();cambia()},
 unirme(){if(!nombreOk())return;const c=limpiaClave($('#cod').value);if(/^\d{6}$/.test(c))return startDoor(false,c,false);if(!/^[a-f0-9]{32}$/.test(c)){$('#cod').focus();return avisa('Escribe las seis cifras.')}olvida();o=Red.sala('invitado',c);o.perfil=Liga.perfil(pref.nombre).id;o.alias=pref.nombre;S=V=null;marcas={};codIni='';vista='sala';history.replaceState(history.state,'',location.pathname+location.search);guarda();conecta()},
 practica(){o=null;S=M.sala(pref.solo);Liga.asigna(S,M.entra(S,'yo',pref.nombre||'Jugador'),Liga.perfil(pref.nombre||'Jugador').id);BOTS.forEach((n,i)=>M.entra(S,'bot'+i,n,true));if(pref.numsSolo)M.trae(S,'yo','numeros',pref.nums);marcas={};empieza()},
 vuelve(){const d=pendiente();if(d)retoma(d)},
 empieza(){if(o&&red?.estado()!=='junto')return avisa('Espera a recuperar la conexión para empezar.');const f=o?M.esperan(S,p=>red.conectado(p)):[];if(f.length)return avisa(`Falta el OK de ${f.map(j=>j.nombre).join(', ')}.`+(S.fase==='fin'?'':' También puedes quitar a quien no juegue.'));empieza()},
 listo(){pide({a:'listo',si:!V.jug[V.yo.i].listo})},
 sala(){if(solo())return deja();if(S.torneo&&S.torneo.rondas.length>=S.torneo.meta){S.torneo=null;M.sinOk(S)}M.alSala(S);vista='sala';cambia()},
 saca(){if(!S.previa&&!S.pausa&&(!red||red.estado()==='junto'))tirar()},cierre(){M.despide(S);cambia()},fuera(){sale()},
 salta(){const t=Date.now();if(S.previa&&!S.previa.cuenta)S.previa.hasta=t;else if(S.canto&&!S.canto.visto)S.canto.revisa=t;else if(S.canto)S.canto.hasta=t;pulso()},pausa(){if(red&&red.estado()!=='junto')return avisa('Esperando conexión.');S.pausa=!S.pausa;proxima=Date.now()+1200;cambia()},
 corta(){if(seguro!=='corta'){seguro='corta';return}seguro='';if(solo())return deja();M.alSala(S);vista='sala';cambia()},
 canta(d){const t=d.t;if(V.canto&&!M.premio(V.yo.cartones,V.bolas,t,V.figura))return avisa(`Todavía no tienes ${t==='doble'?'dos líneas':t==='linea'?'línea':'bingo'}.`);pide({a:'canta',tipo:t,ronda:V.idRonda,bola:V.bolas.length})},
 reacs(){reacAbre=!reacAbre},dichos:abreDichos,cierraDichos(){$('#dichos').close()},dicho(d){$('#dichos').close();reacAbre=false;ACC.reac(d)},reac(d){const t=Date.now();if(t-reacMia<1200)return;reacMia=t;const j=V.jug[V.yo?.i];if(j)muestra({r:+d.t,nombre:'Tú',color:j.color});pide({a:'reac',r:+d.t})},
 trae(d){if(d.t==='numeros')abreNumeros();else pide({a:'trae',m:d.t})},numeros:abreNumeros,
 carta(d){eligiendo.k=+d.t;pintaNumeros()},azaroso(){eligiendo.l[eligiendo.k]=[];pintaNumeros()},
 num(d){const n=+d.t,l=eligiendo.l[eligiendo.k],i=l.indexOf(n);let mal='';if(i>=0)l.splice(i,1);else if(l.length>=M.PEDIR)mal=`Hasta ${M.PEDIR} números por cartón. Quita uno para cambiarlo.`;else if(M.vale([...l,n]))l.push(n);else mal=l.filter(x=>M.columna(x)===M.columna(n)).length>2?'Un cartón solo lleva 3 números de la misma decena.':'Solo puede haber una decena con 3 números.';pintaNumeros(mal)},
 guardaNumeros(){const l=eligiendo.l.map(x=>[...x]),hay=l.slice(0,eligiendo.n).some(x=>x.length);$('#numeros').close();pref.nums=l;if(V)pide({a:'trae',m:hay?'numeros':'azar',nums:l});else pref.numsSolo=hay;guardaPref()},
 marcar(d){if(d.t===marcado())return;
  // Al pasar a mano se conserva marcado todo lo que ya había salido
  if(d.t==='mano'&&V.yo?.cartones.length)marcas.m=V.yo.cartones.map(c=>c.filter(n=>V.bolas.includes(n)));
  if(solo()){pref.solo={...pref.solo,marcado:d.t};S.ops.marcado=d.t;cambia()}else{pref.marca=d.t;guarda()}guardaPref()},
 mis(d){pide({a:'cartones',n:+d.t})},pestana(d){pestana=d.t},
 modo(d){pref.solo={...pref.solo,modo:d.t};guardaPref();if(S){if(S.ops.modo!==d.t)M.sinOk(S);S.ops.modo=d.t;cambia()}},
 quita(d){const k='q'+d.i;if(seguro!==k){seguro=k;return}seguro='';const j=S.jug[d.i];if(j){if(o?.suplente===j.pid)delete o.suplente;red?.echa(j.pid);M.sale(S,j.pid);cambia()}},
 salir:preguntaSalir,sale(){$('#salida').close();sale()},queda(){$('#salida').close()},
 async copiar(){const u=Espectaculo.enlace(),t=`Vente al bingo. ${u?'Abre el enlace privado.':bloques(o.cod)}`;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'Bingo Familiar',text:t,...(u?{url:u}:{})});else{await navigator.clipboard.writeText(u||bloques(o.cod));avisa(u?'Enlace copiado.':'Código copiado.')}}catch(e){if(e?.name!=='AbortError')avisa('No se pudo copiar. Usa las seis cifras.')}},
 instalar(){const i=instala;instala=null;i?.prompt()}};
function marca(n,k){if(!V.bolas.includes(n))return avisa(`El ${n} todavía no ha salido.`);const l=marcas.m[k],i=l.indexOf(n);i<0?l.push(n):l.splice(i,1);if(i<0)nota(700,0,.06,.08,'sine');guarda()}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a],[data-n]');if(!b||b.disabled)return;ctx();const d=b.dataset;
 if(d.n)marca(+d.n,+d.k);else{if(d.a!==seguro&&d.a!=='quita')seguro='';ACC[d.a]?.(d)}pintar()});
document.addEventListener('click',()=>historial());
document.addEventListener('change',ev=>{if(ev.target.dataset?.modo){ACC.modo({t:ev.target.value});return pintar()}const q=ev.target.dataset?.m;if(q){const t=ev.target.value;if(q==='marcar')ACC.marcar({t});else{ev.target.value=V.yo.trae;if(t==='editar')abreNumeros();else if(t!==V.yo.trae)pide({a:'trae',m:t,...(t==='numeros'?{nums:V.yo.nums}:{})})}return pintar()}
 const k=ev.target.dataset?.o;if(!k)return;const v=['marcado','figura','cambio'].includes(k)?ev.target.value:+ev.target.value;pref.solo={...pref.solo,[k]:v};guardaPref();if(S){S.ops[k]=v;if(k!=='ritmo'&&k!=='marcado')M.sinOk(S);if(k==='ritmo'){proxima=Date.now()+v*1000;if(!v)S.pausa=false}cambia()}else pintar()});
document.addEventListener('input',ev=>{if(ev.target.id==='nombre'){pref.nombre=ev.target.value.trim();guardaPref()}});
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.matches?.('#nombre,#cod'))($(ev.target.id==='cod'&&ev.target.value.trim()?'[data-a=unirme]':'.menu .p'))?.click()});
function retoma(d){o=d.o;S=d.S;marcas=d.marcas||{};V=null;if(S){if(solo())S.pausa=S.fase==='juego'&&S.ops.ritmo>0;proxima=Date.now()+3000;nuevaVista();vistaBola=V.ronda+':'+V.bolas.length;if(V.canto)cantoVisto=V.ronda+':'+V.canto.id+':'+V.canto.visto;vista=S.fase==='sala'?'sala':'juego'}else{vista='sala';o.v=-1/* para que quien lleva el bombo mande la partida entera, aunque esté en pausa */}conecta();novedades()}

const c=location.hash.match(/^#s=([a-f0-9]{32})$/)?.[1],d=lee(sessionStorage,CLAVE);
if(!location.hash.startsWith('#perfil=')&&d&&(!d.o||/^[a-f0-9]{32}$/.test(d.o.cod))&&(d.o||d.S)&&(!c||c===d.o?.cod))retoma(d);else if(c){const p=pendiente();if(p?.o?.cod===c)retoma(p);else{codIni=c;vista='online'}}
addEventListener('hashchange',()=>{const c=location.hash.match(/^#s=([a-f0-9]{32})$/)?.[1];if(c&&!o){codIni=c;vista='online';pintar()}});
// Si el aparato no deja mantener la pantalla encendida, quien lleva el bombo tiene que saberlo
let avisado=false;function sinVela(){if(avisado||!mando()||!o||document.visibilityState!=='visible')return;avisado=true;avisa('Este aparato puede apagar la pantalla y parar el bombo. Alarga el tiempo de apagado en sus ajustes.')}
addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();instala=ev;pintar()});
addEventListener('appinstalled',()=>{instala=null;pintar();avisa('Instalado. Ya tienes el icono del bingo.')});
if(web)navigator.serviceWorker?.register('sw.js').catch(()=>{});
ponTema();pintar();if(!V&&!o)desdeQR();
}

