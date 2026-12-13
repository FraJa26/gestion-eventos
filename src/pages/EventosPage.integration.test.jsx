import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { crearServidorSimulado } from '../test/servidorSimulado';
import { renderizarApp } from '../test/utils';

// Pruebas de INTEGRACIÓN: página + servicios + Axios + interceptores reales,
// contra un servidor REST simulado en memoria (ver src/test/servidorSimulado.js).
let api;
beforeEach(() => {
  api = crearServidorSimulado();
  api.instalar();
});
afterEach(() => api.restaurar());

describe('Listado de eventos', () => {
  it('carga y muestra los eventos con su ocupación', async () => {
    renderizarApp('/eventos');
    expect(screen.getByText('Cargando eventos…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Taller de React' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Conferencia de IA' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Seminario de Seguridad' })).toBeInTheDocument();
    expect(screen.getByText('1 de 2 inscritos')).toBeInTheDocument();
    expect(screen.getByText('3 eventos encontrados')).toBeInTheDocument();
  });

  it('pide los eventos ordenados por fecha a la API', async () => {
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de React' });
    const pedido = api.peticiones.find((p) => p.metodo === 'GET' && p.url === '/eventos');
    expect(pedido.params).toMatchObject({ _sort: 'fecha,hora', _order: 'asc,asc' });
  });

  it('busca eventos por texto enviando el parámetro q a la API', async () => {
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de React' });
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar eventos' }), 'seguridad');
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Taller de React' })).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Seminario de Seguridad' })).toBeInTheDocument();
    expect(screen.getByText('1 evento encontrado')).toBeInTheDocument();
    expect(api.peticiones.some((p) => p.params.q === 'seguridad')).toBe(true);
  });

  it('busca también por ponente o lugar', async () => {
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de React' });
    await userEvent.type(screen.getByRole('searchbox'), 'auditorio');
    expect(await screen.findByText('1 evento encontrado')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Conferencia de IA' })).toBeInTheDocument();
  });

  it('filtra por tipo de evento', async () => {
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de React' });
    await userEvent.selectOptions(screen.getByLabelText('Filtrar por tipo'), 'Conferencia');
    await waitFor(() => expect(screen.getByText('1 evento encontrado')).toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Conferencia de IA' })).toBeInTheDocument();
  });

  it('muestra un estado vacío útil cuando la búsqueda no da resultados', async () => {
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de React' });
    await userEvent.type(screen.getByRole('searchbox'), 'zzzz');
    expect(await screen.findByText('Ningún evento coincide con tu búsqueda')).toBeInTheDocument();
  });

  it('invita a crear el primer evento cuando no existe ninguno', async () => {
    api.restaurar();
    api = crearServidorSimulado({ eventos: [], participantes: [], inscripciones: [] });
    api.instalar();
    renderizarApp('/eventos');
    expect(await screen.findByText('Todavía no hay eventos')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Crear evento|Nuevo evento/ }).length).toBeGreaterThan(0);
  });
});

describe('Eliminar un evento', () => {
  it('pide confirmación, elimina el evento y sus inscripciones y avisa con un toast', async () => {
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de React' });
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Taller de React' }));

    const dialogo = screen.getByRole('dialog');
    expect(within(dialogo).getByText(/También se borrarán sus inscripciones/)).toBeInTheDocument();
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Taller de React' })).not.toBeInTheDocument());
    expect(screen.getByRole('status')).toHaveTextContent('Se eliminó el evento “Taller de React”.');
    expect(api.bd.eventos.map((e) => e.id)).toEqual([2, 3]);
    expect(api.bd.inscripciones.some((i) => i.eventoId === 1)).toBe(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('si se cancela, no se borra nada', async () => {
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de React' });
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Taller de React' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.bd.eventos).toHaveLength(3);
    expect(api.peticiones.some((p) => p.metodo === 'DELETE')).toBe(false);
  });

  it('muestra un aviso de error si la API falla al eliminar', async () => {
    api.fallar({ metodo: 'DELETE', coleccion: 'eventos', status: 500 });
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de React' });
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Taller de React' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor tuvo un problema/);
    expect(api.bd.eventos).toHaveLength(3);
  });
});

describe('Errores de red en el listado', () => {
  it('muestra el error del servidor y permite reintentar con éxito', async () => {
    api.fallar({ metodo: 'GET', coleccion: 'eventos', status: 500, veces: 1 });
    renderizarApp('/eventos');
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor tuvo un problema/);
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Taller de React' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('explica que no hay conexión cuando la API está apagada', async () => {
    api.fallar({ metodo: 'GET', coleccion: 'eventos', status: 0 });
    renderizarApp('/eventos');
    expect(await screen.findByRole('alert')).toHaveTextContent(/No hay conexión con el servidor/);
  });

  it('explica cuando el servidor demora demasiado', async () => {
    api.fallar({ metodo: 'GET', coleccion: 'eventos', status: 'timeout' });
    renderizarApp('/eventos');
    expect(await screen.findByRole('alert')).toHaveTextContent(/tardó demasiado/);
  });
});
