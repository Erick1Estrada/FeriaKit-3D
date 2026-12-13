// Controlador. Todas las vistas se recalculan desde las mismas colocaciones.
const ui=id=>document.getElementById(id);
const dinero=centavos=>'$'+(centavos/100).toFixed(2);
let db,actual=[],visor,resultado,plano=false;
const clave='feriakit-demo-v1';
const botones=new Map();

// Solo se admiten piezas del catálogo y los 15 anclajes de este modelo.
function cabe(lista) {
  if(!Array.isArray(lista)||lista.length>15)return false;
  let paneles=0;
  for(const id of lista){
    const pieza=catalogo.find(p=>p.id===id);
    if(!pieza)return false;
    if(pieza.modelo==='panel')paneles++;
  }
  return paneles<=6 && lista.length-paneles<=9;
}

function cambiar(id,paso){
  const copia=actual.slice();
  if(paso>0)copia.push(id);
  else {
    const i=copia.lastIndexOf(id);
    if(i<0)return;
    copia.splice(i,1);
  }
  if(cabe(copia)) aplicar(copia);
}

function prepararControles(){
  for(const p of catalogo){
    const caja=document.createElement('div');
    caja.className='control';
    caja.innerHTML='<div><strong></strong><small></small></div><button>−</button><output>0</output><button>+</button>';
    caja.querySelector('strong').textContent=p.nombre;
    caja.querySelector('small').textContent=p.id+' · '+dinero(p.precio)+' · Stock '+p.stock;
    const [menos,mas]=caja.querySelectorAll('button');
    menos.setAttribute('aria-label','Quitar '+p.nombre);
    mas.setAttribute('aria-label','Añadir '+p.nombre);
    menos.onclick=()=>cambiar(p.id,-1);
    mas.onclick=()=>cambiar(p.id,1);
    botones.set(p.id,{menos,mas,cantidad:caja.querySelector('output')});
    ui('controles').append(caja);
  }
  acabados.forEach((a,i)=>ui('tema').add(new Option(a.nombre,i)));
  ui('tema').onchange=()=>visor?.actualizar(actual,acabados[ui('tema').value]);
}

function aplicar(lista){
  guardarEnBase(db,lista);
  actual=leerBase(db);
  resultado=cotizar(catalogo,actual);
  const {filas,total,pendientes,metricas,lista:valida}=resultado;
  for(const [id,c] of botones){
    const n=filas.find(f=>f.id===id)?.unidades||0;
    c.cantidad.textContent=n;
    c.menos.disabled=n===0;
    c.mas.disabled=!cabe([...actual,id]);
  }
  ui('filas').replaceChildren();
  for(const f of filas){
    const linea=document.createElement('div');
    linea.className='fila';
    const texto=document.createElement('span'),valor=document.createElement('b');
    texto.textContent=f.unidades+' × '+f.nombre;
    valor.textContent=dinero(f.importe);
    linea.append(texto,valor);
    ui('filas').append(linea);
  }
  ui('total').textContent=dinero(total);
  ui('alerta').className=valida?'':'error';
  ui('alerta').textContent=pendientes? 'Faltantes · '+filas.filter(f=>f.faltan).map(f=>f.nombre+' × '+f.faltan).join(', '):
    valida?'Stock suficiente para este diseño':'Añade una pieza para cotizar';
  ui('csv').disabled=!valida;
  ui('csv').title=valida?'Exportar cotización':'Revisa la disponibilidad antes de exportar';
  ui('metricas').innerHTML='<p><b>A1.</b> '+catalogo.length+' códigos de catálogo sin duplicados.</p>'+
    '<p><b>A2.</b> '+actual.length+' piezas agrupadas en '+filas.length+' partidas.</p>'+
    '<p><b>A3.</b> '+filas.length+' sumas en centavos para obtener '+dinero(total)+'.</p>'+
    '<p><b>A4.</b> Insertion Sort por importe. '+metricas.comparaciones+' comparaciones y '+metricas.escrituras+' escrituras.</p>'+
    '<p><b>A5.</b> '+pendientes+' unidades faltantes según el stock.</p>';
  ui('planta').innerHTML=planta(actual);
  visor?.actualizar(actual,acabados[ui('tema').value]);
  // Reponer el borrador al recargar. Algunos visores bloquean el almacenamiento local.
  try{
    localStorage.setItem(clave,JSON.stringify(actual));
    ui('estado').textContent='SQLite local · '+actual.length+' piezas · Borrador guardado en este navegador';
  }catch(e){ui('estado').textContent='SQLite en memoria · Guarda la base antes de cerrar.'}
}

function descargar(nombre,contenido,tipo){
  const url=URL.createObjectURL(new Blob([contenido],{type:tipo}));
  const a=document.createElement('a');
  a.href=url;a.download=nombre;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function exportar(){
  if(!resultado.lista)return;
  const csv=['Codigo;Pieza;Cantidad;Precio USD;Importe USD'];
  for(const f of resultado.filas)csv.push([f.id,'"'+f.nombre.replaceAll('"','""')+'"',f.unidades,(f.precio/100).toFixed(2),(f.importe/100).toFixed(2)].join(';'));
  csv.push(';;;Total USD;'+(resultado.total/100).toFixed(2));
  descargar('FeriaKit.csv','\ufeff'+csv.join('\r\n'),'text/csv;charset=utf-8');
}

function vista(){
  ui('visor').hidden=plano;
  ui('planta').hidden=!plano;
  ui('vista').textContent=plano?'Ver en 3D':'Ver planta 2D';
  ui('centrar').hidden=plano;
  ui('aviso').textContent=plano?'Planta superior':'Arrastra para girar';
}
async function iniciar(){
  validarCatalogo(catalogo);
  db=await abrirBase();
  prepararControles();
  visor=crearVisor(ui('visor'));
  plano=!visor;
  if(!visor)ui('vista').hidden=true;
  vista();
  ui('vista').onclick=()=>{plano=!plano;vista()};
  ui('centrar').onclick=()=>visor?.centrar();
  ui('reiniciar').onclick=()=>{ui('tema').value='0';visor?.centrar();aplicar(ejemplo)};
  ui('csv').onclick=exportar;
  ui('base').onclick=()=>{
    descargar('FeriaKit.sqlite',db.export(),'application/vnd.sqlite3');
    db.run('PRAGMA foreign_keys=ON');
  };
  let guardado;
  try {guardado=JSON.parse(localStorage.getItem(clave))} catch(e){guardado=null}
  aplicar(cabe(guardado)?guardado:ejemplo);
}
iniciar().catch(e=>{ui('estado').textContent='Error al iniciar. '+e.message;console.error(e)});
