import { LIMITES, TIPOS_EVENTO, TIPOS_PARTICIPANTE } from '../config';

export const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Limpia el texto: quita < y > (evita meter etiquetas HTML) y espacios de más.
export function sanitizar(texto) {
  return String(texto ?? '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function esCorreoValido(correo) {
  return REGEX_CORREO.test(String(correo ?? '').trim());
}

export function fechaDeHoy() {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

// Devuelve un objeto { campo: 'mensaje' } solo con los campos que tienen error.
export function validarEvento(datos, { permitirPasado = false } = {}) {
  const errores = {};
  const titulo = sanitizar(datos.titulo);
  const lugar = sanitizar(datos.lugar);
  const ponente = sanitizar(datos.ponente);
  const descripcion = sanitizar(datos.descripcion);
  const cupo = Number(datos.cupo);

  if (titulo.length < LIMITES.tituloMin) {
    errores.titulo = `El título debe tener al menos ${LIMITES.tituloMin} caracteres.`;
  } else if (titulo.length > LIMITES.tituloMax) {
    errores.titulo = `El título no puede pasar de ${LIMITES.tituloMax} caracteres.`;
  }
  if (!TIPOS_EVENTO.includes(datos.tipo)) errores.tipo = 'Elige el tipo de evento.';

  if (!datos.fecha) {
    errores.fecha = 'Indica la fecha del evento.';
  } else if (!permitirPasado && datos.fecha < fechaDeHoy()) {
    errores.fecha = 'La fecha no puede estar en el pasado.';
  }
  if (!datos.hora) errores.hora = 'Indica la hora de inicio.';
  if (!lugar) errores.lugar = 'Indica dónde se realizará.';
  if (!ponente) errores.ponente = 'Indica quién lo dictará.';

  if (!Number.isInteger(cupo) || cupo < 1) {
    errores.cupo = 'El cupo debe ser un número entero mayor que 0.';
  } else if (cupo > LIMITES.cupoMax) {
    errores.cupo = `El cupo máximo es ${LIMITES.cupoMax}.`;
  }
  if (descripcion.length > LIMITES.descripcionMax) {
    errores.descripcion = `La descripción no puede pasar de ${LIMITES.descripcionMax} caracteres.`;
  }
  return errores;
}

export function validarParticipante(datos) {
  const errores = {};
  const nombre = sanitizar(datos.nombre);

  if (nombre.length < 3) errores.nombre = 'Escribe el nombre completo (mínimo 3 caracteres).';
  if (!datos.correo || !esCorreoValido(datos.correo)) errores.correo = 'Escribe un correo válido, por ejemplo nombre@dominio.pe.';
  if (!TIPOS_PARTICIPANTE.includes(datos.tipo)) errores.tipo = 'Indica si es estudiante o docente.';
  return errores;
}

// Prepara los datos ya limpios y con los tipos correctos antes de enviarlos a la API.
export function limpiarEvento(datos) {
  return {
    titulo: sanitizar(datos.titulo),
    tipo: datos.tipo,
    fecha: datos.fecha,
    hora: datos.hora,
    lugar: sanitizar(datos.lugar),
    cupo: Number(datos.cupo),
    ponente: sanitizar(datos.ponente),
    descripcion: sanitizar(datos.descripcion),
  };
}

export function limpiarParticipante(datos) {
  return {
    nombre: sanitizar(datos.nombre),
    correo: String(datos.correo).trim().toLowerCase(),
    tipo: datos.tipo,
  };
}
