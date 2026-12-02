import { Link } from '@tanstack/react-router';
import { CalendarDays, Globe2, MessageCircle, RotateCcw, Smile, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { clinic } from '@/lib/clinic';
import { useDemo } from './demo-provider';

export function DemoHeader({ area }: { area: 'patient' | 'reception' | 'site' }) {
  const [resetOpen, setResetOpen] = useState(false);
  const { reset } = useDemo();
  return <>
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" search={{ area: 'patient' }} className="brand" aria-label={`${clinic.name}, início`}>
          <span className="brand-mark"><Smile strokeWidth={1.7} /></span>
          <span><strong>{clinic.name}</strong><small>{clinic.specialty} <span className="brand-divider">/</span> Fortaleza</small></span>
        </Link>
        <div className="header-actions"><span className="demo-label">DEMONSTRAÇÃO</span><Button variant="outline" className="reset-button" onClick={() => setResetOpen(true)}><RotateCcw /><span>Reiniciar demonstração</span></Button></div>
      </div>
      <nav className="top-navigation" aria-label="Áreas da demonstração">
        <Link to="/" search={{ area: 'patient' }} className={`navigation-item ${area === 'patient' ? 'is-active' : ''}`} aria-current={area === 'patient' ? 'page' : undefined}><MessageCircle /><span className="desktop-label">WhatsApp do paciente</span><span className="mobile-label">Paciente</span></Link>
        <Link to="/" search={{ area: 'reception' }} className={`navigation-item ${area === 'reception' ? 'is-active' : ''}`} aria-current={area === 'reception' ? 'page' : undefined}><CalendarDays /><span className="desktop-label">Painel da recepção</span><span className="mobile-label">Recepção</span><span className="nav-live-dot" /></Link>
        <Link to="/site-da-clinica" className={`navigation-item ${area === 'site' ? 'is-active' : ''}`} aria-current={area === 'site' ? 'page' : undefined}><Globe2 /><span className="desktop-label">Site da clínica</span><span className="mobile-label">Site da clínica</span><ArrowUpRight className="nav-arrow" /></Link>
        <span className="nav-caption"><span className="live-dot" /> Ambiente de demonstração</span>
      </nav>
    </header>
    <Dialog open={resetOpen} onOpenChange={setResetOpen}><DialogContent><DialogHeader><DialogTitle>Reiniciar demonstração?</DialogTitle><DialogDescription>As conversas e alterações serão apagadas. Os dados de exemplo serão restaurados.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setResetOpen(false)}>Cancelar</Button><Button onClick={() => { reset(); setResetOpen(false); }}>Reiniciar demonstração</Button></DialogFooter></DialogContent></Dialog>
    <footer className="demo-footer"><span><strong>Base<span className="base-zero">01</span></strong><span className="footer-divider" />Demonstração criada pela Base01 <span className="footer-dot">·</span> Dados fictícios</span><span className="footer-right">Feito para cuidar de cada sorriso <Smile /></span></footer>
  </>;
}
export function ExampleBadge() { return <span className="example-badge">Dados de exemplo</span>; }
