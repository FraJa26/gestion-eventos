import { Link } from 'react-router-dom';
import { eventosService } from '../api/eventosService';
import { participantesService } from '../api/participantesService';
import { contarPorEvento, inscripcionesService } from '../api/inscripcionesService';
import { useAsync } from '../hooks/useAsync';
import { useTituloPagina } from '../hooks/useTituloPagina';
import { fechaDeHoy } from '../utils/validaciones';
import Loader from '../components/Loader';
import ErrorMensaje from '../components/ErrorMensaje';
import EstadoVacio from '../components/EstadoVacio';
import TarjetaEvento from '../components/TarjetaEvento';

function Estadistica({ icono, valor, etiqueta }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="estadistica h-100">
        <i className={`bi ${icono}`} aria-hidden="true" />
        <div className="estadistica-valor">{valor}</div>
        <div className="estadistica-etiqueta">{etiqueta}</div>
      </div>
    </div>
  );
}

export default function InicioPage() {
  useTituloPagina('Inicio');

  // Tres peticiones a la vez: es más rápido que pedirlas una tras otra.
  const { data, loading, error, recargar } = useAsync(async () => {
    const [eventos, participantes, inscripciones] = await Promise.all([
      eventosService.listar(),
      participantesService.listar(),
      inscripcionesService.listar(),
    ]);
    return { eventos, participantes, inscripciones };
  }, []);

  return (
    <>
      <header className="hero rounded-4 p-4 p-md-5 mb-4">
        <p className="text-uppercase small fw-semibold mb-2 opacity-75">Plataforma universitaria</p>
        <h1 className="display-6 fw-bold">Conferencias, talleres y seminarios en un solo lugar</h1>
        <p className="lead mb-4">Publica eventos, registra participantes y controla las inscripciones sin hojas de cálculo.</p>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/eventos" className="btn btn-light btn-lg">
            Ver eventos
          </Link>
          <Link to="/eventos/nuevo" className="btn btn-outline-light btn-lg">
            Crear evento
          </Link>
        </div>
      </header>

      {error && <ErrorMensaje mensaje={error} onReintentar={recargar} />}
      {loading && !data && <Loader texto="Cargando la información…" />}

      {data && (
        <>
          <section aria-label="Resumen" className="row g-3 mb-4">
            <Estadistica icono="bi-calendar-event" valor={data.eventos.length} etiqueta="Eventos" />
            <Estadistica
              icono="bi-hourglass-split"
              valor={data.eventos.filter((e) => e.fecha >= fechaDeHoy()).length}
              etiqueta="Próximos"
            />
            <Estadistica icono="bi-people" valor={data.participantes.length} etiqueta="Participantes" />
            <Estadistica icono="bi-ticket-perforated" valor={data.inscripciones.length} etiqueta="Inscripciones" />
          </section>

          <section aria-labelledby="titulo-proximos">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 id="titulo-proximos" className="h4 mb-0">
                Próximos eventos
              </h2>
              <Link to="/eventos">Ver todos</Link>
            </div>
            <ProximosEventos eventos={data.eventos} inscripciones={data.inscripciones} />
          </section>
        </>
      )}
    </>
  );
}

function ProximosEventos({ eventos, inscripciones }) {
  const hoy = fechaDeHoy();
  const proximos = eventos.filter((e) => e.fecha >= hoy).slice(0, 3);
  const conteo = contarPorEvento(inscripciones);

  if (proximos.length === 0) {
    return (
      <EstadoVacio titulo="No hay eventos próximos" mensaje="Crea el primero para que aparezca aquí.">
        <Link to="/eventos/nuevo" className="btn btn-primary">
          Crear evento
        </Link>
      </EstadoVacio>
    );
  }

  return (
    <div className="row g-3">
      {proximos.map((evento) => (
        <div className="col-12 col-md-6 col-lg-4" key={evento.id}>
          <TarjetaEvento evento={evento} inscritos={conteo[evento.id] || 0} />
        </div>
      ))}
    </div>
  );
}
