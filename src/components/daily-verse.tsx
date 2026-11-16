import { useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import { verseForDate } from '@/lib/daily-verse';
import { Button } from './ui/button';

export function DailyVerse() {
  const [verse, setVerse] = useState<ReturnType<typeof verseForDate> | null>(null);
  const [status, setStatus] = useState('');
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      const now = new Date();
      setVerse(verseForDate(now));
      // São Paulo permanece UTC-3: recalcular no próximo início de dia.
      const next = new Date(now);
      next.setUTCHours(3, 0, 0, 0);
      if (next.getTime() <= now.getTime()) next.setUTCDate(next.getUTCDate() + 1);
      clearTimeout(timer);
      timer = setTimeout(update, next.getTime() - now.getTime() + 50);
    };
    const resume = () => { if (document.visibilityState === 'visible') update(); };
    update();
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', resume);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', resume);
    };
  }, []);
  if (!verse) return null;
  const quote = verse.body.startsWith('“') && verse.body.endsWith('”') ? verse.body : `“${verse.body}”`;
  return <article className="verse-display" aria-live="polite">
    <blockquote className="whitespace-pre-line">{quote}</blockquote>
    <p className="mt-3">— {verse.ref}</p>
    <p className="mt-2 text-sm text-muted-foreground">{verse.translation}</p>
    <p className="my-5"><strong>Mensagem:</strong> {verse.message}</p>
    <Button variant="outline" onClick={async () => {
      const text = `Versículo do Dia\n\n${quote}\n\n— ${verse.ref}\n${verse.translation}\n\nMensagem: ${verse.message}`;
      try {
        if (navigator.share) await navigator.share({ title: 'Versículo do Dia', text });
        else await navigator.clipboard.writeText(text);
        setStatus('Texto compartilhado ou copiado.');
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
        setStatus('Não foi possível compartilhar.');
      }
    }}><Share2 />Compartilhar</Button>
    {status && <p role="status">{status}</p>}
  </article>;
}