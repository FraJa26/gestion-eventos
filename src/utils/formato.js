// Convierte '2027-01-12' en algo legible como 'mar, 12 ene 2027'.
export function formatearFecha(fecha) {
  if (!fecha) return '';
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const f = new Date(anio, mes - 1, dia);
  return f
    .toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    .replace(/\./g, '');
}

export function formatearFechaHora(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Calcula cuántos lugares quedan y qué porcentaje del cupo está ocupado.
export function calcularOcupacion(inscritos, cupo) {
  const total = Math.max(Number(cupo) || 0, 0);
  const ocupados = Math.max(Number(inscritos) || 0, 0);
  const disponibles = Math.max(total - ocupados, 0);
  const porcentaje = total === 0 ? 100 : Math.min(Math.round((ocupados / total) * 100), 100);
  return { ocupados, disponibles, porcentaje, lleno: disponibles === 0 };
}

export function claseTipo(tipo) {
  return `tipo-${String(tipo || '').toLowerCase()}`;
}
