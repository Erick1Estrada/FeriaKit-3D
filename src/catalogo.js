// Precios de demostración en centavos. La tarifa M02 usa una cubierta más corta.
// Cada panel ocupa un anclaje de pared. El mobiliario comparte nueve casillas.
const catalogo = [
  {id:'P01', nombre:'Panel modular', precio:1200, stock:6, modelo:'panel'},
  {id:'M01', nombre:'Mostrador', precio:2500, stock:1, modelo:'barra'},
  {id:'M02', nombre:'Mostrador compacto', precio:1800, stock:2, modelo:'barra'},
  {id:'S01', nombre:'Taburete', precio:800, stock:4, modelo:'asiento'},
  {id:'V01', nombre:'Maceta', precio:600, stock:2, modelo:'planta'}
];
// Este ejemplo contiene un faltante intencional.
const ejemplo = ['P01','P01','P01','P01','P01','P01','M01','M01'];
if(typeof module!=='undefined') module.exports={catalogo,ejemplo};
