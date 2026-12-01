import { createFileRoute } from '@tanstack/react-router';
import { DemoHeader, ExampleBadge } from '@/components/demo/demo-header';
import { PatientSimulator } from '@/components/demo/patient-simulator';
import { ReceptionPanel } from '@/components/demo/reception-panel';
import { useDemo } from '@/components/demo/demo-provider';
import { formatDate } from '@/lib/demo';
import { clinic } from '@/lib/clinic';

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): { area: 'patient' | 'reception' } => ({ area: search['area'] === 'reception' ? 'reception' : 'patient' }),
  head: () => ({ meta: [
    { title: `${clinic.name} | Demonstração de atendimento` },
    { name: 'description', content: `Demonstração fictícia do atendimento automático e painel de recepção da ${clinic.name}, em Fortaleza.` },
    { name: 'robots', content: 'noindex, nofollow' },
    { property: 'og:title', content: `${clinic.name} | Central de atendimento` },
    { property: 'og:description', content: 'Conversa do paciente, pedidos de avaliação e agenda da recepção. Demonstração com dados fictícios.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});
function Index() {
  const { area } = Route.useSearch();
  const { now, resetKey } = useDemo();
  return <><DemoHeader area={area} /><main className="workspace"><div className="workspace-heading"><div><h1>Central de atendimento</h1><p>{formatDate(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div><ExampleBadge /></div><div className={`main-dashboard active-${area}`}><PatientSimulator key={resetKey} /><ReceptionPanel key={`reception-${resetKey}`} /></div></main></>;
}
