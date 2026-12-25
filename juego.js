{
const M=Motor,$=q=>document.querySelector(q),CLAVE='bingo-familiar-1';
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// color claro y oscuro de cada jugador y de cada decena de bolas
const COLOR=[['#529aff','#2456b8'],['#ff5869','#b3262f'],['#ffbf21','#b97b06'],['#26d68c','#177a49'],['#c07bff','#6d32b0'],['#ff8f3f','#b34d0b'],['#35d3e0','#117582'],['#ff7fc0','#ad2f73']];
const BOLA=['#f2c45a','#529aff','#ff5869','#26d68c','#c07bff','#ff8f3f','#35d3e0','#ff7fc0','#e8e2cf'];
// Frase que acompaña a la última bola, o nada si ese número no tiene o esta vez no toca
const frase=()=>{if(!(V.dicho>=0)||!V.bolas.length)return'';const l=Frases[V.bolas.at(-1)-1];return l.length?l[V.dicho%l.length]:''};
const RITMOS=[[0,'A mano'],[8,'Tranquilo'],[5,'Normal'],[3,'Rápido']],BOTS=['Rosario','Manolo','Carmela'];
const MODOS={clasico:['Clásico','Premio de línea y premio de bingo al completar un cartón.'],expres:['Exprés','Partidas cortas. Un solo premio para quien complete antes una figura del cartón.'],reves:['Del revés','Gana quien aguante más tiempo con algún número sin salir. Aquí no se canta: el juego avisa de quién va cayendo.'],cambio:['Intercambio','Como el clásico, pero al cantarse la línea cambian de manos los cartones.']};
const FIGURA={esquinas:['4 esquinas','las 4 esquinas'],x:['La X','la X: las 4 esquinas y el número del centro'],fila:['Una fila','una fila entera'],columna:['Una columna','la columna de tres números']};
const modo=ops=>MODOS[ops.modo]?ops.modo:'clasico';
const AVISO={sinred:'Sin conexión con el servidor de salas. Sigo intentándolo.',conectando:'Conectando…',buscando:'Buscando la sala. Si no aparece, comprueba el código y que quien la creó tenga el juego abierto.',ausente:'Se ha perdido el contacto con quien creó la sala. La partida sigue cuando vuelva.',junto:''};
// Reacciones rápidas: lo que se ve en el botón, lo que ven los demás y cómo se lee
const REAC=[['😂','😂','Me río'],['👏','👏','Aplauso'],['😱','😱','Susto'],['¡Uy!','¡Uy, por poco!','¡Uy, por poco!']];
let reacVista=0,reacMia=0,reacAbre=false;
const FIN={llena:'Esa sala ya está completa.',fuera:'Te han quitado de la sala.',cerrada:'Quien creó la sala la ha cerrado.'};

const lee=(s,k)=>{try{return JSON.parse(s.getItem(k))}catch{return null}};
let pref={nombre:'',voz:null,...lee(localStorage,CLAVE)};pref.solo={cartones:2,ritmo:5,marcado:'mano',modo:'clasico',figura:'sorpresa',cambio:'derecha',precio:20,pct:25,hucha:10,...pref.solo};
const guardaPref=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(pref))}catch{}};
let vista='menu',pestana='gente',o=null,S=null,red=null,V=null,marcas={},codIni='',aviso='',seguro='',proxima=0,vistaBola='',cantoVisto=0,amarreVisto='',cambioVisto='',previaVista='',despedido=false,botes={},instala=null;
const web=!!$('link[rel=manifest]')&&location.protocol!=='file:',suelta=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/.test(navigator.userAgent);
const mando=()=>!!S,tele=()=>!!o?.tele,solo=()=>S&&!o,YO=()=>o?.id||'yo';
const chico=matchMedia('(max-width:699px) and (orientation:portrait),(max-height:520px) and (orientation:landscape)'),panel=()=>(pref.pan??={m:false,d:true})[chico.matches?'m':'d'];
const conVoz=()=>pref.voz??(mando()||tele());

// La partida se guarda en la pestaña y, por si se cierra, en el navegador
function guarda(){if(!o&&!S)return;const t=JSON.stringify({o,S,marcas,t:Date.now()});try{sessionStorage.setItem(CLAVE,t);localStorage.setItem(CLAVE+'-sala',t)}catch{}}
function olvida(){try{sessionStorage.removeItem(CLAVE);localStorage.removeItem(CLAVE+'-sala')}catch{}}
const pendiente=()=>{const d=lee(localStorage,CLAVE+'-sala');return d&&Date.now()-d.t<6*3600e3&&(d.o||d.S)?d:null};

// ---- Sonido: voz del aparato y golpes hechos al momento ----
let audio=null;const ctx=()=>{try{audio||=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch{}return audio};
function nota(f,t=0,d=.18,v=.12,tipo='triangle'){const a=conVoz()&&ctx();if(!a||a.state!=='running')return;const g=a.createGain(),x=a.createOscillator(),i=a.currentTime+t;x.type=tipo;x.frequency.value=f;g.gain.setValueAtTime(v,i);g.gain.exponentialRampToValueAtTime(.001,i+d);x.connect(g).connect(a.destination);x.start(i);x.stop(i+d)}
function di(t,sigue=false){if(!conVoz()||!window.speechSynthesis)return;if(!sigue)speechSynthesis.cancel();const v=speechSynthesis.getVoices().find(v=>/^es[-_]ES/.test(v.lang));
 // Frase a frase: algunos navegadores cortan los textos largos
 for(const f of t.replace('BINGO','bingo').split(/(?<=[a-zñáéíóú)][.!?…]+)\s+|\s+(?=Six!)/i)){const ya=f===Locutor.canto,u=new SpeechSynthesisUtterance(ya?f.replace(/,/g,''):f);const en=/^(six|seven)!$/i.test(f)&&speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));u.lang=en?en.lang:'es-ES';if(en||v)u.voice=en||v;u.rate=ya?Locutor.prisa:.95;speechSynthesis.speak(u)}}
const dicta=n=>di(`${n}. ${frase()||(n>9?String(n).split('').join(', '):'')}`.trim());

// ---- Quien manda en la sala: lleva el bombo y comprueba los cantos ----
const nuevaVista=()=>{abreCanto();V=M.vista(S,YO(),p=>p===YO()||!red||red.conectado(p))};
function cambia(){nuevaVista();red?.publica();guarda();novedades();pintar()}
const textoPrevia=x=>Locutor.antes(x.ronda,x.turno);
// Cada canto se revisa con un poco de suspense: quien mira no sabe el resultado hasta que se confirma
function abreCanto(){const k=S.canto,t=Date.now();if(!k||k.visto!==undefined)return;
 if(modo(S.ops)==='reves'){k.visto=true;return}
 k.visto=false;k.guion=!k.ok||!M.azar(6)?'var':k.tipo==='bingo'&&M.azar(2)?'bingo2':k.tipo;k.dura=Locutor.dura(Locutor.canto+' '+Locutor.revisa[k.guion]);k.revisa=t+k.dura;k.hasta=Infinity}
function confirma(){const k=S.canto;k.visto=true;k.dura=!k.ok?3500:k.tipo==='linea'?Locutor.dura(Locutor.confirma.linea)+3500:5000;k.hasta=Date.now()+k.dura;cambia()}
const tension=(l,n,ops)=>modo(ops)!=='reves'&&l.some(a=>a.tipo==='bingo')?Locutor.anima(n):'';
const tirar=()=>{proxima=Date.now()+S.ops.ritmo*1000;if(M.saca(S)){if(S.dicho>=0&&Frases[M.bolas(S).at(-1)-1].length&&S.ops.ritmo)proxima+=1500;if(S.amarre.l.length&&S.ops.ritmo){const t=tension(S.amarre.l,S.turno+S.n,S.ops);proxima+=2000+(t?Locutor.dura(t):0)}cambia()}};
function orden(pid,m){if(!S)return;let hay=false;
 if(m.a==='canta')hay=M.canta(S,pid,m.tipo,Date.now());else if(m.a==='cartones')hay=M.elige(S,pid,m.n);else if(m.a==='trae')hay=M.trae(S,pid,m.m,m.nums);else if(m.a==='listo')hay=M.listo(S,pid,m.si);else if(m.a==='reac')porReac=M.reacciona(S,pid,m.r)||porReac;else if(m.a==='sale'){M.sale(S,pid);hay=true}
 if(hay)cambia()}
// Las reacciones salen juntas cada poco, para no llenar la red de mensajes
let firmaCon='',porReac=false,vaReac=0;
// La bola siguiente espera a que termine la voz. Hay aparatos que dicen que siguen hablando cuando ya han callado:
// por eso la espera tiene un tope, y si se llega a él dos veces seguidas deja de esperarse
let vozColgada=0;const habla=t=>{if(!conVoz()||!window.speechSynthesis?.speaking){vozColgada=0;return false}if(vozColgada>1)return false;if(t>proxima+6000){vozColgada++;return false}return true};
let boteVisto=0,cediendo='';
function pulso(){if(!S||cediendo)return;const t=Date.now();
 if(porReac&&t-vaReac>350){porReac=false;vaReac=t;cambia()}
 if(red){const f=S.jug.map(j=>j.pid===YO()||red.conectado(j.pid)?1:0).join('');if(f!==firmaCon){firmaCon=f;return cambia()}}
 if(S.canto?.visto===false&&t>=S.canto.revisa)return confirma();
 if(S.canto&&S.canto.visto!==false&&t>=S.canto.hasta){const x=S.cambio?.id;M.cierra(S);proxima=t+Math.max(1500,S.ops.ritmo*500)+(S.cambio?.id!==x?3500:0);return cambia()}
 if(S.fase!=='juego'||S.pausa)return;
 if(S.previa){if(t<S.previa.hasta)return;S.previa.cuenta=S.previa.cuenta?S.previa.cuenta-1:5;S.previa.hasta=t+1000;if(S.previa.cuenta)return cambia();S.previa=null;return tirar()}
 for(const b of S.jug.filter(j=>j.bot))for(const tipo of S.canto?.ok?[S.canto.tipo]:['linea','bingo'])if(!S[tipo]&&M.tiene(S,b.pid,tipo)){
  const k=b.pid+tipo;botes[k]||=t+1500+M.azar(3000);if(t>=botes[k]&&M.canta(S,b.pid,tipo,t))return cambia()}
 if(!S.canto&&S.ops.ritmo&&S.n<90&&t>=proxima&&!habla(t))tirar()}
setInterval(pulso,200);

function conecta(){
 reacVista=0; red?.cierra();red=null;if(!o)return;
 if(o.rol==='anfitrion')red=Red.anfitrion(o,{vista:p=>M.vista(S,p,q=>q===YO()||red.conectado(q)),orden,cambio(){const j=S.jug[0];if(j&&!j.bot&&!M.jugador(S,o.id)&&j.pid.startsWith('bingofamiliar-'))j.pid=S.jefe=o.id;nuevaVista();pintar();guarda()},
  entra(p,n){const nuevo=!M.jugador(S,p),j=M.entra(S,p,n);if(j&&nuevo)setTimeout(cambia);return!!j},desplazado(x){o={...x};S=null;avisa('Otra persona lleva ya el bombo. Sigues en la partida.');conecta();guarda();pintar()}});
 else red=Red.invitado(o,{hereda,nombre:()=>pref.nombre,cambio:pintar,recibe(e){V=e;vista=e.fase==='sala'?'sala':'juego';guarda();novedades();pintar()},fin(x){if(x==='cerrada'&&V?.fase==='adios'){red=null;return olvida()}aviso=FIN[x];deja()}});
 nuevaVistaSi()}
// Pasar el bombo: la otra persona recibe la partida entera, se queda con el código de la sala y sigue donde estaba.
// Las dos se intercambian el identificador, así que nadie pierde sus cartones ni sus cuentas
function cede(pid){const j=S&&M.jugador(S,pid);if(!j||cediendo)return;cediendo=j.nombre;const mio=o.id+'-'+Red.clave(12),yo={rol:'invitado',cod:o.cod,id:mio,tok:Red.clave(12),par:o.id,q:[],sig:1,v:0},
  P=JSON.parse(JSON.stringify(S).replaceAll(`"${pid}"`,'"@"').replaceAll(`"${o.id}"`,`"${mio}"`).replaceAll('"@"',`"${o.id}"`)),acks={...o.acks};delete acks[pid];
 o.antes=yo;guarda();red.cede(pid,{S:P,cod:o.cod,id:o.id,v:o.v,acks,t:Date.now()},()=>{const n=cediendo;cediendo='';S=null;o=yo;$('#bombo')?.close();conecta();guarda();pintar();avisa(`${n} lleva ahora el bombo. Ya puedes salir si quieres.`)},
  ()=>{const n=cediendo;cediendo='';delete o.antes;$('#bombo')?.close();avisa(`${n} no responde, así que sigues llevando el bombo.`);proxima=Date.now()+1500;cambia()})}
function hereda(d){const antes={...o,q:[]},t=Date.now()-d.t;o={rol:'anfitrion',cod:d.cod,id:d.id,tok:Red.clave(12),v:d.v+1,usada:true,acks:d.acks||{},antes};S=d.S;S.jefe=o.id;
 // Los relojes de los dos aparatos pueden no ir a la par
 for(const x of [S.canto,S.previa])if(x)for(const k of ['hasta','revisa'])if(x[k])x[k]+=t;S.reac=[];for(const j of S.jug)j.reac=0;
 proxima=Date.now()+4000;reacAbre=false;conecta();cambia();avisa('Ahora llevas tú el bombo. Deja el juego abierto en tu pantalla.')}
function eligeBombo(){let d=$('#bombo');if(!d){d=document.createElement('dialog');d.id='bombo';document.body.append(d);d.addEventListener('cancel',ev=>{if(cediendo)ev.preventDefault()})}
 const l=S.jug.filter(j=>j.pid!==o.id&&!j.bot&&!j.fuera&&red?.conectado(j.pid));
 d.innerHTML=cediendo?`<h2>Pasando el bombo</h2><p>Esperando a que ${esc(cediendo)} lo reciba…</p>`:`<h2 tabindex="-1" autofocus>Pasar el bombo</h2><p>${l.length?'La partida sigue donde está, y quien elijas tendrá que dejar el juego abierto en su pantalla.':'Ahora mismo no hay nadie más conectado.'}</p><div class="bt lista">${l.map(j=>`<button data-a="cede" data-t="${j.pid}">${esc(j.nombre)}</button>`).join('')}</div><form method="dialog" class="bt"><button>Cancelar</button></form>`;if(!d.open)d.showModal()}
// Elegir números: un tablero por cartón. Lo que no se elige sale al azar
let eligiendo=null;
function abreNumeros(){const l=(V?.yo?.nums?.length?V.yo.nums:pref.nums)||[];eligiendo={k:0,n:V?.yo?.elige||pref.solo.cartones,l:[0,1,2,3].map(i=>M.vale(l[i])?[...l[i]]:[])};pintaNumeros();$('#numeros').showModal()}
function pintaNumeros(mal=''){let d=$('#numeros');if(!d){d=document.createElement('dialog');d.id='numeros';d.setAttribute('aria-label','Elegir números');document.body.append(d)}const {k,n,l}=eligiendo,s=l[k],foco=d.contains(document.activeElement)?document.activeElement.dataset:null;
 d.innerHTML=`<div class="cabeza"><h2 tabindex="-1" autofocus>Mis números</h2>${n>1?`<div class="cartas">${Array.from({length:n},(_,i)=>`<button data-a="carta" data-t="${i}" class="${i===k?'p':''}" aria-pressed="${i===k}" aria-label="Cartón ${i+1}, ${l[i].length} números">${i+1}${l[i].length?'<i>✓</i>':''}</button>`).join('')}</div>`:''}</div><p class="${mal?'mal':''}" role="status">${mal||`${n>1?`Cartón ${k+1}: `:''}${s.length?`${s.length} de ${M.PEDIR}. El resto sale al azar.`:`elige hasta ${M.PEDIR}. El resto sale al azar.`}`}</p><div class="tabla">${Array.from({length:90},(_,i)=>`<button data-a="num" data-t="${i+1}" class="${s.includes(i+1)?'si':''}" aria-pressed="${s.includes(i+1)}" style="--c:${BOLA[M.columna(i+1)]}">${i+1}</button>`).join('')}</div><div class="bt"><button data-a="azaroso" ${s.length?'':'disabled'}>Borrar</button><button class="p" data-a="guardaNumeros">Listo</button></div>`;
 if(foco?.a)d.querySelector(`[data-a="${foco.a}"]${foco.t?`[data-t="${foco.t}"]`:''}`)?.focus({preventScroll:true})}
const nuevaVistaSi=()=>{if(S)nuevaVista()};
function deja(){quitaFiesta();fiestaVista='';$('#amarre').className='';red=null;o=S=V=null;marcas={};botes={};seguro='';vista='menu';olvida();if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);vela(false);pintar()}
function pide(m){S?orden(YO(),m):red?.manda(m)}

// La pantalla no se apaga mientras se juega
let candado=null;async function vela(si){try{if(!si){await candado?.release();candado=null}else if(!candado||candado.released)candado=await navigator.wakeLock?.request('screen');if(!navigator.wakeLock)sinVela()}catch{sinVela()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&V)vela(true)});

function novedades(){
 if(!V)return;vela(true);
 {const k=V.fase==='fin'?'fin'+V.ronda:V.fase;if(fiestaVista&&k!==fiestaVista){quitaFiesta();if(V.fase==='fin'&&V.bingo?.length)fiesta()}fiestaVista=k}
 for(const x of V.reac||[])if(x.id>reacVista){reacVista=x.id;if(!x.mia)muestra(x)}
 const n=V.bolas.at(-1),kb=V.ronda+':'+V.bolas.length;
 if(n&&kb!==vistaBola&&V.fase==='juego'&&!V.canto){nota(520,0,.09,.16,'sine');nota(300,.07,.12,.12,'sine');dicta(n)}
 const qb=(V.hucha?.limite||0)-V.bolas.length;
 // Si coincide con un «¡Amarrao!» se dice en la bola siguiente. Quien lleva el bombo espera a que acabe de oírse
 if(n&&kb!==vistaBola&&V.hucha?.hay&&qb>0&&qb<=5&&boteVisto!==V.ronda&&V.fase==='juego'&&!V.canto&&!V.amarre?.l.length){boteVisto=V.ronda;const q=`${qb>1?`Quedan ${qb} bolas`:'Queda 1 bola'} para ganar el bote de ${eur(V.hucha.hay)}`;letrero('¡Bote a la vista!',[[q,'Hay que cantar bingo a tiempo']],true);if(S?.ops.ritmo)proxima+=Locutor.dura('¡Bote a la vista! '+q+'.')}
 vistaBola=kb;
 const am=V.amarre;if(am?.l.length&&am.n===V.bolas.length&&V.fase==='juego'&&!V.canto&&amarreVisto!==kb){amarreVisto=kb;amarrao(am.l)}
 if(V.canto||V.fase!=='juego')$('#amarre').className='';
 const kp=V.previa&&V.fase==='juego'?V.ronda+':'+V.previa.cuenta:'';if(kp&&kp!==previaVista){const c=V.previa.cuenta;if(c)nota(c===1?880:587,0,.15);di(c?String(c):textoPrevia(V))}previaVista=kp;
 if(V.fase==='adios'&&!despedido)di((V.noche?.l[0]?.bingos&&V.noche.l[1]?.puesto!==1?`La corona de la noche es para ${V.noche.l[0].nombre}. `:'')+Locutor.cierre);despedido=V.fase==='adios';
 const k=V.canto,ki=k?V.ronda+':'+k.id+':'+k.visto:0;
 if(k&&ki!==cantoVisto){cantoVisto=ki;const q=k.gana.map(g=>g.nombre).join(' y ');
  if(!k.visto){nota(392,0,.2);nota(392,.25,.35);di(Locutor.canto+' '+(Locutor.revisa[k.guion]||''))}
  else if(k.ok){[523,659,784,1047].forEach((f,i)=>nota(f,i*.12,.35));di(`${modo(V.ops)==='reves'?'':k.guion==='bingo2'?'¡Bingo correcto! ':'¡Confirmado! '}¡${k.tipo==='linea'?'Línea de':modo(V.ops)==='reves'?(k.gana[1]?'Ganan':'Gana'):'Bingo de'} ${q}!${k.valor?` Premio: ${enVoz(k.valor)}.`:''}${k.extra?` ¡Y se lleva el bote acumulado: ${enVoz(k.extra)}!`:''} ${modo(V.ops)==='reves'?'':Locutor.confirma[k.tipo]}`)}else{nota(220,0,.25,.15,'sawtooth');nota(165,.22,.4,.15,'sawtooth');di(Locutor.falsa)}}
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
const resumen=(ops,b)=>b?`<p class="bote">${b.linea?`Línea <b>${eur(b.linea)}</b> Bingo <b>${eur(b.bingo)}</b>`:`Premio único <b>${eur(b.bingo)}</b>`}<small>${V?`Entre todos ponéis ${eur(b.total)}`:`Cada persona pone ${eur(ops.precio*ops.cartones)}`}</small>${b.limite?`<small class="hu">Bote acumulado: ${eur((V?.hucha?.guardado||0)+b.hucha)} hasta la bola ${b.limite}</small>`:''}</p>`:'';
// Todos los ajustes de la partida, pensados para verse enteros en la pantalla de un móvil
const ajustes=(ops,b)=>{const m=modo(ops);return`<div class="aj"><section class="pn" aria-label="Modalidad"><div class="modos">${Object.entries(MODOS).map(([k,[t]])=>`<button data-a="modo" data-t="${k}" class="${m===k?'p':''}" aria-pressed="${m===k}">${t}</button>`).join('')}</div><p>${MODOS[m][1]}</p>${m==='expres'?campo('figura','Figura',[['sorpresa','Sorpresa: una distinta cada ronda'],...Object.entries(FIGURA).map(([k,[t]])=>[k,t])],ops.figura):m==='cambio'?campo('cambio','Cómo se cambian',[['derecha','Todos al de la derecha'],['azar','Dos al azar entre sí']],ops.cambio):''}</section><section class="pn" aria-label="Ajustes y premios"><div class="dos">${campo('ritmo','Ritmo de las bolas',RITMOS,ops.ritmo)}${campo('marcado',V?'Marcado base':'Marcar los números',[['mano','A mano'],['solo','Automático']],ops.marcado)}${campo('precio','Precio del cartón',PRECIOS,ops.precio||0)}</div><div class="tres">${campo('cartones',V?'Cartones base':'Cartones',[1,2,3,4].map(n=>[n,n]),ops.cartones)}${campo('pct','Línea / bingo',REPARTOS,ops.pct||25,ops.precio&&M.conLinea({ops})?'':'off')}${campo('hucha','Acumulado',GUARDA,ops.hucha||0,ops.precio&&M.conLinea({ops})?'':'off')}</div>${resumen(ops,b)}</section></div>`};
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
const botones=()=>`<button data-a="voz" aria-pressed="${conVoz()}" aria-label="Voz y sonido">${conVoz()?'Voz: sí':'Voz: no'}</button><button data-a="reglas">Reglas</button><button data-a="salir">Salir</button>`;
const vozYreglas=()=>`<div class="bt"><button data-a="voz" aria-pressed="${conVoz()}">${conVoz()?'Voz: sí':'Voz: no'}</button><button data-a="temas">Tema</button><button data-a="reglas">Reglas</button></div>`;
// En la partida, la cabecera solo lleva lo urgente; el resto va en el panel
const reacs=()=>REAC.map(([e,,t],i)=>`<button data-a="reac" data-t="${i}" aria-label="${t}">${e}</button>`).join('')+'<button data-a="dichos" aria-label="Decir una frase">💬</button>';
const botonesJuego=()=>`${solo()?'':`<span class="rx${reacAbre?' si':''}">${reacs()}<button class="ce" data-a="reacs" aria-label="Cerrar reacciones">✕</button></span><button class="ab" data-a="reacs" aria-label="Reacciones">😀</button>`}${mando()&&V.fase==='juego'?V.ops.ritmo?`<button data-a="pausa">${V.pausa?'Seguir':'Pausa'}</button>`:`<button class="p" data-a="saca" ${V.canto||V.previa||V.bolas.length>89?'disabled':''}>Sacar bola</button>`:''}<button data-a="panel" aria-expanded="${panel()}">${panel()?'Ocultar':'Panel'}</button><button data-a="salir">Salir</button>`;
const banda=()=>{const t=o&&red?AVISO[red.estado()]:'';return t?`<div class="banda" role="status">${t}</div>`:''};
const premios=j=>{const l=[];if(!solo()&&j.lleva&&['sala','juego'].includes(V.fase))l.push(j.lleva+(j.lleva>1?' cartones':' cartón'));if(!l.length||V.fase!=='sala'||j.lineas||j.bingos)l.push(j.lineas+(j.lineas===1?' línea':' líneas'),j.bingos+(j.bingos===1?' bingo':' bingos'));if(j.bombo&&V.fase==='sala')l.push('lleva el bombo');return`<span class="pr">${l.join(' · ')}</span>`};
const dinero=()=>V.bote||V.hucha?.guardado||V.idos.length||V.jug.some(j=>j.saldo);
// Quién ha dado ya su OK para empezar
const falta=()=>solo()?0:V.jug.filter(j=>j.espera).length,diceOk=j=>solo()||V.fase==='juego'||j.bombo||!j.con?'':j.espera?'<em class="ok">Falta su OK</em>':'<em class="ok si">✓ OK</em>';
const botonOk=()=>{const y=V.jug[V.yo.i],n=falta();return`<button data-a="listo" class="${y.listo?'dado':'p'}" aria-pressed="${y.listo}">${y.listo?`✓ OK dado${n?` · ${n>1?'faltan':'falta'} ${n}`:''}`:'Dar el OK'}</button>`};
const gente=(quitar)=>`<ul class="gente">${V.jug.map((j,i)=>`<li ${punto(j.color)} class="${j.con?'':'off'}"><i>${esc(j.nombre[0].toUpperCase())}</i><span class="q"><b>${esc(j.nombre)}${i===V.yo?.i?' (tú)':''}</b>${j.con?premios(j):'<span class="pr">Sin conexión</span>'}${diceOk(j)}</span>${modo(V.ops)==='reves'&&V.fase==='juego'&&j.juega?`<span class="am${j.out?' ko':''}">${j.out?'Fuera':j.vivos===1?'Queda 1':'Quedan '+j.vivos}</span>`:j.am&&j.con?`<span class="am">A 1 de ${j.am==='linea'?'línea':'bingo'}</span>`:''}${dinero()?`<span class="sal ${j.saldo>0?'mas':j.saldo<0?'men':''}">${signo(j.saldo)}</span>`:''}${quitar&&i!==V.yo?.i&&!j.bot?`<button data-a="quita" data-i="${i}">${seguro==='q'+i?'¿Seguro?':'Quitar'}</button>`:''}</li>`).join('')}${dinero()?V.idos.map(d=>`<li class="off" ${punto(0)}><i>${esc(d.nombre[0].toUpperCase())}</i><span class="q"><b>${esc(d.nombre)}</b><span class="pr">Ya no está</span></span><span class="sal">${signo(d.saldo)}</span></li>`).join(''):''}${V.hucha?.guardado?`<li class="hucha"><i>★</i><span class="q"><b>Bote acumulado</b></span><span class="sal">${eur(V.hucha.guardado)}</span></li>`:''}</ul>`;
// fila: resalta la línea premiada. sal: bolas que han salido
function carton(c,k,{sal,marca,color=0,toca=false,fila=-1,mini=false,meta=null,cerca=null}){
 return`<div class="carton${mini?' mini':''}${cerca?.todo?' casi':''}" ${punto(color)}>${c.map((n,i)=>{const f=i/9|0;if(mini&&fila>=0&&f!==fila)return'';const br=cerca?.f[f]?' br':'';if(!n)return`<span class="h${br}"></span>`;const m=marca.has(n),cl=(m?'m':'')+(f===fila||meta?.pre?.has(n)?' pre':'')+(meta?.ob?.has(n)?' ob':'')+(br||(cerca?.n.has(n)?' br':''))+(cerca?.q.has(n)?' busca':'');
  return toca?`<button class="${cl}" data-n="${n}" data-k="${k}" aria-pressed="${m}">${n}</button>`:`<span class="${cl}">${n}</span>`}).join('')}</div>`}
// Lo que está a un número (o completo y sin cantar), según lo que cada persona lleva marcado: así no delata un número que se le ha pasado
function aUno(c,marca){const r={f:[],n:new Set(),q:new Set(),todo:false};if(V.fase!=='juego'||modo(V.ops)==='reves')return r;
 const casi=l=>{const x=l.filter(n=>!marca.has(n));if(x.length>1)return false;for(const n of x)r.q.add(n);return true};
 for(const l of M.metas(c,V.figura))if(casi(l)){if(V.figura)for(const n of l)r.n.add(n);else r.todo=true}
 if(!r.todo&&M.conLinea(V)&&!V.linea)for(const f of [0,1,2])r.f[f]=casi(M.fila(c,f));return r}
// Números de la figura: los que hay que conseguir y, en el cartón ganador, los conseguidos
const objetivo=c=>V.figura&&V.figura!=='fila'?{ob:new Set(M.metas(c,V.figura).flat())}:null;
const lograda=c=>{if(!V.figura)return null;const s=new Set(V.bolas),l=M.metas(c,V.figura).find(l=>l.every(n=>s.has(n)));return l?{pre:new Set(l)}:null};
// Al acabar una partida, en todas las pantallas a la vez; se quita sola o al tocarla
let fiestaVista='',tf=0;const quitaFiesta=()=>{clearTimeout(tf);const f=$('#fiesta');f?.remove();return!!f};
function fiesta(){quitaFiesta();const g=V.bingo,l=[...new Set(g.map(x=>x.nombre))],mio=g.some(x=>x.i===V.yo?.i&&V.yo.i>=0),largo=Math.max(...l.map(n=>n.length)),z=(i,j)=>{const x=Math.sin((i+j)*127.1+3.7)*43758.5;return x-Math.floor(x)},d=document.createElement('div');
 d.id='fiesta';d.dataset.a='fiesta';d.setAttribute('role','status');d.style.setProperty('--nom',Math.min(26,118/Math.max(largo,3)).toFixed(1)+'vw');
 const total=g.reduce((t,x)=>t+(x.gana||0)+(x.extra||0),0);
 d.innerHTML=`<div class="mon" aria-hidden="true">${Array.from({length:34},(_,i)=>`<u style="left:${(z(i,0)*96).toFixed(1)}%;--w:${(26+z(i,9)*30).toFixed(0)}px;--z:${(z(i,20)*80-40).toFixed(0)}deg;--g:${(z(i,30)*1100+500).toFixed(0)}deg;--d:${(z(i,70)*2.2).toFixed(2)}s;--v:${(1.9+z(i,33)*1.6).toFixed(2)}s;--q:${(z(i,50)*92).toFixed(0)}%">€</u>`).join('')}</div><div class="g">${modo(V.ops)==='reves'?(l.length>1?'¡Ganan!':'¡Gana!'):'¡Bingo!'}</div>${l.slice(0,4).map(n=>`<h2${l.length>1?` style="font-size:min(var(--nom),${(56/Math.min(l.length,4)).toFixed(0)}vh,15vmax)"`:''}>${esc(n)}</h2>`).join('')}${l.length>4?`<p>y ${l.length-4} más</p>`:''}${total?`<div class="d">${eur(total)}</div>`:''}${mio?`<p>${l.length>1?'¡Has ganado con '+(l.length-1)+' más!':'¡Has ganado!'}</p>`:''}<small>Toca para ver el resultado</small>`;
 document.body.append(d);[1319,1568,2093,1760,2349].forEach((f,i)=>{nota(f,.15+i*.13,.12,.07,'sine');nota(f*1.5,.2+i*.13,.1,.04,'sine')});tf=setTimeout(quitaFiesta,5500)}
const ganan=(g,t)=>modo(V.ops)==='reves'?`¡${g.length>1?'Ganan':'Gana'} ${nombres(g)}!`:`¡${t==='linea'?'Línea':'Bingo'} de ${nombres(g)}!`;
const nombres=g=>{const l=[...new Set(g.map(x=>esc(x.nombre)))];return l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0]};
const confeti=()=>`<div class="conf" aria-hidden="true">${Array.from({length:40},(_,i)=>{const z=j=>{const x=Math.sin((i+j)*127.1+3.7)*43758.5;return x-Math.floor(x)};return`<u style="left:${(z(0)*100).toFixed(1)}%;background:${BOLA[i%8]};--x:${(z(9)*90-45).toFixed(0)}px;--g:${(z(20)*900+300).toFixed(0)}deg;--d:${(z(70)*1.4).toFixed(2)}s;--v:${(2.4+z(33)*1.8).toFixed(2)}s"></u>`}).join('')}</div>`;

const pista=()=>V.figura?`Gana quien complete ${FIGURA[V.figura][1]}.`:modo(V.ops)==='reves'?'Gana quien más tarde en tacharlo todo.':V.hucha?.hay?`Bote acumulado de ${eur(V.hucha.hay)} para quien cante bingo hasta la bola ${V.hucha.limite}.`:'Atentos a vuestros cartones.';
function zonaBola(){const k=V.canto,n=V.bolas.at(-1);
 const salta=mando()?'<button data-a="salta" class="salta">Saltar</button>':'';
 if(V.previa&&V.fase==='juego')return V.previa.cuenta?{k:'c'+V.previa.cuenta,b:`<span class="bola grande cuenta" style="--c:#f2c45a"><b>${V.previa.cuenta}</b></span>`,d:`<strong>La primera bola sale en ${V.previa.cuenta}</strong><p>${pista()}</p>`}:`<div class="canto previa"><p>${textoPrevia(V)}</p>${salta}</div>`;
 if(k&&!k.visto)return`<div class="canto revisa"><strong><small>${esc(k.gana[0].nombre)}:</small> ${k.tipo==='linea'?'¡Líneaaaa!':'¡Bingoooo!'}</strong><p><b>${Locutor.canto}</b> ${k.guion==='var'?'Aquí hay VAR: comprobando…':'Revisando los números…'} Si alguien más lo tiene, que cante ahora.</p>${salta}<div class="plazo"><i style="animation-duration:${k.dura}ms"></i></div></div>`;
 if(k)return`<div class="canto ${k.ok?'ok':'mal'}"><strong>${k.ok?`${ganan(k.gana,k.tipo)}${k.valor?` ${eur(k.valor)}`:''}`:`Falsa alarma de ${nombres(k.gana)}`}</strong>${k.ok?`${carton(k.gana[0].c,0,{sal:null,marca:new Set(V.bolas),color:k.gana[0].color,fila:k.tipo==='linea'?k.gana[0].f:-1,mini:k.tipo==='linea',meta:lograda(k.gana[0].c)})}<p>${modo(V.ops)==='reves'?'Es quien más ha aguantado.':(k.extra?`¡Y se lleva el bote acumulado de ${eur(k.extra)}! `:'')+'Si alguien más lo tiene, que cante ahora.'}</p>`:`<p>Ese ${k.tipo==='linea'?'cartón no tiene línea':V.figura?'cartón no tiene la figura':'cartón no está completo'}. El juego sigue.</p>`}<div class="plazo"><i style="animation-duration:${k.dura}ms"></i></div></div>`;
 if(!n)return{k:'?',b:'<span class="bola gris"><b>?</b></span>',d:`<strong>Va a salir la primera bola</strong><p>${pista()}</p>`};
 return{k:V.ronda+':'+V.bolas.length,b:bola(n,'grande nueva'),d:`${frase()?`<em>${frase()}</em>`:''}<strong>${V.pausa?'Partida en pausa':V.bolas.length===90?'Han salido todas':'Bola '+V.bolas.length+(V.hucha?.hay&&V.bolas.length<=V.hucha.limite?' · bote hasta la '+V.hucha.limite:' de 90')}</strong><div class="ult" aria-label="Bolas anteriores">${V.bolas.slice(-6,-1).reverse().map(x=>bola(x)).join('')}</div>`}}
// El bombo se queda quieto en su sitio y solo se cambia la bola: así cada una sale rodando una vez y no se repite al pausar o al marcar
let rodada='';const ESCENA=()=>`<div class="sale"><div class="esc"><div class="jaula">${bombo()}</div><div id="zbol"></div></div><div class="dat" id="zdat"></div></div>`;
function pintaBola(){const x=zonaBola();if(typeof x==='string')return pon('zbola',x);const h=ESCENA(),nueva=antes.zbola!==h;
 if(nueva){pon('zbola',h);delete antes.zbol;delete antes.zdat}
 if(nueva||x.k!==rodada){const gira=x.k!==rodada&&x.k!=='?';pon('zbol',gira?x.b:x.b.replace(' nueva',''));if(gira){const j=$('.jaula');j.classList.remove('gira');void j.offsetWidth;j.classList.add('gira')}rodada=x.k}
 pon('zdat',x.d)}
const misMarcas=k=>marcado()==='solo'?new Set(V.bolas):new Set(marcas.m?.[k]||[]);
function zonaCartones(){if(!V.yo?.cartones.length)return'<div class="pn"><h2>Partida en marcha</h2><p>Has entrado con la partida empezada. Mira cómo va y juegas en la siguiente.</p>'+(V.yo?mios('Mis cartones')+reparto():'')+'</div>';
 const c=V.jug[V.yo.i]?.color||0;return V.yo.cartones.map((x,k)=>carton(x,k,{marca:misMarcas(k),cerca:aUno(x,misMarcas(k)),color:c,toca:marcado()==='mano'&&V.fase==='juego',meta:objetivo(x)})).join('')}
function zonaCantar(){if(!V.yo?.cartones.length)return'';
 if(modo(V.ops)==='reves'){const j=V.jug[V.yo.i];return`<div class="vida${j.out?' no':''}"><strong>${j.out?`Lo has tachado todo en la bola ${j.out}`:`Sigues dentro: ${j.vivos===1?'te queda 1 número':`te quedan ${j.vivos} números`}`}</strong>${V.bote?`<small>Premio: ${eur(V.bote.bingo)}</small>`:''}</div>`}
 const k=V.canto,auto=marcado()==='solo',tengo=t=>M.premio(V.yo.cartones,V.bolas,t,V.figura);
 return(M.conLinea(V)?['linea','bingo']:['bingo']).map(t=>{const no=V[t]||V.previa||(k&&(k.tipo!==t||k.gana.some(g=>g.i===V.yo.i)))||V.fase!=='juego';return`<button class="canta ${t}${!no&&auto&&tengo(t)?' ya':''}" data-a="canta" data-t="${t}" ${no?'disabled':''}>${t==='linea'?(V.linea?`Línea de ${nombres(V.linea)}`:'¡Línea!'):'¡Bingo!'}${V.figura?`<small>${FIGURA[V.figura][0]}${V.bote?' · '+eur(V.bote.bingo):''}</small>`:V.bote&&!V[t]?`<small>${eur(V.bote[t]+(t==='bingo'&&V.fase==='fin'&&!V.linea?V.bote.linea:0))}${t==='bingo'&&V.fase==='juego'&&V.hucha?.hay&&V.bolas.length<=V.hucha.limite?`<span class="mb"> + bote ${eur(V.hucha.hay)}</span>`:''}</small>`:''}</button>`}).join('')}
const zonaPanel=()=>{const s=new Set(V.bolas),u=V.bolas.at(-1);return`<div class="tablero" aria-label="Bolas que han salido">${Array.from({length:90},(_,i)=>`<span class="${s.has(i+1)?'s':''}${u===i+1?' u':''}" style="--c:${BOLA[M.columna(i+1)]}">${i+1}</span>`).join('')}</div>`};
const zonaMando=()=>vozYreglas()+(V.yo?miMarca():'')+(mando()&&V.fase==='juego'?`<label class="ritmo">Ritmo de las bolas<select data-o="ritmo">${opc(RITMOS,V.ops.ritmo)}</select></label><div class="bt"><button data-a="corta">${seguro==='corta'?'¿Seguro?':'Terminar partida'}</button>${o?'<button data-a="bombo">Pasar el bombo</button>':''}</div>`:'');
// La noche en resumen: puestos y títulos de broma
const TITULO={racha:['En racha',n=>`${n} partidas seguidas con premio`],lineas:['Cazalíneas',n=>`${n} líneas cantadas`],botes:['Rompebotes',n=>n>1?`${n} botes acumulados`:'se llevó el bote acumulado'],casi:['Casi, casi',n=>`${n>1?n+' veces':'una vez'} a un número del bingo`],falsas:['Dedo rápido',n=>n>1?`${n} falsas alarmas`:'una falsa alarma'],gafe:['Gafe de la noche',n=>`${n} partidas y ningún premio`]};
const clasifica=()=>{const n=V.noche;if(!n?.l.length)return dinero()?'<h3>Cuentas finales</h3>'+gente():'';const plata=n.l.some(j=>j.saldo);
 return`<h3>Clasificación de la noche</h3><ol class="noche">${n.l.map(j=>`<li ${punto(j.color)}><i class="m${j.bingos+j.lineas?j.puesto:0}">${j.puesto}</i><span class="q"><b>${esc(j.nombre)}${j.i>=0&&j.i===V.yo?.i?' (tú)':''}</b><span class="pr">${j.bingos} ${j.bingos===1?'bingo':'bingos'} · ${j.lineas} ${j.lineas===1?'línea':'líneas'} en ${j.partidas} ${j.partidas===1?'partida':'partidas'}</span></span>${plata?`<span class="sal ${j.saldo>0?'mas':j.saldo<0?'men':''}">${signo(j.saldo)}</span>`:''}</li>`).join('')}</ol>${n.titulos.length?`<ul class="titulos">${n.titulos.map(t=>`<li><b>${TITULO[t.t][0]}</b><span>${nombres(t.q.map(nombre=>({nombre})))}<small>${TITULO[t.t][1](t.n)}</small></span></li>`).join('')}</ul>`:''}`};
const zonaFin=()=>{if(V.fase==='adios')return`<div class="velo"><div class="caja fin adios"><h2>¡Hasta la próxima!</h2>${clasifica()}${V.hucha?.devuelto?`<p>Los ${eur(V.hucha.devuelto)} que quedaban en el bote acumulado vuelven a quienes los pusieron.</p>`:''}<p>${Locutor.cierre}</p><div class="final"><div class="bt">${mando()?'<button data-a="sala">Una más</button>':''}<button class="p" data-a="fuera">Salir</button></div></div></div></div>`;
 if(V.fase!=='fin')return'';const g=V.bingo,mio=g.some(x=>x.i===V.yo?.i&&V.yo.i>=0);
 return`<div class="velo"><div class="caja fin"><div class="podio">${confeti()}${carton(g[0].c,0,{marca:new Set(V.bolas),color:g[0].color,meta:lograda(g[0].c)})}</div><h2>${mio?(modo(V.ops)==='reves'?'¡Has ganado!':'¡Bingo! Has ganado'):ganan(g,'bingo')}</h2>${solo()||tele()?'':`<div class="rx fija">${reacs()}</div>`}<p>${g.length>1?`Premio compartido entre ${nombres(g)}. `:''}${V.figura?`Figura: ${FIGURA[V.figura][0].replace(/^[LU]/,x=>x.toLowerCase())}. `:''}Con ${V.bolas.length} bolas.${!M.conLinea(V)?'':V.linea?V.bote?'':` La línea fue de ${nombres(V.linea)}.`:V.bote?' Nadie cantó línea y su premio se suma al bingo.':' Nadie cantó línea.'}${V.bote?.cae?` ¡Ha caído el bote acumulado de ${eur(V.bote.cae)}!`:V.bote?.hucha?` El bote acumulado sube a ${eur(V.hucha.guardado)}.`:''}</p>${V.bote?`<ul class="cobros">${[['Línea',V.linea],[M.conLinea(V)?'Bingo':'Premio',g],['Bote acumulado',V.bote.cae?g:null,'extra']].flatMap(([t,l,k='gana'])=>(l||[]).map(x=>`<li>${t}: <b>${esc(x.nombre)}</b><strong>${eur(x[k])}</strong></li>`)).join('')}</ul><h3>Cuentas de la sala</h3>`:''}${gente()}<div class="final">${V.yo?(solo()?'':mios('Próxima partida'))+reparto():''}${mando()?`<div class="bt">${falta()?`<button data-a="empieza">${falta()>1?`Faltan ${falta()} OK`:'Falta 1 OK'}</button>`:'<button class="p" data-a="empieza">Otra partida</button>'}<button data-a="sala">${solo()?'Volver al menú':'Ajustes'}</button>${solo()?'':'<button data-a="cierre">Cerrar por hoy</button>'}</div>`:V.yo?`<div class="bt">${botonOk()}</div>`:'<p>Esperando a que empiece otra partida.</p>'}</div></div></div>`};

// Solo se toca el trozo de pantalla que cambia, para no cortar animaciones ni perder el foco
const antes={};function pon(id,h){const d=$('#'+id);if(d&&antes[id]!==h){antes[id]=h;const a=d.contains(document.activeElement)?document.activeElement.dataset:null;d.innerHTML=h;if(a)(a.n?d.querySelector(`[data-n="${a.n}"][data-k="${a.k}"]`):a.a?d.querySelector(`[data-a="${a.a}"]${a.t?`[data-t="${a.t}"]`:''}`):null)?.focus({preventScroll:true})}}
let capa='';function base(k,h){if(capa===k)return;capa=k;for(const x in antes)delete antes[x];$('#app').innerHTML=h;document.body.className='v-'+k.split(' ')[0];mira?.disconnect();if($('#zcar'))mira?.observe($('#zcar'));scrollTo(0,0)}
function pintar(){pinta();historial()}
function pinta(){
 if(vista==='menu'){const p=pendiente();base('menu','<div id="z"></div>');
  pon('z',guirnalda()+`<div class="menu"><h1>Bingo Familiar</h1><p>Cada uno en su móvil, todos en la misma sala.</p><div class="heroes">${[22,7,0,15,90].map(n=>n?bola(n,'hero'):bombo()).join('')}</div>${aviso?`<p class="av" role="status">${aviso}</p>`:''}
  <div class="bt">${p?`<button class="p" data-a="vuelve">${p.o?`Volver a la sala ${p.o.cod}`:'Continuar partida'}</button>`:''}<button class="${p?'':'p'}" data-a="online">Jugar en familia</button><button data-a="solo">Practicar con la máquina</button><button data-a="reglas">Reglas</button><button data-a="temas">Tema</button>${instala?'<button data-a="instalar">Instalar en este dispositivo</button>':''}</div>${web&&!suelta&&!instala&&(iphone||android)?`<p class="ios">${iphone?'Para instalarlo con su icono: abre esta página en Safari, toca Compartir y luego «Añadir a pantalla de inicio».':'Para instalarlo con su icono: abre el menú ⋮ de Chrome y toca «Instalar aplicación» o «Añadir a pantalla de inicio».'}</p>`:''}</div>`)}
 else if(vista==='online'){base('online','<div id="z"></div>');
  pon('z',cab('<button data-a="temas">Tema</button><button data-a="reglas">Reglas</button>','',ATRAS)+`<div class="menu sala"><h2>${codIni?'Te han invitado a la sala '+codIni:'Jugar en familia'}</h2><p>${codIni?'Pon tu nombre y entra.':'Una persona crea la sala y los demás entran con su código.'}</p><div class="ops dos"><label>Tu nombre<input id="nombre" maxlength="16" autocomplete="nickname" value="${esc(pref.nombre)}"></label><label>Código, si te han invitado<input id="cod" inputmode="numeric" maxlength="5" autocomplete="off" value="${esc(codIni)}"></label></div><div class="bt"><button class="${codIni?'p':''}" data-a="unirme">Entrar con el código</button><button class="${codIni?'':'p'}" data-a="crear">Crear sala</button><button data-a="tele">Ver la sala en una tele</button></div></div>`)}
 else if(vista==='solo'){base('solo','<div id="z"></div>');
  pon('z',cab('<button data-a="reglas">Reglas</button>','Practicar',ATRAS)+`<main class="hoja"><p class="lema">Juegas contra ${BOTS.slice(0,2).join(', ')} y ${BOTS[2]}.</p>${ajustes(pref.solo,M.bote(pref.solo,4*pref.solo.cartones))}<div class="bt pie"><button data-a="numeros">Mis números${pref.numsSolo?': sí':''}</button><button class="p" data-a="practica">Empezar</button></div></main>`)}
 else if(tele()&&['sala','juego'].includes(vista)){base('tele','<div id="zc"></div><div id="zb"></div><main><section id="zbola"></section><section id="zgen"></section><section id="zpan"></section></main><div id="zfin"></div>');
  const sala=!V||V.fase==='sala',dir=location.protocol==='file:'?'':location.host+location.pathname.replace(/index\.html$/,'');$('main').className=sala?'espera':'';
  pon('zc',cab(`<button data-a="voz" aria-pressed="${conVoz()}">${conVoz()?'Voz: sí':'Voz: no'}</button><button data-a="salir">Salir</button>`,sala?'Sala '+o.cod:(V.pausa?'En pausa':modo(V.ops)==='clasico'?'Partida '+V.ronda:MODOS[modo(V.ops)][0])+' · sala '+o.cod));pon('zb',banda());
  if(sala)pon('zbola',`<div class="invita"><p>${dir?`Entra en <b>${esc(dir)}</b> y escribe este código`:'Abre el juego y escribe este código'}</p><strong>${o.cod}</strong><p>${V?'La partida empieza cuando lo decida quien lleva el bombo.':'Buscando la sala…'}</p></div>`);if(!sala)pintaBola();
  pon('zgen',!V?'':`${!sala&&V.bote?`<p class="premios">${M.conLinea(V)?`<span class="${V.linea?'ya':''}">Línea <b>${eur(V.bote.linea)}</b></span>`:''}<span>${M.conLinea(V)?'Bingo':'Premio'} <b>${eur(V.bote.bingo)}</b></span>${V.hucha?.hay&&V.bolas.length<=V.hucha.limite?`<span>Bote <b>${eur(V.hucha.hay)}</b></span>`:''}</p>`:''}${gente()}`);
  pon('zpan',sala?'':zonaPanel());pon('zfin',V?zonaFin():'')}
 else if(vista==='sala'){base('sala','<div id="zc"></div><div id="zb"></div><main class="hoja"><div id="zs"></div><div id="zg"></div><div id="zo"></div><div id="zp"></div></main>');
  const m=V&&mando();$('main').className='hoja '+(m?'jefe '+pestana:'');
  pon('zc',cab(botones()));pon('zb',banda());
  pon('zs',`<div class="cod"><small>${m?'Código de la sala':'Estás en la sala'}</small>${o.cod}</div>${m?`<button data-a="copiar">Compartir enlace</button><div class="pes">${[['gente',`Personas (${V.jug.length})`],['ajus','Ajustes']].map(([k,t])=>`<button data-a="pestana" data-t="${k}" aria-pressed="${pestana===k}">${t}</button>`).join('')}</div>`:`<p>${V?'Empezamos cuando todos deis el OK.':'Entrando…'}</p>`}`);
  pon('zg',V?`${V.yo?`<div class="pn fijo">${mios('Mis cartones')}${casillas()}${m&&V.jug.length>1?'<button class="pasa" data-a="bombo">Pasar el bombo</button>':''}</div>`:''}<div class="pn"><h2>${V.jug.length===1?'1 persona':V.jug.length+' personas'}</h2>${gente(m)}</div>`:'');
  pon('zo',!V?'':m?ajustes(V.ops,V.bote):`<div class="pn"><h2>${MODOS[modo(V.ops)][0]}</h2><p>${MODOS[modo(V.ops)][1]}${modo(V.ops)==='expres'?` Figura: ${FIGURA[V.ops.figura]?.[0]||'sorpresa'}.`:''}</p><p>Ritmo ${RITMOS.find(r=>r[0]===V.ops.ritmo)?.[1].toLowerCase()}.</p>${resumen(V.ops,V.bote)}</div>`);
  pon('zp',m?`<div class="bt pie"><button class="${falta()?'':'p'}" data-a="empieza">${falta()>1?`Faltan ${falta()} por dar el OK`:falta()?`Falta el OK de ${esc(V.jug.find(j=>j.espera).nombre)}`:V.jug.length>1?'Empezar partida':'Empezar sin esperar a nadie'}</button></div>`:V?.yo?`<div class="bt pie">${botonOk()}</div>`:'')}
 else if(vista==='juego'&&V){base('juego','<div id="zc"></div><div id="zb"></div><main><section id="zbola" aria-live="off"></section><section id="zcar"></section><section id="zcan"></section><aside><div class="pa"><div id="zman"></div><h2>Jugadores</h2><div id="zgen"></div></div><div class="pa"><h2>Bolas que han salido</h2><div id="zpan"></div></div></aside></main><div id="zfin"></div>');
  {const m=$('main');m.classList.toggle('con',panel());m.classList.toggle('sin',!panel())}
  pon('zc',cab(botonesJuego(),V.pausa?'En pausa':modo(V.ops)==='clasico'?'Partida '+V.ronda:MODOS[modo(V.ops)][0]));pon('zb',banda());pintaBola();pon('zcar',zonaCartones());pon('zcan',zonaCantar());pon('zman',zonaMando());pon('zpan',zonaPanel());pon('zgen',gente());pon('zfin',zonaFin());ajusta()}}
// Los cartones ocupan todo el hueco libre: se prueban de una a cuatro columnas y gana la que deja las casillas más grandes
function reparte(W,H,n){const G=8;let m=null;
 for(let c=1;c<=n;c++){const f=Math.ceil(n/c),w=((W-G*(c-1))/c-26)/9,h=((H-G*(f-1))/f-14)/3,cw=Math.min(w,h/.7,84),ch=Math.min(h,cw*(cw<28?1.35:1.08)),p=Math.min(cw,ch*1.25)-(ch<25||cw<20?99:0);if(!m||p>m.p+.5)m={p,c,cw,ch}}return m}
// La bola se queda con el hueco que les sobre a los cartones, sin quitarles tamaño
function escena(z,n){const b=$('#zbola'),main=$('main'),W=b.clientWidth;let a=0,l;
 if(z.offsetTop<b.offsetTop+20){a=1;l=Math.max(56,Math.min(W*.4,(b.clientHeight-112)*.8,120))}
 else{const T=b.offsetHeight+z.clientHeight-9,pie=W<560,min=pie?(innerHeight<=700?98:108):126;let E=min;
  if(n){const p=reparte(z.clientWidth-4,T-min,n).p;for(let e=min+6;e<=(pie?290:206);e+=6){if(reparte(z.clientWidth-4,T-e,n).p<p-.3)break;E=e}}
  a=pie&&E>=228?1:0;if(pie&&!a)E=Math.min(E,Math.max(min,W*.24+28));l=a?(E-118)/1.27:E-(pie?28:22);b.style.setProperty('--alto',E+'px')}
 main.classList.toggle('amplia',!!a);b.style.setProperty('--lb',l.toFixed(0)+'px')}
function ajusta(){const z=$('#zcar');if(!z)return;const n=z.querySelectorAll('.carton').length;escena(z,n);if(!n)return;const W=z.clientWidth-4,m=reparte(W,z.clientHeight-9,n);
 // Si no caben con un tamaño que se pueda tocar, la zona de cartones se desplaza
 if(m.ch<25||m.cw<20){m.c=1;m.cw=Math.min((W-26)/9,44);m.ch=Math.max(27,m.cw*.8)}
 z.style.setProperty('--n',m.c);z.style.setProperty('--cw',m.cw.toFixed(1)+'px');z.style.setProperty('--ch',m.ch.toFixed(1)+'px')}
const mira=window.ResizeObserver&&new ResizeObserver(ajusta);chico.addEventListener?.('change',()=>pintar());

// Una reacción aparece unos segundos en la cabecera, sobre el título: así no tapa bolas, cartones ni botones
function muestra(x){const f=Dichos[x.r-REAC.length];if(!f&&!REAC[x.r])return;let c=$('#reac');if(!c){c=document.createElement('div');c.id='reac';c.setAttribute('role','status');document.body.append(c)}const e=document.createElement('div');e.style.cssText=`--t:${COLOR[x.color][0]};--u:${COLOR[x.color][1]}`;if(f){e.className='fr';c.replaceChildren()}e.innerHTML=`<b>${f||REAC[x.r][chico.matches?0:1]}</b><span></span>`;e.lastChild.textContent=x.nombre;c.append(e);while(c.children.length>3)c.firstChild.remove();setTimeout(()=>e.remove(),f?4500:3200);nota(880,0,.07,.07,'sine')}
// Aviso a los demás de que a alguien le falta un número
function abreDichos(){let e=$('#dichos');if(!e){e=document.createElement('dialog');e.id='dichos';e.setAttribute('aria-label','Decir una frase');e.innerHTML=`<div class="cabeza"><h2 tabindex="-1" autofocus>Decir una frase</h2><button data-a="cierraDichos" aria-label="Cerrar">✕</button></div><div class="lista">${Dichos.map((t,i)=>`<button data-a="dicho" data-t="${i+REAC.length}">${t}</button>`).join('')}</div>`;document.body.append(e)}e.showModal()}
let ta=0;function amarrao(l){
 const por=['linea','bingo','fuera','vivo'].map(t=>[t,l.filter(a=>a.tipo===t)]).filter(([,g])=>g.length).map(([t,g])=>{const v=g.length>1,q=nombres(g);if(t==='fuera')return[t,`${q} ${v?'lo han':'lo ha'} tachado todo`,v?'Quedan fuera':'Queda fuera'];if(t==='vivo')return[t,`A ${q} ${v?'les':'le'} queda 1 número`,'Si sale, fuera'];return[t,`${nombres(g)} ${v?'están amarrados':'está amarrado'}`,`Le${v?'s':''} falta 1 para ${t==='linea'?'la línea':V.figura?'la figura':'el bingo'}`]}),re=modo(V.ops)==='reves',ti=!re?'¡Amarrao!':por[0][0]==='fuera'?'¡Fuera!':'¡Al límite!';
 const an=tension(l,V.turno+V.bolas.length,V.ops);// En pantalla va corto, para no tapar la bola; la voz lo dice entero
 letrero(ti,por.map(([t,a,b])=>re?[a+'.',b]:[nombres(l.filter(x=>x.tipo===t))+':',b.toLowerCase()]).concat(an&&por.length<2?[[an,'']]:[]));
 nota(440,.15,.12);nota(660,.28,.2);const d=document.createElement('i');d.innerHTML=por.map(([t,a])=>re?a:`${a} para ${t==='linea'?'línea':V.figura?'la figura':'bingo'}`).join('. ');di(ti+' '+d.textContent+(an?'. '+an:''),true)}
function letrero(ti,l,habla){const e=$('#amarre');e.innerHTML=`<strong>${ti}</strong><div>${l.map(([a,b])=>`<p><b>${a}</b> ${b}</p>`).join('')}</div>`;e.className='si';clearTimeout(ta);ta=setTimeout(()=>e.className='',4500);if(habla){const d=document.createElement('i');d.innerHTML=l[0][0];di(ti+' '+d.textContent,true)}}
let tn=0;function avisa(t){const d=$('#nota');d.textContent=t;d.className='si';clearTimeout(tn);tn=setTimeout(()=>d.className='',2600)}
function reglas(){const c=[4,0,23,0,41,0,67,72,0,0,15,0,36,0,58,0,78,0,9,0,28,0,45,0,69,0,90];
 $('#reglas').innerHTML=`<h2 tabindex="-1" autofocus>Cómo se juega</h2><ul><li>Cada cartón tiene 15 números del 1 al 90, cinco en cada una de sus tres filas.</li><li>Las bolas salen del bombo de una en una y no se repiten. Marca en tus cartones los números que vayan saliendo.</li><li><b>Línea:</b> completa los cinco números de una fila y canta. Solo hay un premio de línea por partida.</li><li><b>Bingo:</b> completa los 15 números de un cartón y canta. Ahí termina la partida.</li><li>Hay que cantar: si no pulsas el botón, el premio puede llevárselo otra persona.</li><li><b>¡Amarrao!</b> Cuando a alguien le falta un solo número para la línea o el bingo, el juego avisa a los demás.</li><li>En tus cartones brilla la fila a la que le falta un número, y el cartón entero cuando le falta uno para el bingo. Cuenta lo que tienes marcado.</li><li>En la sala, el botón 💬 de las reacciones sirve para soltar una frase, que sale unos segundos en todas las pantallas.</li><li>Cada persona elige también si marca sus números a mano o en automático, en la sala o en el Panel.</li><li>Antes de cada partida, cada persona da su OK. Hasta que no estén todos, el bombo no arranca. Si se cambian la modalidad o los premios, hay que darlo otra vez.</li><li>Cada persona elige si juega con 1, 2, 3 o 4 cartones. Puede cambiarlo antes de cada partida y paga los que juega.</li><li>Para la partida siguiente, cada persona puede pedir cartones nuevos, quedarse con los mismos o elegir hasta 6 números para cada cartón; el resto sale al azar. En la figura de la columna, un cartón guardado que no tenga justo una columna de tres se cambia por otro.</li><li><b>Premios:</b> quien crea la sala pone el precio del cartón. El bote se reparte entre la línea y el bingo con cifras redondas. Si nadie canta línea, su premio se suma al bingo. El juego lleva las cuentas; el dinero os lo dais vosotros.</li><li><b>Bote acumulado:</b> en Clásico e Intercambio, una parte de cada partida se guarda. Se la lleva quien cante bingo antes de que pase la bola que marca el juego, que depende de cuántos cartones haya. Si nadie lo consigue, el bote crece y la próxima vez hay una bola más de margen. Al cerrar por hoy, lo que quede vuelve a quienes lo pusieron.</li><li>Al cantar se para el bombo y se comprueba el cartón. Durante unos segundos puede cantar quien también lo tenga, y comparten el premio.</li><li>Si cantas sin tenerlo es una falsa alarma: el juego sigue y no puedes volver a cantar hasta la próxima bola.</li></ul><h2>Modalidades</h2><ul>${Object.values(MODOS).map(([t,d])=>`<li><b>${t}:</b> ${d}</li>`).join('')}<li><b>En el intercambio</b>, si no todos llevan los mismos cartones, se cambian tantos como tenga quien menos.</li><li><b>Figuras del exprés:</b> las 4 esquinas son el primer y el último número de las filas de arriba y de abajo. La X añade el número central de la fila del medio. También puede tocar una fila o la columna de tres números. En tu cartón van con borde dorado.</li></ul>${carton(c,0,{marca:new Set([15,36,58,78,10,23,90].filter(n=>c.includes(n))),color:1})}<p>Quien crea la sala lleva el bombo, así que tiene que dejar el juego abierto en su pantalla. Si tiene que irse, puede pasárselo a otra persona desde la sala o desde el Panel.</p><form method="dialog" class="bt"><button class="p">Cerrar</button></form>`;$('#reglas').showModal()}

function nombreOk(){const i=$('#nombre');pref.nombre=i.value.trim();guardaPref();if(!pref.nombre){i.focus();avisa('Escribe tu nombre.');return false}return true}
function empieza(){botes={};M.empieza(S);S.previa={cuenta:0,hasta:Date.now()+Locutor.dura(textoPrevia(S))};vista='juego';cambia()}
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
const ACC={
 temas:abreTemas,tema(d){pref.tema=d.t;guardaPref();ponTema();abreTemas()},fiesta:quitaFiesta,
 panel(){const k=chico.matches?'m':'d';pref.pan={...pref.pan,[k]:!panel()};guardaPref()},
 menu(){vista='menu';codIni='';aviso=''},online(){aviso='';vista='online'},solo(){aviso='';vista='solo'},reglas,
 voz(){pref.voz=!conVoz();guardaPref();if(pref.voz)di('Voz activada');else window.speechSynthesis?.cancel()},
 bombo:eligeBombo,cede(d){cede(d.t);eligeBombo()},
 tele(){const c=$('#cod').value.trim();if(!/^\d{5}$/.test(c)){$('#cod').focus();return avisa('Escribe el código de la sala que quieres ver.')}olvida();o={...Red.sala('invitado',c),tele:true};S=V=null;marcas={};codIni='';vista='sala';document.documentElement.requestFullscreen?.().catch(()=>{});history.replaceState(history.state,'',location.pathname+location.search);guarda();conecta()},
 crear(){if(!nombreOk())return;olvida();o=Red.sala('anfitrion');S=M.sala(pref.solo);S.jefe=o.id;M.entra(S,o.id,pref.nombre);marcas={};vista='sala';history.replaceState(history.state,'',location.pathname+location.search);conecta();cambia()},
 unirme(){if(!nombreOk())return;const c=$('#cod').value.trim();if(!/^\d{5}$/.test(c)){$('#cod').focus();return avisa('El código tiene cinco cifras.')}olvida();o=Red.sala('invitado',c);S=V=null;marcas={};codIni='';vista='sala';history.replaceState(history.state,'',location.pathname+location.search);guarda();conecta()},
 practica(){o=null;S=M.sala(pref.solo);M.entra(S,'yo',pref.nombre||'Jugador');BOTS.forEach((n,i)=>M.entra(S,'bot'+i,n,true));if(pref.numsSolo)M.trae(S,'yo','numeros',pref.nums);marcas={};empieza()},
 vuelve(){const d=pendiente();if(d)retoma(d)},
 empieza(){const f=o?M.esperan(S,p=>red.conectado(p)):[];if(f.length)return avisa(`Falta el OK de ${f.map(j=>j.nombre).join(', ')}.`+(S.fase==='fin'?'':' También puedes quitar a quien no juegue.'));empieza()},
 listo(){pide({a:'listo',si:!V.jug[V.yo.i].listo})},
 sala(){if(solo())return deja();M.alSala(S);vista='sala';cambia()},
 saca(){if(!S.previa)tirar()},cierre(){M.despide(S);cambia()},fuera(){sale()},
 salta(){const t=Date.now();if(S.previa&&!S.previa.cuenta)S.previa.hasta=t;else if(S.canto&&!S.canto.visto)S.canto.revisa=t;else if(S.canto)S.canto.hasta=t;pulso()},pausa(){S.pausa=!S.pausa;proxima=Date.now()+1200;cambia()},
 corta(){if(seguro!=='corta'){seguro='corta';return}seguro='';if(solo())return deja();M.alSala(S);vista='sala';cambia()},
 canta(d){const t=d.t;if(V.canto&&!M.premio(V.yo.cartones,V.bolas,t,V.figura))return avisa(`Todavía no tienes ${t==='linea'?'línea':'bingo'}.`);pide({a:'canta',tipo:t})},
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
 quita(d){const k='q'+d.i;if(seguro!==k){seguro=k;return}seguro='';const j=S.jug[d.i];if(j){red?.echa(j.pid);M.sale(S,j.pid);cambia()}},
 salir:preguntaSalir,sale(){$('#salida').close();sale()},queda(){$('#salida').close()},
 async copiar(){const u=location.protocol==='file:'?'':location.href.replace(/#.*/,'')+'#s='+o.cod,t=`Vente al bingo. Código de la sala: ${o.cod}`;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'Bingo Familiar',text:t,...(u?{url:u}:{})});else{await navigator.clipboard.writeText(u||t);avisa(u?'Enlace copiado.':'Código copiado.')}}catch(e){if(e?.name!=='AbortError')avisa('No se ha podido copiar. Diles el código: '+o.cod)}},
 instalar(){const i=instala;instala=null;i?.prompt()}};
function marca(n,k){if(!V.bolas.includes(n))return avisa(`El ${n} todavía no ha salido.`);const l=marcas.m[k],i=l.indexOf(n);i<0?l.push(n):l.splice(i,1);if(i<0)nota(700,0,.06,.08,'sine');guarda()}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a],[data-n]');if(!b||b.disabled)return;ctx();const d=b.dataset;
 if(d.n)marca(+d.n,+d.k);else{if(d.a!==seguro&&d.a!=='quita')seguro='';ACC[d.a]?.(d)}pintar()});
document.addEventListener('click',()=>historial());
document.addEventListener('change',ev=>{const q=ev.target.dataset?.m;if(q){const t=ev.target.value;if(q==='marcar')ACC.marcar({t});else{ev.target.value=V.yo.trae;if(t==='editar')abreNumeros();else if(t!==V.yo.trae)pide({a:'trae',m:t,...(t==='numeros'?{nums:V.yo.nums}:{})})}return pintar()}
 const k=ev.target.dataset?.o;if(!k)return;const v=['marcado','figura','cambio'].includes(k)?ev.target.value:+ev.target.value;pref.solo={...pref.solo,[k]:v};guardaPref();if(S){S.ops[k]=v;if(k!=='ritmo'&&k!=='marcado')M.sinOk(S);if(k==='ritmo'){proxima=Date.now()+v*1000;if(!v)S.pausa=false}cambia()}else pintar()});
document.addEventListener('input',ev=>{if(ev.target.id==='nombre'){pref.nombre=ev.target.value.trim();guardaPref()}});
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.matches?.('#nombre,#cod'))$('.menu .p')?.click()});
function retoma(d){o=d.o;S=d.S;marcas=d.marcas||{};V=null;if(S){if(solo())S.pausa=S.fase==='juego'&&S.ops.ritmo>0;proxima=Date.now()+3000;nuevaVista();vistaBola=V.ronda+':'+V.bolas.length;if(V.canto)cantoVisto=V.ronda+':'+V.canto.id+':'+V.canto.visto;vista=S.fase==='sala'?'sala':'juego'}else{vista='sala';o.v=0/* para que quien lleva el bombo mande la partida entera, aunque esté en pausa */}conecta();novedades()}

const c=location.hash.match(/^#s=(\d{5})$/)?.[1],d=lee(sessionStorage,CLAVE);
if(d&&(d.o||d.S)&&(!c||c===d.o?.cod))retoma(d);else if(c){const p=pendiente();if(p?.o?.cod===c)retoma(p);else{codIni=c;vista='online'}}
addEventListener('hashchange',()=>{const c=location.hash.match(/^#s=(\d{5})$/)?.[1];if(c&&!o){codIni=c;vista='online';pintar()}});
// Si el aparato no deja mantener la pantalla encendida, quien lleva el bombo tiene que saberlo
let avisado=false;function sinVela(){if(avisado||!mando()||!o||document.visibilityState!=='visible')return;avisado=true;avisa('Este aparato puede apagar la pantalla y parar el bombo. Alarga el tiempo de apagado en sus ajustes.')}
addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();instala=ev;pintar()});
addEventListener('appinstalled',()=>{instala=null;pintar();avisa('Instalado. Ya tienes el icono del bingo.')});
if(web)navigator.serviceWorker?.register('sw.js').catch(()=>{});
ponTema();pintar();
}
