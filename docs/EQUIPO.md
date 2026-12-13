# Cómo trabajar en paralelo

Erick integra los cambios. Jericó modifica src/catalogo.js, Christian modifica src/tema.js y Nahomy añade pruebas en tests/escenarios.test.js. Son responsabilidades propuestas. Cada integrante prepara su propio cambio y lo explica.

## Primera vez

Tras aceptar la invitación de GitHub, cada integrante ejecuta una vez en PowerShell

```powershell
git clone https://github.com/Erick1Estrada/FeriaKit-3D.git
cd FeriaKit-3D
git switch main
git pull --ff-only origin main
```

## Cada cambio

Con la copia limpia de main actualizada, elige una rama nueva. Ejemplo para Jericó

```powershell
git switch -c jerico/catalogo
# Editar y guardar src/catalogo.js
node --test
git diff -- src/catalogo.js
git add src/catalogo.js
git commit -m "Agrega una referencia al catálogo"
git push -u origin jerico/catalogo
```

En GitHub, abre una solicitud de incorporación (pull request) a main y describe la prueba. Erick revisa el cambio y lo integra una vez comprobado. GitHub no actualiza automáticamente las copias locales.

## Después de cada integración

Con tu trabajo confirmado y subido, vuelve a la rama principal. Si hay cambios locales, guárdalos primero en tu rama.

```powershell
git status
git switch main
git pull --ff-only origin main
git rev-parse --short HEAD
node --test
```

En Windows también puedes abrir actualizar.cmd desde main limpia. Compara el identificador con el de Erick y recarga index.html. Si tu rama sigue abierta y necesita cambios de main, ejecuta git fetch origin y git merge origin/main dentro de tu rama limpia, resuelve cualquier conflicto con Erick y repite las pruebas. Si hay dudas, usa git merge --abort durante una fusión en conflicto. No uses push forzado.

El repositorio comparte el código y el catálogo de ejemplo. Cada equipo conserva su propio borrador local. Para ensayar todos desde el mismo caso, pulsa Restablecer ejemplo.

[Flujo de GitHub](https://docs.github.com/es/get-started/using-github/github-flow) y [git pull](https://git-scm.com/docs/git-pull).
