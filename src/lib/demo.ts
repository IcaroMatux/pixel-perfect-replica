import { clinic } from './clinic';

export type AppointmentStatus = 'pending' | 'scheduled' | 'reminder' | 'confirmed' | 'reschedule' | 'missed' | 'rejected' | 'suggested';
export type Appointment = {
  id: string; name: string; coverage: string; reason: string; date: string; time: string;
  status: AppointmentStatus; outsideHours: boolean; createdAt: string;
};
export type ClockMode = 'now' | 'tuesday-night' | 'sunday';
export type Slot = { date: string; time: string };
export const FALLBACK_NOW = '2026-12-01T10:30:00';
export const statusLabels: Record<AppointmentStatus, string> = {
  pending: 'Aguardando recepção', scheduled: 'Consulta confirmada', reminder: 'Lembrete enviado', confirmed: 'Confirmado pelo paciente',
  reschedule: 'Remarcar', missed: 'Faltou', rejected: 'Recusado', suggested: 'Novo horário sugerido',
};
export function clinicNow(): string {
  const parts = new Intl.DateTimeFormat('sv-SE', { timeZone: clinic.timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(new Date());
  return parts.replace(' ', 'T');
}
export function dateObject(date: string) { return new Date(`${date.slice(0, 10)}T12:00:00Z`); }
export function shiftDate(date: string, days: number): string {
  const d = dateObject(date); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10);
}
export function weekStart(date: string): string {
  const day = dateObject(date).getUTCDay(); return shiftDate(date, -(day === 0 ? 6 : day - 1));
}
export function formatDate(date: string, options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' }): string {
  return new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: 'UTC' }).format(dateObject(date));
}
export function officeHours(date: string) {
  const day = dateObject(date).getUTCDay();
  if (day === 0) return null;
  return day === 6 ? clinic.hours.saturday : clinic.hours.weekdays;
}
export function isOpen(now: string): boolean {
  const hours = officeHours(now);
  const minutes = Number(now.slice(11, 13)) * 60 + Number(now.slice(14, 16));
  return hours !== null && minutes >= hours.open && minutes < hours.close;
}
export function clockNow(mode: ClockMode, now: string): string {
  if (mode === 'now') return now;
  const start = weekStart(now);
  return `${shiftDate(start, mode === 'sunday' ? 6 : 1)}T${mode === 'sunday' ? '10:00:00' : '21:00:00'}`;
}
export function timeString(minutes: number) { return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`; }
export function nextOpening(now: string): Slot {
  for (let n = 0; n < 8; n++) {
    const date = shiftDate(now, n); const hours = officeHours(date);
    if (!hours) continue;
    const minutes = Number(now.slice(11, 13)) * 60 + Number(now.slice(14, 16));
    if (n === 0 && minutes >= hours.open) continue;
    return { date, time: timeString(hours.open) };
  }
  return { date: shiftDate(now, 1), time: '08:30' };
}
export function availableSlots(now: string, appointments: Appointment[], count = 4): Slot[] {
  const slots: Slot[] = [];
  for (let n = 0; n < 30 && slots.length < count; n++) {
    const date = shiftDate(now, n); const hours = officeHours(date);
    if (!hours) continue;
    for (let minute = hours.open; minute + 30 <= hours.close && slots.length < count; minute += 30) {
      const time = timeString(minute);
      if (`${date}T${time}:00` <= now) continue;
      if (appointments.some(a => a.date === date && a.time === time && a.status !== 'rejected')) continue;
      slots.push({ date, time });
    }
  }
  return slots;
}
export function seedAppointments(now: string): Appointment[] {
  const start = weekStart(now); const today = now.slice(0, 10);
  const next = availableSlots(now, [], 3);
  const rows: Array<[string, string, string, string, string, AppointmentStatus, boolean]> = [
    ['Mariana Costa', 'Hapvida Odonto', 'Limpeza', today, '09:00', 'confirmed', false],
    ['João Pedro Silva', 'Particular', 'Avaliação', today, '10:30', 'reminder', true],
    ['Ana Beatriz Lima', 'Hapvida Odonto', 'Restauração', today, '14:00', 'confirmed', false],
    ['Carlos Eduardo', 'Particular', 'Clareamento', shiftDate(start, 2), '09:30', 'confirmed', false],
    ['Fernanda Alves', 'Particular', 'Prótese', shiftDate(start, 3), '11:00', 'reschedule', false],
    ['Lucas Oliveira', 'Hapvida Odonto', 'Limpeza', shiftDate(start, 4), '15:00', 'confirmed', true],
    ['Juliana Santos', 'Particular', 'Avaliação', shiftDate(start, 5), '09:00', 'reminder', false],
    ['Pedro Henrique', 'Particular', 'Clínica geral', start, '16:00', 'missed', false],
    ['Camila Rocha', 'Hapvida Odonto', 'Dor no dente', next[0]?.date ?? shiftDate(today, 1), next[0]?.time ?? '08:30', 'pending', true],
    ['Rafael Mendes', 'Particular', 'Limpeza', next[1]?.date ?? shiftDate(today, 1), next[1]?.time ?? '09:00', 'pending', false],
  ];
  return rows.map(([name, coverage, reason, date, time, status, outsideHours], i) => ({ id: `example-${i}`, name, coverage, reason, date, time, status, outsideHours, createdAt: `${today}T08:00:00` }));
}
export function isAppointment(value: unknown): value is Appointment {
  if (!value || typeof value !== 'object') return false;
  const a = value as Record<string, unknown>;
  return ['id', 'name', 'coverage', 'reason', 'date', 'time', 'createdAt'].every(k => typeof a[k] === 'string') && typeof a['outsideHours'] === 'boolean' && typeof a['status'] === 'string' && Object.hasOwn(statusLabels, a['status']);
}
