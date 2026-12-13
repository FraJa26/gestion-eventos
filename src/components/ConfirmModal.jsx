import { useEffect, useRef } from 'react';

// Ventana de confirmación para acciones que no se pueden deshacer (eliminar).
export default function ConfirmModal({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Eliminar',
  procesando = false,
  onConfirmar,
  onCancelar,
}) {
  const botonCancelar = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    botonCancelar.current?.focus();
    const alPresionar = (e) => e.key === 'Escape' && onCancelar();
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [abierto, onCancelar]);

  if (!abierto) return null;

  return (
    <>
      <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="modal-titulo" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title h5" id="modal-titulo">
                {titulo}
              </h2>
              <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCancelar} />
            </div>
            <div className="modal-body">{mensaje}</div>
            <div className="modal-footer">
              <button ref={botonCancelar} type="button" className="btn btn-outline-secondary" onClick={onCancelar}>
                Cancelar
              </button>
              <button type="button" className="btn btn-danger" onClick={onConfirmar} disabled={procesando}>
                {procesando ? 'Procesando…' : textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
