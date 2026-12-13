import { calcularOcupacion, claseTipo, formatearFecha, formatearFechaHora } from './formato';
import { contarPorParticipante } from './conteos';

describe('formatearFecha', () => {
  it('muestra la fecha en un formato legible en español', () => {
    const texto = formatearFecha('2027-01-12');
    expect(texto).toMatch(/12/);
    expect(texto).toMatch(/2027/);
    expect(texto.toLowerCase()).toMatch(/ene/);
  });
  it('devuelve vacío si no hay fecha', () => {
    expect(formatearFecha('')).toBe('');
    expect(formatearFecha(undefined)).toBe('');
  });
});

describe('formatearFechaHora', () => {
  it('formatea una marca de tiempo ISO', () => {
    expect(formatearFechaHora('2026-12-01T10:15:00.000Z')).toMatch(/2026/);
  });
  it('devuelve vacío si no hay valor', () => {
    expect(formatearFechaHora(null)).toBe('');
  });
});

describe('calcularOcupacion', () => {
  it('calcula disponibles y porcentaje', () => {
    expect(calcularOcupacion(3, 12)).toEqual({ ocupados: 3, disponibles: 9, porcentaje: 25, lleno: false });
  });
  it('marca el evento como lleno cuando se alcanza el cupo', () => {
    expect(calcularOcupacion(10, 10)).toMatchObject({ disponibles: 0, porcentaje: 100, lleno: true });
  });
  it('no pasa del 100 % si hay más inscritos que cupo', () => {
    expect(calcularOcupacion(15, 10)).toMatchObject({ disponibles: 0, porcentaje: 100, lleno: true });
  });
  it('trata un cupo de 0 como lleno y tolera valores inválidos', () => {
    expect(calcularOcupacion(0, 0).lleno).toBe(true);
    expect(calcularOcupacion(undefined, 'x').porcentaje).toBe(100);
  });
});

describe('claseTipo', () => {
  it('genera la clase CSS según el tipo', () => {
    expect(claseTipo('Taller')).toBe('tipo-taller');
    expect(claseTipo(undefined)).toBe('tipo-');
  });
});

describe('contarPorParticipante', () => {
  it('cuenta las inscripciones de cada participante', () => {
    const conteo = contarPorParticipante([{ participanteId: 1 }, { participanteId: 2 }, { participanteId: 1 }]);
    expect(conteo).toEqual({ 1: 2, 2: 1 });
  });
});
