// Núcleo de FeriaKit. Estas funciones no dependen del navegador ni de la base.
// n = piezas colocadas, k = referencias del catálogo, m = partidas distintas.

// A1 · Semana 2. Un Set permite reconocer códigos repetidos en el catálogo.
// Tiempo esperado O(k), espacio O(k). Un panel sí puede repetirse en el stand.
function validarCatalogo(catalogo) {
  const vistos = new Set();
  for (const p of catalogo) {
    if (vistos.has(p.id)) throw Error('Código duplicado '+p.id);
    if (!/^[A-Z][0-9]{2}$/.test(p.id) || !p.nombre.trim() ||
        !Number.isSafeInteger(p.precio) || p.precio < 0 || p.precio > 10000000 ||
        !Number.isSafeInteger(p.stock) || p.stock < 0 ||
        !['panel','barra','asiento','planta','silla','butaca','mesa','estante','pantalla','folletero','lampara','arbol'].includes(p.modelo)) {
      throw Error('Referencia inválida '+p.id);
    }
    vistos.add(p.id);
  }
}

// A2 · Semana 1. Frecuencia de cada código en la lista de piezas.
// Tiempo esperado O(n), memoria O(m). Una lista vacía da un mapa vacío.
function contar(piezas) {
  const cuenta = new Map();
  for (const id of piezas) {
    cuenta.set(id, (cuenta.get(id) || 0) + 1);
  }
  return cuenta;
}

// A3 · Semana 4. Suma iterativa en centavos, sin redondeos intermedios.
// Una suma por partida, O(m) en tiempo y O(1) de memoria adicional.
function sumar(partidas) {
  let total = 0;
  for (const fila of partidas) total += fila.importe;
  return total;
}

// A4 · Semana 5. Insertion Sort manual, de mayor a menor importe.
// El prefijo a la izquierda ya está ordenado. Solo movemos valores menores.
// Empates estables. Mejor caso O(m), peor O(m²), memoria extra O(1).
function ordenarPorImporte(filas) {
  let comparaciones = 0, escrituras = 0;
  for (let i = 1; i < filas.length; i++) {
    const actual = filas[i];
    let j = i-1;
    while (j >= 0) {
      comparaciones++; // Solo contamos comparaciones de importes.
      if (filas[j].importe >= actual.importe) break;
      filas[j+1] = filas[j];
      escrituras++;
      j--;
    }
    filas[j+1] = actual;
    escrituras++; // Incluye escribir de nuevo en la posición original.
  }
  return {comparaciones, escrituras};
}

// A5 · Semanas 1 y 3. Comparar demanda y existencias por referencia.
// Recorrer k referencias evita buscar el precio para cada pieza por separado.
// El costo completo incluye A4, O(n + k + m²) con mapas de acceso esperado O(1).
function cotizar(catalogo, piezas) {
  validarCatalogo(catalogo);
  const cantidades = contar(piezas);
  const filas = [];
  let pendientes = 0;
  for (const p of catalogo) {
    const unidades = cantidades.get(p.id) || 0;
    if (!unidades) continue;
    const faltan = unidades > p.stock ? unidades - p.stock : 0;
    pendientes += faltan;
    filas.push({...p, unidades, faltan, importe: unidades * p.precio});
  }
  if (filas.length !== cantidades.size) throw Error('Hay piezas desconocidas');
  const total = sumar(filas);
  const metricas = ordenarPorImporte(filas);
  return {filas,total,pendientes,metricas,lista: piezas.length > 0 && pendientes === 0};
}
if (typeof module !== 'undefined') module.exports={validarCatalogo,contar,sumar,ordenarPorImporte,cotizar};
