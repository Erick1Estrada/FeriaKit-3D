// Ejecutar con node --test. No hay dependencias que instalar.
const test = require('node:test');
const assert = require('node:assert/strict');
const {cotizar, contar, sumar, ordenarPorImporte} = require('../src/algoritmos.js');
const {catalogo, ejemplo} = require('../src/catalogo.js');
test('A1 rechaza una referencia duplicada',()=>{
  assert.throws(()=>cotizar([...catalogo,catalogo[0]],[]),/duplicado/);
});
test('A1 rechaza precio negativo',()=>{
  assert.throws(()=>cotizar([{...catalogo[0],precio:-1}],[]),/inválida/);
});
test('A2 admite piezas repetidas y las cuenta',()=>{
  assert.equal(contar(ejemplo).get('P01'),6);
});
test('A3 la suma de una lista vacía es cero',()=>assert.equal(sumar([]),0));
test('A4 conserva el orden de los empates',()=>{
  const filas=[{id:'A',importe:4},{id:'B',importe:9},{id:'C',importe:4}];
  const m=ordenarPorImporte(filas);
  assert.deepEqual(filas.map(x=>x.id),['B','A','C']);
  assert.deepEqual(m,{comparaciones:2,escrituras:3});
});
test('A5 el caso inicial cuesta 122 y falta una unidad',()=>{
  const r=cotizar(catalogo,ejemplo);
  assert.deepEqual([r.total,r.pendientes,r.lista],[12200,1,false]);
});
test('A5 al retirar un mostrador se habilita el CSV',()=>{
  const r=cotizar(catalogo,ejemplo.slice(0,-1));
  assert.deepEqual([r.total,r.pendientes,r.lista],[9700,0,true]);
});
test('No se cotiza una lista vacía',()=>assert.equal(cotizar(catalogo,[]).lista,false));
test('Una referencia desconocida detiene el cálculo',()=>{
  assert.throws(()=>cotizar(catalogo,['XX']),/desconocidas/);
});
