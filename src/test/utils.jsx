import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { NotificacionesProvider } from '../context/NotificacionesContext';

const FUTURO = { v7_startTransition: true, v7_relativeSplatPath: true };

// Renderiza la aplicación completa en la ruta indicada (sin navegador real).
export function renderizarApp(ruta = '/') {
  return render(
    <MemoryRouter initialEntries={[ruta]} future={FUTURO}>
      <App />
    </MemoryRouter>,
  );
}

// Renderiza un componente suelto con router y notificaciones disponibles.
export function renderizarConProveedores(ui, ruta = '/') {
  return render(
    <MemoryRouter initialEntries={[ruta]} future={FUTURO}>
      <NotificacionesProvider>{ui}</NotificacionesProvider>
    </MemoryRouter>,
  );
}
