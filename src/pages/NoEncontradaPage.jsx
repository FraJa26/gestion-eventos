import { Link } from 'react-router-dom';
import EstadoVacio from '../components/EstadoVacio';
import { useTituloPagina } from '../hooks/useTituloPagina';

export default function NoEncontradaPage() {
  useTituloPagina('Página no encontrada');
  return (
    <EstadoVacio icono="bi-compass" titulo="No encontramos esa página" mensaje="Revisa la dirección o vuelve al inicio.">
      <Link to="/" className="btn btn-primary">
        Ir al inicio
      </Link>
    </EstadoVacio>
  );
}
