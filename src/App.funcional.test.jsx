import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { crearServidorSimulado } from './test/servidorSimulado';
import { renderizarApp } from './test/utils';

// El menú principal (y no el "migas de pan") es el que usa la persona para cambiar de sección.
const menu = () => within(screen.getByRole('navigation', { name: 'Navegación principal' }));

// Pruebas FUNCIONALES: recorren la aplicación completa como lo haría una persona,
// navegando con los enlaces y botones reales (sin llamar a funciones internas).
let api;
beforeEach(() => {
  api = crearServidorSimulado({ eventos: [], participantes: [], inscripciones: [] });
  api.instalar();
});
afterEach(() => api.restaurar());

describe('Flujo completo: de cero a una inscripción', () => {
  it('CF-01: crear evento → registrar participante → inscribirlo → verlo en inscritos', async () => {
    renderizarApp('/');

    // 1. Desde el inicio no hay eventos; la persona crea el primero.
    expect(await screen.findByText('No hay eventos próximos')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('link', { name: 'Crear evento' })[0]);

    await userEvent.type(await screen.findByLabelText('Título del evento'), 'Seminario de Ingeniería de Software');
    await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'Seminario');
    await userEvent.type(screen.getByLabelText('Fecha'), '2099-06-01');
    await userEvent.type(screen.getByLabelText('Hora de inicio'), '09:00');
    await userEvent.type(screen.getByLabelText('Cupo máximo'), '1');
    await userEvent.type(screen.getByLabelText('Lugar'), 'Aula 201');
    await userEvent.type(screen.getByLabelText('Ponente o responsable'), 'Dr. Mendoza');
    await userEvent.click(screen.getByRole('button', { name: 'Crear evento' }));

    // 2. Ve el detalle: todavía no hay quien inscribir, así que va a registrar a alguien.
    expect(await screen.findByRole('heading', { level: 1, name: 'Seminario de Ingeniería de Software' })).toBeInTheDocument();
    expect(screen.getByText(/Todos los participantes registrados ya están inscritos/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Registrar a alguien nuevo' }));

    await userEvent.type(await screen.findByLabelText('Nombre completo'), 'Carla Huamán');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'carla@ejemplo.edu.pe');
    await userEvent.selectOptions(screen.getByLabelText('Tipo de participante'), 'Estudiante');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(await screen.findByRole('row', { name: /Carla Huamán/ })).toBeInTheDocument();

    // 3. Vuelve al evento por el menú y la inscribe.
    await userEvent.click(menu().getByRole('link', { name: 'Eventos' }));
    await userEvent.click(await screen.findByRole('link', { name: 'Ver detalle' }));
    await userEvent.selectOptions(await screen.findByLabelText('Participante'), 'Carla Huamán (Estudiante)');
    await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));

    // 4. Verifica el resultado: aparece en la tabla y el cupo (1) queda completo.
    expect(await screen.findByRole('heading', { name: 'Inscritos (1)' })).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getAllByText('Carla Huamán').length).toBeGreaterThan(0);
    expect(await screen.findByText('Este evento llegó a su cupo máximo.')).toBeInTheDocument();
    expect(api.bd.inscripciones).toHaveLength(1);
  });

  it('CF-02: editar un evento y comprobar el cambio en el listado', async () => {
    api.bd.eventos.push({ id: 1, titulo: 'Charla de bienvenida', tipo: 'Conferencia', fecha: '2099-02-02', hora: '10:00', lugar: 'Auditorio', cupo: 50, ponente: 'Rectorado', descripcion: '' });
    renderizarApp('/eventos');
    await userEvent.click(await screen.findByRole('link', { name: 'Editar Charla de bienvenida' }));
    const titulo = await screen.findByLabelText('Título del evento');
    await userEvent.clear(titulo);
    await userEvent.type(titulo, 'Charla de bienvenida 2099');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Charla de bienvenida 2099' })).toBeInTheDocument();

    await userEvent.click(menu().getByRole('link', { name: 'Eventos' }));
    expect(await screen.findByRole('heading', { name: 'Charla de bienvenida 2099' })).toBeInTheDocument();
  });

  it('CF-03: buscar un evento, abrirlo y eliminarlo desde el listado', async () => {
    api.bd.eventos.push(
      { id: 1, titulo: 'Taller de Python', tipo: 'Taller', fecha: '2099-02-02', hora: '10:00', lugar: 'Lab 1', cupo: 20, ponente: 'Ing. A', descripcion: '' },
      { id: 2, titulo: 'Taller de Java', tipo: 'Taller', fecha: '2099-02-03', hora: '10:00', lugar: 'Lab 2', cupo: 20, ponente: 'Ing. B', descripcion: '' },
    );
    renderizarApp('/eventos');
    await screen.findByRole('heading', { name: 'Taller de Python' });
    await userEvent.type(screen.getByRole('searchbox'), 'java');
    expect(await screen.findByText('1 evento encontrado')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Taller de Java' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByText('Ningún evento coincide con tu búsqueda')).toBeInTheDocument();
    expect(api.bd.eventos.map((e) => e.titulo)).toEqual(['Taller de Python']);
  });
});

describe('Navegación y accesibilidad básica', () => {
  it('CF-04: el menú lleva a cada sección y actualiza el título de la pestaña', async () => {
    renderizarApp('/');
    await screen.findByRole('heading', { name: /Conferencias, talleres y seminarios/ });
    await userEvent.click(screen.getByRole('link', { name: 'Participantes' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Participantes' })).toBeInTheDocument();
    expect(document.title).toBe('Participantes · EventosU');
    await userEvent.click(screen.getByRole('link', { name: 'Eventos' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Eventos' })).toBeInTheDocument();
    expect(document.title).toBe('Eventos · EventosU');
  });

  it('CF-05: una ruta inexistente muestra la página 404 con salida al inicio', async () => {
    renderizarApp('/ruta-que-no-existe');
    expect(await screen.findByText('No encontramos esa página')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Ir al inicio' }));
    expect(await screen.findByRole('heading', { name: /Conferencias, talleres y seminarios/ })).toBeInTheDocument();
  });

  it('CF-06: incluye enlace para saltar al contenido y una región principal', async () => {
    renderizarApp('/');
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#contenido');
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument();
    await screen.findByText('No hay eventos próximos');
  });
});
