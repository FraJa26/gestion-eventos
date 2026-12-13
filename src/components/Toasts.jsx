// Avisos breves de éxito o error. aria-live hace que los lectores de pantalla los anuncien.
export default function Toasts({ avisos, onCerrar }) {
  return (
    <div className="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite" aria-atomic="false">
      {avisos.map(({ id, mensaje, tipo }) => (
        <div
          key={id}
          role={tipo === 'danger' ? 'alert' : 'status'}
          className={`toast show align-items-center text-bg-${tipo} border-0 mb-2`}
        >
          <div className="d-flex">
            <div className="toast-body">{mensaje}</div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              aria-label="Cerrar aviso"
              onClick={() => onCerrar(id)}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
