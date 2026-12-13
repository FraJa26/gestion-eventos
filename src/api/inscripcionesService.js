import { http } from './http';

function errorDeNegocio(mensaje) {
  const error = new Error(mensaje);
  error.mensajeUsuario = mensaje;
  return error;
}

export const inscripcionesService = {
  async listar() {
    const { data } = await http.get('/inscripciones');
    return data;
  },

  // Trae los inscritos de un evento junto con los datos de cada participante.
  async porEvento(eventoId) {
    const { data } = await http.get('/inscripciones', {
      params: { eventoId, _expand: 'participante' },
    });
    return data;
  },

  // Inscribe validando las dos reglas del negocio: no duplicar y respetar el cupo.
  async inscribir(eventoId, participanteId) {
    const [{ data: evento }, { data: inscritos }] = await Promise.all([
      http.get(`/eventos/${eventoId}`),
      http.get('/inscripciones', { params: { eventoId } }),
    ]);

    if (inscritos.some((i) => Number(i.participanteId) === Number(participanteId))) {
      throw errorDeNegocio('Esta persona ya está inscrita en el evento.');
    }
    if (inscritos.length >= evento.cupo) {
      throw errorDeNegocio('El evento ya no tiene cupos disponibles.');
    }

    const { data } = await http.post('/inscripciones', {
      eventoId: Number(eventoId),
      participanteId: Number(participanteId),
      fecha: new Date().toISOString(),
    });
    return data;
  },

  async eliminar(id) {
    await http.delete(`/inscripciones/${id}`);
  },
};

// Convierte la lista de inscripciones en { idEvento: cantidad } para pintar el cupo.
export function contarPorEvento(inscripciones) {
  return inscripciones.reduce((conteo, { eventoId }) => {
    conteo[eventoId] = (conteo[eventoId] || 0) + 1;
    return conteo;
  }, {});
}
