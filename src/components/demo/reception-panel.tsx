import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CalendarCheck2, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Inbox, MoreHorizontal, Send, ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { availableSlots, formatDate, shiftDate, statusLabels, weekStart, type Appointment } from '@/lib/demo';
import { clinic } from '@/lib/clinic';
import { useDemo } from './demo-provider';
import { ExampleBadge } from './demo-header';

export function ReceptionPanel() {
  const { appointments, updateAppointment, now } = useDemo();
  const [view, setView] = useState<'day' | 'week'>('day');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<Appointment | null>(null);
  const [suggestedSlot, setSuggestedSlot] = useState('');
  const [reminderId, setReminderId] = useState('');
  const [feedback, setFeedback] = useState('');
  const date = selectedDate ?? now.slice(0, 10);
  const start = weekStart(date);
  const pending = appointments.filter(a => a.status === 'pending' || a.status === 'suggested');
  const scheduled = appointments.filter(a => !['pending', 'rejected', 'suggested'].includes(a.status));
  const visible = scheduled.filter(a => view === 'day' ? a.date === date : a.date >= start && a.date <= shiftDate(start, 6)).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const todayCount = appointments.filter(a => a.date === now.slice(0, 10) && a.status !== 'rejected').length;
  const week = weekStart(now);
  const outsideCount = appointments.filter(a => a.outsideHours && a.createdAt.slice(0, 10) >= week && a.createdAt.slice(0, 10) <= shiftDate(week, 6)).length;
  const rate = scheduled.length ? Math.round(scheduled.filter(a => a.status === 'confirmed').length / scheduled.length * 100) : 0;
  const reminderOptions = scheduled.filter(a => a.status !== 'missed').sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const reminder = reminderOptions.find(a => a.id === reminderId) ?? reminderOptions.find(a => a.status === 'reminder') ?? reminderOptions[0];
  const suggestionSlots = availableSlots(now, appointments, 16);
  function update(id: string, status: Appointment['status'], text: string) { updateAppointment(id, { status }); setFeedback(text); }
  const metrics = [
    { label: 'Agendamentos hoje', value: String(todayCount).padStart(2, '0'), icon: CalendarDays, tone: 'brand', detail: 'Confirmados e novos pedidos' },
    { label: 'Pedidos fora do horário', value: String(outsideCount).padStart(2, '0'), icon: Clock3, tone: 'amber', detail: 'Nesta semana' },
    { label: 'Taxa de confirmação', value: `${rate}%`, icon: CalendarCheck2, tone: 'green', detail: 'Confirmados pelo paciente' },
    { label: 'Faltas evitadas no mês', value: '12', icon: ShieldCheck, tone: 'blue', detail: 'Exemplo de resultado mensal' },
  ];
  return <section className="reception-area" aria-labelledby="reception-title">
    <div className="section-heading"><span className="section-number">02</span><h2 id="reception-title">Painel da recepção</h2><span className="reception-live"><span className="live-dot" />Em tempo real</span></div>
    <div className="metrics-grid">{metrics.map(metric => <article key={metric.label} className="metric"><div className="metric-top"><span>{metric.label}</span><span className={`metric-icon tone-${metric.tone}`}><metric.icon /></span></div><strong className="metric-value">{metric.value}</strong><span className="metric-detail">{metric.detail}</span></article>)}</div>
    <section className="requests-section" aria-labelledby="requests-title">
      <div className="subsection-heading"><div><h3 id="requests-title">Novos pedidos</h3><span className="count-badge">{pending.length}</span></div><span className="muted-caption"><span className="live-dot" />Atualização automática</span></div>
      <div className="request-list" aria-live="polite">
        {pending.map(a => <article className="request-card" key={a.id}>
          <div className="request-avatar">{a.name.split(' ').slice(0, 2).map(n => n[0]).join('')}</div>
          <div className="request-content"><div className="request-title"><h4>{a.name}</h4>{a.outsideHours && <span className="outside-badge"><Clock3 />Chegou fora do horário</span>}{a.status === 'suggested' && <span className="status-pill status-suggested">Horário sugerido</span>}</div><p>{a.coverage}<span>·</span>{a.reason}</p><div className="request-bottom"><span className="request-date"><CalendarDays />{formatDate(a.date, { day: '2-digit', month: 'short' })}<span>às</span><strong>{a.time}</strong></span><div className="request-actions"><Button size="sm" onClick={() => update(a.id, 'scheduled', `Consulta de ${a.name} confirmada.`)}><Check />Confirmar</Button><Button variant="ghost" size="sm" onClick={() => { setSuggestion(a); setSuggestedSlot(''); }}>Sugerir outro horário</Button><Button variant="ghost" size="icon" className="reject-button" aria-label={`Recusar pedido de ${a.name}`} title="Recusar pedido" onClick={() => update(a.id, 'rejected', `Pedido de ${a.name} recusado.`)}><X /></Button></div></div></div>
        </article>)}
        {pending.length === 0 && <div className="empty-state"><Inbox /><strong>Tudo em dia por aqui</strong><p>Nenhum pedido aguardando a recepção.</p></div>}
      </div>
    </section>
    <section className="agenda-section" aria-labelledby="agenda-title">
      <div className="subsection-heading"><div><h3 id="agenda-title">Agenda</h3><span className="agenda-count">{visible.length} consultas</span></div><div className="segmented-control" aria-label="Visualização da agenda"><Button variant="ghost" size="sm" aria-pressed={view === 'day'} className={view === 'day' ? 'selected' : ''} onClick={() => setView('day')}>Dia</Button><Button variant="ghost" size="sm" aria-pressed={view === 'week'} className={view === 'week' ? 'selected' : ''} onClick={() => setView('week')}>Semana</Button></div></div>
      <div className="agenda-toolbar"><div><CalendarDays /><strong>{view === 'day' ? formatDate(date, { weekday: 'long', day: '2-digit', month: 'long' }) : `${formatDate(start)} – ${formatDate(shiftDate(start, 6))}`}</strong></div><div><Button size="icon" variant="ghost" aria-label={view === 'day' ? 'Dia anterior' : 'Semana anterior'} onClick={() => setSelectedDate(shiftDate(date, view === 'day' ? -1 : -7))}><ChevronLeft /></Button><Button variant="ghost" size="sm" onClick={() => { setSelectedDate(null); setView('day'); }}>Hoje</Button><Button size="icon" variant="ghost" aria-label={view === 'day' ? 'Próximo dia' : 'Próxima semana'} onClick={() => setSelectedDate(shiftDate(date, view === 'day' ? 1 : 7))}><ChevronRight /></Button></div></div>
      <div className="agenda-table"><div className="agenda-table-header"><span>{view === 'day' ? 'HORÁRIO' : 'DIA / HORÁRIO'}</span><span>PACIENTE / ATENDIMENTO</span><span>STATUS</span></div>{visible.map(a => <div className="agenda-row" key={a.id}><div className="agenda-time">{view === 'week' && <small>{formatDate(a.date, { weekday: 'short', day: '2-digit' })}</small>}<strong>{a.time}</strong><small>30 min</small></div><div className="agenda-patient"><strong>{a.name}</strong><small>{a.reason}<span>·</span>{a.coverage}</small></div><div className="agenda-status"><span className={`status-pill status-${a.status}`}>{a.status === 'confirmed' ? <Check /> : a.status === 'reminder' ? <Send /> : a.status === 'reschedule' ? <ArrowDownLeft /> : a.status === 'missed' ? <X /> : <CalendarCheck2 />}{statusLabels[a.status]}</span><div className="select-wrapper status-edit"><select aria-label={`Alterar status de ${a.name}`} value={a.status} onChange={e => update(a.id, e.target.value as Appointment['status'], `Status de ${a.name} atualizado.`)}>{(['scheduled', 'reminder', 'confirmed', 'reschedule', 'missed'] as const).map(status => <option key={status} value={status}>{statusLabels[status]}</option>)}</select><MoreHorizontal /></div></div></div>)}{visible.length === 0 && <div className="empty-state agenda-empty"><CalendarDays /><p>Nenhuma consulta neste período.</p></div>}</div>
    </section>
    <section className="reminders-section" aria-labelledby="reminders-title">
      <div className="subsection-heading"><div><h3 id="reminders-title">Lembretes</h3><span className="small-label">NA VÉSPERA</span></div><span className="reminder-caption"><span className="live-dot" />Dados de exemplo</span></div>
      {reminder ? <><div className="reminder-meta"><span className="reminder-avatar"><MessageIcon /></span><div className="select-wrapper reminder-select"><select aria-label="Paciente do lembrete" value={reminder.id} onChange={e => setReminderId(e.target.value)}>{reminderOptions.map(a => <option value={a.id} key={a.id}>{a.name} · {formatDate(a.date)} às {a.time}</option>)}</select><ChevronDown /></div><Button variant="ghost" size="icon" aria-label="Simular envio do lembrete" title="Simular envio do lembrete" onClick={() => update(reminder.id, 'reminder', 'Lembrete de exemplo enviado.')}><Send /></Button></div><div className="reminder-message"><p>Olá, {reminder.name.split(' ')[0]}! Sua avaliação na {clinic.name} está marcada para {formatDate(reminder.date)} às <strong>{reminder.time}</strong>. Podemos confirmar sua presença?</p><div className="reminder-actions"><Button variant="outline" size="sm" onClick={() => update(reminder.id, 'confirmed', 'Paciente confirmou a presença no lembrete.')}><Check />Confirmar</Button><Button variant="ghost" size="sm" onClick={() => update(reminder.id, 'reschedule', 'Paciente solicitou remarcação pelo lembrete.')}><CalendarDays />Remarcar</Button><span className={`reminder-result status-${reminder.status}`}>{statusLabels[reminder.status]}</span></div></div></> : <div className="empty-state"><p>Nenhuma consulta para enviar lembrete.</p></div>}
    </section>
    <div className="reception-bottom"><ExampleBadge /><span>Todos os pacientes e resultados são fictícios.</span></div>
    <span className="sr-only" role="status">{feedback}</span>
    <Dialog open={suggestion !== null} onOpenChange={open => { if (!open) setSuggestion(null); }}><DialogContent><DialogHeader><DialogTitle>Sugerir outro horário</DialogTitle><DialogDescription>Escolha um horário livre para {suggestion?.name}. A sugestão aparecerá na conversa do paciente, se o pedido veio do simulador.</DialogDescription></DialogHeader><label htmlFor="suggestion-slot" className="form-label">Novo horário</label><select id="suggestion-slot" className="form-select" value={suggestedSlot} onChange={e => setSuggestedSlot(e.target.value)}><option value="">Selecione um horário</option>{suggestionSlots.map(s => <option key={`${s.date}|${s.time}`} value={`${s.date}|${s.time}`}>{formatDate(s.date, { weekday: 'long', day: '2-digit', month: 'short' })} às {s.time}</option>)}</select><DialogFooter><Button variant="outline" onClick={() => setSuggestion(null)}>Cancelar</Button><Button disabled={!suggestedSlot} onClick={() => { const [newDate, newTime] = suggestedSlot.split('|'); if (!suggestion || !newDate || !newTime) return; updateAppointment(suggestion.id, { date: newDate, time: newTime, status: 'suggested' }); setSuggestion(null); setFeedback('Novo horário sugerido ao paciente.'); }}><Send />Enviar sugestão</Button></DialogFooter></DialogContent></Dialog>
  </section>;
}
function MessageIcon() { return <ArrowUpRight />; }
