import { useCallback, useEffect, useRef, useState } from 'react';
import { getMensajeError } from '../api/http';

// Hook genérico para cargar datos: maneja carga, error y recarga manual.
// Mientras recarga conserva los datos anteriores para que la pantalla no "parpadee".
export function useAsync(funcion, dependencias = []) {
  const [estado, setEstado] = useState({ data: null, loading: true, error: null });
  const [version, setVersion] = useState(0);
  const funcionRef = useRef(funcion);
  funcionRef.current = funcion;

  useEffect(() => {
    let cancelado = false;
    setEstado((anterior) => ({ ...anterior, loading: true, error: null }));

    funcionRef
      .current()
      .then((data) => {
        if (!cancelado) setEstado({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelado) {
          setEstado({ data: null, loading: false, error: error.mensajeUsuario || getMensajeError(error) });
        }
      });

    // Si el componente se desmonta o cambian los filtros, ignoramos la respuesta vieja.
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { ...estado, recargar };
}
