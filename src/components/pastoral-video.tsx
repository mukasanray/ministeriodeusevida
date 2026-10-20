import { useState, type CSSProperties } from 'react';
import { originalVideoRatio } from '@/lib/video-dimensions';

export function PastoralVideo({ src, poster, title }: { src: string; poster?: string | undefined; title: string }) {
  const [ratio, setRatio] = useState(9 / 16);
  const [failed, setFailed] = useState(false);
  return <div className="pastoral-video-shell">
    <video
      className="pastoral-video"
      style={{ '--video-ratio': ratio } as CSSProperties}
      aria-label={title}
      controls
      playsInline
      preload="metadata"
      src={src}
      poster={poster}
      onLoadedMetadata={event => setRatio(originalVideoRatio(event.currentTarget.videoWidth, event.currentTarget.videoHeight))}
      onError={() => setFailed(true)}
    >Seu navegador não suporta a reprodução deste vídeo.</video>
    {failed && <p role="status">Não foi possível carregar o vídeo. <a href={src} target="_blank" rel="noreferrer">Abrir vídeo original</a></p>}
  </div>;
}