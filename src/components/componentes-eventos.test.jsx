import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import TarjetaEvento from './TarjetaEvento';
import TablaInscritos from './TablaInscritos';
import FormularioEvento from './FormularioEvento';
import FormularioParticipante from './FormularioParticipante';

const FUTURO = { v7_startTransition: true, v7_relativeSplatPath: true };
const enRouter = (ui) => render(<MemoryRouter future={FUTURO}>{ui}</MemoryRouter>);

const evento = {
  id: 4,
  titulo: 'Taller de React',
  tipo: 'Taller',
  fecha: '2099-03-10',
  hora: '15:00',
  lugar: 'Laboratorio 1',
  cupo: 10,
  ponente: 'Ing. Prueba',
  descripcion: '',
};

describe('TarjetaEvento', () => {
  it('muestra título, tipo, lugar, ponente y ocupación', () => {
    enRouter(<TarjetaEvento evento={evento} inscritos={4} />);
    expect(screen.getByRole('heading', { name: 'Taller de React' })).toBeInTheDocument();
    expect(screen.getByText('Taller')).toBeInTheDocument();
    expect(screen.getByText('Laboratorio 1')).toBeInTheDocument();
    expect(screen.getByText('Ing. Prueba')).toBeInTheDocument();
    expect(screen.getByText('4 de 10 inscritos')).toBeInTheDocument();
    expect(screen.getByText('6 libres')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
  });

  it('enlaza al detalle del evento', () => {
    enRouter(<TarjetaEvento evento={evento} />);
    expect(screen.getByRole('link', { name: 'Ver detalle' })).toHaveAttribute('href', '/eventos/4');
  });

  it('muestra "Cupo completo" cuando no quedan lugares', () => {
    enRouter(<TarjetaEvento evento={evento} inscritos={10} />);
    expect(screen.getByText('Cupo completo')).toBeInTheDocument();
    expect(screen.getByText('Sin cupos')).toBeInTheDocument();
  });

  it('no muestra editar ni eliminar si no se pasa onEliminar', () => {
    enRouter(<TarjetaEvento evento={evento} />);
    expect(screen.queryByRole('button', { name: /Eliminar/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Editar/ })).not.toBeInTheDocument();
  });

  it('con onEliminar muestra las acciones y las dispara', async () => {
    const eliminar = jest.fn();
    enRouter(<TarjetaEvento evento={evento} onEliminar={eliminar} />);
    expect(screen.getByRole('link', { name: 'Editar Taller de React' })).toHaveAttribute('href', '/eventos/4/editar');
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Taller de React' }));
    expect(eliminar).toHaveBeenCalledWith(evento);
  });
});

describe('TablaInscritos', () => {
  const inscripciones = [
    { id: 1, fecha: '2026-12-01T10:00:00.000Z', participante: { nombre: 'Ana Torres', correo: 'ana@x.pe', tipo: 'Estudiante' } },
    { id: 2, fecha: '2026-12-02T10:00:00.000Z', participante: undefined },
  ];

  it('muestra un estado vacío cuando no hay inscritos', () => {
    render(<TablaInscritos inscripciones={[]} onQuitar={() => {}} />);
    expect(screen.getByText('Aún no hay inscritos')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('lista a los inscritos y permite quitar una inscripción', async () => {
    const quitar = jest.fn();
    render(<TablaInscritos inscripciones={inscripciones} onQuitar={quitar} />);
    const filas = screen.getAllByRole('row');
    expect(filas).toHaveLength(3); // encabezado + 2
    expect(within(filas[1]).getAllByText('Ana Torres')[0]).toBeInTheDocument();
    expect(screen.getByText('Participante eliminado')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Quitar inscripción de Ana Torres' }));
    expect(quitar).toHaveBeenCalledWith({ id: 1, participante: inscripciones[0].participante });
  });
});

describe('FormularioEvento', () => {
  const completar = async () => {
    await userEvent.type(screen.getByLabelText('Título del evento'), 'Taller de Git y GitHub');
    await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'Taller');
    await userEvent.type(screen.getByLabelText('Fecha'), '2099-05-20');
    await userEvent.type(screen.getByLabelText('Hora de inicio'), '10:30');
    await userEvent.type(screen.getByLabelText('Cupo máximo'), '25');
    await userEvent.type(screen.getByLabelText('Lugar'), '  Laboratorio   2 ');
    await userEvent.type(screen.getByLabelText('Ponente o responsable'), 'Ing. Quispe');
  };

  it('no envía y muestra errores si se intenta guardar vacío', async () => {
    const enviar = jest.fn();
    render(<FormularioEvento onSubmit={enviar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));
    expect(enviar).not.toHaveBeenCalled();
    expect(screen.getByText(/título debe tener al menos 5/)).toBeInTheDocument();
    expect(screen.getByText('Elige el tipo de evento.')).toBeInTheDocument();
    expect(screen.getByText(/cupo debe ser un número entero/)).toBeInTheDocument();
  });

  it('valida un campo al salir de él, sin esperar al envío', async () => {
    render(<FormularioEvento onSubmit={jest.fn()} />);
    await userEvent.click(screen.getByLabelText('Título del evento'));
    await userEvent.tab();
    expect(screen.getByText(/título debe tener al menos 5/)).toBeInTheDocument();
    expect(screen.queryByText('Indica dónde se realizará.')).not.toBeInTheDocument();
  });

  it('el error desaparece cuando la persona corrige el campo', async () => {
    render(<FormularioEvento onSubmit={jest.fn()} />);
    const titulo = screen.getByLabelText('Título del evento');
    await userEvent.click(titulo);
    await userEvent.tab();
    expect(screen.getByText(/título debe tener al menos 5/)).toBeInTheDocument();
    await userEvent.type(titulo, 'Un título válido');
    expect(screen.queryByText(/título debe tener al menos 5/)).not.toBeInTheDocument();
  });

  it('envía los datos limpios y con el cupo como número', async () => {
    const enviar = jest.fn();
    render(<FormularioEvento onSubmit={enviar} />);
    await completar();
    await userEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));
    expect(enviar).toHaveBeenCalledWith({
      titulo: 'Taller de Git y GitHub',
      tipo: 'Taller',
      fecha: '2099-05-20',
      hora: '10:30',
      lugar: 'Laboratorio 2',
      cupo: 25,
      ponente: 'Ing. Quispe',
      descripcion: '',
    });
  });

  it('muestra el contador de caracteres de la descripción', async () => {
    render(<FormularioEvento onSubmit={jest.fn()} />);
    await userEvent.type(screen.getByLabelText('Descripción (opcional)'), 'Hola');
    expect(screen.getByText('4/300 caracteres')).toBeInTheDocument();
  });

  it('precarga los valores al editar y permite fechas pasadas', async () => {
    const enviar = jest.fn();
    render(
      <FormularioEvento
        valoresIniciales={{ ...evento, fecha: '2000-01-01' }}
        permitirPasado
        textoBoton="Guardar cambios"
        onSubmit={enviar}
      />,
    );
    expect(screen.getByLabelText('Título del evento')).toHaveValue('Taller de React');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(enviar).toHaveBeenCalledTimes(1);
  });

  it('deshabilita el botón mientras se envía y permite cancelar', async () => {
    const cancelar = jest.fn();
    render(<FormularioEvento enviando onSubmit={jest.fn()} onCancelar={cancelar} />);
    expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(cancelar).toHaveBeenCalled();
  });
});

describe('FormularioParticipante', () => {
  const completar = async () => {
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'María Pérez');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'MARIA@Ejemplo.pe');
    await userEvent.selectOptions(screen.getByLabelText('Tipo de participante'), 'Docente');
  };

  it('muestra errores si faltan datos y no envía', async () => {
    const enviar = jest.fn();
    render(<FormularioParticipante onSubmit={enviar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(enviar).not.toHaveBeenCalled();
    expect(screen.getByText(/nombre completo/i, { selector: '.invalid-feedback' })).toBeInTheDocument();
    expect(screen.getByText(/correo válido/)).toBeInTheDocument();
  });

  it('valida el correo al salir del campo', async () => {
    render(<FormularioParticipante onSubmit={jest.fn()} />);
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'no-es-correo');
    await userEvent.tab();
    expect(screen.getByText(/correo válido/)).toBeInTheDocument();
  });

  it('envía los datos normalizados y limpia el formulario cuando todo sale bien', async () => {
    const enviar = jest.fn().mockResolvedValue({});
    render(<FormularioParticipante onSubmit={enviar} />);
    await completar();
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(enviar).toHaveBeenCalledWith({ nombre: 'María Pérez', correo: 'maria@ejemplo.pe', tipo: 'Docente' });
    expect(await screen.findByLabelText('Nombre completo')).toHaveValue('');
  });

  it('conserva lo escrito si el envío falla', async () => {
    const enviar = jest.fn().mockRejectedValue(new Error('fallo'));
    render(<FormularioParticipante onSubmit={enviar} />);
    await completar();
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(enviar).toHaveBeenCalled();
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('María Pérez');
  });
});
