// Configuración central: así evitamos "números mágicos" repartidos por el código.
export const API_URL = process.env.VITE_API_URL || 'http://localhost:3001';

export const TIPOS_EVENTO = ['Conferencia', 'Taller', 'Seminario'];
export const TIPOS_PARTICIPANTE = ['Estudiante', 'Docente'];

export const LIMITES = {
  tituloMin: 5,
  tituloMax: 100,
  descripcionMax: 300,
  cupoMax: 1000,
};
