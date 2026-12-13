// Precios de demostración en centavos. La tarifa M02 usa una cubierta más corta.
// Cada panel ocupa un anclaje de pared. El mobiliario comparte una cuadrícula de 3 o 5 metros por lado.
const catalogo = [
  {id:'P01', nombre:'Panel modular', precio:1200, stock:10, modelo:'panel'},
  {id:'M01', nombre:'Mostrador', precio:2500, stock:1, modelo:'barra'},
  {id:'M02', nombre:'Mostrador compacto', precio:1800, stock:2, modelo:'barra'},
  {id:'S01', nombre:'Taburete', precio:800, stock:4, modelo:'asiento'},
  {id:'V01', nombre:'Maceta', precio:600, stock:2, modelo:'planta'},
  {id:'S02', nombre:'Silla', precio:1000, stock:8, modelo:'silla'},
  {id:'S03', nombre:'Butaca', precio:2200, stock:4, modelo:'butaca'},
  {id:'T01', nombre:'Mesa redonda', precio:1600, stock:4, modelo:'mesa'},
  {id:'E01', nombre:'Estantería', precio:2000, stock:3, modelo:'estante'},
  {id:'E02', nombre:'Pantalla', precio:3500, stock:2, modelo:'pantalla'},
  {id:'E03', nombre:'Folletero', precio:900, stock:4, modelo:'folletero'},
  {id:'L01', nombre:'Lámpara de pie', precio:1200, stock:4, modelo:'lampara'},
  {id:'V02', nombre:'Árbol en maceta', precio:1400, stock:3, modelo:'arbol'}
];
// Este ejemplo contiene un faltante intencional.
const ejemplo = ['P01','P01','P01','P01','P01','P01','M01','M01'];
if(typeof module!=='undefined') module.exports={catalogo,ejemplo};
