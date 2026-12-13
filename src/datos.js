// SQLite en memoria. Cada exportación conserva el diseño y los precios vigentes.
async function abrirBase() {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run(`PRAGMA foreign_keys=ON;
    CREATE TABLE pieza(codigo TEXT PRIMARY KEY NOT NULL,nombre TEXT NOT NULL,
      precio_centavos INTEGER NOT NULL CHECK(precio_centavos>=0),
      stock INTEGER NOT NULL CHECK(stock>=0),modelo TEXT NOT NULL);
    CREATE TABLE diseno(id INTEGER PRIMARY KEY,nombre TEXT NOT NULL,acabado TEXT NOT NULL);
    CREATE TABLE colocacion(diseno_id INTEGER NOT NULL REFERENCES diseno(id),
      posicion INTEGER NOT NULL CHECK(posicion BETWEEN 0 AND 34),
      secuencia INTEGER NOT NULL,codigo TEXT NOT NULL REFERENCES pieza(codigo),
      PRIMARY KEY(diseno_id,posicion), UNIQUE(diseno_id,secuencia));
    INSERT INTO diseno VALUES(1,'Stand 3 x 3','Bosque');
    CREATE VIEW resumen AS SELECT diseno_id,codigo,nombre,COUNT(*) AS cantidad,
      SUM(precio_centavos) AS importe_centavos FROM colocacion JOIN pieza USING(codigo)
      GROUP BY diseno_id,codigo,nombre;`);
  for(const p of catalogo) db.run('INSERT INTO pieza VALUES(?,?,?,?,?)',
    [p.id,p.nombre,p.precio,p.stock,p.modelo]);
  return db;
}

// Las casillas interiores preceden a los anclajes de pared. La secuencia permite
// recuperar el orden de inserción, aunque se cambie la ubicación en la planta.
function guardarEnBase(db,d) {
  let panel=d.lado*d.lado,mueble=0;
  db.run('BEGIN');
  try {
    db.run('DELETE FROM colocacion WHERE diseno_id=1');
    db.run('UPDATE diseno SET nombre=?,acabado=? WHERE id=1',['Stand '+d.lado+' x '+d.lado,acabados[d.tema].nombre]);
    for(const [i,id] of d.piezas.entries()){
      const p=catalogo.find(item=>item.id===id);
      const pos=p.modelo==='panel'?panel++:d.orden[mueble++];
      db.run('INSERT INTO colocacion VALUES(1,?,?,?)',[pos,i,id]);
    }
    db.run('COMMIT');
  } catch(error) {
    db.run('ROLLBACK');
    throw error;
  }
}
function leerBase(db) {
  const r=db.exec('SELECT codigo FROM colocacion WHERE diseno_id=1 ORDER BY secuencia');
  return r.length ? r[0].values.map(fila=>fila[0]) : [];
}
