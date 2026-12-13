import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { crearServidorSimulado } from '../test/servidorSimulado';
import { renderizarApp } from '../test/utils';

let api;
beforeEach(() => {
  api = crearServidorSimulado();
  api.instalar();
});
afterEach(() => api.restaurar());

async function completarFormulario(titulo = 'Taller de Docker para principiantes') {
  await userEvent.type(screen.getByLabelText('Título del evento'), titulo);
  await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'Taller');
  await userEvent.type(screen.getByLabelText('Fecha'), '2099-08-15');
  await userEvent.type(screen.getByLabelText('Hora de inicio'), '16:00');
  await userEvent.type(screen.getByLabelText('Cupo máximo'), '20');
  await userEvent.type(screen.getByLabelText('Lugar'), 'Laboratorio 4');
  await userEvent.type(screen.getByLabelText('Ponente o responsable'), 'Ing. Salas');
}

describe('Crear evento', () => {
  it('envía el evento a la API y muestra su detalle', async () => {
    renderizarApp('/eventos/nuevo');
    await completarFormulario();
    await userEvent.click(screen.getByRole('button', { name: 'Crear evento' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Taller de Docker para principiantes' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('El evento se creó correctamente.');

    const creado = api.bd.eventos.at(-1);
    expect(creado).toMatchObject({ id: 4, titulo: 'Taller de Docker para principiantes', tipo: 'Taller', cupo: 20, lugar: 'Laboratorio 4' });
    const post = api.peticiones.find((p) => p.metodo === 'POST' && p.url === '/eventos');
    expect(typeof post.cuerpo.cupo).toBe('number');
  });

  it('no llama a la API mientras el formulario tenga errores', async () => {
    renderizarApp('/eventos/nuevo');
    await userEvent.click(screen.getByRole('button', { name: 'Crear evento' }));
    expect(screen.getAllByText(/./, { selector: '.invalid-feedback' }).length).toBeGreaterThanOrEqual(6);
    expect(api.peticiones.some((p) => p.metodo === 'POST')).toBe(false);
  });

  it('rechaza una fecha pasada al crear', async () => {
    renderizarApp('/eventos/nuevo');
    await userEvent.type(screen.getByLabelText('Fecha'), '2001-01-01');
    await userEvent.tab();
    expect(await screen.findByText('La fecha no puede estar en el pasado.')).toBeInTheDocument();
  });

  it('limpia etiquetas HTML antes de guardar (sanitización)', async () => {
    renderizarApp('/eventos/nuevo');
    await completarFormulario('<b>Taller</b> de Seguridad');
    await userEvent.click(screen.getByRole('button', { name: 'Crear evento' }));
    await screen.findByRole('heading', { level: 1 });
    expect(api.bd.eventos.at(-1).titulo).toBe('bTaller/b de Seguridad');
  });

  it('muestra un aviso y conserva el formulario si la API falla', async () => {
    api.fallar({ metodo: 'POST', coleccion: 'eventos', status: 500 });
    renderizarApp('/eventos/nuevo');
    await completarFormulario();
    await userEvent.click(screen.getByRole('button', { name: 'Crear evento' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor tuvo un problema/);
    expect(screen.getByLabelText('Título del evento')).toHaveValue('Taller de Docker para principiantes');
    expect(screen.getByRole('button', { name: 'Crear evento' })).toBeEnabled();
  });

  it('Cancelar regresa al listado sin guardar', async () => {
    renderizarApp('/eventos/nuevo');
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Eventos' })).toBeInTheDocument();
    expect(api.bd.eventos).toHaveLength(3);
  });
});

describe('Editar evento', () => {
  it('carga los datos actuales, guarda los cambios con PUT y muestra el detalle actualizado', async () => {
    renderizarApp('/eventos/1/editar');
    const titulo = await screen.findByLabelText('Título del evento');
    await waitFor(() => expect(titulo).toHaveValue('Taller de React'));
    expect(screen.getByLabelText('Lugar')).toHaveValue('Laboratorio 1');

    await userEvent.clear(titulo);
    await userEvent.type(titulo, 'Taller de React avanzado');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Taller de React avanzado' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Los cambios se guardaron correctamente.');
    expect(api.bd.eventos[0]).toMatchObject({ id: 1, titulo: 'Taller de React avanzado', cupo: 2 });
    expect(api.peticiones.some((p) => p.metodo === 'PUT' && p.url === '/eventos/1')).toBe(true);
  });

  it('permite editar eventos cuya fecha ya pasó', async () => {
    api.bd.eventos[0].fecha = '2001-05-05';
    renderizarApp('/eventos/1/editar');
    await waitFor(() => expect(screen.getByLabelText('Título del evento')).toHaveValue('Taller de React'));
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Taller de React' })).toBeInTheDocument();
  });

  it('muestra un error claro si el evento a editar no existe', async () => {
    renderizarApp('/eventos/999/editar');
    expect(await screen.findByRole('alert')).toHaveTextContent(/No encontramos lo que buscabas/);
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });
});
