# Resultados de las pruebas

Resultados de la última ejecución (`npm run test:coverage` y `npm run e2e`).

## Jest + React Testing Library: 179 pruebas, 13 suites, 0 fallos

| Nivel | Qué valida | Archivos | Pruebas |
| --- | --- | --- | --- |
| Unitarias | Validaciones, sanitización, formato, interceptores de Axios, servicios (con mocks), hooks y contexto | `utils/*.test.js`, `api/*.test.js`, `hooks/hooks.test.jsx`, `context/*.test.jsx` | 86 |
| De componentes | Renderizado, accesibilidad y eventos de cada componente reutilizable | `components/*.test.jsx` | 38 |
| De integración | Página + servicios + Axios + interceptores contra un servidor REST simulado | `pages/*.integration.test.jsx` | 49 |
| Funcionales | Recorridos completos de la aplicación, como los haría una persona | `App.funcional.test.jsx` | 6 |

### Cobertura

| Métrica | Resultado |
| --- | --- |
| Sentencias | 99,32 % |
| Ramas | 96,17 % |
| Funciones | 99,28 % |
| Líneas | 99,74 % |

El umbral mínimo configurado en `jest.config.cjs` es 85 % / 75 % / 85 % / 85 %; si baja de ahí, `npm run test:coverage` falla.

## Playwright (E2E, navegador real + API real): 10 pruebas, 0 fallos

| Caso | Qué comprueba |
| --- | --- |
| E2E-01 | La portada carga los datos reales de la API |
| E2E-02 | Búsqueda por texto y filtro por tipo en el listado |
| E2E-03 | El formulario de evento valida antes de enviar |
| E2E-04 | Crear un evento; persiste tras recargar la página |
| E2E-05 | Registrar un participante y rechazar el correo repetido |
| E2E-06 | Inscribir hasta completar el cupo y consultar inscritos |
| E2E-07 | Editar un evento existente |
| E2E-08 | Eliminar un evento con confirmación (cancelar y confirmar) |
| E2E-09 | Diseño responsive en móvil (menú y sin desborde horizontal) |
| E2E-10 | Ruta inexistente muestra la página 404 |
