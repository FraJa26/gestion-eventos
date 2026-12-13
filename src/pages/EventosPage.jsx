import { useState } from 'react';
import { Link } from 'react-router-dom';
import { eventosService } from '../api/eventosService';
import { contarPorEvento, inscripcionesService } from '../api/inscripcionesService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { useTituloPagina } from '../hooks/useTituloPagina';
import { useNotificaciones } from '../context/NotificacionesContext';
import BuscadorEventos from '../components/BuscadorEventos';
import TarjetaEvento from '../components/TarjetaEvento';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import ErrorMensaje from '../components/ErrorMensaje';
import EstadoVacio from '../components/EstadoVacio';
import { getMensajeError } from '../api/http';

export default function EventosPage() {
  useTituloPagina('Eventos');
  const { notificar } = useNotificaciones();
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState('');
  const [porEliminar, setPorEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const textoRetardado = useDebounce(texto, 300);

  const { data, loading, error, recargar } = useAsync(async () => {
    const [eventos, inscripciones] = await Promise.all([
      eventosService.listar({ texto: textoRetardado, tipo }),
      inscripcionesService.listar(),
    ]);
    return { eventos, conteo: contarPorEvento(inscripciones) };
  }, [textoRetardado, tipo]);

  const confirmarEliminacion = async () => {
    setEliminando(true);
    try {
      await eventosService.eliminar(porEliminar.id);
      notificar(`Se eliminó el evento “${porEliminar.titulo}”.`);
      setPorEliminar(null);
      recargar();
    } catch (e) {
      notificar(e.mensajeUsuario || getMensajeError(e), 'danger');
    } finally {
      setEliminando(false);
    }
  };

  const hayFiltros = textoRetardado.trim() !== '' || tipo !== '';

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h2 mb-0">Eventos</h1>
        <Link to="/eventos/nuevo" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Nuevo evento
        </Link>
      </div>

      <BuscadorEventos texto={texto} tipo={tipo} onTexto={setTexto} onTipo={setTipo} />

      {error && <ErrorMensaje mensaje={error} onReintentar={recargar} />}
      {loading && !data && <Loader texto="Cargando eventos…" />}

      {data && (
        <div className={loading ? 'opacity-50' : undefined} aria-busy={loading}>
          <p className="text-secondary small" aria-live="polite">
            {data.eventos.length} {data.eventos.length === 1 ? 'evento encontrado' : 'eventos encontrados'}
          </p>

          {data.eventos.length === 0 ? (
            <EstadoVacio
              titulo={hayFiltros ? 'Ningún evento coincide con tu búsqueda' : 'Todavía no hay eventos'}
              mensaje={hayFiltros ? 'Prueba con otras palabras o quita el filtro de tipo.' : 'Crea el primer evento para empezar.'}
            >
              {!hayFiltros && (
                <Link to="/eventos/nuevo" className="btn btn-primary">
                  Crear evento
                </Link>
              )}
            </EstadoVacio>
          ) : (
            <div className="row g-3">
              {data.eventos.map((evento) => (
                <div className="col-12 col-md-6 col-xl-4" key={evento.id}>
                  <TarjetaEvento evento={evento} inscritos={data.conteo[evento.id] || 0} onEliminar={setPorEliminar} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        abierto={Boolean(porEliminar)}
        titulo="Eliminar evento"
        mensaje={
          <>
            ¿Seguro que quieres eliminar <strong>{porEliminar?.titulo}</strong>? También se borrarán sus inscripciones y no se
            puede deshacer.
          </>
        }
        procesando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setPorEliminar(null)}
      />
    </>
  );
}
