// Controlador del configurador. Las vistas, el CSV y la impresión leen
// el mismo resultado. Cada operación sustituye el diseño como una unidad.
const ui=id=>document.getElementById(id);
const dinero=centavos=>'$'+(centavos/100).toFixed(2);
const validar=d=>validarDiseno(d,catalogo,acabados.length);
const clave='feriakit-demo-v2';
const botones=new Map(), historial=[];
let db,diseno,visor,resultado,plano=false,seleccion=null,temporizador;

function informar(texto){
  ui('mensaje').textContent=texto;
  ui('mensaje').hidden=false;
  clearTimeout(temporizador);
  temporizador=setTimeout(()=>ui('mensaje').hidden=true,3500);
}

// Siluetas del catálogo. Los iconos no intervienen en el cálculo.
function icono(p){
  const formas={
    P01:'<path d="M7 7 21 3v26L7 33zm14-4 8 4v26l-8-4" />',
    M01:'<path d="M2 13 23 7l11 5-20 6zM2 13v12l12 6V18m0 13 20-6V12"/>',
    M02:'<path d="M5 14 20 9l10 5-15 5zM5 14v10l10 6V19m0 11 15-5V14"/>',
    S01:'<ellipse cx="18" cy="10" rx="12" ry="5"/><path d="M18 15v13m-8 0q8-4 16 0q-8 5-16 0Z"/>',
    S02:'<path d="M8 4h18v14H8zM8 18l7 6h17l-6-6M8 18v10m7-4v9m17-9v9"/>',
    S03:'<rect x="6" y="6" width="24" height="21" rx="6"/><rect x="7" y="17" width="22" height="10" rx="3"/><path d="M3 14h6v14H3zm24 0h6v14h-6zM9 28v4m18-4v4"/>',
    T01:'<ellipse cx="18" cy="11" rx="16" ry="6"/><path d="M16 17v11h4V17m-12 12q10-4 20 0q-10 6-20 0"/>',
    E01:'<path d="M6 3h24v29H6zM6 12h24M6 22h24M12 12V6m4 6V7m6 15v-6m-4 6v-7"/>',
    E02:'<path d="M2 5h32v19H2zM18 24v7m-9 0h18M8 19v-4m6 4v-7m6 7v-8m6 8V8"/>',
    E03:'<path d="M18 3v29m-8 0h16M8 4h20l-2 6H10zm0 9h20l-2 6H10zm0 9h20l-2 6H10z"/>',
    L01:'<path d="M12 3h12l6 13H6zM18 16v15m-9 0h18"/>',
    V02:'<path d="M18 20v7M11 26h14l-2 7H13z"/><circle cx="18" cy="13" r="11"/>',
    V01:'<path d="M9 19h18l-3 12H12zM18 19Q2 12 6 6q12 4 12 13Q17 7 28 4q3 10-10 15Z"/>'
  };
  return '<svg aria-hidden="true" viewBox="0 0 36 36" stroke="#146858" fill="#c7eee1" stroke-width="1.6" stroke-linejoin="round">'+(formas[p.id]||'')+'</svg>';
}

function prepararControles(){
  for(const p of catalogo){
    const caja=document.createElement('div');
    caja.className='control';
    caja.innerHTML=icono(p)+'<div><strong></strong><small></small></div><button>−</button><output>0</output><button>+</button>';
    caja.querySelector('strong').textContent=p.nombre;
    caja.querySelector('small').textContent=p.id+' · '+dinero(p.precio)+' · Stock '+p.stock;
    const [menos,mas]=caja.querySelectorAll('button');
    menos.setAttribute('aria-label','Quitar '+p.nombre);
    mas.setAttribute('aria-label','Añadir '+p.nombre);
    menos.onclick=()=>aplicar(quitar(diseno,p.id,catalogo));
    mas.onclick=()=>aplicar({...diseno,piezas:[...diseno.piezas,p.id]});
    botones.set(p.id,{menos,mas,cantidad:caja.querySelector('output')});
    ui('controles').append(caja);
  }
  const filtros={'Todo':'PMSTEVL','Muebles':'MST','Exhibición':'PE','Deco':'VL'};
  for(const [titulo,letras] of Object.entries(filtros)){
    const b=document.createElement('button');
    b.textContent=titulo;
    b.setAttribute('aria-pressed',String(titulo==='Todo'));
    b.onclick=()=>{
      for(const [id,c] of botones)c.mas.parentElement.hidden=!letras.includes(id[0]);
      for(const otro of ui('filtros').children)otro.setAttribute('aria-pressed',String(otro===b));
      ui('controles').scrollTop=0;
    };
    ui('filtros').append(b);
  }
  for(const b of ui('tamano').children)b.onclick=()=>{
    const lado=Number(b.dataset.lado);
    if(diseno.lado===lado)return;
    const nuevo=redimensionar(diseno,lado,catalogo);
    if(!nuevo)return informar('Para pasar a 3 × 3 m deja hasta 9 muebles y 6 paneles.');
    aplicar(nuevo);
  };
  acabados.forEach((a,i)=>{
    const b=document.createElement('button'),muestra=document.createElement('i');
    muestra.style.background='#'+a.pared.toString(16).padStart(6,'0');
    b.append(muestra,a.nombre);
    b.onclick=()=>{if(diseno.tema!==i)aplicar({...diseno,tema:i})};
    ui('temas').append(b);
  });
}

function pista(texto){
  ui('aviso').textContent=texto||'Arrastra un mueble para moverlo o el fondo para girar';
}
function mover(a,b){
  aplicar(intercambiar(diseno,a,b));
}

// En el plano, un clic selecciona y un segundo clic coloca. También se
// puede mantener pulsado y arrastrar sin cambiar de herramienta.
function dibujarPlanta(){
  if(!plano){pista();return}
  const muebles=diseno.piezas.filter(id=>catalogo.find(p=>p.id===id).modelo!=='panel');
  const rejilla=document.createElement('div'),lado=diseno.lado;
  rejilla.id='rejilla';
  const [fondo,lateral]=tramos(diseno.piezas.length-muebles.length,lado);
  rejilla.style.gridTemplateColumns='repeat('+lado+',1fr)';
  rejilla.style.gridTemplateRows='repeat('+lado+',1fr)';
  rejilla.style.backgroundSize=fondo*100/lado+'% 6px,6px '+lateral*100/lado+'%';
  for(let i=0;i<lado*lado;i++){
    const id=muebles[diseno.orden.indexOf(i)],p=catalogo.find(p=>p.id===id);
    const b=document.createElement('button');
    b.innerHTML=p?icono(p)+'<span>'+id+'</span>':'+';
    b.classList.toggle('ocupado',!!p);
    b.disabled=!p && seleccion===null;
    b.dataset.i=i;
    b.title=p?.nombre||'Libre';
    b.setAttribute('aria-label','Casilla '+(i+1)+' '+b.title);
    b.setAttribute('aria-pressed',String(seleccion===i));
    b.onclick=()=>{
      if(seleccion===null||seleccion===i){seleccion=seleccion===i?null:i;dibujarPlanta()}
      else mover(seleccion,i);
      ui('rejilla').children[i].focus();
    };
    rejilla.append(b);
  }
  let g;
  function destino(e){
    const r=rejilla.getBoundingClientRect();
    const x=e.clientX-r.left,y=e.clientY-r.top;
    if(x<0||x>=r.width||y<0||y>=r.height)return null;
    return Math.floor(y*lado/r.height)*lado+Math.floor(x*lado/r.width);
  }
  rejilla.onpointerdown=e=>{
    const b=e.target.closest('button.ocupado');
    if(!b||!e.isPrimary||e.button!==0||g)return;
    g={b,id:e.pointerId,i:Number(b.dataset.i),x:e.clientX,y:e.clientY};
    b.setPointerCapture(e.pointerId);
  };
  rejilla.onpointermove=e=>{
    if(!g||g.id!==e.pointerId)return;
    const x=e.clientX-g.x,y=e.clientY-g.y;
    if(!g.activo&&Math.hypot(x,y)<4)return;
    g.activo=true;
    g.b.style.transform='translate('+x+'px,'+y+'px)';
    g.b.classList.add('sujeto');
    const i=destino(e);
    [...rejilla.children].forEach((b,k)=>b.classList.toggle('destino',i===k));
    pista(i===null?'Suelta para cancelar':i!==g.i&&rejilla.children[i].classList.contains('ocupado')?'Suelta para intercambiar':'Suelta para colocar');
  };
  function soltar(e){
    if(!g||g.id!==e.pointerId)return;
    const anterior=g;g=null;
    if(!anterior.activo)return;
    const i=destino(e);
    if(e.type==='pointerup'&&i!==null&&i!==anterior.i)mover(anterior.i,i);
    else dibujarPlanta();
  }
  rejilla.onpointerup=rejilla.onpointercancel=rejilla.onlostpointercapture=soltar;
  ui('planta').replaceChildren(rejilla);
  pista(!muebles.length?'Añade un mueble':seleccion===null?'Arrastra un mueble o selecciona dos casillas':'Elige el destino o toca de nuevo para cancelar');
}
function aplicar(d,registrar=true){
  const nuevo=validar(d);
  if(!nuevo)return informar('El diseño supera la capacidad o contiene datos no válidos.');
  guardarEnBase(db,nuevo);
  if(diseno && registrar){
    historial.push(diseno);
    if(historial.length>40)historial.shift();
  }
  diseno=nuevo;
  seleccion=null;
  ui('deshacer').disabled=!historial.length;
  const piezas=leerBase(db);
  resultado=cotizar(catalogo,piezas);
  const {filas,total,pendientes,metricas,lista:valida}=resultado;
  for(const [id,c] of botones){
    const n=filas.find(f=>f.id===id)?.unidades||0;
    c.cantidad.textContent=n;
    c.menos.disabled=n===0;
    c.mas.disabled=!validar({...diseno,piezas:[...piezas,id]});
    c.mas.title=c.mas.disabled?'Ya se ocuparon todas las posiciones':'Añadir pieza';
  }
  [...ui('temas').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===diseno.tema)));
  for(const b of ui('tamano').children)b.setAttribute('aria-pressed',String(Number(b.dataset.lado)===diseno.lado));
  ui('area').textContent=diseno.lado**2+' m²';
  ui('cuenta').textContent=piezas.length+(piezas.length===1?' pieza':' piezas');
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
  ui('resolver').hidden=!pendientes;
  ui('resolver').textContent='Retirar '+pendientes+(pendientes===1?' unidad sin stock':' unidades sin stock');
  ui('csv').disabled=ui('imprimir').disabled=!valida;
  ui('metricas').innerHTML='<p><b>A1.</b> '+catalogo.length+' códigos de catálogo sin duplicados.</p>'+
    '<p><b>A2.</b> '+piezas.length+' piezas agrupadas en '+filas.length+' partidas.</p>'+
    '<p><b>A3.</b> '+filas.length+' sumas en centavos para obtener '+dinero(total)+'.</p>'+
    '<p><b>A4.</b> Insertion Sort por importe. '+metricas.comparaciones+' comparaciones y '+metricas.escrituras+' escrituras.</p>'+
    '<p><b>A5.</b> '+pendientes+' unidades faltantes según el stock.</p>';
  dibujarPlanta();
  visor?.actualizar(piezas,acabados[diseno.tema],diseno.orden,diseno.lado);
  try{
    localStorage.setItem(clave,JSON.stringify(diseno));
    ui('estado').textContent='Borrador guardado en este navegador';
  }catch(e){ui('estado').textContent='Guardado temporal. Descarga tu diseño.'}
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

// La hoja muestra el cálculo vigente. La impresión del navegador permite PDF.
function hoja(){
  const out=ui('impreso');
  out.replaceChildren();
  if(!resultado?.lista){out.innerText='Borrador pendiente de revisión. La cotización aún no está disponible.';return}
  out.innerHTML='<strong>FeriaKit 3D</strong><h1>Cotización de stand</h1><p></p>';
  out.querySelector('p').textContent=diseno.lado+' × '+diseno.lado+' m · Acabado '+acabados[diseno.tema].nombre+' · '+new Date().toLocaleDateString('es-EC');
  if(visor&&!plano){
    const img=new Image();img.src=visor.captura();out.append(img);
  }
  const tabla=document.createElement('table');
  tabla.innerHTML='<thead><tr><th>Pieza</th><th>Cantidad</th><th>Precio</th><th>Importe</th></tr></thead>';
  for(const f of resultado.filas){
    const tr=tabla.insertRow(-1);
    for(const valor of [f.nombre,f.unidades,dinero(f.precio),dinero(f.importe)])tr.insertCell().textContent=valor;
  }
  const h=document.createElement('h2');
  h.textContent='Total USD '+dinero(resultado.total);
  out.append(tabla,h,'Valores de ejemplo. Sin impuestos ni transporte. Esta propuesta no reserva inventario.');
}
function vista(){
  visor?.cancelar();
  ui('visor').hidden=plano;ui('planta').hidden=!plano;
  ui('vista').textContent=plano?'Ver en 3D':'Mover en 2D';
  ui('centrar').hidden=plano;
  if(diseno){seleccion=null;dibujarPlanta()}
}

async function iniciar(){
  validarCatalogo(catalogo);
  db=await abrirBase();
  prepararControles();
  visor=crearVisor(ui('visor'),mover,pista);
  plano=!visor;
  ui('vista').hidden=!visor;
  vista();
  ui('vista').onclick=()=>{plano=!plano;vista()};
  ui('centrar').onclick=()=>visor?.centrar();
  ui('deshacer').onclick=()=>{if(historial.length)aplicar(historial.pop(),false)};
  ui('reiniciar').onclick=()=>{ui('filtros').firstChild.click();plano=!visor;vista();visor?.centrar();aplicar(crearDiseno(ejemplo,0,5))};
  ui('resolver').onclick=()=>{
    let d=diseno;
    for(const f of resultado.filas)for(let i=0;i<f.faltan;i++)d=quitar(d,f.id,catalogo);
    aplicar(d);
  };
  ui('csv').onclick=exportar;
  ui('guardar').onclick=()=>descargar('FeriaKit.json',JSON.stringify(diseno,null,2),'application/json');
  ui('abrir').onclick=()=>ui('archivo').click();
  ui('archivo').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    e.target.value='';
    try{
      if(f.size>8192)throw Error();
      const d=validar(JSON.parse(await f.text()));
      if(!d)throw Error();
      aplicar(d);informar('Diseño cargado con las tarifas de este catálogo.');
    }catch(e){informar('Archivo inválido. Abre un JSON de FeriaKit.')}
  };
  ui('imprimir').onclick=()=>{if(resultado.lista)window.print()};
  window.onbeforeprint=hoja;
  ui('base').onclick=()=>{
    descargar('FeriaKit.sqlite',db.export(),'application/vnd.sqlite3');
    db.run('PRAGMA foreign_keys=ON');
  };
  let guardado;
  try{
    guardado=validar(JSON.parse(localStorage.getItem(clave)));
    if(!guardado){
      const antiguo=JSON.parse(localStorage.getItem('feriakit-demo-v1'));
      if(Array.isArray(antiguo))guardado=validar(crearDiseno(antiguo));
    }
  }catch(e){guardado=null}
  aplicar(guardado||crearDiseno(ejemplo,0,5));
}
iniciar().catch(e=>{ui('estado').textContent='Error al iniciar. '+e.message;console.error(e)});
