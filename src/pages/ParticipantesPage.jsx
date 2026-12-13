import { useMemo, useState } from 'react';
import { participantesService } from '../api/participantesService';
import { contarPorParticipante } from '../utils/conteos';
import { inscripcionesService } from '../api/inscripcionesService';
import { getMensajeError } from '../api/http';
import { useAsync } from '../hooks/useAsync';
import { useTituloPagina } from '../hooks/useTituloPagina';
import { useNotificaciones } from '../context/NotificacionesContext';
import FormularioParticipante from '../components/FormularioParticipante';
import Loader from '../components/Loader';
import ErrorMensaje from '../components/ErrorMensaje';
import EstadoVacio from '../components/EstadoVacio';

export default function ParticipantesPage() {
  useTituloPagina('Participantes');
  const { notificar } = useNotificaciones();
  const [registrando, setRegistrando] = useState(false);
  const [filtro, setFiltro] = useState('');

  const { data, loading, error, recargar } = useAsync(async () => {
    const [participantes, inscripciones] = await Promise.all([
      participantesService.listar(),
      inscripcionesService.listar(),
    ]);
    return { participantes, conteo: contarPorParticipante(inscripciones) };
  }, []);

  const registrar = async (datos) => {
    setRegistrando(true);
    try {
      await participantesService.registrar(datos);
      notificar(`${datos.nombre} se registró correctamente.`);
      recargar();
    } catch (e) {
      notificar(e.mensajeUsuario || getMensajeError(e), 'danger');
      throw e; // el formulario conserva lo escrito si algo falla
    } finally {
      setRegistrando(false);
    }
  };

  const visibles = useMemo(() => {
    if (!data) return [];
    const texto = filtro.trim().toLowerCase();
    if (!texto) return data.participantes;
    return data.participantes.filter(
      (p) => p.nombre.toLowerCase().includes(texto) || p.correo.toLowerCase().includes(texto),
    );
  }, [data, filtro]);

  return (
    <>
      <h1 className="h2 mb-4">Participantes</h1>
      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <section className="card shadow-sm" aria-labelledby="titulo-registro">
            <div className="card-body p-4">
              <h2 id="titulo-registro" className="h5 mb-3">
                Registrar participante
              </h2>
              <FormularioParticipante onSubmit={registrar} enviando={registrando} />
            </div>
          </section>
        </div>

        <div className="col-12 col-lg-8">
          <section className="card shadow-sm" aria-labelledby="titulo-lista">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 id="titulo-lista" className="h5 mb-0">
                  Registrados {data && `(${data.participantes.length})`}
                </h2>
                <div className="flex-grow-1" style={{ maxWidth: 280 }}>
                  <label htmlFor="filtro-participantes" className="visually-hidden">
                    Filtrar participantes
                  </label>
                  <input
                    id="filtro-participantes"
                    type="search"
                    className="form-control form-control-sm"
                    placeholder="Filtrar por nombre o correo"
                    value={filtro}
                    onChange={(e) => setFiltro(e.target.value)}
                  />
                </div>
              </div>

              {error && <ErrorMensaje mensaje={error} onReintentar={recargar} />}
              {loading && !data && <Loader texto="Cargando participantes…" />}

              {data && visibles.length === 0 && (
                <EstadoVacio
                  icono="bi-person-x"
                  titulo={filtro ? 'Nadie coincide con el filtro' : 'Aún no hay participantes'}
                  mensaje={filtro ? 'Prueba con otro nombre o correo.' : 'Registra al primero con el formulario.'}
                />
              )}

              {data && visibles.length > 0 && (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <caption className="visually-hidden">Participantes registrados</caption>
                    <thead>
                      <tr>
                        <th scope="col">Nombre</th>
                        <th scope="col" className="d-none d-md-table-cell">
                          Correo
                        </th>
                        <th scope="col" className="d-none d-sm-table-cell">
                          Tipo
                        </th>
                        <th scope="col" className="text-end">
                          Eventos
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibles.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="fw-semibold">{p.nombre}</div>
                            <div className="d-md-none small text-secondary text-break">{p.correo}</div>
                          </td>
                          <td className="d-none d-md-table-cell">{p.correo}</td>
                          <td className="d-none d-sm-table-cell">
                            <span className="badge text-bg-light border">{p.tipo}</span>
                          </td>
                          <td className="text-end">{data.conteo[p.id] || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
