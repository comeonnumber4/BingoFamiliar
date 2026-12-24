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
 return{abierto:()=>abierto,fallos:()=>re,
  envia(dst,x){crudo(JSON.stringify({type:'OFFER',dst,payload:{sdp:{type:'offer',sdp:'v=0\r\na=bf:'+JSON.stringify(x)+'\r\n'},type:'data',connectionId:'dc_bf',label:'dc_bf',reliable:false,serialization:'binary'}}))},
  cierra(){vivo=false;clearTimeout(espera);clearInterval(pulso);document.removeEventListener('visibilitychange',vuelve);removeEventListener('online',vuelve);const w=ws;ws=null;abierto=false;setTimeout(()=>{try{w?.close()}catch{}},300)}}}

// Anfitrión: manda a cada persona su vista completa, así que un mensaje perdido se arregla con el siguiente
function anfitrion(o,{vista,entra,orden,cambio}){
 const gente=new Map();let firma='';
 const L=linea(o,{alCambiar:cambio,alAbrir(){o.usada=true;cambio();todos()},ocupado(){if(!o.usada){o.cod=codigo();o.id=PRE+o.cod}},
  alLlegar(src,x){
   if(!src.startsWith(o.id+'-')||x.t!=='g')return;
   let g=gente.get(src);
   if(x.adios){if(g){gente.delete(src);orden(src,{a:'sale'})}return}
   if(!g){if(!entra(src,x.nombre))return L.envia(src,{t:'llena'});g={ack:o.acks?.[src]||0};gente.set(src,g);firma=''}
   const antes=conectado(src);g.oido=Date.now();if(!antes)cambio();
   for(const [n,m] of Array.isArray(x.q)?x.q.slice(0,20):[])if(n===g.ack+1&&m&&typeof m==='object'){g.ack=n;(o.acks||={})[src]=n;orden(src,m)}
   if(x.v!==o.v)uno(src);else L.envia(src,{t:'p',ack:g.ack})}});
 const conectado=pid=>Date.now()-(gente.get(pid)?.oido||0)<AUSENTE;
 const uno=pid=>L.envia(pid,{t:'e',v:o.v,ack:gente.get(pid)?.ack||0,e:vista(pid)});
 const todos=()=>{for(const p of gente.keys())if(conectado(p))uno(p)};
 return{conectado,estado:()=>L.abierto()?'junto':L.fallos()>2?'sinred':'conectando',
  publica(){o.v++;todos()},
  echa(pid){L.envia(pid,{t:'fuera'});gente.delete(pid)},
  cierra(){for(const p of gente.keys())L.envia(p,{t:'cerrada'});L.cierra()}}}

// Invitado: repite sus órdenes hasta que el anfitrión las confirma
function invitado(o,{nombre,recibe,cambio,fin}){
 let oido=0,visto='';
 const di=()=>L.envia(o.par,{t:'g',v:o.v,nombre:nombre(),q:o.q});
 const L=linea(o,{alAbrir:di,alCambiar:()=>avisa(),alLlegar(src,x){
  if(src!==o.par)return;
  if(x.t==='llena'||x.t==='fuera'||x.t==='cerrada'){cierra();return fin(x.t)}
  oido=Date.now();if(Number.isInteger(x.ack))o.q=o.q.filter(([n])=>n>x.ack);
  if(x.t==='e'&&x.e){o.v=x.v;recibe(x.e)}avisa()}});
 const estado=()=>!L.abierto()?(L.fallos()>2?'sinred':'conectando'):!oido?'buscando':Date.now()-oido>AUSENTE?'ausente':'junto';
 function avisa(){const e=estado();if(e!==visto){visto=e;cambio()}}
 const reloj=setInterval(()=>{di();avisa()},LATIDO);
 const cierra=()=>{clearInterval(reloj);L.cierra()};
 return{estado,cierra,manda(m){o.q.push([o.sig++,m]);di()},adios(){L.envia(o.par,{t:'g',adios:1});cierra()}}}
return{sala,anfitrion,invitado}})();
