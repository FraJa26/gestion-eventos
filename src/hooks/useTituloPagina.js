import { useEffect } from 'react';

// Cambia el título de la pestaña según la pantalla (ayuda a la orientación y a la accesibilidad).
export function useTituloPagina(titulo) {
  useEffect(() => {
    document.title = titulo ? `${titulo} · EventosU` : 'EventosU';
  }, [titulo]);
}
