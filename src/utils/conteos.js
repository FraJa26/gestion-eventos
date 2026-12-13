// Cuenta en cuántos eventos está inscrito cada participante: { idParticipante: cantidad }.
export function contarPorParticipante(inscripciones) {
  return inscripciones.reduce((conteo, { participanteId }) => {
    conteo[participanteId] = (conteo[participanteId] || 0) + 1;
    return conteo;
  }, {});
}
