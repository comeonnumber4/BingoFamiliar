// Salas por código. Todos hablan con quien crea la sala, a través del servidor público de PeerJS,
// que solo reenvía mensajes (igual que en Frente Oculto). No hace falta servidor propio.
const Red=(()=>{
const Q=new URLSearchParams(typeof location==='undefined'?'':location.search),SERV=(Q.get('senal')||'wss://0.peerjs.com').replace(/\/$/,''),PRE='bingofamiliar-';
const AUSENTE=12000,LATIDO=3000;
const clave=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>(x%36).toString(36)).join('');
const codigo=()=>String(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000);
function sala(rol,cod=codigo()){const id=PRE+cod;return rol==='anfitrion'?{rol,cod,id,tok:clave(12),v:0,usada:false}:{rol,cod,id:id+'-'+clave(12),tok:clave(12),par:id,q:[],sig:1,v:0}}

// Conexión que se rehace sola
function linea(o,{alAbrir,alLlegar,alCambiar,ocupado}){
 let ws=null,abierto=false,vivo=true,re=0,espera=0;
 function abre(){clearTimeout(espera);if(!vivo||ws)return;let w;try{w=new WebSocket(SERV+'/peerjs?key=peerjs&id='+encodeURIComponent(o.id)+'&token='+o.tok)}catch{return otra()}ws=w;
  const tope=setTimeout(()=>{if(!abierto)cae(w)},8000);
  w.onmessage=ev=>{if(ws!==w)return;let d;try{d=JSON.parse(ev.data)}catch{return}
   if(d.type==='OPEN'){clearTimeout(tope);abierto=true;re=0;alCambiar();alAbrir()}
   else if(d.type==='ID-TAKEN'){ocupado?.();cae(w)}
   else if(d.src&&d.payload){const m=String(d.payload.sdp?.sdp||'').match(/a=bf:(\{.*\})/);if(m){let x;try{x=JSON.parse(m[1])}catch{return}alLlegar(String(d.src),x)}}};
  w.onclose=()=>{clearTimeout(tope);cae(w)}}
 function cae(w){if(ws!==w)return;ws=null;abierto=false;try{w.close()}catch{}otra()}
 function otra(){if(!vivo)return;re++;alCambiar();clearTimeout(espera);espera=setTimeout(abre,Math.min(8000,700*re))}
 const crudo=t=>{if(abierto)try{ws.send(t)}catch{}};
 const pulso=setInterval(()=>crudo('{"type":"HEARTBEAT"}'),LATIDO);
 // Al volver a la pestaña, el móvil puede haber cortado la conexión sin avisar
 const vuelve=()=>{if(document.visibilityState==='visible'){if(ws&&ws.readyState>1)cae(ws);if(!ws){re=0;abre()}}};
 document.addEventListener('visibilitychange',vuelve);addEventListener('online',vuelve);abre();
 return{adopta(n,h){o=n;({alAbrir,alLlegar,alCambiar,ocupado}=h)},abierto:()=>abierto,fallos:()=>re,
  envia(dst,x){crudo(JSON.stringify({type:'OFFER',dst,payload:{sdp:{type:'offer',sdp:'v=0\r\na=bf:'+JSON.stringify(x)+'\r\n'},type:'data',connectionId:'dc_bf',label:'dc_bf',reliable:false,serialization:'binary'}}))},
  cierra(){vivo=false;clearTimeout(espera);clearInterval(pulso);document.removeEventListener('visibilitychange',vuelve);removeEventListener('online',vuelve);const w=ws;ws=null;abierto=false;setTimeout(()=>{try{w?.close()}catch{}},300)}}}

// Anfitrión: manda a cada persona su vista completa, así que un mensaje perdido se arregla con el siguiente
function anfitrion(o,{vista,entra,orden,cambio,desplazado,respaldo,compartir},canal){
 const gente=new Map();let firma='',cesion=null,ocup=0;
 const h={alCambiar:cambio,alAbrir(){o.usada=true;delete o.antes;ocup=0;cambio();todos()},ocupado(){if(!o.usada){o.cod=codigo();o.id=PRE+o.cod}
   // Otra persona lleva ya el bombo de esta sala
   else if((o.antes||o.retorno)&&++ocup>=4){L.cierra();desplazado(o.antes||o.retorno)}},
  alLlegar(src,x){
   if(!src.startsWith(o.id+'-')||x.t!=='g')return;
   let g=gente.get(src);
   if(cesion){if(x.toma&&src===cesion.pid)cesion.hecho();if(!g||x.adios||x.toma)return}else if(x.toma)return;
   if(x.adios){if(g){gente.delete(src);orden(src,{a:'sale'})}return}
   if(!g){if(x.tele?[...gente.values()].filter(g=>g.tele).length>4:!entra(src,x.nombre,x.perfil))return L.envia(src,{t:'llena'});g={tele:!!x.tele,ack:o.acks?.[src]||0};gente.set(src,g);firma=''}
   const antes=conectado(src);g.oido=Date.now();if(!antes)cambio();
   for(const [n,m] of Array.isArray(x.q)&&!cesion?x.q.slice(0,20):[])if(n===g.ack+1&&m&&typeof m==='object'){g.ack=n;(o.acks||={})[src]=n;if(orden(src,m)==='tarde')L.envia(src,{t:'tarde',ack:n})}
   if(!cesion&&compartir&&Array.isArray(x.faltan)&&x.faltan.length){
    const l=compartir(x.faltan);if(l.length)L.envia(src,{t:'liga',l})
   }
   if((x.v!==o.v||x.pideCopia&&src===o.suplente)&&src!==cesion?.pid)uno(src);else L.envia(src,{t:'p',ack:g.ack})}};
 const L=canal||linea(o,h);if(canal){L.adopta(o,h);o.usada=true;delete o.antes}
 const conectado=pid=>Date.now()-(gente.get(pid)?.oido||0)<AUSENTE;
 const uno=pid=>L.envia(pid,{t:'e',v:o.v,ack:gente.get(pid)?.ack||0,e:vista(pid),copia:!cesion&&pid===o.suplente&&!gente.get(pid)?.tele?respaldo?.(pid):undefined});
 const todos=()=>{for(const p of gente.keys())if(conectado(p))uno(p)};
 return{conectado,estado:()=>L.abierto()?'junto':L.fallos()>2?'sinred':'conectando',
  publica(){o.v++;todos()},
  // Pasar el bombo: se envía la partida entera hasta que la otra persona confirma que la tiene; entonces esta pantalla suelta la sala
  cede(pid,d,hecho,falla){let n=0;const da=()=>{if(++n>8){clearInterval(rel);cesion=null;L.envia(pid,{t:'nobombo'});return falla()}L.envia(pid,{t:'bombo',d})},rel=setInterval(da,1200);
   cesion={pid,hecho(){clearInterval(rel);for(let i=0;i<3;i++)L.envia(pid,{t:'ya'});L.cierra();setTimeout(hecho,350)}};da()},
  suelta(){L.cierra()},
  echa(pid){L.envia(pid,{t:'fuera'});gente.delete(pid)},
  cierra(){for(const p of gente.keys())L.envia(p,{t:'cerrada'});L.cierra()}}}

// Invitado: repite sus órdenes hasta que el anfitrión las confirma
function invitado(o,{nombre,recibe,cambio,fin,hereda,tarde,pendientes,recibirLiga}){
 let oido=0,visto='',carga=null,copia=null,sonda=null,abiertoDesde=0;
 function cancela(){sonda?.cierra();sonda=null}
 function intenta(){
  if(!copia||o.tele||sonda||carga||!L.abierto()||Date.now()-abiertoDesde<6000||Date.now()-oido<15000||Date.now()-oido>60000)return;
  const candidato={id:o.par,tok:clave(12)};
  const prueba=linea(candidato,{alCambiar(){if(prueba.fallos())cancela()},ocupado:cancela,alLlegar(){},alAbrir(){
   if(sonda!==prueba||!copia||!L.abierto()||Date.now()-oido<15000||Date.now()-oido>60000)return cancela();
   const d=copia;sonda=null;copia=null;cierra();hereda({...d,tok:candidato.tok},prueba)
  }});sonda=prueba
 }
 const di=()=>L.envia(o.par,{t:'g',v:o.v,nombre:nombre(),faltan:pendientes?.(),pideCopia:!copia&&!o.tele,perfil:o.perfil,q:o.q,...(o.tele?{tele:1}:{})}),toma=()=>L.envia(o.par,{t:'g',toma:1}),coge=()=>{const d=carga;carga=null;cierra();hereda(d)};
 const L=linea(o,{alAbrir(){abiertoDesde=Date.now();di()},alCambiar:()=>avisa(),alLlegar(src,x){
  if(src!==o.par)return;if(x.t==='tarde')tarde?.();if(x.t==='liga'){recibirLiga?.(x.l);return}
  if(x.t==='llena'||x.t==='fuera'||x.t==='cerrada'){cierra();return fin(x.t)}
  cancela();oido=Date.now();if(x.t==='bombo'){carga=x.d;return toma()}if(x.t==='ya'&&carga)return coge();if(x.t==='e'||x.t==='nobombo')carga=null;
  if(Number.isInteger(x.ack))o.q=o.q.filter(([n])=>n>x.ack);
  if(x.t==='e'&&x.e){copia=x.copia||null;o.v=x.v;recibe(x.e)}avisa()}});
 const estado=()=>!L.abierto()?(L.fallos()>2?'sinred':'conectando'):!oido?'buscando':Date.now()-oido>AUSENTE?'ausente':'junto';
 function avisa(){const e=estado();if(e!==visto){visto=e;cambio()}}
 const reloj=setInterval(()=>{if(carga){if(Date.now()-oido>6000)return coge();toma()}di();avisa();intenta()},LATIDO);
 const cierra=()=>{cancela();clearInterval(reloj);L.cierra()};
 return{estado,cierra,preparado:()=>!!copia,manda(m){o.q.push([o.sig++,m]);di()},adios(){L.envia(o.par,{t:'g',adios:1});cierra()}}}
return{sala,anfitrion,invitado,clave}})();
