// Comprobaciones de stock al llegar al límite y al excederlo.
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

// Caso límite. Si se pide exactamente lo disponible se puede exportar.
test('Dos macetas cuestan $12 y están disponibles',()=>{
  const r=cotizar(catalogo,['V01','V01']);
  assert.deepEqual([r.total,r.pendientes,r.lista],[1200,0,true]);
});
// El precio se puede calcular incluso si falta una pieza para confirmar.
test('Tres macetas cuestan $18 pero falta una',()=>{
  const r=cotizar(catalogo,['V01','V01','V01']);
  assert.deepEqual([r.total,r.pendientes,r.lista],[1800,1,false]);
});
test('Sustituir un mostrador por el compacto da $115 sin faltantes',()=>{
  const r=cotizar(catalogo,[...Array(6).fill('P01'),'M01','M02']);
  assert.deepEqual([r.total,r.pendientes,r.lista],[11500,0,true]);
});
