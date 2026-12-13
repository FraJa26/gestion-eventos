const { test, expect } = require('@playwright/test');

// Casos E2E (ver tabla de casos en el documento técnico). Se ejecutan en orden.
test.describe.configure({ mode: 'serial' });

test('E2E-01 · La portada carga los datos reales de la API', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Conferencias, talleres y seminarios/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Próximos eventos' })).toBeVisible();
  const resumen = page.getByRole('region', { name: 'Resumen' });
  await expect(resumen).toContainText('8');
  await expect(page.getByRole('heading', { name: 'Inteligencia Artificial en la Educación Superior' })).toBeVisible();
});

test('E2E-02 · Buscar y filtrar eventos desde el listado', async ({ page }) => {
  await page.goto('/eventos');
  await expect(page.getByText('8 eventos encontrados')).toBeVisible();

  await page.getByRole('searchbox', { name: 'Buscar eventos' }).fill('git');
  await expect(page.getByText('1 evento encontrado')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Taller de Git y GitHub/ })).toBeVisible();

  await page.getByRole('searchbox', { name: 'Buscar eventos' }).fill('');
  await page.getByLabel('Filtrar por tipo').selectOption('Seminario');
  await expect(page.getByText('2 eventos encontrados')).toBeVisible();

  await page.getByLabel('Filtrar por tipo').selectOption('');
  await page.getByRole('searchbox', { name: 'Buscar eventos' }).fill('zzzz-no-existe');
  await expect(page.getByText('Ningún evento coincide con tu búsqueda')).toBeVisible();
});

test('E2E-03 · El formulario de evento valida antes de enviar', async ({ page }) => {
  await page.goto('/eventos/nuevo');
  await page.getByRole('button', { name: 'Crear evento' }).click();
  await expect(page.getByText('El título debe tener al menos 5 caracteres.')).toBeVisible();
  await expect(page.getByText('Elige el tipo de evento.')).toBeVisible();
  await expect(page.getByText('El cupo debe ser un número entero mayor que 0.')).toBeVisible();
  await expect(page).toHaveURL(/\/eventos\/nuevo$/);
});

test('E2E-04 · Crear un evento y verlo en el listado (persiste tras recargar)', async ({ page }) => {
  await page.goto('/eventos/nuevo');
  await page.getByLabel('Título del evento').fill('Taller de Pruebas Automatizadas');
  await page.getByLabel('Tipo').selectOption('Taller');
  await page.getByLabel('Fecha').fill('2099-09-10');
  await page.getByLabel('Hora de inicio').fill('15:30');
  await page.getByLabel('Cupo máximo').fill('1');
  await page.getByLabel('Lugar').fill('Laboratorio E2E');
  await page.getByLabel('Ponente o responsable').fill('Ing. Cypress');
  await page.getByRole('button', { name: 'Crear evento' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Taller de Pruebas Automatizadas' })).toBeVisible();
  await expect(page.getByText('El evento se creó correctamente.')).toBeVisible();

  await page.reload(); // viene de la API real, no de la memoria del navegador
  await expect(page.getByRole('heading', { level: 1, name: 'Taller de Pruebas Automatizadas' })).toBeVisible();

  await page.goto('/eventos');
  await expect(page.getByText('9 eventos encontrados')).toBeVisible();
});

test('E2E-05 · Registrar un participante y rechazar el correo repetido', async ({ page }) => {
  await page.goto('/participantes');
  await page.getByLabel('Nombre completo').fill('Valeria Ríos Campos');
  await page.getByLabel('Correo electrónico').fill('valeria.rios@ejemplo.edu.pe');
  await page.getByLabel('Tipo de participante').selectOption('Estudiante');
  await page.getByRole('button', { name: 'Registrar participante' }).click();
  await expect(page.getByText('Valeria Ríos Campos se registró correctamente.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Registrados (9)' })).toBeVisible();

  await page.getByLabel('Nombre completo').fill('Otra Persona');
  await page.getByLabel('Correo electrónico').fill('valeria.rios@ejemplo.edu.pe');
  await page.getByLabel('Tipo de participante').selectOption('Docente');
  await page.getByRole('button', { name: 'Registrar participante' }).click();
  await expect(page.getByText('Ya hay un participante registrado con ese correo.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Registrados (9)' })).toBeVisible();
});

test('E2E-06 · Inscribir hasta completar el cupo y consultar inscritos', async ({ page }) => {
  await page.goto('/eventos');
  await page.getByRole('searchbox', { name: 'Buscar eventos' }).fill('Pruebas Automatizadas');
  await expect(page.getByText('1 evento encontrado')).toBeVisible(); // espera a que termine el filtrado
  await page.getByRole('link', { name: 'Ver detalle' }).click();

  await expect(page.getByText('Aún no hay inscritos')).toBeVisible();
  await page.getByLabel('Participante', { exact: true }).selectOption({ label: 'Valeria Ríos Campos (Estudiante)' });
  await page.getByRole('button', { name: 'Inscribir' }).click();

  await expect(page.getByText('La inscripción se registró correctamente.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Inscritos (1)' })).toBeVisible();
  await expect(page.getByRole('table')).toContainText('Valeria Ríos Campos');
  await expect(page.getByText('Este evento llegó a su cupo máximo.')).toBeVisible();
});

test('E2E-07 · Editar un evento existente', async ({ page }) => {
  await page.goto('/eventos');
  await page.getByRole('searchbox', { name: 'Buscar eventos' }).fill('Pruebas Automatizadas');
  await expect(page.getByText('1 evento encontrado')).toBeVisible();
  await page.getByRole('link', { name: /Editar Taller de Pruebas Automatizadas/ }).click();
  await expect(page.getByLabel('Título del evento')).toHaveValue('Taller de Pruebas Automatizadas');
  await page.getByLabel('Título del evento').fill('Taller de Pruebas E2E con Playwright');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Taller de Pruebas E2E con Playwright' })).toBeVisible();
  await expect(page.getByText('Los cambios se guardaron correctamente.')).toBeVisible();
});

test('E2E-08 · Eliminar un evento con confirmación', async ({ page }) => {
  await page.goto('/eventos');
  await page.getByRole('button', { name: 'Eliminar Taller de Pruebas E2E con Playwright' }).click();
  await expect(page.getByRole('dialog')).toContainText('no se puede deshacer');

  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('9 eventos encontrados')).toBeVisible();

  await page.getByRole('button', { name: 'Eliminar Taller de Pruebas E2E con Playwright' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByText('8 eventos encontrados')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Taller de Pruebas E2E con Playwright' })).toHaveCount(0);
});

test('E2E-09 · Diseño responsive: en móvil el menú se despliega y navega', async ({ browser }) => {
  const contexto = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await contexto.newPage();
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Participantes' })).toBeHidden();
  await page.getByRole('button', { name: 'Mostrar u ocultar el menú' }).click();
  await page.getByRole('link', { name: 'Participantes' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Participantes' })).toBeVisible();
  // Sin desplazamiento horizontal: la página cabe en el ancho del móvil.
  const desborda = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(desborda).toBe(false);
  await contexto.close();
});

test('E2E-10 · Ruta inexistente muestra la página 404', async ({ page }) => {
  await page.goto('/esta-ruta-no-existe');
  await expect(page.getByText('No encontramos esa página')).toBeVisible();
  await page.getByRole('link', { name: 'Ir al inicio' }).click();
  await expect(page.getByRole('heading', { name: /Conferencias, talleres y seminarios/ })).toBeVisible();
});
