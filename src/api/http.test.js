import { AxiosError } from 'axios';
import { getMensajeError, http } from './http';

const conRespuesta = (status) => ({ response: { status } });

describe('getMensajeError', () => {
  it.each([
    [404, /No encontramos/],
    [400, /no son válidos/],
    [422, /no son válidos/],
    [401, /permiso/],
    [403, /permiso/],
    [500, /servidor tuvo un problema/],
    [503, /servidor tuvo un problema/],
    [418, /código 418/],
  ])('traduce el estado HTTP %i a un mensaje entendible', (status, esperado) => {
    expect(getMensajeError(conRespuesta(status))).toMatch(esperado);
  });

  it('avisa cuando el servidor tarda demasiado', () => {
    expect(getMensajeError({ code: 'ECONNABORTED' })).toMatch(/tardó demasiado/);
  });

  it('avisa cuando no hay conexión con la API', () => {
    expect(getMensajeError({ request: {} })).toMatch(/No hay conexión/);
  });

  it('usa el mensaje del error o uno genérico', () => {
    expect(getMensajeError(new Error('algo falló'))).toBe('algo falló');
    expect(getMensajeError(undefined)).toMatch(/inesperado/);
  });
});

describe('interceptores de Axios', () => {
  const adaptadorOriginal = http.defaults.adapter;
  afterEach(() => {
    http.defaults.adapter = adaptadorOriginal;
    sessionStorage.clear();
  });

  it('agrega el token JWT a la cabecera cuando existe en la sesión', async () => {
    let cabeceras;
    http.defaults.adapter = async (config) => {
      cabeceras = config.headers;
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
    };
    sessionStorage.setItem('token', 'abc123');
    await http.get('/eventos');
    expect(cabeceras.Authorization).toBe('Bearer abc123');
  });

  it('no envía Authorization si no hay token', async () => {
    let cabeceras;
    http.defaults.adapter = async (config) => {
      cabeceras = config.headers;
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
    };
    await http.get('/eventos');
    expect(cabeceras.Authorization).toBeUndefined();
  });

  it('deja un mensaje amigable en error.mensajeUsuario cuando la API falla', async () => {
    http.defaults.adapter = async (config) => {
      throw new AxiosError('fallo', 'ERR_BAD_RESPONSE', config, {}, { status: 500, data: {}, headers: {}, config });
    };
    await expect(http.get('/eventos')).rejects.toMatchObject({ mensajeUsuario: expect.stringMatching(/servidor/) });
  });
});
