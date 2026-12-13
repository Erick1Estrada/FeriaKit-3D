const test=require('node:test');
const assert=require('node:assert/strict');
const {catalogo,ejemplo}=require('../src/catalogo.js');
const {crearDiseno,validarDiseno,intercambiar,quitar}=require('../src/diseno.js');
const leer=d=>validarDiseno(d,catalogo,4);

test('Se admite el aforo de seis paneles y nueve muebles',()=>{
  assert.ok(leer(crearDiseno([...ejemplo,...Array(7).fill('S01')])));
});
test('La retícula impide un décimo mueble y un séptimo panel',()=>{
  assert.equal(leer(crearDiseno(Array(10).fill('V01'))),null);
  assert.equal(leer(crearDiseno(Array(7).fill('P01'))),null);
});
test('Una importación no puede inventar precios ni piezas',()=>{
  const d=crearDiseno(ejemplo);
  assert.deepEqual(leer({...d,total:1}),d);
  assert.equal(leer(crearDiseno(['Z99'])),null);
  assert.equal(leer({...d,tema:100}),null);
  assert.equal(leer({...d,orden:Array(9).fill(0)}),null);
});
test('Intercambiar dos posiciones mantiene las cantidades y el original',()=>{
  const d=crearDiseno(ejemplo);
  const e=intercambiar(d,8,1);
  assert.equal(d.orden[0],8);assert.equal(e.orden[0],1);
  assert.deepEqual(e.piezas,d.piezas);
  assert.deepEqual(intercambiar(e,8,1),d);
});
test('Al retirar el mueble central, el último conserva su posición',()=>{
  const d=crearDiseno(['S01','M02','V01']);
  const e=quitar(d,'M02',catalogo);
  assert.deepEqual(e.piezas,['S01','V01']);
  assert.deepEqual(e.orden.slice(0,3),[8,5,7]);
});
