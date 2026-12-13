import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import CampoFormulario from './CampoFormulario';
import ConfirmModal from './ConfirmModal';
import EstadoVacio from './EstadoVacio';
import ErrorMensaje from './ErrorMensaje';
import Loader from './Loader';
import Navbar from './Navbar';
import Toasts from './Toasts';
import BuscadorEventos from './BuscadorEventos';

const FUTURO = { v7_startTransition: true, v7_relativeSplatPath: true };

describe('Loader, EstadoVacio y ErrorMensaje', () => {
  it('Loader muestra el texto y es anunciado como estado', () => {
    render(<Loader texto="Cargando eventos…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando eventos…');
  });

  it('EstadoVacio muestra título, mensaje y contenido adicional', () => {
    render(
      <EstadoVacio titulo="Sin resultados" mensaje="Prueba otra búsqueda">
        <button>Crear</button>
      </EstadoVacio>,
    );
    expect(screen.getByRole('heading', { name: 'Sin resultados' })).toBeInTheDocument();
    expect(screen.getByText('Prueba otra búsqueda')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Crear' })).toBeInTheDocument();
  });

  it('ErrorMensaje muestra el aviso y permite reintentar', async () => {
    const reintentar = jest.fn();
    render(<ErrorMensaje mensaje="No hay conexión" onReintentar={reintentar} />);
    expect(screen.getByRole('alert')).toHaveTextContent('No hay conexión');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(reintentar).toHaveBeenCalledTimes(1);
  });

  it('ErrorMensaje no muestra el botón si no hay función de reintento', () => {
    render(<ErrorMensaje mensaje="Error" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('CampoFormulario', () => {
  it('asocia la etiqueta con el campo', () => {
    render(<CampoFormulario id="titulo" etiqueta="Título" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Título')).toBeInTheDocument();
  });

  it('muestra el error, lo marca como inválido y lo enlaza con aria-describedby', () => {
    render(<CampoFormulario id="titulo" etiqueta="Título" error="Es obligatorio" ayuda="Pista" value="" onChange={() => {}} />);
    const campo = screen.getByLabelText('Título');
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo).toHaveClass('is-invalid');
    expect(campo).toHaveAccessibleDescription(/Es obligatorio/);
    expect(screen.getByText('Pista')).toBeInTheDocument();
  });

  it('sin error el campo es válido', () => {
    render(<CampoFormulario id="titulo" etiqueta="Título" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Título')).toHaveAttribute('aria-invalid', 'false');
  });

  it('renderiza un select con sus opciones', async () => {
    const cambio = jest.fn();
    render(<CampoFormulario id="tipo" etiqueta="Tipo" tipo="select" opciones={['Taller', 'Seminario']} value="" onChange={cambio} />);
    await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'Taller');
    expect(cambio).toHaveBeenCalled();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('renderiza un textarea', () => {
    render(<CampoFormulario id="desc" etiqueta="Descripción" tipo="textarea" value="hola" onChange={() => {}} />);
    expect(screen.getByLabelText('Descripción').tagName).toBe('TEXTAREA');
  });
});

describe('ConfirmModal', () => {
  const props = { titulo: 'Eliminar', mensaje: '¿Seguro?', onConfirmar: jest.fn(), onCancelar: jest.fn() };
  beforeEach(() => jest.clearAllMocks());

  it('no se muestra cuando está cerrado', () => {
    render(<ConfirmModal abierto={false} {...props} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('muestra el diálogo con el foco en Cancelar (opción segura)', () => {
    render(<ConfirmModal abierto {...props} />);
    expect(screen.getByRole('dialog', { name: 'Eliminar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
  });

  it('confirma y cancela con sus botones', async () => {
    render(<ConfirmModal abierto {...props} textoConfirmar="Borrar" />);
    await userEvent.click(screen.getByRole('button', { name: 'Borrar' }));
    expect(props.onConfirmar).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(props.onCancelar).toHaveBeenCalledTimes(1);
  });

  it('se cierra con la tecla Escape', async () => {
    render(<ConfirmModal abierto {...props} />);
    await userEvent.keyboard('{Escape}');
    expect(props.onCancelar).toHaveBeenCalled();
  });

  it('deshabilita la confirmación mientras procesa', () => {
    render(<ConfirmModal abierto procesando {...props} />);
    expect(screen.getByRole('button', { name: 'Procesando…' })).toBeDisabled();
  });
});

describe('Toasts', () => {
  it('muestra los avisos y notifica el cierre', async () => {
    const cerrar = jest.fn();
    render(<Toasts avisos={[{ id: 7, mensaje: 'Listo', tipo: 'success' }]} onCerrar={cerrar} />);
    expect(screen.getByText('Listo')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(cerrar).toHaveBeenCalledWith(7);
  });
});

describe('Navbar', () => {
  const renderizar = (ruta = '/') =>
    render(
      <MemoryRouter initialEntries={[ruta]} future={FUTURO}>
        <Navbar />
      </MemoryRouter>,
    );

  it('muestra los enlaces principales y marca la sección activa', () => {
    renderizar('/eventos');
    expect(screen.getByRole('link', { name: 'Eventos' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Participantes' })).toBeInTheDocument();
  });

  it('el botón de menú despliega y oculta la navegación en móvil', async () => {
    renderizar();
    const boton = screen.getByRole('button', { name: /menú/i });
    expect(boton).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(boton);
    expect(boton).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('link', { name: 'Participantes' }));
    expect(boton).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Navbar (logo)', () => {
  it('el logotipo lleva al inicio y cierra el menú abierto', async () => {
    render(
      <MemoryRouter initialEntries={['/eventos']} future={FUTURO}>
        <Navbar />
      </MemoryRouter>,
    );
    const boton = screen.getByRole('button', { name: /menú/i });
    await userEvent.click(boton);
    await userEvent.click(screen.getByRole('link', { name: 'EventosU' }));
    expect(boton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveClass('active');
  });
});

describe('BuscadorEventos', () => {
  it('presionar Enter en la búsqueda no recarga la página', async () => {
    const onTexto = jest.fn();
    render(<BuscadorEventos texto="" tipo="" onTexto={onTexto} onTipo={() => {}} />);
    await userEvent.type(screen.getByRole('searchbox'), '{Enter}');
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('avisa los cambios de texto y de tipo', async () => {
    const onTexto = jest.fn();
    const onTipo = jest.fn();
    render(<BuscadorEventos texto="" tipo="" onTexto={onTexto} onTipo={onTipo} />);
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar eventos' }), 'r');
    expect(onTexto).toHaveBeenCalledWith('r');
    await userEvent.selectOptions(screen.getByLabelText('Filtrar por tipo'), 'Taller');
    expect(onTipo).toHaveBeenCalledWith('Taller');
  });
});
