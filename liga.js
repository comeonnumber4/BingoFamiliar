const Liga=(()=>{
 const key='bf14-ronda-',pk='bf14-perfiles';
 function perfiles(){try{return JSON.parse(localStorage.getItem(pk)||'[]')}catch{return []}}
 function perfil(nombre){
  nombre=nombre.trim().slice(0,16)||'Jugador';
  const l=perfiles(),p=l.find(x=>x.nombre.toLowerCase()===nombre.toLowerCase());if(p)return p;
  const nuevo={id:Red.clave(20),nombre};
  try{localStorage.setItem(pk,JSON.stringify([...l,nuevo]))}catch{}
  return nuevo
 }
 function asigna(s,j,id){
  if(j&&!j.perfil)j.perfil=typeof id==='string'&&/^[a-z0-9]{20}$/.test(id)&&!s.jug.some(x=>x.perfil===id)?id:Red.clave(20)
 }
 function registrar(r){
  if(!r?.id||!r.filas?.length)return;
  try{if(!localStorage.getItem(key+r.id))localStorage.setItem(key+r.id,JSON.stringify(r));return true}catch{return false}
 }
 function historial(){
  try{return Object.keys(localStorage).filter(k=>k.startsWith(key)).map(k=>JSON.parse(localStorage.getItem(k))).filter(Boolean).sort((a,b)=>a.fecha-b.fecha)}catch{return []}
 }
 function resumen(datos,periodo='todo',hoy=new Date()){
  const desde=new Date(hoy);desde.setHours(0,0,0,0);
  if(periodo==='semana')desde.setDate(desde.getDate()-(desde.getDay()+6)%7);
  if(periodo==='mes')desde.setDate(1);
  if(periodo==='ano')desde.setMonth(0,1);
  const mapa=new Map(),alias=new Map(perfiles().map(p=>[p.id,p.nombre]));
  for(const r of datos){
   if(periodo!=='todo'&&r.fecha<+desde)continue;
   for(const f of r.filas){
    let j=mapa.get(f.id);if(!j){j={id:f.id,nombre:alias.get(f.id)||f.nombre,p:0,b:0,l:0,pts:0,racha:0,max:0,record:0,botes:0,casi:0,ult:[]};mapa.set(f.id,j)}
    j.p++;j.b+=+f.b;j.l+=+f.l;j.pts+=(3*f.b+Number(f.l))*(r.modo==='final'?2:1)+(f.bonus||0);j.botes+=+f.extra;j.casi+=+f.casi;
    j.racha=f.b||f.l?j.racha+1:0;j.max=Math.max(j.max,j.racha);
    if(f.b&&['clasico','cambio'].includes(r.modo))j.record=Math.min(j.record||91,r.n);
    j.ult.unshift({fecha:r.fecha,modo:r.modo,n:r.n,b:f.b,l:f.l});
   }
  }
  return [...mapa.values()].sort((a,b)=>b.pts-a.pts||b.b-a.b||a.nombre.localeCompare(b.nombre,'es'))
 }
 function trofeos(j){return [['Primer bingo',j.b>=1],['Mano de oro',j.b>=5],['Especialista en líneas',j.l>=3],['En racha',j.max>=3],['Bingo veloz',j.record>0&&j.record<=65],['Bote a la vista',j.botes>0],['Veterano',j.p>=20]]}
 const modosLiga=['clasico','expres','cambio','reves','equipos','doble','oro','flash','supervivencia','final'];
 const validaId=id=>typeof id==='string'&&/^[a-z0-9]{20}$/.test(id);
 const idRonda=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
 function exigir(si){if(!si)throw Error('La copia no tiene un formato válido de Bingo Familiar.')}
 function identidad(p){
  exigir(p&&validaId(p.id)&&typeof p.nombre==='string'&&p.nombre.trim()&&p.nombre.length<=16);
  return {id:p.id,nombre:p.nombre.trim()}
 }
 function validaTorneo(t,ultimo){
 exigir(t&&validaId(t.id)&&typeof t.nombre==='string'&&t.nombre.trim()&&t.nombre.length<=36&&[3,5,10,20].includes(t.meta));
 exigir(Array.isArray(t.rondas)&&t.rondas.length>0&&t.rondas.length<=t.meta&&t.rondas.every(idRonda)&&new Set(t.rondas).size===t.rondas.length&&t.rondas.at(-1)===ultimo);
 exigir(Array.isArray(t.tabla)&&t.tabla.length&&t.tabla.length<=t.rondas.length*20);
 const vistos=new Set(),tabla=t.tabla.map(j=>{
  const p=identidad(j);exigir(!vistos.has(p.id)&&[j.p,j.b,j.l,j.pts].every(x=>Number.isInteger(x)&&x>=0)&&j.p<=t.rondas.length&&j.b<=j.p&&j.l<=j.p*2&&j.pts<=10*j.p);vistos.add(p.id);
  return {...p,p:j.p,b:j.b,l:j.l,pts:j.pts}
 });
 tabla.sort((a,b)=>b.pts-a.pts||b.b-a.b||a.nombre.localeCompare(b.nombre,'es'));
 return {id:t.id,nombre:t.nombre,meta:t.meta,rondas:[...t.rondas],tabla}
}
function torneos(datos=historial()){
 const mapa=new Map();
 for(const r of datos){
  const t=r.torneo;if(!t||r.practica)continue;
  const prev=mapa.get(t.id);
  if(!prev||prev.rondas.length<t.rondas.length)mapa.set(t.id,t)
 }
 return [...mapa.values()].reverse()
}

function ronda(r){
  exigir(r&&idRonda(r.id)&&Number.isSafeInteger(r.fecha)&&r.fecha>0&&r.fecha<8640000000000000&&modosLiga.includes(r.modo)&&Number.isInteger(r.n)&&r.n>=0&&r.n<=90&&typeof r.practica==='boolean'&&Array.isArray(r.filas)&&r.filas.length&&r.filas.length<=20);
  const vistos=new Set(),filas=r.filas.map(f=>{
   const p=identidad(f);exigir(!vistos.has(p.id)&&typeof f.b==='boolean'&&typeof f.extra==='boolean'&&typeof f.casi==='boolean'&&[true,false,0,1,2].includes(f.l)&&[0,1].includes(f.bonus??0));vistos.add(p.id);
   return {...p,b:f.b,l:Number(f.l),extra:f.extra,casi:f.casi,bonus:f.bonus??0}
  });
  return {id:r.id,fecha:r.fecha,modo:r.modo,n:r.n,practica:r.practica,filas,...(r.torneo&&!r.practica?{torneo:validaTorneo(r.torneo,r.id)}:{})}
 }
 function copia(){return {formato:'BingoFamiliar/1',perfiles:perfiles().map(identidad),rondas:historial().map(ronda)}}
 function preparar(datos){
  exigir(datos?.formato==='BingoFamiliar/1'&&Array.isArray(datos.perfiles)&&Array.isArray(datos.rondas));
  const todos=perfiles(),nuevos=[],rondas=[],ids=new Set(),ocupados=new Set(todos.map(p=>p.nombre.toLowerCase()));
  const conocidos=new Set(todos.map(p=>p.id));
  for(const x of datos.perfiles){
   const p=identidad(x);if(conocidos.has(p.id))continue;
   conocidos.add(p.id);const base=p.nombre;let i=2;
   while(ocupados.has(p.nombre.toLowerCase())){const suf=' '+i++;p.nombre=base.slice(0,16-suf.length)+suf}
   ocupados.add(p.nombre.toLowerCase());nuevos.push(p)
  }
  for(const x of datos.rondas){
   const r=ronda(x);if(ids.has(r.id)||localStorage.getItem(key+r.id))continue;
   ids.add(r.id);rondas.push(r)
  }
  return {nuevos,rondas,repetidas:datos.rondas.length-rondas.length}
 }
 function importar(datos){
  const plan=preparar(datos),escritas=[];
  try{
   for(const r of plan.rondas){localStorage.setItem(key+r.id,JSON.stringify(r));escritas.push(r.id)}
   if(plan.nuevos.length)localStorage.setItem(pk,JSON.stringify([...perfiles(),...plan.nuevos]));
   return plan
  }catch{for(const id of escritas)localStorage.removeItem(key+id);throw Error('No hay espacio o el navegador impide guardar la copia.')}
 }
 function pendientes(ids){try{return ids.filter(id=>idRonda(id)&&!localStorage.getItem(key+id)).slice(0,3)}catch{return []}}
 function comparte(ids,peticion){
  if(!Array.isArray(peticion))return [];
  try{return peticion.slice(0,3).filter(id=>idRonda(id)&&ids.includes(id)).map(id=>JSON.parse(localStorage.getItem(key+id))).filter(r=>r&&!r.practica).map(ronda)}catch{return []}
 }
 function recibe(ids,l){
  if(!Array.isArray(l))return false;
  try{const rondas=l.slice(0,3).map(ronda).filter(r=>!r.practica&&ids.includes(r.id));if(!rondas.length)return false;
   return importar({formato:'BingoFamiliar/1',perfiles:[],rondas}).rondas.length>0
  }catch{return false}
 }
 return {torneos,copia,preparar,importar,pendientes,comparte,recibe,perfil,perfiles,asigna,registrar,historial,resumen,trofeos}

})();
if(typeof module!=='undefined')module.exports=Liga;
