import { TIPOS_EVENTO } from '../config';

// Barra de búsqueda + filtro por tipo. Es "controlada": el estado vive en la página.
export default function BuscadorEventos({ texto, tipo, onTexto, onTipo }) {
  return (
    <form className="row g-2 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
      <div className="col-12 col-md-8">
        <label htmlFor="buscar" className="visually-hidden">
          Buscar eventos
        </label>
        <div className="input-group">
          <span className="input-group-text" aria-hidden="true">
            <i className="bi bi-search" />
          </span>
          <input
            id="buscar"
            type="search"
            className="form-control"
            placeholder="Buscar por título, ponente o lugar…"
            value={texto}
            onChange={(e) => onTexto(e.target.value)}
          />
        </div>
      </div>
      <div className="col-12 col-md-4">
        <label htmlFor="filtro-tipo" className="visually-hidden">
          Filtrar por tipo
        </label>
        <select id="filtro-tipo" className="form-select" value={tipo} onChange={(e) => onTipo(e.target.value)}>
          <option value="">Todos los tipos</option>
          {TIPOS_EVENTO.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
    </form>
  );
}
