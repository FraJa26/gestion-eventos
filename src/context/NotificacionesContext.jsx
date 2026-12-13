import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Toasts from '../components/Toasts';

const NotificacionesContext = createContext(null);
let contador = 0;

// Estado global de avisos (toasts): cualquier pantalla puede mostrar un mensaje de éxito o error.
export function NotificacionesProvider({ children, duracion = 4000 }) {
  const [avisos, setAvisos] = useState([]);

  const cerrar = useCallback((id) => {
    setAvisos((actuales) => actuales.filter((a) => a.id !== id));
  }, []);

  const notificar = useCallback(
    (mensaje, tipo = 'success') => {
      const id = ++contador;
      setAvisos((actuales) => [...actuales, { id, mensaje, tipo }]);
      if (duracion > 0) setTimeout(() => cerrar(id), duracion);
    },
    [cerrar, duracion],
  );

  const valor = useMemo(() => ({ notificar }), [notificar]);

  return (
    <NotificacionesContext.Provider value={valor}>
      {children}
      <Toasts avisos={avisos} onCerrar={cerrar} />
    </NotificacionesContext.Provider>
  );
}

export function useNotificaciones() {
  const contexto = useContext(NotificacionesContext);
  if (!contexto) throw new Error('useNotificaciones debe usarse dentro de NotificacionesProvider');
  return contexto;
}
