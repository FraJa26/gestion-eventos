import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { crearServidorSimulado } from '../test/servidorSimulado';
import { renderizarApp } from '../test/utils';

let api;
beforeEach(() => {
  api = crearServidorSimulado();
  api.instalar();
});
afterEach(() => api.restaurar());

describe('Participantes', () => {
  it('lista a los participantes con la cantidad de eventos en que están inscritos', async () => {
    renderizarApp('/participantes');
    expect(await screen.findByRole('heading', { name: 'Registrados (3)' })).toBeInTheDocument();
    const filaAna = screen.getByRole('row', { name: /Ana Torres/ });
    expect(within(filaAna).getByText('2')).toBeInTheDocument();
    const filaRosa = screen.getByRole('row', { name: /Rosa Vega/ });
    expect(within(filaRosa).getByText('0')).toBeInTheDocument();
  });

  it('registra un participante nuevo y lo muestra en la lista', async () => {
    renderizarApp('/participantes');
    await screen.findByRole('heading', { name: 'Registrados (3)' });
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'María Pérez');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'MARIA@ejemplo.edu.pe');
    await userEvent.selectOptions(screen.getByLabelText('Tipo de participante'), 'Docente');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));

    expect(await screen.findByRole('status')).toHaveTextContent('María Pérez se registró correctamente.');
    expect(await screen.findByRole('heading', { name: 'Registrados (4)' })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /María Pérez/ })).toBeInTheDocument();
    expect(api.bd.participantes.at(-1)).toMatchObject({ nombre: 'María Pérez', correo: 'maria@ejemplo.edu.pe', tipo: 'Docente' });
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('');
  });

  it('no permite repetir un correo y conserva lo escrito', async () => {
    renderizarApp('/participantes');
    await screen.findByRole('heading', { name: 'Registrados (3)' });
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Otra Ana');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@ejemplo.edu.pe');
    await userEvent.selectOptions(screen.getByLabelText('Tipo de participante'), 'Estudiante');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Ya hay un participante registrado con ese correo.');
    expect(api.bd.participantes).toHaveLength(3);
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('Otra Ana');
  });

  it('valida el formulario antes de llamar a la API', async () => {
    renderizarApp('/participantes');
    await screen.findByRole('heading', { name: 'Registrados (3)' });
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(api.peticiones.some((p) => p.metodo === 'POST')).toBe(false);
    expect(screen.getByText(/correo válido/)).toBeInTheDocument();
  });

  it('filtra la lista por nombre o correo y avisa cuando nadie coincide', async () => {
    renderizarApp('/participantes');
    await screen.findByRole('heading', { name: 'Registrados (3)' });
    await userEvent.type(screen.getByLabelText('Filtrar participantes'), 'rosa');
    expect(screen.getByRole('row', { name: /Rosa Vega/ })).toBeInTheDocument();
    expect(screen.queryByRole('row', { name: /Ana Torres/ })).not.toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('Filtrar participantes'));
    await userEvent.type(screen.getByLabelText('Filtrar participantes'), 'zzz');
    expect(screen.getByText('Nadie coincide con el filtro')).toBeInTheDocument();
  });

  it('muestra el error y permite reintentar si la API falla', async () => {
    api.fallar({ metodo: 'GET', coleccion: 'participantes', status: 500, veces: 1 });
    renderizarApp('/participantes');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Registrados (3)' })).toBeInTheDocument();
  });

  it('muestra un estado vacío si aún no hay participantes', async () => {
    api.restaurar();
    api = crearServidorSimulado({ eventos: [], participantes: [], inscripciones: [] });
    api.instalar();
    renderizarApp('/participantes');
    expect(await screen.findByText('Aún no hay participantes')).toBeInTheDocument();
  });
});

describe('Inicio', () => {
  it('muestra el resumen y los próximos eventos', async () => {
    renderizarApp('/');
    expect(await screen.findByRole('heading', { name: 'Próximos eventos' })).toBeInTheDocument();
    const resumen = screen.getByRole('region', { name: 'Resumen' });
    expect(within(resumen).getByText('Eventos').previousSibling).toHaveTextContent('3');
    expect(within(resumen).getByText('Participantes').previousSibling).toHaveTextContent('3');
    expect(within(resumen).getByText('Inscripciones').previousSibling).toHaveTextContent('2');
    expect(screen.getByRole('heading', { name: 'Taller de React' })).toBeInTheDocument();
  });

  it('solo muestra los tres primeros eventos próximos', async () => {
    api.bd.eventos.push({ ...api.bd.eventos[0], id: 4, titulo: 'Cuarto evento', fecha: '2099-12-01' });
    renderizarApp('/');
    await screen.findByRole('heading', { name: 'Próximos eventos' });
    expect(screen.queryByRole('heading', { name: 'Cuarto evento' })).not.toBeInTheDocument();
  });

  it('muestra un estado vacío cuando no hay eventos próximos', async () => {
    api.bd.eventos.forEach((e) => (e.fecha = '2001-01-01'));
    renderizarApp('/');
    expect(await screen.findByText('No hay eventos próximos')).toBeInTheDocument();
  });

  it('muestra un error con opción de reintentar', async () => {
    api.fallar({ metodo: 'GET', coleccion: 'eventos', status: 500, veces: 1 });
    renderizarApp('/');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Próximos eventos' })).toBeInTheDocument();
  });
});
