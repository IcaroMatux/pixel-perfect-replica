import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCheck, ChevronDown, LockKeyhole, MessageCircle, MoreVertical, Send, Signal, BatteryFull, Wifi, Smile, Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { clinic } from '@/lib/clinic';
import { availableSlots, clockNow, formatDate, isOpen, nextOpening, type ClockMode, type Slot } from '@/lib/demo';
import { useDemo } from './demo-provider';

type Stage = 'menu' | 'name' | 'coverage' | 'reason' | 'slot' | 'done' | 'suggested';
type Message = { id: number; text: string; from: 'bot' | 'patient'; time: string };
const menu = ['Agendar avaliação', 'Atende meu convênio?', 'Endereço e horário', 'Falar com a recepção'];
const greeting = `Olá! Seja bem-vindo à ${clinic.name}.\nComo podemos cuidar do seu sorriso hoje?`;
export function PatientSimulator() {
  const { now, appointments, addAppointment, updateAppointment } = useDemo();
  const [mode, setMode] = useState<ClockMode>('now');
  const simulatedNow = clockNow(mode, now);
  const [messages, setMessages] = useState<Message[]>([{ id: 0, text: greeting, from: 'bot', time: 'Agora' }]);
  const [stage, setStage] = useState<Stage>('menu');
  const [draft, setDraft] = useState('');
  const [name, setName] = useState('');
  const [coverage, setCoverage] = useState('');
  const [reason, setReason] = useState('');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const lastStatus = useRef('');
  const scroll = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const clock = simulatedNow.slice(11, 16);
  const slots = availableSlots(simulatedNow, appointments);
  const push = (text: string, from: Message['from'] = 'bot') => setMessages(previous => [...previous, { id: (previous.at(-1)?.id ?? 0) + 1, text, from, time: clock }]);
  useEffect(() => { if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight; }, [messages, stage]);
  useEffect(() => {
    const request = appointments.find(a => a.id === requestId);
    if (!request || request.status === lastStatus.current) return;
    lastStatus.current = request.status;
    const time = simulatedNow.slice(11, 16);
    let text = '';
    if (request.status === 'scheduled') text = `${request.name.split(' ')[0]}, sua avaliação foi confirmada pela recepção para ${formatDate(request.date)} às ${request.time}. Esperamos por você!`;
    if (request.status === 'suggested') { text = `A recepção sugeriu um novo horário: ${formatDate(request.date)} às ${request.time}. Funciona para você?`; setStage('suggested'); }
    if (request.status === 'rejected') text = 'A recepção não conseguiu confirmar esse horário. Você pode fazer um novo pedido ou falar com nossa equipe.';
    if (text) setMessages(previous => [...previous, { id: (previous.at(-1)?.id ?? 0) + 1, text, from: 'bot', time }]);
  }, [appointments, requestId, simulatedNow]);
  function handoff() {
    if (isOpen(simulatedNow)) push('Sua mensagem foi encaminhada à recepção. Nossa equipe fala com você em breve.');
    else {
      const opening = nextOpening(simulatedNow);
      push(`Sua mensagem foi encaminhada à recepção. Estamos fora do horário, mas nossa equipe volta ${formatDate(opening.date, { weekday: 'long', day: '2-digit', month: 'short' })} às ${opening.time}. Retornaremos assim que possível.`);
    }
    setStage('done');
  }
  function book(slot: Slot) {
    if (!availableSlots(simulatedNow, appointments, 80).some(s => s.date === slot.date && s.time === slot.time)) { setNotice('Esse horário não está mais disponível. Escolha outro.'); return; }
    push(`${formatDate(slot.date)} às ${slot.time}`, 'patient');
    const id = crypto.randomUUID();
    addAppointment({ id, name, coverage, reason, date: slot.date, time: slot.time, status: 'pending', outsideHours: !isOpen(simulatedNow), createdAt: simulatedNow });
    setRequestId(id); lastStatus.current = 'pending';
    push(`Pronto! Seu pedido de avaliação para ${formatDate(slot.date)} às ${slot.time} foi enviado. A recepção confirma com você em breve.`);
    setStage('done'); setNotice('Pedido enviado à recepção');
  }
  function respond(value: string) {
    const text = value.trim(); if (!text) return;
    setDraft(''); setNotice('');
    const normalized = text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (stage === 'slot') {
      const slot = slots.find(s => `${formatDate(s.date)} às ${s.time}` === text || s.time === text);
      if (slot) book(slot); else push('Escolha um dos horários disponíveis abaixo.');
      return;
    }
    push(text, 'patient');
    if (stage === 'name') { setName(text.slice(0, 80)); push(`Prazer, ${text.split(' ')[0]}! Seu atendimento será particular ou pelo convênio?`); setStage('coverage'); return; }
    if (stage === 'coverage') {
      if (!normalized.includes('particular') && !normalized.includes('hapvida')) { push(`Atendemos particular e ${clinic.insurance}. Qual você prefere?`); return; }
      setCoverage(normalized.includes('hapvida') ? clinic.insurance : 'Particular'); push('Qual é o motivo da sua avaliação?'); setStage('reason'); return;
    }
    if (stage === 'reason') { setReason(text.slice(0, 120)); push('Qual destes horários fica melhor para você?'); setStage('slot'); return; }
    if (stage === 'suggested' && normalized.includes('aceitar') && requestId) {
      updateAppointment(requestId, { status: 'confirmed' }); push('Combinado! Seu novo horário está confirmado. Até breve.'); setStage('done'); return;
    }
    if (normalized.includes('agendar') || normalized.includes('avaliacao')) { push('Vamos agendar sua avaliação. Qual é o seu nome?'); setStage('name'); window.setTimeout(() => input.current?.focus(), 100); }
    else if (normalized.includes('convenio') || normalized.includes('hapvida')) { push(`Sim! Atendemos ${clinic.insurance}, além de particular. Deseja agendar uma avaliação?`); setStage('menu'); }
    else if (normalized.includes('endereco') || normalized.includes('horario')) { push(`${clinic.address}\n\n${clinic.hoursLabel.join('\n')}\n\nQuer agendar uma avaliação?`); setStage('menu'); }
    else if (normalized.includes('recepcao')) handoff();
    else { push('Posso ajudar com uma avaliação, convênio, endereço ou encaminhar você à recepção. O que você prefere?'); setStage('menu'); }
  }
  const options = stage === 'menu' ? menu : stage === 'coverage' ? ['Particular', clinic.insurance] : stage === 'reason' ? ['Dor no dente', 'Limpeza', 'Estética', 'Prótese', 'Outro'] : stage === 'done' ? ['Agendar avaliação', 'Falar com a recepção'] : stage === 'suggested' ? ['Aceitar novo horário', 'Falar com a recepção'] : [];
  return <section className="patient-area" aria-labelledby="patient-title">
    <div className="section-heading"><span className="section-number">01</span><h2 id="patient-title">WhatsApp do paciente</h2><MessageCircle className="section-end-icon" /></div>
    <div className="clock-control"><label htmlFor="clock-mode"><Clock3 />Simular horário</label><div className="select-wrapper"><select id="clock-mode" value={mode} onChange={e => setMode(e.target.value as ClockMode)}><option value="now">Agora</option><option value="tuesday-night">21h de terça</option><option value="sunday">Domingo 10h</option></select><ChevronDown /></div></div>
    <div className="phone">
      <div className="phone-status"><strong>{clock}</strong><span><Signal /><Wifi /><BatteryFull /></span></div>
      <div className="chat-header"><ArrowLeft className="chat-back" /><span className="chat-avatar"><Smile /></span><div><strong>{clinic.name}</strong><small><span className="chat-online-dot" /> Atendimento automático</small></div><MoreVertical className="chat-more" /></div>
      <div className="chat-body" ref={scroll} role="log" aria-label="Conversa do paciente" aria-live="polite">
        <span className="chat-day">Hoje</span>
        <span className="chat-security"><LockKeyhole /> Conversa de demonstração · dados fictícios</span>
        {mode !== 'now' && <div className="out-of-office"><Clock3 /> Fora do horário da recepção<span>Atendimento automático ativo</span></div>}
        {messages.map(message => <div key={message.id} className={`chat-message ${message.from === 'patient' ? 'from-patient' : 'from-bot'}`}><p>{message.text}</p><span className="message-time">{message.time === 'Agora' ? clock : message.time}{message.from === 'patient' && <CheckCheck />}</span></div>)}
        {options.length > 0 && <div className="quick-replies">{options.map(option => <Button key={option} variant="chat" onClick={() => respond(option)}>{option}<ArrowRight /></Button>)}</div>}
        {stage === 'name' && <div className="name-hint"><span>Paciente de exemplo</span><Button variant="chat" onClick={() => respond('Mariana Costa')}>Mariana Costa<ArrowRight /></Button></div>}
        {stage === 'slot' && <div className="quick-replies slot-replies">{slots.map(slot => <Button variant="chat" key={`${slot.date}-${slot.time}`} onClick={() => book(slot)}>{formatDate(slot.date, { weekday: 'short', day: '2-digit', month: 'short' })}<strong>{slot.time}</strong><ArrowRight /></Button>)}{slots.length === 0 && <p>Sem horários disponíveis. Fale com a recepção.</p>}</div>}
      </div>
      <form className="chat-composer" onSubmit={e => { e.preventDefault(); respond(draft); }}><Input ref={input} aria-label={stage === 'name' ? 'Nome do paciente' : 'Mensagem do paciente'} placeholder={stage === 'name' ? 'Digite seu nome...' : 'Digite uma mensagem...'} value={draft} onChange={e => setDraft(e.target.value)} maxLength={160} /><Button variant="send" size="icon" type="submit" disabled={!draft.trim()} aria-label="Enviar mensagem"><Send /></Button></form>
    </div>
    <div className="simulator-status"><span className="live-dot" />Atendimento automático ativo<span className="status-lock"><LockKeyhole />Simulação</span></div>
    {notice && <p className="patient-notice" role="status"><Check />{notice}</p>}
  </section>;
}
