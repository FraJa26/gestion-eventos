import axios from 'axios';
import { API_URL } from '../config';

// Una única instancia de Axios para toda la app: misma URL base, mismo timeout.
export const http = axios.create({
  baseURL: API_URL,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

// Convierte cualquier error técnico en un mensaje que una persona sí entienda.
export function getMensajeError(error) {
  if (error?.response) {
    const { status } = error.response;
    if (status === 404) return 'No encontramos lo que buscabas. Puede que ya no exista.';
    if (status === 400 || status === 422) return 'Los datos enviados no son válidos. Revísalos e inténtalo otra vez.';
    if (status === 401 || status === 403) return 'No tienes permiso para realizar esta acción.';
    if (status >= 500) return 'El servidor tuvo un problema. Intenta de nuevo en unos minutos.';
    return `No se pudo completar la operación (código ${status}).`;
  }
  if (error?.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder. Intenta nuevamente.';
  if (error?.request) return 'No hay conexión con el servidor. Verifica que la API esté encendida.';
  return error?.message || 'Ocurrió un error inesperado.';
}

// Interceptor de petición: si hubiera un token de sesión (JWT), se agrega solo.
http.interceptors.request.use((config) => {
  const token = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de respuesta: deja el mensaje amigable listo en error.mensajeUsuario.
http.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    error.mensajeUsuario = getMensajeError(error);
    return Promise.reject(error);
  },
);
