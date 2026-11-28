import { useState } from 'react';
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

  if (!payment || !contributionState(payment).pix || !payment.pix) return null;

  const copyPix = async () => {
    try {
      await navigator.clipboard.writeText(payment.pix!);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          size="icon"
          className="mini-donation-launcher"
          aria-label="Abrir Dízimos e Ofertas"
          title="Dízimos e ofertas"
        >
          <ShoppingBasket aria-hidden="true" />
        </Button>
      </DialogTrigger>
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
