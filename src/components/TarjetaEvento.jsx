import { Link } from 'react-router-dom';
import { calcularOcupacion, claseTipo, formatearFecha } from '../utils/formato';

// Tarjeta reutilizable de evento: se usa en la portada y en el listado.
export default function TarjetaEvento({ evento, inscritos = 0, onEliminar }) {
  const { ocupados, disponibles, porcentaje, lleno } = calcularOcupacion(inscritos, evento.cupo);

  return (
    <article className="card h-100 tarjeta-evento shadow-sm">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <span className={`badge insignia-tipo ${claseTipo(evento.tipo)}`}>{evento.tipo}</span>
          {lleno && <span className="badge text-bg-danger">Cupo completo</span>}
        </div>

        <h3 className="h5 card-title">
          <Link to={`/eventos/${evento.id}`} className="stretched-link-custom text-reset text-decoration-none">
            {evento.titulo}
          </Link>
        </h3>

        <ul className="list-unstyled small text-secondary mb-3">
          <li>
            <i className="bi bi-calendar3 me-2" aria-hidden="true" />
            {formatearFecha(evento.fecha)} · {evento.hora}
          </li>
          <li>
            <i className="bi bi-geo-alt me-2" aria-hidden="true" />
            {evento.lugar}
          </li>
          <li>
            <i className="bi bi-person-video3 me-2" aria-hidden="true" />
            {evento.ponente}
          </li>
        </ul>

        <div className="mt-auto">
          <div className="d-flex justify-content-between small mb-1">
            <span>
              {ocupados} de {evento.cupo} inscritos
            </span>
            <span className="text-secondary">{lleno ? 'Sin cupos' : `${disponibles} libres`}</span>
          </div>
          <div
            className="progress mb-3"
            role="progressbar"
            aria-label={`Ocupación de ${evento.titulo}`}
            aria-valuenow={porcentaje}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div className={`progress-bar ${lleno ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${porcentaje}%` }} />
          </div>

          <div className="d-flex gap-2">
            <Link to={`/eventos/${evento.id}`} className="btn btn-primary btn-sm flex-fill">
              Ver detalle
            </Link>
            {onEliminar && (
              <>
                <Link
                  to={`/eventos/${evento.id}/editar`}
                  className="btn btn-outline-secondary btn-sm"
                  aria-label={`Editar ${evento.titulo}`}
                >
                  <i className="bi bi-pencil" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  aria-label={`Eliminar ${evento.titulo}`}
                  onClick={() => onEliminar(evento)}
                >
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
