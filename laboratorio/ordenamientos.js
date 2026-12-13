// Comparación académica independiente de la interfaz. Todos los métodos
// ordenan por importe descendente, igual que la cotización de FeriaKit.
const {ordenarPorImporte:insercion}=require('../src/algoritmos.js');

// B1. Bubble Sort. El menor importe avanza al extremo derecho.
// Si la pasada no produce intercambios, la lista ya está ordenada.
function burbuja(filas){
  let comparaciones=0,escrituras=0;
  for(let fin=filas.length-1;fin>0;fin--){
    let cambio=false;
    for(let i=0;i<fin;i++){
      comparaciones++;
      if(filas[i].importe<filas[i+1].importe){
        const aux=filas[i];
        filas[i]=filas[i+1];filas[i+1]=aux;
        escrituras+=2;cambio=true;
      }
    }
    if(!cambio)break;
  }
  return {comparaciones,escrituras};
}

// B2. Selection Sort. Llevar el mayor restante a la primera posición libre.
// Hace n(n−1)/2 comparaciones, con independencia del orden inicial.
function seleccion(filas){
  let comparaciones=0,escrituras=0;
  for(let i=0;i<filas.length-1;i++){
    let mayor=i;
    for(let j=i+1;j<filas.length;j++){
      comparaciones++;
      if(filas[j].importe>filas[mayor].importe)mayor=j;
    }
    if(mayor!==i){
      const aux=filas[i];
      filas[i]=filas[mayor];filas[mayor]=aux;
      escrituras+=2;
    }
  }
  return {comparaciones,escrituras};
}

// B3. Shell Sort. Ordenar grupos separados por un salto que se reduce
// por mitades. El salto final 1 completa la ordenación por inserción.
function shell(filas){
  let comparaciones=0,escrituras=0;
  for(let paso=Math.floor(filas.length/2);paso>0;paso=Math.floor(paso/2)){
    for(let i=paso;i<filas.length;i++){
      const valor=filas[i];
      let j=i;
      while(j>=paso){
        comparaciones++;
        if(filas[j-paso].importe>=valor.importe)break;
        filas[j]=filas[j-paso];
        escrituras++;j-=paso;
      }
      filas[j]=valor;
      escrituras++;
    }
  }
  return {comparaciones,escrituras};
}
module.exports={burbuja,seleccion,insercion,shell};
