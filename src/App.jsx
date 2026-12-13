import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import { NotificacionesProvider } from './context/NotificacionesContext';
import InicioPage from './pages/InicioPage';
import EventosPage from './pages/EventosPage';
import EventoFormPage from './pages/EventoFormPage';
import EventoDetallePage from './pages/EventoDetallePage';
import ParticipantesPage from './pages/ParticipantesPage';
import NoEncontradaPage from './pages/NoEncontradaPage';

// El Router se coloca en main.jsx (y en las pruebas), así App se puede probar con cualquier ruta.
export default function App() {
  return (
    <NotificacionesProvider>
      <a href="#contenido" className="visually-hidden-focusable enlace-saltar">
        Saltar al contenido
      </a>
      <Navbar />
      <main id="contenido" className="container py-4">
        <Routes>
          <Route path="/" element={<InicioPage />} />
          <Route path="/eventos" element={<EventosPage />} />
          <Route path="/eventos/nuevo" element={<EventoFormPage />} />
          <Route path="/eventos/:id" element={<EventoDetallePage />} />
          <Route path="/eventos/:id/editar" element={<EventoFormPage />} />
          <Route path="/participantes" element={<ParticipantesPage />} />
          <Route path="*" element={<NoEncontradaPage />} />
        </Routes>
      </main>
      <footer className="container py-4 text-center text-secondary small">
        EventosU · Desarrollo de Aplicaciones Web · Universidad Continental
      </footer>
    </NotificacionesProvider>
  );
}
