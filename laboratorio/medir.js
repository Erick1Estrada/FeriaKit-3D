// Ejecutar con node laboratorio/medir.js desde la raíz del proyecto.
// La salida se genera en docs/resultados.json y se consulta con el informe.
const algoritmos=require('./ordenamientos.js');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
let semilla=20261213;
const informe={semilla,node:process.version,plataforma:os.platform(),arquitectura:os.arch(),
  cpu:os.cpus()[0]?.model||'No reportado',repeticiones:3,series:[]};
function azar(){
  semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;
  return semilla/4294967296;
}
function generar(n,tipo){
  const datos=Array.from({length:n},(_,i)=>({id:i,importe:tipo==='Ascendente'?i:
    tipo==='Aleatorio'?Math.floor(azar()*100000):
    tipo==='Repetido'?Math.floor(azar()*8):n-i}));
  if(tipo==='Casi ordenado'){
    for(let k=0;k<Math.ceil(n/100);k++){
      const i=Math.floor(azar()*n),j=(i+1+Math.floor(azar()*(n-1)))%n;
      [datos[i],datos[j]]=[datos[j],datos[i]];
    }
  }
  return datos;
}
// Calentamiento independiente. La copia y las verificaciones no entran en el tiempo.
for(const metodo of Object.values(algoritmos)){
  for(let i=0;i<15;i++)metodo(generar(100,'Aleatorio'));
}
for(const n of [10,100,1000,10000]){
  for(const tipo of ['Ascendente','Descendente','Aleatorio','Repetido','Casi ordenado']){
    const datos=generar(n,tipo);
    for(const [nombre,metodo] of Object.entries(algoritmos)){
      const tiempos=[];
      let conteo;
      for(let r=0;r<informe.repeticiones;r++){
        const copia=datos.slice();
        const inicio=process.hrtime.bigint();
        const m=metodo(copia);
        const fin=process.hrtime.bigint();
        tiempos.push(Number(fin-inicio)/1e6);
        if(conteo)assert.deepEqual(m,conteo);
        conteo=m;
        assert.equal(new Set(copia.map(x=>x.id)).size,n);
        for(let i=1;i<n;i++)assert.ok(copia[i-1].importe>=copia[i].importe);
      }
      informe.series.push({nombre,n,tipo,...conteo,tiempos,media:tiempos.reduce((x,y)=>x+y,0)/tiempos.length});
    }
  }
}
fs.writeFileSync(path.resolve(__dirname,'../docs/resultados.json'),JSON.stringify(informe,null,2)+'\n');
console.log(informe.series.length*informe.repeticiones,'ejecuciones verificadas');
