import { http } from './http';

// Capa de servicios: los componentes nunca llaman a Axios directamente.
export const eventosService = {
  async listar({ texto = '', tipo = '' } = {}) {
    const params = { _sort: 'fecha,hora', _order: 'asc,asc' };
    if (texto.trim()) params.q = texto.trim();
    if (tipo) params.tipo = tipo;
    const { data } = await http.get('/eventos', { params });
    return data;
  },

  async obtener(id) {
    const { data } = await http.get(`/eventos/${id}`);
    return data;
  },

  async crear(evento) {
    const { data } = await http.post('/eventos', evento);
    return data;
  },

  async actualizar(id, evento) {
    const { data } = await http.put(`/eventos/${id}`, evento);
    return data;
  },

  // Al borrar un evento también se borran sus inscripciones (así no quedan huérfanas).
  async eliminar(id) {
    await http.delete(`/eventos/${id}`, { params: { _dependent: 'inscripciones' } });
  },
};
