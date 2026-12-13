import { useState } from 'react';
import CampoFormulario from './CampoFormulario';
import { LIMITES, TIPOS_EVENTO } from '../config';
import { limpiarEvento, validarEvento, fechaDeHoy } from '../utils/validaciones';

const VACIO = { titulo: '', tipo: '', fecha: '', hora: '', lugar: '', cupo: '', ponente: '', descripcion: '' };

// Formulario para crear y editar eventos. Valida al salir de cada campo y de nuevo al enviar.
export default function FormularioEvento({
  valoresIniciales = VACIO,
  permitirPasado = false,
  enviando = false,
  textoBoton = 'Guardar evento',
  onSubmit,
  onCancelar,
}) {
  const [valores, setValores] = useState({ ...VACIO, ...valoresIniciales });
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});

  const revisar = (nuevos) => validarEvento(nuevos, { permitirPasado });

  const cambiar = (e) => {
    const nuevos = { ...valores, [e.target.name]: e.target.value };
    setValores(nuevos);
    if (tocados[e.target.name]) setErrores(revisar(nuevos));
  };

  const salirDelCampo = (e) => {
    setTocados((t) => ({ ...t, [e.target.name]: true }));
    setErrores(revisar(valores));
  };

  const enviar = (e) => {
    e.preventDefault();
    const encontrados = revisar(valores);
    setErrores(encontrados);
    setTocados(Object.keys(VACIO).reduce((acc, c) => ({ ...acc, [c]: true }), {}));
    if (Object.keys(encontrados).length === 0) onSubmit(limpiarEvento(valores));
  };

  const error = (campo) => (tocados[campo] ? errores[campo] : undefined);
  const comunes = (campo) => ({ value: valores[campo], onChange: cambiar, onBlur: salirDelCampo, error: error(campo) });

  return (
    <form onSubmit={enviar} noValidate aria-label="Formulario de evento">
      <div className="row">
        <div className="col-12 col-md-8">
          <CampoFormulario id="titulo" etiqueta="Título del evento" maxLength={LIMITES.tituloMax + 20} {...comunes('titulo')} />
        </div>
        <div className="col-12 col-md-4">
          <CampoFormulario id="tipo" etiqueta="Tipo" tipo="select" opciones={TIPOS_EVENTO} {...comunes('tipo')} />
        </div>
        <div className="col-6 col-md-4">
          <CampoFormulario
            id="fecha"
            etiqueta="Fecha"
            tipo="date"
            min={permitirPasado ? undefined : fechaDeHoy()}
            {...comunes('fecha')}
          />
        </div>
        <div className="col-6 col-md-4">
          <CampoFormulario id="hora" etiqueta="Hora de inicio" tipo="time" {...comunes('hora')} />
        </div>
        <div className="col-12 col-md-4">
          <CampoFormulario
            id="cupo"
            etiqueta="Cupo máximo"
            tipo="number"
            min="1"
            ayuda="Cantidad de personas que pueden inscribirse."
            {...comunes('cupo')}
          />
        </div>
        <div className="col-12 col-md-6">
          <CampoFormulario id="lugar" etiqueta="Lugar" {...comunes('lugar')} />
        </div>
        <div className="col-12 col-md-6">
          <CampoFormulario id="ponente" etiqueta="Ponente o responsable" {...comunes('ponente')} />
        </div>
        <div className="col-12">
          <CampoFormulario
            id="descripcion"
            etiqueta="Descripción (opcional)"
            tipo="textarea"
            ayuda={`${valores.descripcion.length}/${LIMITES.descripcionMax} caracteres`}
            {...comunes('descripcion')}
          />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 justify-content-end">
        {onCancelar && (
          <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? 'Guardando…' : textoBoton}
        </button>
      </div>
    </form>
  );
}
