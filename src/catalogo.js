// Jericó puede añadir una referencia al final. Precios ficticios en centavos.
// Cada unidad ocupa una posición predefinida. Los paneles tienen 6 anclajes.
// Los otros modelos comparten las 9 posiciones interiores de la retícula.
const catalogo = [
  {id:'P01', nombre:'Panel modular', precio:1200, stock:6, modelo:'panel'},
  {id:'M01', nombre:'Mostrador', precio:2500, stock:1, modelo:'barra'},
  {id:'S01', nombre:'Taburete', precio:800, stock:4, modelo:'asiento'},
  {id:'V01', nombre:'Maceta', precio:600, stock:2, modelo:'planta'}
];
// Esta configuración provoca un faltante intencional al abrir el ejemplo.
const ejemplo = ['P01','P01','P01','P01','P01','P01','M01','M01'];
if(typeof module!=='undefined') module.exports={catalogo,ejemplo};
