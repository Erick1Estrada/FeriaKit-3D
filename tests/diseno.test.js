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

const {redimensionar,tramos}=require('../src/diseno.js');
const {centroCasilla,casillaEn}=require('../src/escena.js');
const {cotizar}=require('../src/algoritmos.js');

test('Los diseños antiguos sin lado se abren en 3 × 3',()=>{
  const {lado,...antiguo}=crearDiseno(ejemplo);
  assert.deepEqual(leer(antiguo),crearDiseno(ejemplo));
  assert.equal(leer({...antiguo,lado:4}),null);
});
test('El cambio de escala conserva el precio, acabado y posiciones centrales',()=>{
  const d=crearDiseno(ejemplo,2);
  const grande=redimensionar(d,5,catalogo);
  assert.ok(leer(grande));
  assert.deepEqual(grande.orden.slice(0,2),[18,17]);
  assert.deepEqual(redimensionar(grande,3,catalogo),d);
  assert.equal(cotizar(catalogo,grande.piezas).total,12200);
});
test('El formato de 25 m² admite diez paneles y 25 muebles',()=>{
  const d=crearDiseno([...Array(10).fill('P01'),...Array(25).fill('V01')],0,5);
  assert.deepEqual(leer(d),d);
  assert.equal(redimensionar(d,3,catalogo),null);
  for(const id of ['P01','V01'])assert.equal(leer({...d,piezas:[...d.piezas,id]}),null);
  assert.deepEqual(tramos(6,5),[3,3]);
  assert.deepEqual(tramos(10,5),[5,5]);
});
test('Al reducir el espacio, los muebles de los bordes no se superponen',()=>{
  const d=intercambiar(crearDiseno(Array(9).fill('S01'),0,5),18,24);
  const reducido=redimensionar(d,3,catalogo);
  assert.ok(leer(reducido));
  assert.equal(reducido.piezas.length,9);
});
test('Cada destino de arrastre corresponde a una casilla del plano',()=>{
  for(const lado of [3,5]){
    for(let i=0;i<lado*lado;i++){
      const {x,z}=centroCasilla(i,lado);
      assert.equal(casillaEn(x,z,lado),i);
    }
    assert.equal(casillaEn(lado,0,lado),null);
    assert.equal(casillaEn(0,-lado,lado),null);
  }
});
test('Todas las referencias se pueden cotizar y mover en un mismo stand',()=>{
  const d=crearDiseno(catalogo.map(p=>p.id),0,5);
  const e=intercambiar(d,18,17);
  assert.ok(leer(e));
  const r=cotizar(catalogo,e.piezas);
  assert.equal(r.lista,true);
  assert.equal(r.filas.length,13);
  assert.equal(r.total,catalogo.reduce((s,p)=>s+p.precio,0));
});
