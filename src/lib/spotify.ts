import { spotifyPlaylistSchema } from './institutional';

export function spotifyEmbedUrl(value: string): string | null {
  const parsed = spotifyPlaylistSchema.safeParse(value);
  if (!parsed.success || !parsed.data) return null;
  const match = new URL(parsed.data).pathname.match(/\/playlist\/([A-Za-z0-9]{22})\/?$/);
  return match?.[1] ? `https://open.spotify.com/embed/playlist/${match[1]}?theme=0` : null;
}