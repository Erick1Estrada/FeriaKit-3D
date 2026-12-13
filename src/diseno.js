// Un diseño solo transporta códigos, casillas y acabado. El catálogo local
// sigue siendo la única fuente de precios, modelos y existencias.
// El formato anterior, sin lado, describe siempre un stand de 3 × 3.
const inicial={
  3:[8,7,5,4,2,1,6,3,0],
  5:[18,17,6,13,8,16,7,11,12,14,9,19,21,22,23,24,4,3,2,1,5,10,15,20,0]
};
function crearDiseno(piezas,tema=0,lado=3){
  return {piezas:[...piezas],tema,lado,orden:[...inicial[lado]]};
}

// Cada casilla debe figurar exactamente una vez, incluso si está vacía.
function validarDiseno(d,productos,temas){
  const lado=d?.lado===undefined?3:d.lado;
  if(![3,5].includes(lado))return null;
  const max=lado*lado;
  if(!d || !Array.isArray(d.piezas) || d.piezas.length>max+2*lado ||
     !Number.isInteger(d.tema) || d.tema<0 || d.tema>=temas ||
     !Array.isArray(d.orden) || d.orden.length!==max || new Set(d.orden).size!==max ||
     d.orden.some(n=>!Number.isInteger(n)||n<0||n>=max)) return null;
  let paneles=0;
  for(const id of d.piezas){
    const p=productos.find(p=>p.id===id);
    if(!p)return null;
    if(p.modelo==='panel')paneles++;
  }
  if(paneles>2*lado||d.piezas.length-paneles>max)return null;
  return {piezas:[...d.piezas],tema:d.tema,lado,orden:[...d.orden]};
}

// Conservar el centro del diseño. Al reducir, reubicar los muebles del borde
// solo en huecos libres. Si no caben todos, no se modifica el original.
function redimensionar(d,lado,productos){
  if(![3,5].includes(lado))return null;
  const n=d.piezas.filter(id=>productos.find(p=>p.id===id).modelo!=='panel').length;
  if(n>lado*lado||d.piezas.length-n>2*lado)return null;
  const margen=(lado-d.lado)/2;
  const muebles=d.orden.slice(0,n).map(i=>{
    const x=i%d.lado+margen,z=Math.floor(i/d.lado)+margen;
    return x>=0&&x<lado&&z>=0&&z<lado?z*lado+x:null;
  });
  const libres=inicial[lado].filter(i=>!muebles.includes(i));
  const orden=muebles.map(i=>i??libres.shift()).concat(libres);
  return {...d,lado,orden};
}

// Los seis primeros paneles forman la esquina y los siguientes la prolongan.
function tramos(n,lado){
  const fondo=Math.min(3,n)+Math.min(lado-3,Math.max(0,n-6));
  return [fondo,n-fondo];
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
if(typeof module!=='undefined')module.exports={crearDiseno,validarDiseno,intercambiar,quitar,redimensionar,tramos};
