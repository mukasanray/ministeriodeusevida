import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { installGuidance } from '@/lib/install-guidance';
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [guidance, setGuidance] = useState('Você pode continuar acessando pelo navegador.');
  useEffect(() => {
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || iosStandalone);
    setGuidance(installGuidance(navigator.userAgent, navigator.platform, navigator.maxTouchPoints));
    const ready = (e: Event) => { e.preventDefault(); setPrompt(e as InstallEvent); };
    const done = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener('beforeinstallprompt', ready); window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('appinstalled', done); };
  }, []);
  return <><Button variant="outline" size="sm" className="install-app-button" aria-label="Baixar aplicativo" title="Baixar aplicativo" onClick={async () => {
    if (installed) { setOpen(true); return; }
    if (prompt) {
      try { await prompt.prompt(); await prompt.userChoice; }
      catch { setOpen(true); }
      finally { setPrompt(null); }
    }
    else setOpen(true);
  }}><Download /><span>Baixar aplicativo</span></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>{installed ? 'Aplicativo instalado' : 'Baixar aplicativo'}</DialogTitle><DialogDescription>{installed ? 'Você já está usando o aplicativo.' : guidance}</DialogDescription></DialogContent></Dialog></>;
}