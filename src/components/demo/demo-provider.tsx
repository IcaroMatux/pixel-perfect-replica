import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { FALLBACK_NOW, clinicNow, isAppointment, seedAppointments, type Appointment } from '@/lib/demo';

type DemoContextValue = {
  appointments: Appointment[]; now: string; resetKey: number;
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (id: string, update: Partial<Appointment>) => void;
  reset: () => void;
};
const DemoContext = createContext<DemoContextValue | null>(null);
const STORAGE_KEY = 'base01-clinic-demo-v1';
export function DemoProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(FALLBACK_NOW);
  const [appointments, setAppointments] = useState<Appointment[]>(() => seedAppointments(FALLBACK_NOW));
  const [ready, setReady] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => {
    const time = clinicNow(); setNow(time);
    let restored = false;
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (Array.isArray(stored) && stored.every(isAppointment)) { setAppointments(stored); restored = true; }
    } catch { /* A demonstração continua quando armazenamento não está disponível. */ }
    if (!restored) setAppointments(seedAppointments(time));
    setReady(true);
    const timer = window.setInterval(() => setNow(clinicNow()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments)); } catch { /* Estado em memória é suficiente. */ }
  }, [appointments, ready]);
  const value: DemoContextValue = {
    appointments, now, resetKey,
    addAppointment: a => setAppointments(previous => [a, ...previous]),
    updateAppointment: (id, update) => setAppointments(previous => previous.map(a => a.id === id ? { ...a, ...update } : a)),
    reset: () => { const time = clinicNow(); setNow(time); setAppointments(seedAppointments(time)); setResetKey(k => k + 1); },
  };
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('A demonstração precisa do seu contexto.');
  return context;
}
