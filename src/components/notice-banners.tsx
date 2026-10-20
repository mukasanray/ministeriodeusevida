import { useEffect, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Pause, Play } from 'lucide-react';
import { publicMinistryOptions } from '@/lib/ministry.queries';
import { publishedBanners } from '@/lib/published-banners';
import { isPublicDestination } from '@/lib/public-paths';
import { Button } from './ui/button';

export function NoticeBanners() {
  const { data } = useSuspenseQuery(publicMinistryOptions);
  const navigate = useNavigate();
  const [now, setNow] = useState<string | null>(null), [paused, setPaused] = useState(false);
  useEffect(() => { setNow(new Date().toISOString()); const timer = window.setInterval(() => setNow(new Date().toISOString()), 30000); return () => window.clearInterval(timer); }, []);
  const rows = now ? publishedBanners(data.content, now) : [];
  if (!rows.length) return null;
  const render = (duplicate: boolean) => <div className="notice-sequence" aria-hidden={duplicate || undefined} inert={duplicate || undefined}>{rows.map(x => {
    const image = <img src={x.image_url} alt={x.title} width={640} height={480} loading="eager"/>;
    return <div className="notice-banner" key={x.id}>{x.url.startsWith('https://') ? <a href={x.url} target="_blank" rel="noreferrer" tabIndex={duplicate ? -1 : undefined}>{image}</a> : isPublicDestination(x.url) ? <Button variant="ghost" onClick={() => navigate({ href:x.url })} tabIndex={duplicate ? -1 : undefined} aria-label={x.title}>{image}</Button> : image}</div>;
  })}</div>;
  return <section className={`notice-strip ${paused ? 'is-paused' : ''}`} aria-label="Destaques publicados"><div className="notice-viewport"><div className="notice-track">{render(false)}{render(true)}</div></div><div className="container-site notice-controls"><Button variant="outline" size="icon" title={paused ? 'Retomar movimento' : 'Pausar movimento'} aria-label={paused ? 'Retomar movimento' : 'Pausar movimento'} onClick={() => setPaused(p => !p)}>{paused ? <Play/> : <Pause/>}</Button></div></section>;
}