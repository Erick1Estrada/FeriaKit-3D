# FeriaKit 3D

**[Probar FeriaKit 3D / Open the live demo](https://feriakit-3d-uce.widestone8192.chatgpt.site)**

[Español](#español) / [English](#english)

![FeriaKit 3D, simulación de un stand de esquina](docs/feriakit.png)

## Español

**¿Qué pasa cuando un cliente cambia el diseño y la cotización sigue igual?** Un proveedor puede ofrecer piezas que no tiene. FeriaKit 3D permite ajustar un stand de 3 × 3 m, comprobar existencias y calcular el presupuesto a partir de las piezas colocadas.

### Prueba el ejemplo

Descarga y extrae el proyecto o clona el repositorio. Abre **index.html** en Chrome o Edge. Las bibliotecas vienen incluidas. La demostración funciona sin conexión.

1. Pulsa **Restablecer ejemplo**. Arrastra para girar el stand o cambia a la vista 2D.
2. Hay seis paneles de $12 y dos mostradores de $25. El total es $122, pero solo hay un mostrador disponible. La descarga del CSV queda bloqueada.
3. Pulsa **−** junto a Mostrador. El total pasa a $97 y puedes descargar la cotización.
4. Abre **¿Qué hace cada algoritmo?** para ver operaciones reales. **Guardar SQLite** descarga una copia de los datos.

5. Para probar otra solución, añade el **Mostrador compacto** de $18. El presupuesto queda en $115 y hay stock para las dos referencias.
6. Selecciona **Mover en 2D**, pulsa una pieza y luego su destino. Vuelve al 3D para ver el resultado. Prueba el acabado **Andino** y **Deshacer**.

**Archivos.** Guarda el diseño como JSON para abrirlo en otro equipo con el mismo catálogo. Con stock suficiente puedes exportar CSV o seleccionar **Imprimir / PDF** y elegir Guardar como PDF en el navegador. Vuelve al 3D antes de imprimir para incluir una imagen del stand.

### ¿Cómo funciona?

JavaScript procesa los datos. Three.js genera el stand con geometrías paramétricas. SQLite mediante sql.js guarda las referencias, el diseño y las colocaciones en memoria. El navegador conserva el borrador, las posiciones y el acabado en localStorage cuando está disponible. Al recargar se restablece la cámara. Si no hay WebGL, el visor proyecta la geometría con la CPU. Cada versión del catálogo define los precios vigentes.

| Algoritmo en [src/algoritmos.js](src/algoritmos.js) | Aplicación | Tiempo |
|---|---|---|
| A1 validarCatalogo | Detectar códigos duplicados con un conjunto | O(k) esperado |
| A2 contar | Agrupar n piezas por código | O(n) esperado |
| A3 sumar | Acumular importes en centavos | O(m) |
| A4 ordenarPorImporte | Insertion Sort manual y estable | O(m) a O(m²) |
| A5 cotizar | Verificar faltantes e integrar los cálculos | O(n + k + m²) esperado en el peor orden |

k representa referencias del catálogo y m representa partidas distintas. El panel mide comparaciones de importes y escrituras del ordenamiento. El programa usa seis anclajes de pared y nueve posiciones interiores intercambiables. Los precios y existencias son ficticios. No incluye impuestos, transporte, reservas ni inventario compartido.

**Propuesta comercial.** Probar con montadores de ferias si les sirve cotizar cambios con su propio catálogo. Una suscripción por proveedor es una hipótesis pendiente de validar.

**Pruebas.** Con Node.js 20 o posterior, ejecuta `node --test` en la raíz. Para colaborar, consulta [la guía del equipo](docs/EQUIPO.md).

**Laboratorio.** [Protocolo de las 240 ejecuciones](docs/MEDICIONES.md) y [datos de las pruebas](docs/resultados.json). Para repetir el experimento ejecuta `node laboratorio/medir.js`.

## English

**What happens when a customer changes the booth design but the quote stays the same?** A supplier may promise equipment that is unavailable. FeriaKit 3D lets a seller configure a 3 × 3 m exhibition booth, check stock and calculate a quote from the actual parts in the design.

### Try the demo

Clone the repository or extract the archive. Open **index.html** in Chrome or Edge. Dependencies are included for offline use. The interface is in Spanish.

1. Click **Restablecer ejemplo** to load the sample. Drag to rotate or switch to the 2D plan.
2. Six $12 panels and two $25 counters cost $122. Only one counter is in stock, so CSV export is disabled.
3. Click **−** next to Mostrador. The quote drops to $97 and CSV export becomes available.
4. Expand **¿Qué hace cada algoritmo?** to inspect operation counts. **Guardar SQLite** downloads a database snapshot.

5. Add a compact counter for $18. Both counter types are available and the new quote is $115.
6. Use **Mover en 2D** to select an item and its destination. Return to 3D, try the Andino finish or undo the last change.

**Files.** Use **Guardar diseño** and **Abrir diseño** to transfer a draft as JSON. With enough stock, print the quote or save it as a PDF from the browser. Switch to 3D first to include a rendering.

### Implementation

JavaScript checks catalog duplicates with a set, counts components with a map, sums integer cents and runs stable insertion sort by line amount. A5 checks each requested quantity against stock. See [the annotated functions](src/algoritmos.js). Sorting uses O(m) time for an already ordered list and O(m²) in the worst case, where m is the number of distinct lines.

Three.js builds the scene from geometric primitives. SQLite runs in memory via sql.js. Local storage keeps the draft, finish and layout when available. The camera resets on reload. A CPU renderer handles devices without WebGL. Each browser has a separate draft. GitHub distributes code changes, not live inventory.

**Scope.** Six wall slots and nine interior positions define the editable footprint. Sample prices exclude taxes and delivery. This prototype does not reserve stock. A supplier subscription is a business hypothesis to test with exhibition contractors.

**Tests.** Run `node --test` with Node.js 20 or later. Contributors work on separate branches and submit pull requests to main. Update a clean main branch with `git pull --ff-only origin main`.

**Benchmark.** Run `node laboratorio/medir.js` to reproduce 240 timed runs across four sorting methods, four input sizes and five distributions. Each setting uses three repetitions on identical inputs. See [the measurements](docs/resultados.json).

## Equipo / Team

Erick, Jericó, Christian y Nahomy. Universidad Central del Ecuador, Algoritmos.

## Bibliotecas incluidas / Bundled libraries

[Three.js 0.160.1](lib/LICENSE-THREE.txt) and [sql.js 1.13.0](lib/LICENSE-SQL.txt). Their licenses apply to the bundled libraries.
