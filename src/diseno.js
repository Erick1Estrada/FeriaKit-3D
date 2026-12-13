// Un diseño solo transporta códigos, casillas y acabado. El catálogo local
// sigue siendo la única fuente de precios, modelos y existencias.
const ordenInicial=[8,7,5,4,2,1,6,3,0];
function crearDiseno(piezas,tema=0){
  return {piezas:[...piezas],tema,orden:[...ordenInicial]};
}

// Comprobar los nueve destinos impide que dos muebles compartan ubicación.
// Se reconstruye el objeto para ignorar propiedades ajenas al formato.
function validarDiseno(d,productos,temas){
  if(!d || !Array.isArray(d.piezas) || d.piezas.length>15 ||
     !Number.isInteger(d.tema) || d.tema<0 || d.tema>=temas ||
     !Array.isArray(d.orden) || d.orden.length!==9 || new Set(d.orden).size!==9 ||
     d.orden.some(n=>!Number.isInteger(n)||n<0||n>8)) return null;
  let paneles=0;
  for(const id of d.piezas){
    const p=productos.find(p=>p.id===id);
    if(!p)return null;
    if(p.modelo==='panel')paneles++;
  }
  if(paneles>6||d.piezas.length-paneles>9)return null;
  return {piezas:[...d.piezas],tema:d.tema,orden:[...d.orden]};
}

// Una permutación intercambia dos muebles o mueve uno a una casilla vacía.
function intercambiar(diseno,a,b){
  const orden=diseno.orden.slice();
  const i=orden.indexOf(a), j=orden.indexOf(b);
  if(i===-1||j===-1)throw Error('Casilla inválida');
  [orden[i],orden[j]]=[orden[j],orden[i]];
  return {...diseno,orden};
}

// Al quitar un mueble, conservar las casillas de los demás.
function quitar(diseno,id,productos){
  const piezas=diseno.piezas.slice(),orden=diseno.orden.slice();
  const i=piezas.lastIndexOf(id);
  if(i<0)return diseno;
  const interior=cod=>productos.find(p=>p.id===cod).modelo!=='panel';
  if(interior(id)){
    const indice=piezas.slice(0,i).filter(interior).length;
    const [libre]=orden.splice(indice,1);
    const resto=piezas.filter(interior).length-1;
    orden.splice(resto,0,libre);
  }
  piezas.splice(i,1);
  return {...diseno,piezas,orden};
}
if(typeof module!=='undefined')module.exports={crearDiseno,validarDiseno,intercambiar,quitar};
