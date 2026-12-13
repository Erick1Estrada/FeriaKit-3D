const test=require('node:test');
const assert=require('node:assert/strict');
const metodos=require('../laboratorio/ordenamientos.js');
for(const [nombre,metodo] of Object.entries(metodos)){
  test(nombre+' ordena de mayor a menor sin perder repetidos',()=>{
    for(const [entrada,salida] of [[[],[]],[[2],[2]],[[3,3],[3,3]],[[9,4,2],[9,4,2]],
      [[2,4,9],[9,4,2]],[[3,2,5,4,3],[5,4,3,3,2]]]){
      const filas=entrada.map(importe=>({importe}));
      const m=metodo(filas);
      assert.deepEqual(filas.map(x=>x.importe),salida);
      assert.ok(m.comparaciones>=0&&m.escrituras>=0);
      if(nombre==='seleccion')assert.equal(m.comparaciones||0,Math.abs(entrada.length*(entrada.length-1)/2));
    }
  });
}
