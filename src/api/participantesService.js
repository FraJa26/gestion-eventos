import { http } from './http';

export const participantesService = {
  async listar() {
    const { data } = await http.get('/participantes', { params: { _sort: 'nombre', _order: 'asc' } });
    return data;
  },

  async buscarPorCorreo(correo) {
    const { data } = await http.get('/participantes', { params: { correo } });
    return data;
  },

  // Regla de negocio: no pueden existir dos participantes con el mismo correo.
  async registrar(participante) {
    const existentes = await this.buscarPorCorreo(participante.correo);
    if (existentes.length > 0) {
      const error = new Error('Ya hay un participante registrado con ese correo.');
      error.mensajeUsuario = error.message;
      throw error;
    }
    const { data } = await http.post('/participantes', participante);
    return data;
  },
};
