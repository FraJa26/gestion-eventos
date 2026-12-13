import { useState } from 'react';
import CampoFormulario from './CampoFormulario';
import { TIPOS_PARTICIPANTE } from '../config';
import { limpiarParticipante, validarParticipante } from '../utils/validaciones';

const VACIO = { nombre: '', correo: '', tipo: '' };

// onSubmit debe devolver una promesa: si sale bien se limpia el formulario, si falla se conservan los datos.
export default function FormularioParticipante({ onSubmit, enviando = false }) {
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});

  const cambiar = (e) => {
    const nuevos = { ...valores, [e.target.name]: e.target.value };
    setValores(nuevos);
    if (tocados[e.target.name]) setErrores(validarParticipante(nuevos));
  };

  const salirDelCampo = (e) => {
    setTocados((t) => ({ ...t, [e.target.name]: true }));
    setErrores(validarParticipante(valores));
  };

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validarParticipante(valores);
    setErrores(encontrados);
    setTocados({ nombre: true, correo: true, tipo: true });
    if (Object.keys(encontrados).length > 0) return;

    try {
      await onSubmit(limpiarParticipante(valores));
      setValores(VACIO);
      setErrores({});
      setTocados({});
    } catch {
      // El aviso de error lo muestra la página; aquí solo conservamos lo que la persona escribió.
    }
  };

  const error = (campo) => (tocados[campo] ? errores[campo] : undefined);
  const comunes = (campo) => ({ value: valores[campo], onChange: cambiar, onBlur: salirDelCampo, error: error(campo) });

  return (
    <form onSubmit={enviar} noValidate aria-label="Formulario de participante">
      <CampoFormulario id="nombre" etiqueta="Nombre completo" autoComplete="name" {...comunes('nombre')} />
      <CampoFormulario id="correo" etiqueta="Correo electrónico" tipo="email" autoComplete="email" {...comunes('correo')} />
      <CampoFormulario id="tipo" etiqueta="Tipo de participante" tipo="select" opciones={TIPOS_PARTICIPANTE} {...comunes('tipo')} />
      <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
        {enviando ? 'Registrando…' : 'Registrar participante'}
      </button>
    </form>
  );
}
