import { AxiosError } from 'axios';
import { http } from '../api/http';

// Servidor REST simulado en memoria para las pruebas de integración.
// Se conecta como "adaptador" de Axios: la app usa Axios, interceptores y servicios REALES,
// pero en lugar de salir a la red, la petición se resuelve contra estos datos.
// Imita las rutas de json-server: filtros, ?q=, _expand, _sort y _dependent.

export const DATOS_BASE = {
  eventos: [
    { id: 1, titulo: 'Taller de React', tipo: 'Taller', fecha: '2099-03-10', hora: '15:00', lugar: 'Laboratorio 1', cupo: 2, ponente: 'Ing. Prueba', descripcion: 'Componentes y estado.' },
    { id: 2, titulo: 'Conferencia de IA', tipo: 'Conferencia', fecha: '2099-04-01', hora: '18:00', lugar: 'Auditorio', cupo: 100, ponente: 'Dra. Lopez', descripcion: '' },
    { id: 3, titulo: 'Seminario de Seguridad', tipo: 'Seminario', fecha: '2099-05-20', hora: '10:00', lugar: 'Aula Magna', cupo: 50, ponente: 'Mg. Vega', descripcion: 'SQL injection y XSS.' },
  ],
  participantes: [
    { id: 1, nombre: 'Ana Torres', correo: 'ana@ejemplo.edu.pe', tipo: 'Estudiante' },
    { id: 2, nombre: 'Luis Ramírez', correo: 'luis@ejemplo.edu.pe', tipo: 'Estudiante' },
    { id: 3, nombre: 'Rosa Vega', correo: 'rosa@ejemplo.edu.pe', tipo: 'Docente' },
  ],
  inscripciones: [
    { id: 1, eventoId: 1, participanteId: 1, fecha: '2026-12-01T10:00:00.000Z' },
    { id: 2, eventoId: 2, participanteId: 1, fecha: '2026-12-02T10:00:00.000Z' },
  ],
};

const clonar = (x) => JSON.parse(JSON.stringify(x));

export function crearServidorSimulado(datos = DATOS_BASE) {
  const bd = clonar(datos);
  const peticiones = [];
  const fallas = [];
  const adaptadorOriginal = http.defaults.adapter;

  const respuesta = (config, status, data) => ({ data, status, statusText: String(status), headers: {}, config, request: {} });

  const rechazar = (config, status) => {
    const codigo = status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST';
    throw new AxiosError(`Request failed with status code ${status}`, codigo, config, {}, respuesta(config, status, {}));
  };

  async function adaptador(config) {
    const metodo = config.method.toUpperCase();
    const [coleccion, idTexto] = config.url.replace(/^\//, '').split('/');
    const params = config.params || {};
    const cuerpo = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    peticiones.push({ metodo, url: config.url, params, cuerpo, headers: config.headers });

    const falla = fallas.find((f) => f.metodo === metodo && f.coleccion === coleccion && f.veces > 0);
    if (falla) {
      falla.veces -= 1;
      if (falla.status === 0) throw new AxiosError('Network Error', 'ERR_NETWORK', config, {});
      if (falla.status === 'timeout') throw new AxiosError('timeout', 'ECONNABORTED', config, {});
      rechazar(config, falla.status);
    }

    const tabla = bd[coleccion];
    if (!tabla) rechazar(config, 404);

    if (metodo === 'GET' && idTexto === undefined) {
      let lista = tabla.filter((item) =>
        Object.entries(params)
          .filter(([clave]) => !clave.startsWith('_') && clave !== 'q')
          .every(([clave, valor]) => String(item[clave]) === String(valor)),
      );
      if (params.q) {
        const q = String(params.q).toLowerCase();
        lista = lista.filter((item) => Object.values(item).some((v) => String(v).toLowerCase().includes(q)));
      }
      if (params._sort) {
        const campos = String(params._sort).split(',');
        lista = [...lista].sort((a, b) => {
          for (const campo of campos) {
            if (a[campo] < b[campo]) return -1;
            if (a[campo] > b[campo]) return 1;
          }
          return 0;
        });
      }
      if (params._expand) {
        const destino = `${params._expand}s`;
        lista = lista.map((item) => ({
          ...item,
          [params._expand]: bd[destino].find((x) => x.id === item[`${params._expand}Id`]),
        }));
      }
      return respuesta(config, 200, clonar(lista));
    }

    const id = Number(idTexto);
    const indice = tabla.findIndex((item) => item.id === id);

    if (metodo === 'GET') {
      if (indice < 0) rechazar(config, 404);
      return respuesta(config, 200, clonar(tabla[indice]));
    }
    if (metodo === 'POST') {
      const nuevo = { ...cuerpo, id: tabla.reduce((max, i) => Math.max(max, i.id), 0) + 1 };
      tabla.push(nuevo);
      return respuesta(config, 201, clonar(nuevo));
    }
    if (metodo === 'PUT' || metodo === 'PATCH') {
      if (indice < 0) rechazar(config, 404);
      tabla[indice] = metodo === 'PUT' ? { ...cuerpo, id } : { ...tabla[indice], ...cuerpo, id };
      return respuesta(config, 200, clonar(tabla[indice]));
    }
    if (metodo === 'DELETE') {
      if (indice < 0) rechazar(config, 404);
      tabla.splice(indice, 1);
      if (params._dependent) {
        const clave = `${coleccion.slice(0, -1)}Id`;
        bd[params._dependent] = bd[params._dependent].filter((d) => d[clave] !== id);
      }
      return respuesta(config, 200, {});
    }
    return rechazar(config, 405);
  }

  return {
    bd,
    peticiones,
    instalar() {
      http.defaults.adapter = adaptador;
    },
    restaurar() {
      http.defaults.adapter = adaptadorOriginal;
    },
    // Programa un fallo: status 0 = sin conexión, 'timeout' = demora, o un código HTTP (500, 404...).
    fallar({ metodo = 'GET', coleccion, status = 500, veces = Infinity }) {
      fallas.push({ metodo, coleccion, status, veces });
    },
    limpiarFallos() {
      fallas.length = 0;
    },
  };
}
