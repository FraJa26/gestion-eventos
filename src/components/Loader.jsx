export default function Loader({ texto = 'Cargando…' }) {
  return (
    <div className="d-flex flex-column align-items-center py-5 text-secondary" role="status" aria-live="polite">
      <div className="spinner-border text-primary mb-3" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}
