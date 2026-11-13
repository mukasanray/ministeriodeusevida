import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { spotifyEmbedUrl } from '@/lib/spotify';
import { SpotifyIcon } from './spotify-icon';
import { Button } from './ui/button';

export function SpotifyLouvores({ playlist }: { playlist: string }) {
  const embedUrl = spotifyEmbedUrl(playlist);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!embedUrl) return null;

  return <section className="section bg-muted" aria-labelledby="spotify-title" id="louvores-spotify">
    <div className="container-site">
      <div className="flex flex-wrap items-start justify-between gap-5 mb-6">
        <div className="min-w-0 max-w-2xl">
          <div className="flex items-center gap-3 mb-3 text-gold-deep"><SpotifyIcon size={32}/><span className="eyebrow">PLAYLIST OFICIAL</span></div>
          <h2 className="section-title" id="spotify-title">Louvores no Spotify</h2>
          <p className="section-copy">Adore ao Senhor, fortaleça sua fé e desfrute de momentos especiais na presença de Deus por meio desta seleção de músicas.</p>
        </div>
        <Button asChild variant="hero" size="lg"><a href={playlist} target="_blank" rel="noopener noreferrer" aria-label="Ouvir a playlist oficial no Spotify, em nova aba"><SpotifyIcon/>OUVIR NO SPOTIFY<ArrowUpRight/></a></Button>
      </div>
      {failedUrl === embedUrl ? <p role="status" className="text-muted-foreground">O player não está disponível. Você pode ouvir a playlist pelo botão OUVIR NO SPOTIFY.</p> : <iframe
        key={embedUrl}
        src={embedUrl}
        title="Playlist oficial de louvores do Ministério Deus é Vida no Spotify"
        width="100%"
        height="352"
        className="block w-full rounded-lg border-0"
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        onError={() => setFailedUrl(embedUrl)}
      />}
    </div>
  </section>;
}