import { useEffect, useState } from 'react';

// Espera a que la persona deje de escribir antes de actualizar el valor (evita una petición por cada letra).
export function useDebounce(valor, retardo = 300) {
  const [valorRetardado, setValorRetardado] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setValorRetardado(valor), retardo);
    return () => clearTimeout(temporizador);
  }, [valor, retardo]);

  return valorRetardado;
}
