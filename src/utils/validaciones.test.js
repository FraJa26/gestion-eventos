import {
  esCorreoValido,
  fechaDeHoy,
  limpiarEvento,
  limpiarParticipante,
  sanitizar,
  validarEvento,
  validarParticipante,
} from './validaciones';

const eventoValido = {
  titulo: 'Taller de React desde cero',
  tipo: 'Taller',
  fecha: '2099-01-10',
  hora: '15:00',
  lugar: 'Laboratorio 1',
  cupo: '30',
  ponente: 'Ing. Prueba',
  descripcion: 'Una descripción corta.',
};

describe('sanitizar', () => {
  it('quita < y > para evitar etiquetas HTML', () => {
    expect(sanitizar('<script>alert(1)</script>')).toBe('scriptalert(1)/script');
  });
  it('colapsa espacios y recorta los extremos', () => {
    expect(sanitizar('   Hola    mundo  ')).toBe('Hola mundo');
  });
  it('devuelve cadena vacía con null o undefined', () => {
    expect(sanitizar(null)).toBe('');
    expect(sanitizar(undefined)).toBe('');
  });
});

describe('esCorreoValido', () => {
  it.each(['ana@ejemplo.edu.pe', 'a.b@dominio.com', ' ana@ejemplo.pe '])('acepta %p', (correo) => {
    expect(esCorreoValido(correo)).toBe(true);
  });
  it.each(['', 'ana', 'ana@', '@dominio.com', 'ana@dominio', 'ana @dominio.com', null])('rechaza %p', (correo) => {
    expect(esCorreoValido(correo)).toBe(false);
  });
});

describe('fechaDeHoy', () => {
  it('devuelve el formato AAAA-MM-DD', () => {
    expect(fechaDeHoy()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('validarEvento', () => {
  it('no reporta errores con datos correctos', () => {
    expect(validarEvento(eventoValido)).toEqual({});
  });

  it('reporta todos los campos obligatorios cuando el formulario está vacío', () => {
    const errores = validarEvento({ titulo: '', tipo: '', fecha: '', hora: '', lugar: '', cupo: '', ponente: '', descripcion: '' });
    expect(Object.keys(errores).sort()).toEqual(['cupo', 'fecha', 'hora', 'lugar', 'ponente', 'tipo', 'titulo']);
  });

  it('exige un título de al menos 5 caracteres y máximo 100', () => {
    expect(validarEvento({ ...eventoValido, titulo: 'Hola' }).titulo).toMatch(/al menos 5/);
    expect(validarEvento({ ...eventoValido, titulo: 'x'.repeat(101) }).titulo).toMatch(/100/);
  });

  it('rechaza fechas pasadas, salvo que se permita (edición)', () => {
    const pasado = { ...eventoValido, fecha: '2000-01-01' };
    expect(validarEvento(pasado).fecha).toMatch(/pasado/);
    expect(validarEvento(pasado, { permitirPasado: true }).fecha).toBeUndefined();
  });

  it.each([['0'], ['-3'], ['2.5'], ['abc'], ['1001']])('rechaza el cupo %p', (cupo) => {
    expect(validarEvento({ ...eventoValido, cupo }).cupo).toBeDefined();
  });

  it('acepta cupos en el rango permitido', () => {
    expect(validarEvento({ ...eventoValido, cupo: '1' }).cupo).toBeUndefined();
    expect(validarEvento({ ...eventoValido, cupo: '1000' }).cupo).toBeUndefined();
  });

  it('limita la descripción a 300 caracteres', () => {
    expect(validarEvento({ ...eventoValido, descripcion: 'a'.repeat(301) }).descripcion).toMatch(/300/);
  });

  it('un título formado solo por espacios cuenta como vacío', () => {
    expect(validarEvento({ ...eventoValido, titulo: '      ' }).titulo).toBeDefined();
  });
});

describe('validarParticipante', () => {
  it('acepta datos correctos', () => {
    expect(validarParticipante({ nombre: 'Ana Torres', correo: 'ana@ejemplo.pe', tipo: 'Estudiante' })).toEqual({});
  });
  it('reporta nombre corto, correo inválido y tipo faltante', () => {
    const errores = validarParticipante({ nombre: 'Al', correo: 'no-es-correo', tipo: '' });
    expect(Object.keys(errores).sort()).toEqual(['correo', 'nombre', 'tipo']);
  });
});

describe('limpieza antes de enviar a la API', () => {
  it('limpiarEvento convierte el cupo a número y limpia los textos', () => {
    const limpio = limpiarEvento({ ...eventoValido, titulo: '  <b>Taller</b>  de   React ', cupo: '30' });
    expect(limpio.titulo).toBe('bTaller/b de React');
    expect(limpio.cupo).toBe(30);
    expect(limpio).not.toHaveProperty('id');
  });
  it('limpiarParticipante normaliza el correo a minúsculas', () => {
    expect(limpiarParticipante({ nombre: ' Ana  Torres ', correo: ' ANA@Ejemplo.PE ', tipo: 'Docente' })).toEqual({
      nombre: 'Ana Torres',
      correo: 'ana@ejemplo.pe',
      tipo: 'Docente',
    });
  });
});
