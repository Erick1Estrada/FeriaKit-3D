// SQLite en memoria. El usuario puede llevarse una copia .sqlite independiente.
// Los centavos y las claves foráneas mantienen precios exactos y referencias válidas.
async function abrirBase() {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run(`PRAGMA foreign_keys=ON;
    CREATE TABLE pieza(codigo TEXT PRIMARY KEY NOT NULL,nombre TEXT NOT NULL,
      precio_centavos INTEGER NOT NULL CHECK(precio_centavos>=0),
      stock INTEGER NOT NULL CHECK(stock>=0),modelo TEXT NOT NULL);
    CREATE TABLE diseno(id INTEGER PRIMARY KEY,nombre TEXT NOT NULL);
    CREATE TABLE colocacion(diseno_id INTEGER NOT NULL REFERENCES diseno(id),
      posicion INTEGER NOT NULL,codigo TEXT NOT NULL REFERENCES pieza(codigo),
      PRIMARY KEY(diseno_id,posicion));
    INSERT INTO diseno VALUES(1,'Stand 3 x 3');
    CREATE VIEW resumen AS SELECT diseno_id,codigo,nombre,COUNT(*) AS cantidad,
      SUM(precio_centavos) AS importe_centavos FROM colocacion JOIN pieza USING(codigo)
      GROUP BY diseno_id,codigo,nombre;`);
  // Los parámetros se envían aparte del SQL.
  for(const p of catalogo) db.run('INSERT INTO pieza VALUES(?,?,?,?,?)',
    [p.id,p.nombre,p.precio,p.stock,p.modelo]);
  return db;
}

// Guardar en una sola transacción. Si algo falla se conserva el diseño previo.
function guardarEnBase(db, piezas) {
  db.run('BEGIN');
  try {
    db.run('DELETE FROM colocacion WHERE diseno_id=1');
    piezas.forEach((id,i)=>db.run('INSERT INTO colocacion VALUES(1,?,?)',[i,id]));
    db.run('COMMIT');
  } catch(error) {
    db.run('ROLLBACK');
    throw error;
  }
}
function leerBase(db) {
  const result = db.exec('SELECT codigo FROM colocacion WHERE diseno_id=1 ORDER BY posicion');
  return result.length ? result[0].values.map(fila=>fila[0]) : [];
}
