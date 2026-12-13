// Campo de formulario reutilizable: etiqueta + control + mensaje de error accesible.
// Sirve para input, select y textarea, así todos los formularios se ven y se comportan igual.
export default function CampoFormulario({
  id,
  etiqueta,
  tipo = 'text',
  opciones = [],
  error,
  ayuda,
  ...resto
}) {
  const idError = `${id}-error`;
  const idAyuda = `${id}-ayuda`;
  const propiedades = {
    id,
    name: id,
    className: `${tipo === 'select' ? 'form-select' : 'form-control'}${error ? ' is-invalid' : ''}`,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': [error ? idError : null, ayuda ? idAyuda : null].filter(Boolean).join(' ') || undefined,
    ...resto,
  };

  let control;
  if (tipo === 'select') {
    control = (
      <select {...propiedades}>
        <option value="">Selecciona…</option>
        {opciones.map((op) => (
          <option key={op} value={op}>
            {op}
          </option>
        ))}
      </select>
    );
  } else if (tipo === 'textarea') {
    control = <textarea rows="3" {...propiedades} />;
  } else {
    control = <input type={tipo} {...propiedades} />;
  }

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold">
        {etiqueta}
      </label>
      {control}
      {ayuda && (
        <div id={idAyuda} className="form-text">
          {ayuda}
        </div>
      )}
      {error && (
        <div id={idError} className="invalid-feedback d-block">
          {error}
        </div>
      )}
    </div>
  );
}
