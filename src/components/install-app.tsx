import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setInstalled(window.matchMedia('(display-mode: standalone)').matches);
    const ready = (e: Event) => { e.preventDefault(); setPrompt(e as InstallEvent); };
    const done = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener('beforeinstallprompt', ready); window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('appinstalled', done); };
  }, []);
  return <><Button variant="outline" size="sm" className="install-app-button" aria-label="Baixar aplicativo" title="Baixar aplicativo" onClick={async () => {
    if (prompt) { await prompt.prompt(); await prompt.userChoice; setPrompt(null); }
    else setOpen(true);
  }}><Download /><span>Baixar aplicativo</span></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>{installed ? 'Aplicativo instalado' : 'Baixar aplicativo'}</DialogTitle><DialogDescription>{installed ? 'Você já está usando o aplicativo.' : 'No Android ou computador, abra o menu do navegador e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”. No iPhone, use o Safari: Compartilhar → Adicionar à Tela de Início. Não há link de loja configurado.'}</DialogDescription></DialogContent></Dialog></>;
}