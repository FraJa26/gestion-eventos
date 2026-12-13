import EstadoVacio from './EstadoVacio';
import { formatearFechaHora } from '../utils/formato';

// Lista de personas inscritas en un evento. En pantallas pequeñas la tabla se desplaza sin romper el diseño.
export default function TablaInscritos({ inscripciones, onQuitar }) {
  if (inscripciones.length === 0) {
    return (
      <EstadoVacio
        icono="bi-person-plus"
        titulo="Aún no hay inscritos"
        mensaje="Cuando alguien se inscriba, aparecerá en esta lista."
      />
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <caption className="visually-hidden">Participantes inscritos en el evento</caption>
        <thead>
          <tr>
            <th scope="col">Nombre</th>
            <th scope="col" className="d-none d-md-table-cell">Correo</th>
            <th scope="col" className="d-none d-md-table-cell">Tipo</th>
            <th scope="col" className="d-none d-lg-table-cell">Inscrito el</th>
            <th scope="col">
              <span className="visually-hidden">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {inscripciones.map(({ id, fecha, participante }) => (
            <tr key={id}>
              <td>
                <div className="fw-semibold">{participante?.nombre ?? 'Participante eliminado'}</div>
                <div className="d-md-none small text-secondary text-break">
                  {participante?.correo} · {participante?.tipo}
                </div>
              </td>
              <td className="d-none d-md-table-cell">{participante?.correo}</td>
              <td className="d-none d-md-table-cell">
                <span className="badge text-bg-light border">{participante?.tipo}</span>
              </td>
              <td className="text-nowrap d-none d-lg-table-cell">{formatearFechaHora(fecha)}</td>
              <td className="text-end">
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  aria-label={`Quitar inscripción de ${participante?.nombre}`}
                  onClick={() => onQuitar({ id, participante })}
                >
                  <i className="bi bi-x-lg" aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
