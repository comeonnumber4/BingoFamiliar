const Red=(()=>{
const PRE='bingofamiliar-';
const brokers=['wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt']
function randomHex(bytes=16){return Array.from(crypto.getRandomValues(new Uint8Array(bytes)),b=>b.toString(16).padStart(2,'0')).join('')}
function mqttWire(url,topic,deliver,changed){
 // MQTT 3.1.1 clean session. No retained messages. State snapshots and acknowledgments resynchronize missed updates.
 const enc=new TextEncoder(),dec=new TextDecoder()
 function concat(...parts){let a=new Uint8Array(parts.reduce((n,p)=>n+p.length,0)),j=0;for(let p of parts){a.set(p,j);j+=p.length}return a}
 function str(s){let b=enc.encode(s);return concat([b.length>>8,b.length&255],b)}
 let ws,online=false,closed=false,retryTimer,watch,buffer,attempt=0,last
 function packet(type,...parts){
  let n=parts.reduce((a,b)=>a+b.length,0),h=[type]
  do{let digit=n%128;n=Math.floor(n/128);h.push(digit+(n?128:0))}while(n)
  if(ws&&ws.readyState===1)ws.send(concat(h,...parts))
 }
 function open(){
  if(closed)return
  let socket
  try{socket=new WebSocket(url,'mqtt')}catch(e){retryTimer=setTimeout(open,5000);return}
  ws=socket;ws.binaryType='arraybuffer';buffer=new Uint8Array();last=Date.now()
  function down(){
   if(socket!==ws)return
   ws=null;clearInterval(watch);try{socket.close()}catch(err){}
   if(online){online=false;changed()}
   if(!closed)retryTimer=setTimeout(open,Math.min(12000,1200*2**Math.min(attempt++,4))+Math.random()*400)
  }
  watch=setInterval(()=>{if(Date.now()-last>(online?22000:9500))down();else if(online)packet(192)},7500)
  socket.onerror=socket.onclose=down
  socket.onopen=()=>{if(ws===socket)packet(16,str('MQTT'),[4,2,0,30],str('pf'+randomHex(10)))}
  socket.onmessage=e=>{
   if(ws!==socket)return
   last=Date.now();buffer=concat(buffer,new Uint8Array(e.data))
   while(buffer.length>=2){
    let h=buffer[0],n=0,k=1,m=1,d
    do{if(k>=buffer.length)return;if(k>4)return down();d=buffer[k++];n+=(d&127)*m;m*=128}while(d&128)
    if(n>1048576)return down()
    if(k+n>buffer.length)return
    let body=buffer.subarray(k,k+n);buffer=buffer.slice(k+n)
    if(h===32){if(n!==2||body[1])return down();packet(130,[0,1],str(topic),[0])}
    else if(h===144){if(n!==3||body[2]!==0)return down();online=true;attempt=0;changed()}
    else if(h===48&&online){
     let pos=2+body[0]*256+body[1]
     if(pos+28<n&&dec.decode(body.subarray(2,pos))===topic)deliver(body.slice(pos))
    }
   }
  }
 }
 open()
 return {get online(){return online},send(dest,body){if(online)packet(48,str(dest),body)},close(){closed=true;clearTimeout(retryTimer);clearInterval(watch);if(ws){packet(224);ws.close()}}}
}
const AUSENTE=12000,LATIDO=3000;
const clave=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>(x%36).toString(36)).join('');
const codigo=()=>randomHex();
function sala(rol,cod=codigo()){const id=PRE+cod;return rol==='anfitrion'?{rol,cod,id,tok:clave(12),v:0,usada:false}:{rol,cod,id:id+'-'+clave(12),tok:clave(12),par:id,q:[],sig:1,v:0}}

function linea(o,h){
 let vivo=true,abierto=false,fallos=0,wires=[],seq=0,tx=Promise.resolve(),rx=Promise.resolve(),timer,pulso
 const self=randomHex(),seen=new Map(),enc=new TextEncoder(),dec=new TextDecoder()
 const host=PRE+o.cod,esHost=o.id===host
 let root,key,echo=false
 const topic=id=>root+(id===host?'bombo':id.slice(host.length+1))
 function envia(dst,x){
  if(!abierto||!vivo)return
  const to=topic(dst),raw=enc.encode(JSON.stringify({from:o.id,self,n:++seq,time:Date.now(),v:o.v||0,x}))
  tx=tx.then(async()=>{
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(to)},key,raw)
   let bytes=new Uint8Array(12+body.byteLength);bytes.set(iv);bytes.set(new Uint8Array(body),12)
   for(let w of wires)w.send(to,bytes)
  }).catch(()=>{if(vivo){fallos=3;h.alCambiar()}})
 }
 function recibe(b){
  rx=rx.then(async()=>{
   if(!vivo)return
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:enc.encode(topic(o.id))},key,b.slice(12))
   const p=JSON.parse(dec.decode(raw))
   if(p.self===self&&p.x?.t==="sonda")echo=true
   if(!vivo||p.self===self||Math.abs(Date.now()-p.time)>120000||!p.x||!Number.isSafeInteger(p.n))return
   let last=seen.get(p.self)||0
   if(p.n<=last)return
   seen.set(p.self,p.n)
   if(esHost&&p.from===host){
    if(p.x.t==='sonda'){if(abierto)envia(host,{t:'presente'});return}
    if(p.x.t==='presente'&&(!abierto||p.v>o.v||p.v===o.v&&p.self>self)){h.ocupado?.();return}
    return
   }
   if(abierto)h.alLlegar(p.from,p.x)
  }).catch(()=>{})
 }
 function cambia(){
  if(!vivo)return
  let ok=wires.some(w=>w.online)
  if(!ok){clearTimeout(timer);clearInterval(pulso);abierto=false;fallos=3;h.alCambiar();return}
  if(abierto){if(!esHost)h.alAbrir();return}
  clearTimeout(timer)
  function listo(){
   if(!vivo||!wires.some(w=>w.online))return
   abierto=true;fallos=0;h.alCambiar();h.alAbrir()
   if(esHost){envia(host,{t:'presente'});pulso=setInterval(()=>envia(host,{t:'presente'}),LATIDO)}
  }
  if(esHost){
   echo=false;abierto=true;envia(host,{t:'sonda'});abierto=false
   timer=setTimeout(()=>{if(!o.rol&&!echo){fallos=3;h.alCambiar();return}listo()},650)
  }else listo()
 }
 async function inicio(){
  const sub=crypto.subtle
  const derive=tag=>sub.digest('SHA-256',enc.encode('bf28/'+tag+'/'+o.cod))
  key=await sub.importKey('raw',await derive('key'),'AES-GCM',false,['encrypt','decrypt'])
  root='bf28/'+Array.from(new Uint8Array(await derive('topic')).slice(0,16),x=>x.toString(16).padStart(2,'0')).join('')+'/'
  if(vivo)wires=brokers.map(url=>mqttWire(url,topic(o.id),recibe,cambia))
 }
 const tope=setTimeout(()=>{if(vivo&&!abierto){fallos=3;h.alCambiar()}},11500)
 inicio().catch(()=>{if(vivo){fallos=3;h.alCambiar()}})
 return {adopta(n,callbacks){o=n;h=callbacks},abierto:()=>abierto,fallos:()=>fallos,envia,
 cierra(){vivo=false;abierto=false;clearTimeout(timer);clearTimeout(tope);clearInterval(pulso);tx.finally(()=>wires.forEach(w=>w.close()))}}
}
// Anfitrión: manda a cada persona su vista completa, así que un mensaje perdido se arregla con el siguiente
function anfitrion(o,{vista,entra,orden,cambio,desplazado,respaldo,compartir},canal){
 const gente=new Map();let firma='',cesion=null,ocup=0;
 const h={alCambiar:cambio,alAbrir(){o.usada=true;delete o.antes;ocup=0;cambio();todos()},ocupado(){if(!o.usada){return}
   // Otra persona lleva ya el bombo de esta sala
   else if((o.antes||o.retorno)&&++ocup>=1){L.cierra();desplazado(o.antes||o.retorno)}},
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
   if((!antes||x.v!==o.v||x.pideCopia&&src===o.suplente)&&src!==cesion?.pid)uno(src);else L.envia(src,{t:'p',ack:g.ack})}};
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
  const candidato={id:o.par,cod:o.cod,v:o.v,tok:clave(12)};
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
  if(x.t==='e'&&x.e&&x.v>=o.v){copia=x.copia||null;o.v=x.v;recibe(x.e)}avisa()}});
 const estado=()=>!L.abierto()?(L.fallos()>2?'sinred':'conectando'):!oido?(Date.now()-abiertoDesde>15000?'noencontrada':'buscando'):Date.now()-oido>AUSENTE?'ausente':'junto';
 function avisa(){const e=estado();if(e!==visto){visto=e;cambio()}}
 const reloj=setInterval(()=>{if(carga){if(Date.now()-oido>6000)return coge();toma()}di();avisa();intenta()},LATIDO);
 const cierra=()=>{cancela();clearInterval(reloj);L.cierra()};
 return{estado,cierra,preparado:()=>!!copia,manda(m){o.q.push([o.sig++,m]);di()},adios(){L.envia(o.par,{t:'g',adios:1});cierra()}}}
return{sala,anfitrion,invitado,clave,brokers,mqttWire,randomHex}})();

