import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { eventosService } from '../api/eventosService';
import { inscripcionesService } from '../api/inscripcionesService';
import { participantesService } from '../api/participantesService';
import { getMensajeError } from '../api/http';
import { useAsync } from '../hooks/useAsync';
import { useTituloPagina } from '../hooks/useTituloPagina';
import { useNotificaciones } from '../context/NotificacionesContext';
import { calcularOcupacion, claseTipo, formatearFecha } from '../utils/formato';
import TablaInscritos from '../components/TablaInscritos';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import ErrorMensaje from '../components/ErrorMensaje';

export default function EventoDetallePage() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { notificar } = useNotificaciones();
  const [participanteId, setParticipanteId] = useState('');
  const [inscribiendo, setInscribiendo] = useState(false);
  const [aQuitar, setAQuitar] = useState(null);
  const [eliminandoEvento, setEliminandoEvento] = useState(false);
  const [confirmarEvento, setConfirmarEvento] = useState(false);

  const { data, loading, error, recargar } = useAsync(async () => {
    const [evento, inscripciones, participantes] = await Promise.all([
      eventosService.obtener(id),
      inscripcionesService.porEvento(id),
      participantesService.listar(),
    ]);
    return { evento, inscripciones, participantes };
  }, [id]);

  useTituloPagina(data?.evento?.titulo || 'Detalle del evento');

  const avisarError = (e) => notificar(e.mensajeUsuario || getMensajeError(e), 'danger');

  const inscribir = async (e) => {
    e.preventDefault();
    if (!participanteId) return;
    setInscribiendo(true);
    try {
      await inscripcionesService.inscribir(id, participanteId);
      notificar('La inscripción se registró correctamente.');
      setParticipanteId('');
      recargar();
    } catch (err) {
      avisarError(err);
    } finally {
      setInscribiendo(false);
    }
  };

  const quitarInscripcion = async () => {
    try {
      await inscripcionesService.eliminar(aQuitar.id);
      notificar(`Se quitó la inscripción de ${aQuitar.participante?.nombre}.`);
      setAQuitar(null);
      recargar();
    } catch (err) {
      avisarError(err);
    }
  };

  const eliminarEvento = async () => {
    setEliminandoEvento(true);
    try {
      await eventosService.eliminar(id);
      notificar('El evento se eliminó correctamente.');
      navegar('/eventos');
    } catch (err) {
      avisarError(err);
      setEliminandoEvento(false);
    }
  };

  if (error) {
    return (
      <>
        <ErrorMensaje mensaje={error} onReintentar={recargar} />
        <Link to="/eventos">← Volver a los eventos</Link>
      </>
    );
  }
  if (!data) return <Loader texto="Cargando el evento…" />;

  const { evento, inscripciones, participantes } = data;
  const { ocupados, disponibles, porcentaje, lleno } = calcularOcupacion(inscripciones.length, evento.cupo);
  const inscritosIds = new Set(inscripciones.map((i) => i.participanteId));
  const disponiblesParaInscribir = participantes.filter((p) => !inscritosIds.has(p.id));

  return (
    <>
      <nav aria-label="Ruta de navegación">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/eventos">Eventos</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {evento.titulo}
          </li>
        </ol>
      </nav>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <article className="card shadow-sm h-100">
            <div className="card-body p-4">
              <span className={`badge insignia-tipo ${claseTipo(evento.tipo)} mb-2`}>{evento.tipo}</span>
              <h1 className="h2">{evento.titulo}</h1>
              <p className="text-secondary">{evento.descripcion || 'Este evento no tiene descripción.'}</p>
              <dl className="row mb-4">
                <dt className="col-sm-4">Fecha y hora</dt>
                <dd className="col-sm-8">
                  {formatearFecha(evento.fecha)} · {evento.hora}
                </dd>
                <dt className="col-sm-4">Lugar</dt>
                <dd className="col-sm-8">{evento.lugar}</dd>
                <dt className="col-sm-4">Ponente</dt>
                <dd className="col-sm-8">{evento.ponente}</dd>
                <dt className="col-sm-4">Cupo</dt>
                <dd className="col-sm-8">
                  {ocupados} de {evento.cupo} ({lleno ? 'sin cupos' : `${disponibles} libres`})
                  <div className="progress mt-2" role="progressbar" aria-label="Ocupación del evento" aria-valuenow={porcentaje} aria-valuemin="0" aria-valuemax="100">
                    <div className={`progress-bar ${lleno ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${porcentaje}%` }} />
                  </div>
                </dd>
              </dl>
              <div className="d-flex flex-wrap gap-2">
                <Link to={`/eventos/${evento.id}/editar`} className="btn btn-outline-secondary">
                  <i className="bi bi-pencil me-1" aria-hidden="true" />
                  Editar
                </Link>
                <button type="button" className="btn btn-outline-danger" onClick={() => setConfirmarEvento(true)}>
                  <i className="bi bi-trash me-1" aria-hidden="true" />
                  Eliminar
                </button>
              </div>
            </div>
          </article>
        </div>

        <div className="col-12 col-lg-5">
          <section className="card shadow-sm h-100" aria-labelledby="titulo-inscribir">
            <div className="card-body p-4">
              <h2 id="titulo-inscribir" className="h5">
                Inscribir a un participante
              </h2>
              {lleno ? (
                <div className="alert alert-warning mb-0" role="status">
                  Este evento llegó a su cupo máximo.
                </div>
              ) : disponiblesParaInscribir.length === 0 ? (
                <p className="text-secondary mb-0">
                  Todos los participantes registrados ya están inscritos.{' '}
                  <Link to="/participantes">Registrar a alguien nuevo</Link>
                </p>
              ) : (
                <form onSubmit={inscribir}>
                  <label htmlFor="participante" className="form-label fw-semibold">
                    Participante
                  </label>
                  <select
                    id="participante"
                    className="form-select mb-3"
                    value={participanteId}
                    onChange={(e) => setParticipanteId(e.target.value)}
                  >
                    <option value="">Selecciona…</option>
                    {disponiblesParaInscribir.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} ({p.tipo})
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn btn-primary w-100" disabled={!participanteId || inscribiendo}>
                    {inscribiendo ? 'Inscribiendo…' : 'Inscribir'}
                  </button>
                  <p className="form-text mt-2 mb-0">
                    ¿No aparece? <Link to="/participantes">Regístralo primero</Link>.
                  </p>
                </form>
              )}
            </div>
          </section>
        </div>

        <div className="col-12">
          <section className="card shadow-sm" aria-labelledby="titulo-inscritos">
            <div className="card-body p-4">
              <h2 id="titulo-inscritos" className="h5 mb-3">
                Inscritos ({inscripciones.length})
              </h2>
              <TablaInscritos inscripciones={inscripciones} onQuitar={setAQuitar} />
            </div>
          </section>
        </div>
      </div>

      <ConfirmModal
        abierto={Boolean(aQuitar)}
        titulo="Quitar inscripción"
        mensaje={`¿Quitar a ${aQuitar?.participante?.nombre ?? 'esta persona'} de este evento?`}
        textoConfirmar="Quitar"
        onConfirmar={quitarInscripcion}
        onCancelar={() => setAQuitar(null)}
      />
      <ConfirmModal
        abierto={confirmarEvento}
        titulo="Eliminar evento"
        mensaje={
          <>
            ¿Seguro que quieres eliminar <strong>{evento.titulo}</strong>? Se borrarán también sus inscripciones.
          </>
        }
        procesando={eliminandoEvento}
        onConfirmar={eliminarEvento}
        onCancelar={() => setConfirmarEvento(false)}
      />
      {loading && <span className="visually-hidden">Actualizando…</span>}
    </>
  );
}
