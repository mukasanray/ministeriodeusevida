import { useState } from 'react';
import { Check, Copy, Heart } from 'lucide-react';
import { contributionState, type ContributionData } from '@/lib/contribution';
import { Button } from './ui/button';

export function MiniDonation({ payment }: { payment: ContributionData }) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  if (!payment || !contributionState(payment).pix || !payment.pix) return null;

  const copyPix = async () => {
    try {
      await navigator.clipboard.writeText(payment.pix!);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  };

  return <section className="mini-donation-section" aria-labelledby="mini-donation-title"><div className="container-site"><aside className="mini-donation">
    <div className="mini-donation-heading"><Heart aria-hidden="true" /><h3 id="mini-donation-title">Dízimos e ofertas</h3></div>
    <strong>Contribua com segurança.</strong>
    {payment.recipient && <p>Confira o favorecido no seu banco antes de confirmar: <b>{payment.recipient}</b></p>}
    <code aria-label="Chave PIX">{payment.pix}</code>
    <Button type="button" size="sm" onClick={copyPix}>
      {copyState === 'copied' ? <Check /> : <Copy />}
      {copyState === 'copied' ? 'Chave PIX copiada' : 'Copiar chave PIX'}
    </Button>
    {copyState === 'error' && <span role="alert">Não foi possível copiar. Selecione a chave acima.</span>}
  </aside></div></section>;
}
