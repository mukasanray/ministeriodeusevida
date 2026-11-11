import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { LiveNotificationConsent } from './live-notifications';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { installGuidance } from '@/lib/install-guidance';
import { useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { installAfterAuthKey } from '@/lib/auth-flow';
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function InstallApp() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [guidance, setGuidance] = useState('Você pode continuar acessando pelo navegador.');
  useEffect(() => {
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || iosStandalone);
    setGuidance(installGuidance(navigator.userAgent, navigator.platform, navigator.maxTouchPoints));
    if (sessionStorage.getItem(installAfterAuthKey) === '1') {
      void supabase.auth.getUser().then(({ data }) => {
        if (data.user) { sessionStorage.removeItem(installAfterAuthKey); setOpen(true); }
      });
    }
    const ready = (e: Event) => { e.preventDefault(); setPrompt(e as InstallEvent); };
    const done = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener('beforeinstallprompt', ready); window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('appinstalled', done); };
  }, []);
  return <><Button variant="outline" size="sm" className="install-app-button" aria-label="Baixar aplicativo" title="Baixar aplicativo" onClick={async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      sessionStorage.setItem(installAfterAuthKey, '1');
      await navigate({ to: '/auth', search: { redirect: '/membro' } });
      return;
    }
    if (installed) { setOpen(true); return; }
    if (prompt) {
      try { await prompt.prompt(); await prompt.userChoice; }
      catch { setOpen(true); }
      finally { setPrompt(null); }
    }
    else setOpen(true);
  }}><Download /><span>Baixar aplicativo</span></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>{installed ? 'Aplicativo instalado' : 'Baixar aplicativo'}</DialogTitle><DialogDescription>{installed ? 'Você já está usando o aplicativo.' : guidance}</DialogDescription><LiveNotificationConsent/></DialogContent></Dialog></>;
}