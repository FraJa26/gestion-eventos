# EventosU · Gestión de eventos académicos

Aplicación web hecha con **React** para que la universidad publique y gestione conferencias, talleres y seminarios, registre participantes y controle las inscripciones. Consume una **API REST** (simulada con `json-server`) y está cubierta con pruebas unitarias, de integración, funcionales y de extremo a extremo.

Proyecto del curso **Desarrollo de Aplicaciones Web** · Universidad Continental.

## Qué permite hacer

| Módulo | Funciones |
| --- | --- |
| Eventos | Registrar, visualizar, buscar (por texto y por tipo), actualizar y eliminar |
| Participantes | Registrar (con validación y correo único) y consultar |
| Inscripciones | Inscribir participantes en un evento, consultar inscritos y quitar inscripciones. Respeta el cupo y evita duplicados |

## Tecnologías

React 18 · React Router 6 · Axios · Bootstrap 5 + Bootstrap Icons · Vite · json-server (API REST) · Jest + React Testing Library · Playwright (E2E) · GitHub.

## Cómo ejecutarlo

Necesitas **Node.js 18 o superior** (recomendado la versión LTS desde <https://nodejs.org>).

```bash
npm install          # instala las dependencias (solo la primera vez)
npm start            # levanta la API (puerto 3001) y la web (puerto 5173)
```

Abre <http://localhost:5173>. Si prefieres levantarlos por separado: `npm run api` y `npm run dev`.

> Los datos de ejemplo están en `db.json`. La API los modifica mientras la usas; si quieres volver al estado inicial, restáuralo con `git checkout db.json`.

## Pruebas

```bash
npm test                 # unitarias, de componentes, de integración y funcionales (Jest)
npm run test:coverage    # lo mismo, con informe de cobertura
npm run e2e:instalar     # una sola vez: descarga el navegador de Playwright
npm run e2e              # pruebas de extremo a extremo con navegador real
```

Las pruebas E2E levantan su propia API (puerto 3101) y su propia base de datos temporal, así que **no tocan tus datos**.

## Estructura del proyecto

```
src/
├─ api/          Capa de servicios (Axios, interceptores, reglas de negocio)
├─ components/   Componentes reutilizables (tarjetas, formularios, modal, toasts…)
├─ context/      Estado global de notificaciones
├─ hooks/        useAsync, useDebounce, useTituloPagina
├─ pages/        Una pantalla por ruta (inicio, eventos, detalle, formulario, participantes)
├─ styles/       Tema propio sobre Bootstrap
├─ test/         Servidor REST simulado y utilidades para las pruebas
└─ utils/        Validaciones, sanitización y formato
e2e/             Pruebas de extremo a extremo (Playwright)
db.json          Datos de ejemplo de la API
```

Rutas: `/` · `/eventos` · `/eventos/nuevo` · `/eventos/:id` · `/eventos/:id/editar` · `/participantes`

## API REST (json-server)

| Método | Ruta | Para qué |
| --- | --- | --- |
| GET | `/eventos?q=texto&tipo=Taller&_sort=fecha,hora` | Listar y buscar eventos |
| GET / POST / PUT / DELETE | `/eventos`, `/eventos/:id` | CRUD de eventos (al borrar se eliminan sus inscripciones con `_dependent`) |
| GET / POST | `/participantes` | Listar y registrar participantes |
| GET / POST / DELETE | `/inscripciones` (`?eventoId=1&_expand=participante`) | Consultar, crear y quitar inscripciones |

## Cómo subirlo a GitHub

```bash
git remote add origin https://github.com/<tu-usuario>/gestion-eventos-universitarios.git
git push -u origin main
```

El historial de commits ya está creado y sigue el formato `tipo: descripción` (feat, test, style, docs…). Antes de subirlo, si quieres que los commits aparezcan a tu nombre, configura tus datos y reescribe el autor:

```bash
git config user.name  "Tu Nombre"
git config user.email "tu-correo@ejemplo.com"
git rebase -r --root --exec 'git commit --amend --no-edit --reset-author'
```
