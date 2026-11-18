import { useEffect, useRef, useState } from 'react';
import { Download, LoaderCircle } from 'lucide-react';
import { LiveNotificationConsent } from './live-notifications';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { installGuidance } from '@/lib/install-guidance';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { installAfterAuthKey } from '@/lib/auth-flow';
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function InstallApp() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: state => state.location.pathname });
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const processing = useRef(false);
  const [preview, setPreview] = useState(false);
  const [guidance, setGuidance] = useState('Você pode continuar acessando pelo navegador.');
  useEffect(() => {
    let active = true;
    setChecking(true);
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || iosStandalone);
    setPreview(window.self !== window.top);
    setGuidance(installGuidance(navigator.userAgent, navigator.platform, navigator.maxTouchPoints));
    // Resolve authentication before the click, preserving native user activation.
    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setSignedIn(Boolean(data.user));
      if (data.user && sessionStorage.getItem(installAfterAuthKey) === '1') {
        sessionStorage.removeItem(installAfterAuthKey); setOpen(true);
      }
    }).catch(() => {
      if (active) setMessage('Não foi possível verificar sua entrada. Tente novamente.');
    }).finally(() => { if (active) setChecking(false); });
    const w = window as Window & { __dvInstallPrompt?: InstallEvent | null; __dvInstalled?: boolean };
    // The native event usually fires before hydration; read the copy captured in the document head.
    if (w.__dvInstallPrompt) setPrompt(w.__dvInstallPrompt);
    if (w.__dvInstalled) setInstalled(true);
    const ready = (e: Event) => { e.preventDefault(); w.__dvInstallPrompt = e as InstallEvent; setPrompt(e as InstallEvent); };
    const captured = () => { if (w.__dvInstallPrompt) setPrompt(w.__dvInstallPrompt); };
    const done = () => { w.__dvInstallPrompt = null; setInstalled(true); setPrompt(null); setMessage('Aplicativo instalado!'); };
    window.addEventListener('beforeinstallprompt', ready); window.addEventListener('dv-install-ready', captured); window.addEventListener('appinstalled', done);
    return () => { active = false; window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('dv-install-ready', captured); window.removeEventListener('appinstalled', done); };
  }, [pathname]);
  async function install() {
    if (processing.current || checking) return;
    if (message === 'Não foi possível verificar sua entrada. Tente novamente.') { setOpen(true); return; }
    processing.current = true; setBusy(true); setMessage('');
    try {
      if (!signedIn) {
        sessionStorage.setItem(installAfterAuthKey, '1');
        await navigate({ to: '/auth', search: { redirect: '/membro' } });
        return;
      }
      if (installed || !prompt || preview) { setOpen(true); return; }
      const nativePrompt = prompt;
      setPrompt(null);
      (window as Window & { __dvInstallPrompt?: InstallEvent | null }).__dvInstallPrompt = null;
      // Must be called synchronously in the user's click, before any await.
      await nativePrompt.prompt();
      const choice = await nativePrompt.userChoice;
      setMessage(choice.outcome === 'accepted'
        ? 'Solicitação de instalação aceita. Aguarde a confirmação do dispositivo.'
        : 'Instalação cancelada. Você pode tentar novamente pelo menu do navegador.');
      setOpen(true);
    } catch {
      setMessage('Não foi possível iniciar a instalação. Tente novamente pelo menu do navegador.');
      setOpen(true);
    } finally { processing.current = false; setBusy(false); }
  }
  return <><Button variant="outline" size="sm" className="install-app-button" aria-label="Baixar aplicativo" title="Baixar aplicativo" disabled={checking || busy} aria-busy={checking || busy} onClick={install}>{checking || busy ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Download />}<span>Baixar aplicativo</span></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>{installed ? 'Aplicativo instalado' : 'Baixar aplicativo'}</DialogTitle><DialogDescription>{installed ? 'Você já está usando o aplicativo.' : preview ? 'Para instalar, abra o site oficial fora desta prévia e entre na sua conta.' : guidance}</DialogDescription>{preview && !installed && <Button variant="outline" asChild><a href="https://ministeriodeusevida.com" target="_blank" rel="noopener noreferrer">Abrir site oficial</a></Button>}{message && <p role="status" className="form-status">{message}</p>}{signedIn && !installed && !preview && prompt && <Button onClick={install} disabled={busy}>{busy && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}Instalar aplicativo</Button>}<LiveNotificationConsent/></DialogContent></Dialog></>;
}