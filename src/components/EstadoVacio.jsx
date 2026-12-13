// Qué mostrar cuando no hay resultados: explica la situación y ofrece una salida.
export default function EstadoVacio({ icono = 'bi-calendar-x', titulo, mensaje, children }) {
  return (
    <div className="estado-vacio text-center py-5 px-3">
      <i className={`bi ${icono} display-4 text-secondary`} aria-hidden="true" />
      <h2 className="h5 mt-3">{titulo}</h2>
      {mensaje && <p className="text-secondary mb-3">{mensaje}</p>}
      {children}
    </div>
  );
}
