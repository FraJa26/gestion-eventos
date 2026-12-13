import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

const ENLACES = [
  { a: '/', texto: 'Inicio', icono: 'bi-house-door' },
  { a: '/eventos', texto: 'Eventos', icono: 'bi-calendar-event' },
  { a: '/participantes', texto: 'Participantes', icono: 'bi-people' },
];

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);

  return (
    <nav className="navbar navbar-expand-md navbar-dark barra-principal" aria-label="Navegación principal">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/" onClick={() => setAbierto(false)}>
          <i className="bi bi-mortarboard-fill me-2" aria-hidden="true" />
          EventosU
        </Link>
        <button
          type="button"
          className="navbar-toggler"
          aria-controls="menu-principal"
          aria-expanded={abierto}
          aria-label="Mostrar u ocultar el menú"
          onClick={() => setAbierto((a) => !a)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div id="menu-principal" className={`collapse navbar-collapse${abierto ? ' show' : ''}`}>
          <ul className="navbar-nav ms-auto">
            {ENLACES.map(({ a, texto, icono }) => (
              <li className="nav-item" key={a}>
                <NavLink
                  to={a}
                  end={a === '/'}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  onClick={() => setAbierto(false)}
                >
                  <i className={`bi ${icono} me-1`} aria-hidden="true" />
                  {texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}
