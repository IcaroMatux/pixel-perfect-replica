import { describe, expect, it } from 'vitest';
import { availableSlots, clockNow, isOpen, nextOpening, seedAppointments } from '@/lib/demo';

describe('regras de horário da clínica', () => {
  it('abre em dias úteis de 8h30 às 17h e sábado de 8h às 12h', () => {
    expect(isOpen('2026-12-01T08:29:00')).toBe(false);
    expect(isOpen('2026-12-01T08:30:00')).toBe(true);
    expect(isOpen('2026-12-01T17:00:00')).toBe(false);
    expect(isOpen('2026-12-05T11:59:00')).toBe(true);
    expect(isOpen('2026-12-05T12:00:00')).toBe(false);
    expect(isOpen('2026-12-06T10:00:00')).toBe(false);
  });
  it('simula terça 21h e domingo 10h, e informa a volta da recepção', () => {
    expect(clockNow('tuesday-night', '2026-12-03T10:00:00')).toBe('2026-12-01T21:00:00');
    expect(clockNow('sunday', '2026-12-03T10:00:00')).toBe('2026-12-06T10:00:00');
    expect(nextOpening('2026-12-01T21:00:00')).toEqual({ date: '2026-12-02', time: '08:30' });
    expect(nextOpening('2026-12-06T10:00:00')).toEqual({ date: '2026-12-07', time: '08:30' });
  });
  it('oferece apenas horários futuros, dentro do expediente e livres', () => {
    const slots = availableSlots('2026-12-05T11:00:00', [], 3);
    expect(slots).toEqual([{ date: '2026-12-05', time: '11:30' }, { date: '2026-12-07', time: '08:30' }, { date: '2026-12-07', time: '09:00' }]);
    const taken = seedAppointments('2026-12-05T11:00:00').filter(a => a.status === 'pending');
    expect(availableSlots('2026-12-05T11:00:00', taken, 2)).not.toContainEqual({ date: taken[0]!.date, time: taken[0]!.time });
  });
  it('carrega de 6 a 8 consultas de exemplo na semana', () => {
    const week = seedAppointments('2026-12-01T10:00:00').filter(a => a.status !== 'pending');
    expect(week.length).toBeGreaterThanOrEqual(6);
    expect(week.length).toBeLessThanOrEqual(8);
  });
});
