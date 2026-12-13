# FeriaKit 3D

[**Abrir el simulador**](https://feriakit-3d-uce.widestone8192.chatgpt.site) · [Español](#español) · [English](#english)

## Español

### ¿Qué es FeriaKit 3D?

FeriaKit 3D es una aplicación web para diseñar un stand de feria de **3 × 3 o 5 × 5 metros** y calcular cuánto costaría montarlo. Mientras el usuario coloca paneles, mostradores y otros elementos, puede ver cómo queda el espacio, cuánto cuesta cada tipo de pieza y si hay suficientes unidades disponibles.

### ¿Por qué desarrollamos esta aplicación?

Imaginemos que un cliente pide un segundo mostrador justo antes de aprobar el diseño. Si el proveedor lleva el plano, el inventario y el presupuesto por separado, puede actualizar el dibujo y olvidarse de sumar el nuevo mostrador. También podría ofrecer dos cuando solo tiene uno.

Desarrollamos FeriaKit 3D para que el proveedor y el cliente puedan revisar juntos esos cambios **antes de aprobar la cotización**.

### ¿Cómo resolvemos el problema?

Usamos las piezas del diseño para generar la cotización. Cada vez que agregamos o retiramos una pieza, la aplicación cuenta las unidades por código, consulta el precio y las existencias del catálogo y recalcula el total. Si falta algo, indica qué pieza falta y cuántas unidades se necesitan. Podemos probar otra distribución o sustituir una pieza y comparar el resultado.

![Vista de la versión original del stand de esquina con el catálogo de piezas y la cotización](docs/feriakit.png)

### ¿Cómo se utiliza?

1. [Abre el simulador](https://feriakit-3d-uce.widestone8192.chatgpt.site) y pulsa **Restablecer ejemplo**. Arrastra sobre el stand para verlo desde distintos ángulos.
2. Revisa **Cotización**. El diseño pide dos mostradores del mismo modelo y solo hay uno disponible.
3. Pulsa **−** junto a **Mostrador**. Después pulsa **+** junto a **Mostrador compacto**. El cliente conserva dos superficies de atención y el proveedor puede cubrir el pedido con las piezas disponibles.
4. Mantén presionado un mueble y arrástralo en 3D o en **Mover en 2D**. Al soltarlo se ajusta a la casilla más cercana. Si está ocupada, las dos piezas intercambian posiciones. Arrastra el fondo en 3D para girar la cámara. **Deshacer** revierte el cambio.
5. Con al menos una pieza y sin faltantes, pulsa **Descargar CSV** o **Imprimir / PDF**. Para incluir la imagen del stand, imprime desde la vista 3D.

| Cambio en el ejemplo | Cálculo en USD | Total | Disponibilidad |
|---|---|---:|---|
| Diseño inicial | 6 × 12 + 2 × 25 | $122 | Falta un mostrador. Exportación bloqueada |
| Retiramos un mostrador | 6 × 12 + 25 | $97 | Se puede cotizar con un mostrador |
| Agregamos el compacto | 6 × 12 + 25 + 18 | **$115** | Se puede cotizar con dos mostradores |

**Resultado.** Con el cambio de modelo mantenemos los dos mostradores, resolvemos el faltante y reducimos el total en **$7** frente al diseño inicial.

Para continuar en otro equipo, usa **Guardar diseño** y carga el archivo JSON con **Abrir diseño**. La aplicación vuelve a calcular el presupuesto con el catálogo que esté en uso. **Guardar SQLite** descarga una copia de la base de datos.

### ¿Qué algoritmos usamos y dónde están?

Abre **¿Qué hace cada algoritmo?** en el simulador para consultar las operaciones del ejemplo. Los siguientes enlaces llevan directamente a cada función comentada.

| Función | Aplicación en FeriaKit 3D | Tiempo |
|---|---|---|
| [A1 · validarCatalogo](src/algoritmos.js#L6) | Revisa los datos y detecta códigos duplicados con un conjunto (`Set`). | O(k) esperado |
| [A2 · contar](src/algoritmos.js#L22) | Agrupa las piezas por código con un mapa (`Map`). Los seis paneles forman una sola fila. | O(n) esperado |
| [A3 · sumar](src/algoritmos.js#L32) | Suma los importes en centavos para evitar redondeos intermedios. | O(m) |
| [A4 · ordenarPorImporte](src/algoritmos.js#L41) | Ordena las filas de mayor a menor importe por inserción y conserva el orden de los empates. | O(m) a O(m²) |
| [A5 · cotizar](src/algoritmos.js#L62) | Coordina los cálculos, compara cantidades con existencias y decide si se puede exportar. | O(n + k + m²) |

`n` es el número de piezas colocadas, `k` el de referencias del catálogo y `m` el de filas cotizadas. A5 incluye el peor orden de entrada para A4 y supone acceso promedio constante a mapas y conjuntos.

### ¿Con qué lo construimos y qué alcance tiene?

Usamos **JavaScript** para los cálculos, **Three.js** para dibujar el stand y **SQLite** mediante **sql.js** para gestionar los datos en el navegador. El tamaño de 5 × 5 m admite 25 muebles y 10 paneles. Los diseños anteriores se abren en 3 × 3 m con espacio para 9 muebles y 6 paneles. Cambia de tamaño junto al título. El catálogo incluye 13 referencias y filtros de muebles, exhibición y decoración. Los paneles se fijan al perímetro. Si WebGL no está disponible, el visor usa la CPU. El navegador conserva el borrador localmente cuando permite el almacenamiento.

El prototipo usa precios y existencias ficticios. Los totales excluyen impuestos y transporte. Cada navegador trabaja por separado y la aplicación no reserva mercancía. Como siguiente paso proponemos probar el simulador con catálogos reales de proveedores de ferias y evaluar si les resultaría útil una suscripción.

### ¿Cómo se ejecuta y se prueba el proyecto?

- **Sin conexión.** [Descarga el ZIP](https://github.com/Erick1Estrada/FeriaKit-3D/archive/refs/heads/main.zip), extrae la carpeta completa y abre `index.html` en Chrome o Edge. Incluimos las bibliotecas necesarias.
- **En equipo.** Con la rama `main` limpia, ejecuta `git pull --ff-only origin main` para recibir los cambios integrados. Consulta la [guía de colaboración](docs/EQUIPO.md) para trabajar en tu propia rama.
- **Pruebas.** Con Node.js 20 o posterior, ejecuta `node --test` desde la raíz del proyecto.
- **Laboratorio.** Ejecuta `node laboratorio/medir.js` para comparar burbuja, selección, inserción y Shell. Las [240 ejecuciones](docs/MEDICIONES.md) combinan cuatro algoritmos, cuatro tamaños, cinco distribuciones y tres repeticiones. Consulta los [resultados](docs/resultados.json). El cotizador utiliza inserción.

---

## English

### What is FeriaKit 3D?

FeriaKit 3D is a web app for designing a **3 × 3 or 5 × 5 metre exhibition booth** and estimating the cost of setting it up. As you add panels, counters and furniture, you can see the layout, the cost of each type of component and whether enough units are available.

### Why did we build it?

Imagine a customer asking for a second counter just before approving a design. A supplier working with separate drawings, stock lists and quotes might update the drawing and forget to charge for the extra counter. They might also promise two counters when only one is available.

We built FeriaKit 3D so suppliers and customers can review changes together **before approving the quote**.

### How does it solve the problem?

The design supplies the list of parts for the quote. Whenever you add or remove a component, the app counts units by item code, checks the catalog for prices and stock, and recalculates the total. If an item is short, the app identifies it and shows how many units are missing. You can then try a different layout or swap in an available model and compare the result.

![Original corner booth with the parts catalog and itemized quote](docs/feriakit.png)

### How do I use it?

The interface is in Spanish. The steps below use the labels shown on screen.

1. [Open the simulator](https://feriakit-3d-uce.widestone8192.chatgpt.site) and select **Restablecer ejemplo** to load the sample. Drag to rotate the booth.
2. Check **Cotización**. The design calls for two standard counters, but only one is available.
3. Click **−** next to **Mostrador**, then **+** next to **Mostrador compacto**. This keeps two service points in the booth using available stock.
4. Click and hold a piece of furniture in 3D or **Mover en 2D**. Drag it and release to snap to the nearest slot. Dropping onto another item swaps their positions. Drag the background in 3D to rotate the camera or use **Deshacer** to undo a move.
5. Once the design contains at least one item and all items are in stock, select **Descargar CSV** to export a spreadsheet or **Imprimir / PDF** to print or save a PDF. Print from the 3D view to include a rendering.

| Sample change | Calculation in USD | Total | Availability |
|---|---|---:|---|
| Initial design | 6 × 12 + 2 × 25 | $122 | One counter short. Export blocked |
| Remove one counter | 6 × 12 + 25 | $97 | Ready to quote with one counter |
| Add a compact counter | 6 × 12 + 25 + 18 | **$115** | Ready to quote with two counters |

**Outcome.** Switching models keeps both counters, resolves the shortage and brings the total **$7 below** the original estimate.

To continue on another computer, export a JSON file with **Guardar diseño** and load it with **Abrir diseño**. The app recalculates the quote using the current catalog. **Guardar SQLite** downloads a database snapshot.

### Which algorithms do we use and where are they?

Open **¿Qué hace cada algoritmo?** to inspect the operations in the simulator. Each link below leads to the annotated implementation.

| Function | Role in FeriaKit 3D | Time |
|---|---|---|
| [A1 · validarCatalogo](src/algoritmos.js#L6) | Validates records and detects duplicate item codes with a `Set`. | Expected O(k) |
| [A2 · contar](src/algoritmos.js#L22) | Groups components by code using a `Map` so six panels appear on one line. | Expected O(n) |
| [A3 · sumar](src/algoritmos.js#L32) | Adds line totals in integer cents to avoid intermediate rounding. | O(m) |
| [A4 · ordenarPorImporte](src/algoritmos.js#L41) | Uses stable insertion sort to list the largest line totals first. | O(m) to O(m²) |
| [A5 · cotizar](src/algoritmos.js#L62) | Coordinates the calculations, checks shortages and determines whether export is available. | O(n + k + m²) |

`n` counts placed components, `k` counts catalog entries and `m` counts distinct quote lines. A5 assumes the worst input order for A4 and constant average lookup time for maps and sets.

### What powers the app and what are its limits?

We use **JavaScript** for calculations, **Three.js** for the booth and **SQLite** through **sql.js** for in-browser data. The 5 × 5 m booth fits 25 furnishings and 10 panels. Older designs open in the 3 × 3 m layout with 9 furniture slots and 6 wall slots. Select a size next to the title. The 13 catalog entries can be filtered by furniture, display and decor. Panels attach to the perimeter. A CPU renderer handles devices without WebGL. The browser saves drafts locally when storage is available.

The prototype uses fictional prices and stock levels. Estimates exclude tax and delivery. Each browser works independently and the app does not reserve inventory. We propose testing the tool with suppliers’ own catalogs to assess whether a subscription would be useful.

### How do I run and test the project?

- **Offline use.** [Download the ZIP](https://github.com/Erick1Estrada/FeriaKit-3D/archive/refs/heads/main.zip), extract the entire folder and open `index.html` in Chrome or Edge. Dependencies are included.
- **Team workflow.** From a clean `main` branch, run `git pull --ff-only origin main` to get merged changes. See the [contribution guide in Spanish](docs/EQUIPO.md) for the branch workflow.
- **Tests.** Run `node --test` from the project root with Node.js 20 or later.
- **Benchmark.** Run `node laboratorio/medir.js` to compare bubble, selection, insertion and Shell sort. The [240 runs](docs/MEDICIONES.md) cover four algorithms, four input sizes, five distributions and three repetitions. View the [results](docs/resultados.json). The quote uses insertion sort.

## Equipo / Team

Erick, Jericó, Christian y Nahomy · Universidad Central del Ecuador · Algoritmos

## Bibliotecas incluidas / Bundled libraries

[Three.js 0.160.1](lib/LICENSE-THREE.txt) · [sql.js 1.13.0](lib/LICENSE-SQL.txt)
