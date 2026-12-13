import { act, renderHook, waitFor } from '@testing-library/react';
import { useAsync } from './useAsync';
import { useDebounce } from './useDebounce';
import { useTituloPagina } from './useTituloPagina';

describe('useAsync', () => {
  it('empieza cargando y luego entrega los datos', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.resolve([1, 2, 3])));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual([1, 2, 3]);
    expect(result.current.error).toBeNull();
  });

  it('guarda el mensaje amigable cuando la petición falla', async () => {
    const fallo = Object.assign(new Error('x'), { mensajeUsuario: 'Algo salió mal' });
    const { result } = renderHook(() => useAsync(() => Promise.reject(fallo)));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Algo salió mal');
    expect(result.current.data).toBeNull();
  });

  it('si el error no trae mensaje amigable, lo genera', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.reject({ request: {} })));
    await waitFor(() => expect(result.current.error).toMatch(/No hay conexión/));
  });

  it('recargar vuelve a ejecutar la función', async () => {
    const funcion = jest.fn().mockResolvedValue('dato');
    const { result } = renderHook(() => useAsync(funcion));
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.recargar());
    await waitFor(() => expect(funcion).toHaveBeenCalledTimes(2));
  });

  it('vuelve a cargar cuando cambian las dependencias y conserva los datos mientras tanto', async () => {
    const funcion = jest.fn((n) => Promise.resolve(`dato ${n}`));
    const { result, rerender } = renderHook(({ n }) => useAsync(() => funcion(n), [n]), { initialProps: { n: 1 } });
    await waitFor(() => expect(result.current.data).toBe('dato 1'));
    rerender({ n: 2 });
    expect(result.current.data).toBe('dato 1');
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toBe('dato 2'));
  });

  it('ignora la respuesta si el componente ya se desmontó', async () => {
    let resolver;
    const { result, unmount } = renderHook(() => useAsync(() => new Promise((r) => (resolver = r))));
    unmount();
    await act(async () => resolver('tarde'));
    expect(result.current.data).toBeNull();
  });
});

describe('useDebounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('espera el retardo antes de actualizar el valor', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    expect(result.current).toBe('a');
    act(() => jest.advanceTimersByTime(299));
    expect(result.current).toBe('a');
    act(() => jest.advanceTimersByTime(1));
    expect(result.current).toBe('ab');
  });

  it('reinicia el contador si el valor cambia de nuevo antes de tiempo', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    act(() => jest.advanceTimersByTime(200));
    rerender({ v: 'abc' });
    act(() => jest.advanceTimersByTime(200));
    expect(result.current).toBe('a');
    act(() => jest.advanceTimersByTime(100));
    expect(result.current).toBe('abc');
  });
});

describe('useTituloPagina', () => {
  it('actualiza el título del documento', () => {
    renderHook(() => useTituloPagina('Eventos'));
    expect(document.title).toBe('Eventos · EventosU');
  });
  it('usa el nombre de la app cuando no hay título', () => {
    renderHook(() => useTituloPagina(''));
    expect(document.title).toBe('EventosU');
  });
});
