import { http } from './http';
import { eventosService } from './eventosService';
import { participantesService } from './participantesService';
import { contarPorEvento, inscripcionesService } from './inscripcionesService';

// Pruebas unitarias: aislamos los servicios reemplazando Axios por un "mock".
jest.mock('./http', () => ({
  http: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

beforeEach(() => jest.clearAllMocks());

describe('eventosService', () => {
  it('listar ordena por fecha y hora y no envía filtros vacíos', async () => {
    http.get.mockResolvedValue({ data: [{ id: 1 }] });
    const eventos = await eventosService.listar();
    expect(eventos).toEqual([{ id: 1 }]);
    expect(http.get).toHaveBeenCalledWith('/eventos', { params: { _sort: 'fecha,hora', _order: 'asc,asc' } });
  });

  it('listar envía la búsqueda (q) y el tipo cuando existen', async () => {
    http.get.mockResolvedValue({ data: [] });
    await eventosService.listar({ texto: '  react ', tipo: 'Taller' });
    expect(http.get.mock.calls[0][1].params).toMatchObject({ q: 'react', tipo: 'Taller' });
  });

  it('obtener pide un evento por id', async () => {
    http.get.mockResolvedValue({ data: { id: 7 } });
    expect(await eventosService.obtener(7)).toEqual({ id: 7 });
    expect(http.get).toHaveBeenCalledWith('/eventos/7');
  });

  it('crear hace POST con el cuerpo', async () => {
    http.post.mockResolvedValue({ data: { id: 9, titulo: 'Nuevo' } });
    const creado = await eventosService.crear({ titulo: 'Nuevo' });
    expect(http.post).toHaveBeenCalledWith('/eventos', { titulo: 'Nuevo' });
    expect(creado.id).toBe(9);
  });

  it('actualizar hace PUT sobre el id', async () => {
    http.put.mockResolvedValue({ data: { id: 2, titulo: 'Editado' } });
    await eventosService.actualizar(2, { titulo: 'Editado' });
    expect(http.put).toHaveBeenCalledWith('/eventos/2', { titulo: 'Editado' });
  });

  it('eliminar borra también las inscripciones dependientes', async () => {
    http.delete.mockResolvedValue({});
    await eventosService.eliminar(3);
    expect(http.delete).toHaveBeenCalledWith('/eventos/3', { params: { _dependent: 'inscripciones' } });
  });
});

describe('participantesService', () => {
  it('listar pide los participantes ordenados por nombre', async () => {
    http.get.mockResolvedValue({ data: [] });
    await participantesService.listar();
    expect(http.get).toHaveBeenCalledWith('/participantes', { params: { _sort: 'nombre', _order: 'asc' } });
  });

  it('registrar rechaza un correo repetido sin llamar a POST', async () => {
    http.get.mockResolvedValue({ data: [{ id: 1 }] });
    await expect(participantesService.registrar({ correo: 'ana@x.pe' })).rejects.toMatchObject({
      mensajeUsuario: expect.stringMatching(/mismo correo|ese correo/),
    });
    expect(http.post).not.toHaveBeenCalled();
  });

  it('registrar crea al participante cuando el correo es nuevo', async () => {
    http.get.mockResolvedValue({ data: [] });
    http.post.mockResolvedValue({ data: { id: 5, nombre: 'Nuevo' } });
    const creado = await participantesService.registrar({ nombre: 'Nuevo', correo: 'nuevo@x.pe' });
    expect(creado.id).toBe(5);
    expect(http.post).toHaveBeenCalledWith('/participantes', { nombre: 'Nuevo', correo: 'nuevo@x.pe' });
  });
});

describe('inscripcionesService', () => {
  const evento = { id: 1, cupo: 2 };

  const preparar = (inscritos) => {
    http.get.mockImplementation((url) =>
      Promise.resolve({ data: url.startsWith('/eventos') ? evento : inscritos }),
    );
  };

  it('porEvento trae los inscritos con los datos del participante', async () => {
    http.get.mockResolvedValue({ data: [] });
    await inscripcionesService.porEvento(4);
    expect(http.get).toHaveBeenCalledWith('/inscripciones', { params: { eventoId: 4, _expand: 'participante' } });
  });

  it('inscribe cuando hay cupo y la persona no estaba inscrita', async () => {
    preparar([{ id: 1, participanteId: 1 }]);
    http.post.mockResolvedValue({ data: { id: 2 } });
    await inscripcionesService.inscribir('1', '2');
    const [url, cuerpo] = http.post.mock.calls[0];
    expect(url).toBe('/inscripciones');
    expect(cuerpo).toMatchObject({ eventoId: 1, participanteId: 2 });
    expect(typeof cuerpo.fecha).toBe('string');
  });

  it('no permite inscribir dos veces a la misma persona', async () => {
    preparar([{ id: 1, participanteId: 1 }]);
    await expect(inscripcionesService.inscribir(1, 1)).rejects.toMatchObject({
      mensajeUsuario: expect.stringMatching(/ya está inscrita/),
    });
    expect(http.post).not.toHaveBeenCalled();
  });

  it('no inscribe cuando el cupo está completo', async () => {
    preparar([{ id: 1, participanteId: 1 }, { id: 2, participanteId: 2 }]);
    await expect(inscripcionesService.inscribir(1, 3)).rejects.toMatchObject({
      mensajeUsuario: expect.stringMatching(/cupos disponibles/),
    });
    expect(http.post).not.toHaveBeenCalled();
  });

  it('eliminar borra la inscripción por id', async () => {
    http.delete.mockResolvedValue({});
    await inscripcionesService.eliminar(8);
    expect(http.delete).toHaveBeenCalledWith('/inscripciones/8');
  });

  it('listar trae todas las inscripciones', async () => {
    http.get.mockResolvedValue({ data: [{ id: 1 }] });
    expect(await inscripcionesService.listar()).toEqual([{ id: 1 }]);
  });
});

describe('contarPorEvento', () => {
  it('agrupa las inscripciones por evento', () => {
    expect(contarPorEvento([{ eventoId: 1 }, { eventoId: 1 }, { eventoId: 2 }])).toEqual({ 1: 2, 2: 1 });
  });
  it('devuelve un objeto vacío sin inscripciones', () => {
    expect(contarPorEvento([])).toEqual({});
  });
});
