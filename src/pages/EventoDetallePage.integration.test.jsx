import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { crearServidorSimulado } from '../test/servidorSimulado';
import { renderizarApp } from '../test/utils';

let api;
beforeEach(() => {
  api = crearServidorSimulado();
  api.instalar();
});
afterEach(() => api.restaurar());

describe('Detalle del evento', () => {
  it('muestra los datos del evento y la lista de inscritos con su información', async () => {
    renderizarApp('/eventos/1');
    expect(await screen.findByRole('heading', { level: 1, name: 'Taller de React' })).toBeInTheDocument();
    expect(screen.getByText('Laboratorio 1')).toBeInTheDocument();
    expect(screen.getByText('Ing. Prueba')).toBeInTheDocument();
    expect(screen.getByText(/1 de 2/)).toBeInTheDocument();
    const tabla = screen.getByRole('table');
    expect(within(tabla).getAllByText('Ana Torres').length).toBeGreaterThan(0);
    expect(within(tabla).getAllByText('ana@ejemplo.edu.pe').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Inscritos (1)' })).toBeInTheDocument();
  });

  it('actualiza el título de la pestaña con el nombre del evento', async () => {
    renderizarApp('/eventos/1');
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    await waitFor(() => expect(document.title).toBe('Taller de React · EventosU'));
  });

  it('muestra un estado vacío si el evento no tiene inscritos', async () => {
    renderizarApp('/eventos/3');
    expect(await screen.findByText('Aún no hay inscritos')).toBeInTheDocument();
  });

  it('muestra un error claro y un enlace de regreso si el evento no existe (404)', async () => {
    renderizarApp('/eventos/999');
    expect(await screen.findByRole('alert')).toHaveTextContent(/No encontramos lo que buscabas/);
    expect(screen.getByRole('link', { name: /Volver a los eventos/ })).toHaveAttribute('href', '/eventos');
  });
});

describe('Inscribir participantes', () => {
  it('solo ofrece a las personas que aún no están inscritas', async () => {
    renderizarApp('/eventos/1');
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    const opciones = within(screen.getByLabelText('Participante')).getAllByRole('option').map((o) => o.textContent);
    expect(opciones).toEqual(['Selecciona…', 'Luis Ramírez (Estudiante)', 'Rosa Vega (Docente)']);
  });

  it('el botón Inscribir está deshabilitado hasta elegir a alguien', async () => {
    renderizarApp('/eventos/1');
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    expect(screen.getByRole('button', { name: 'Inscribir' })).toBeDisabled();
  });

  it('inscribe a un participante, avisa y actualiza la tabla y el cupo', async () => {
    renderizarApp('/eventos/1');
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    await userEvent.selectOptions(screen.getByLabelText('Participante'), 'Luis Ramírez (Estudiante)');
    await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));

    expect(await screen.findByRole('status')).toHaveTextContent('La inscripción se registró correctamente.');
    expect(await screen.findByRole('heading', { name: 'Inscritos (2)' })).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getAllByText('Luis Ramírez').length).toBeGreaterThan(0);
    expect(api.bd.inscripciones.filter((i) => i.eventoId === 1)).toHaveLength(2);
  });

  it('cuando se llena el cupo, bloquea nuevas inscripciones', async () => {
    renderizarApp('/eventos/1'); // cupo 2, ya hay 1
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    await userEvent.selectOptions(screen.getByLabelText('Participante'), 'Luis Ramírez (Estudiante)');
    await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
    expect(await screen.findByText('Este evento llegó a su cupo máximo.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Participante')).not.toBeInTheDocument();
  });

  it('la regla de negocio rechaza una inscripción duplicada aunque la pantalla estuviera desactualizada', async () => {
    renderizarApp('/eventos/1');
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    // Otra persona inscribe a Luis mientras esta pantalla seguía abierta:
    api.bd.inscripciones.push({ id: 99, eventoId: 1, participanteId: 2, fecha: '2026-12-10T10:00:00.000Z' });
    await userEvent.selectOptions(screen.getByLabelText('Participante'), 'Luis Ramírez (Estudiante)');
    await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Esta persona ya está inscrita en el evento.');
    expect(api.bd.inscripciones.filter((i) => i.participanteId === 2)).toHaveLength(1);
  });

  it('avisa si la API falla al inscribir', async () => {
    api.fallar({ metodo: 'POST', coleccion: 'inscripciones', status: 500 });
    renderizarApp('/eventos/1');
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    await userEvent.selectOptions(screen.getByLabelText('Participante'), 'Rosa Vega (Docente)');
    await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor tuvo un problema/);
  });

  it('sugiere registrar a alguien cuando todos los participantes ya están inscritos', async () => {
    api.bd.inscripciones.push({ id: 50, eventoId: 2, participanteId: 2, fecha: 'x' }, { id: 51, eventoId: 2, participanteId: 3, fecha: 'x' });
    renderizarApp('/eventos/2');
    expect(await screen.findByText(/Todos los participantes registrados ya están inscritos/)).toBeInTheDocument();
  });
});

describe('Quitar inscripciones y eliminar el evento', () => {
  it('quita una inscripción después de confirmar', async () => {
    renderizarApp('/eventos/1');
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    await userEvent.click(screen.getByRole('button', { name: 'Quitar inscripción de Ana Torres' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('¿Quitar a Ana Torres de este evento?');
    await userEvent.click(screen.getByRole('button', { name: 'Quitar' }));
    expect(await screen.findByText('Aún no hay inscritos')).toBeInTheDocument();
    expect(api.bd.inscripciones.some((i) => i.eventoId === 1)).toBe(false);
  });

  it('elimina el evento desde el detalle y vuelve al listado', async () => {
    renderizarApp('/eventos/3');
    await screen.findByRole('heading', { level: 1, name: 'Seminario de Seguridad' });
    await userEvent.click(screen.getByRole('button', { name: /Eliminar/ }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Eventos' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Seminario de Seguridad' })).not.toBeInTheDocument();
    expect(api.bd.eventos.map((e) => e.id)).toEqual([1, 2]);
  });

  it('avisa si falla al quitar una inscripción y no la borra', async () => {
    api.fallar({ metodo: 'DELETE', coleccion: 'inscripciones', status: 500 });
    renderizarApp('/eventos/1');
    await screen.findByRole('heading', { level: 1, name: 'Taller de React' });
    await userEvent.click(screen.getByRole('button', { name: 'Quitar inscripción de Ana Torres' }));
    await userEvent.click(screen.getByRole('button', { name: 'Quitar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor tuvo un problema/);
    expect(api.bd.inscripciones.some((i) => i.eventoId === 1)).toBe(true);
  });

  it('avisa si falla al eliminar el evento y permanece en el detalle', async () => {
    api.fallar({ metodo: 'DELETE', coleccion: 'eventos', status: 500 });
    renderizarApp('/eventos/3');
    await screen.findByRole('heading', { level: 1, name: 'Seminario de Seguridad' });
    await userEvent.click(screen.getByRole('button', { name: /Eliminar/ }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor tuvo un problema/);
    expect(screen.getByRole('heading', { level: 1, name: 'Seminario de Seguridad' })).toBeInTheDocument();
  });

  it('cancelar el cuadro de eliminar evento no borra nada', async () => {
    renderizarApp('/eventos/3');
    await screen.findByRole('heading', { level: 1, name: 'Seminario de Seguridad' });
    await userEvent.click(screen.getByRole('button', { name: /Eliminar/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.bd.eventos).toHaveLength(3);
  });
});
