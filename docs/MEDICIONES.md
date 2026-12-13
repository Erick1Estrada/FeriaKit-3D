# Laboratorio de ordenación

El simulador usa Insertion Sort en [A4](../src/algoritmos.js#L41) para ordenar hasta cinco partidas. El laboratorio amplía la comparación con [Bubble, Selection y Shell Sort](../laboratorio/ordenamientos.js). Las entradas sintéticas grandes no representan el tamaño de la cotización.

## Repetir el experimento

En la raíz del repositorio, ejecutar `node --test` y luego `node laboratorio/medir.js`. El segundo comando vuelve a generar [resultados.json](resultados.json) con los tiempos de cada ejecución y los promedios. Usar una rama propia si se quieren conservar las mediciones anteriores.

- Se comparan 4 métodos, 4 tamaños (10, 100, 1.000 y 10.000), 5 distribuciones y 3 repeticiones. En total, 240 ejecuciones medidas más el calentamiento.
- El orden objetivo es descendente. Las entradas ascendentes llegan en sentido contrario. Las casi ordenadas parten de una lista descendente e intercambian aproximadamente un par por cada cien elementos. Los datos repetidos emplean ocho importes posibles.
- Cada método trabaja con una copia idéntica. El cronómetro excluye generación, copia y verificación. La validación revisa orden descendente e identificadores únicos. Las comparaciones miden importes. Cada asignación en el arreglo representa una escritura y un intercambio representa dos.
- Se usa la semilla 20261213 y se registra la versión de Node.js, el tipo de CPU y la plataforma. Los tiempos incluyen el contador de operaciones y varían por equipo. Las diferencias pequeñas requieren más repeticiones.
- Bubble termina si una pasada no produce cambios. Shell usa saltos enteros por mitades. El peor caso de las cuatro variantes es cuadrático. La memoria auxiliar de ordenación es constante y la copia para aislar cada ensayo queda fuera de esa medida.

Consulte los gráficos en la sección Laboratorio de la guía del equipo. La evidencia en el repositorio está en JSON. Este laboratorio está escrito en JavaScript.
