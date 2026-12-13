// Nahomy puede agregar pruebas aquí sin modificar la interfaz ni los algoritmos.
const test=require('node:test');
const assert=require('node:assert/strict');
const {catalogo}=require('../src/catalogo.js');
const {cotizar}=require('../src/algoritmos.js');

test('Cuatro taburetes agotan el stock sin superarlo',()=>{
  const r=cotizar(catalogo,Array(4).fill('S01'));
  assert.equal(r.total,3200);
  assert.equal(r.pendientes,0);
  assert.equal(r.lista,true);
});
