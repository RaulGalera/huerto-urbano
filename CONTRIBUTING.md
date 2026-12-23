# Cómo contribuir

Gracias por querer mejorar Huerto Urbano. Estas son las normas que sigue el proyecto.

## Antes de empezar

1. Busca si ya hay una issue para lo que quieres hacer. Si no la hay, ábrela con la plantilla de error o de mejora.
2. El trabajo se organiza en el tablero del proyecto en GitHub Projects (Pendiente, En curso, En revisión, Hecho).
3. Los fallos de seguridad no se abren como issue: se avisan de forma privada desde la pestaña Security.

## Preparar el entorno

```bash
nvm use
npm ci
cp .env.example .env
npm start
```

## Ramas

La rama `master` está protegida: no se sube nada directamente, todo entra por pull request y con los tests en verde.

Cada cambio va en su propia rama, creada desde `master` y con un prefijo según el tipo:

| Prefijo | Uso |
| --- | --- |
| `feat/` | Función nueva |
| `fix/` | Arreglo de un error |
| `docs/` | Solo documentación |
| `refactor/` | Cambio de código sin cambiar lo que hace |
| `test/` | Tests nuevos o arreglados |
| `ci/` | GitHub Actions, Dependabot y herramientas |

Ejemplo: `feat/fotos-cosechas`.

## Commits

Se usa [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) en español, en imperativo y sin punto final:

```
feat(cosechas): anadir fotos a cada cosecha
fix(riegos): no avisar si ha llovido ese dia
docs: explicar como desplegar la API
```

Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.

## Estilo del código

- Código en español y sin comentarios.
- Variables, funciones, archivos y claves sin acentos. Los textos que ve el usuario sí llevan tildes y eñes.
- ESLint y Prettier marcan el estilo. Antes de subir:

```bash
npm run lint
npm run format
```

## Tests

```bash
npm test
npm run e2e
cd backend && npm test
```

Toda función nueva lleva sus tests. `npm run e2e` es obligatorio si se tocan pantallas.

El APK y el .exe se prueban instalados con el workflow Prueba de instalables, que está en `instalables/`. Los descarga del Release, los instala en Android 10, Android 16 y Windows, apunta una parcela, una siembra y un riego, cierra la app y comprueba que al volver a abrirla sigue todo. También mira que al actualizar desde una versión anterior no se pierda nada. Se lanza solo al publicar una versión y a mano desde la pestaña Actions. Si cambia un botón de ese recorrido, hay que cambiarlo también en `instalables/huerto.js` y en `instalables/android/`.

## Pull requests

1. Sube la rama y abre la pull request contra `master`.
2. Rellena la plantilla y enlaza la issue con `Closes #numero` para que se cierre sola al hacer merge.
3. GitHub Actions pasa el lint, los tests de la app, los de la API y las pruebas de principio a fin. Si algo falla, no se puede hacer merge.
4. Se hace merge y se borra la rama: con squash si es un solo cambio, o con merge commit si sus commits cuentan pasos distintos que merece la pena conservar.
5. Si el cambio lo nota el usuario, se apunta en [CHANGELOG.md](CHANGELOG.md).
