import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Heart, ShoppingBasket } from 'lucide-react';
import { contributionState, type ContributionData } from '@/lib/contribution';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';

export function MiniDonation({ payment }: { payment: ContributionData }) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const available = Boolean(payment && contributionState(payment).pix && payment.pix);

  useEffect(() => {
    if (!available) return;
    const anchor = anchorRef.current;
    const launcher = launcherRef.current;
    if (!anchor || !launcher) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = anchor.getBoundingClientRect();
      const header = document.querySelector('.site-header');
      const headerBottom = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
      const top = Math.min(headerBottom + 16, window.innerHeight - rect.height - 16);
      launcher.style.setProperty('--donation-left', `${rect.left}px`);
      launcher.style.setProperty('--donation-top', `${top}px`);
      launcher.dataset['following'] = String(rect.top < top);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(document.body);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [available]);

  if (!available || !payment?.pix) return null;
  const pix = payment.pix;

  const copyPix = async () => {
    try {
      await navigator.clipboard.writeText(pix);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div ref={anchorRef} className="mini-donation-anchor">
      <DialogTrigger asChild>
        <Button
          ref={launcherRef}
          type="button"
          size="icon"
          className="mini-donation-launcher"
          aria-label="Abrir Dízimos e Ofertas"
          title="Dízimos e ofertas"
        >
          <ShoppingBasket aria-hidden="true" />
        </Button>
      </DialogTrigger>
      </div>
      <DialogContent className="mini-donation-dialog">
        <DialogHeader>
          <div className="mini-donation-heading">
            <Heart aria-hidden="true" />
            <DialogTitle className="mini-donation-title">Dízimos e ofertas</DialogTitle>
          </div>
          <DialogDescription className="mini-donation-safe">
            Contribua com segurança.
          </DialogDescription>
        </DialogHeader>
        <div className="mini-donation">
          {payment.recipient && (
            <p>
              Confira o favorecido no seu banco antes de confirmar: <b>{payment.recipient}</b>
            </p>
          )}
          <code aria-label="Chave PIX">
            <b>CNPJ:</b> {payment.pix}
          </code>
          <Button type="button" size="sm" onClick={copyPix}>
            {copyState === 'copied' ? <Check /> : <Copy />}
            {copyState === 'copied' ? 'Chave PIX copiada' : 'Copiar chave PIX'}
          </Button>
          {copyState === 'error' && (
            <span role="alert">Não foi possível copiar. Selecione a chave acima.</span>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
