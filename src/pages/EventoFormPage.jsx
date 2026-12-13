import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { eventosService } from '../api/eventosService';
import { getMensajeError } from '../api/http';
import { useAsync } from '../hooks/useAsync';
import { useTituloPagina } from '../hooks/useTituloPagina';
import { useNotificaciones } from '../context/NotificacionesContext';
import FormularioEvento from '../components/FormularioEvento';
import Loader from '../components/Loader';
import ErrorMensaje from '../components/ErrorMensaje';

// Una sola página sirve para crear (/eventos/nuevo) y para editar (/eventos/:id/editar).
export default function EventoFormPage() {
  const { id } = useParams();
  const editando = Boolean(id);
  useTituloPagina(editando ? 'Editar evento' : 'Nuevo evento');

  const navegar = useNavigate();
  const { notificar } = useNotificaciones();
  const [enviando, setEnviando] = useState(false);

  const { data: evento, loading, error, recargar } = useAsync(
    () => (editando ? eventosService.obtener(id) : Promise.resolve(null)),
    [id],
  );

  const guardar = async (datos) => {
    setEnviando(true);
    try {
      const guardado = editando ? await eventosService.actualizar(id, datos) : await eventosService.crear(datos);
      notificar(editando ? 'Los cambios se guardaron correctamente.' : 'El evento se creó correctamente.');
      navegar(`/eventos/${guardado.id}`);
    } catch (e) {
      notificar(e.mensajeUsuario || getMensajeError(e), 'danger');
      setEnviando(false);
    }
  };

  return (
    <>
      <nav aria-label="Ruta de navegación">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/eventos">Eventos</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {editando ? 'Editar' : 'Nuevo'}
          </li>
        </ol>
      </nav>

      <h1 className="h2 mb-4">{editando ? 'Editar evento' : 'Nuevo evento'}</h1>

      {error && <ErrorMensaje mensaje={error} onReintentar={recargar} />}
      {loading && editando && !evento && <Loader texto="Cargando el evento…" />}

      {!error && (!editando || evento) && (
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <FormularioEvento
              valoresIniciales={evento || undefined}
              permitirPasado={editando}
              enviando={enviando}
              textoBoton={editando ? 'Guardar cambios' : 'Crear evento'}
              onSubmit={guardar}
              onCancelar={() => navegar(editando ? `/eventos/${id}` : '/eventos')}
            />
          </div>
        </div>
      )}
    </>
  );
}
