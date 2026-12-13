export default function ErrorMensaje({ mensaje, onReintentar }) {
  return (
    <div className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2" role="alert">
      <span>
        <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />
        {mensaje}
      </span>
      {onReintentar && (
        <button type="button" className="btn btn-outline-danger btn-sm" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
