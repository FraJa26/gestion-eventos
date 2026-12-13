import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NotificacionesProvider, useNotificaciones } from './NotificacionesContext';

function Disparador() {
  const { notificar } = useNotificaciones();
  return (
    <>
      <button onClick={() => notificar('Guardado con éxito')}>exito</button>
      <button onClick={() => notificar('Algo falló', 'danger')}>error</button>
    </>
  );
}

describe('NotificacionesContext', () => {
  afterEach(() => jest.useRealTimers());

  it('muestra un aviso de éxito con role=status', async () => {
    render(
      <NotificacionesProvider>
        <Disparador />
      </NotificacionesProvider>,
    );
    await userEvent.click(screen.getByText('exito'));
    expect(screen.getByRole('status')).toHaveTextContent('Guardado con éxito');
  });

  it('muestra los errores con role=alert', async () => {
    render(
      <NotificacionesProvider>
        <Disparador />
      </NotificacionesProvider>,
    );
    await userEvent.click(screen.getByText('error'));
    expect(screen.getByRole('alert')).toHaveTextContent('Algo falló');
  });

  it('el aviso se puede cerrar manualmente', async () => {
    render(
      <NotificacionesProvider>
        <Disparador />
      </NotificacionesProvider>,
    );
    await userEvent.click(screen.getByText('exito'));
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('el aviso desaparece solo después de la duración indicada', () => {
    jest.useFakeTimers();
    render(
      <NotificacionesProvider duracion={1000}>
        <Disparador />
      </NotificacionesProvider>,
    );
    act(() => screen.getByText('exito').click());
    expect(screen.getByRole('status')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1000));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('usar el hook fuera del proveedor lanza un error claro', () => {
    const consola = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Disparador />)).toThrow(/NotificacionesProvider/);
    consola.mockRestore();
  });
});
