import { createFileRoute, Link } from '@tanstack/react-router';
import { CalendarCheck2, Check, Clock3, MapPin, MessageCircle, ShieldCheck, Sparkles, Stethoscope, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DemoHeader, ExampleBadge } from '@/components/demo/demo-header';
import { clinic } from '@/lib/clinic';
import clinicAsset from '@/assets/dental-clinic.asset.json';

export const Route = createFileRoute('/site-da-clinica')({
  head: () => ({ meta: [
    { title: `${clinic.name} — Odontologia em Fortaleza | Site demonstrativo` },
    { name: 'description', content: `Conheça os serviços, convênios e horários da ${clinic.name}. Site de demonstração, sem agendamentos reais.` },
    { name: 'robots', content: 'noindex, nofollow' },
    { property: 'og:title', content: `${clinic.name} — Odontologia em Fortaleza` },
    { property: 'og:description', content: 'Seu sorriso merece cuidado de perto. Atendimento particular e Hapvida Odonto na Serrinha, Fortaleza. Site demonstrativo.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { property: 'og:image', content: clinicAsset.url },
    { name: 'twitter:image', content: clinicAsset.url },
  ] }),
  component: ClinicSite,
});
const serviceIcons = [CalendarCheck2, Stethoscope, Sparkles, Smile, Sparkles, Smile, ShieldCheck, Smile];
function ClinicSite() {
  return <><DemoHeader area="site" /><main className="site-workspace"><div className="site-heading"><div className="section-heading"><span className="section-number">03</span><h2>Site da clínica</h2></div><ExampleBadge /></div><section className="site-hero"><img src={clinicAsset.url} alt="Consultório odontológico moderno com cadeira e equipamentos; imagem ilustrativa" /><div className="site-hero-content"><span className="site-eyebrow"><Smile />ODONTOLOGIA EM FORTALEZA</span><h1>Clínica <span>Vem Sorrir</span></h1><p>Seu sorriso merece cuidado de perto.</p><Button asChild className="site-appointment"><Link to="/" search={{ area: 'patient' }}><MessageCircle />Agendar pelo WhatsApp</Link></Button></div><span className="illustration-label">Imagem ilustrativa</span></section><section className="site-services"><div className="site-section-title"><h2>Cuidado para cada sorriso</h2><span>Nossos serviços</span></div><div className="services-grid">{clinic.services.map((service, i) => { const Icon = serviceIcons[i] ?? Smile; return <article className="service-card" key={service}><Icon strokeWidth={1.6} /><h3>{service}</h3></article>; })}</div></section><section className="insurance-band"><div><h2>Seu cuidado, do seu jeito.</h2><p>Atendimento particular e pelo convênio.</p></div><span><Check />{clinic.insurance}</span></section><section className="site-location"><div><h2>Venha nos visitar</h2><div className="location-line"><MapPin /><div><strong>Nosso endereço</strong><p>{clinic.address}</p></div></div><div className="location-line"><Clock3 /><div><strong>Horário de atendimento</strong>{clinic.hoursLabel.map(line => <p key={line}>{line}</p>)}</div></div><Link to="/" search={{ area: 'patient' }} className="site-contact"><MessageCircle />{clinic.whatsapp}</Link></div><iframe src={clinic.mapUrl} title="Mapa: localização da Clínica Vem Sorrir em Fortaleza" loading="lazy" referrerPolicy="no-referrer" /></section></main></>;
}
