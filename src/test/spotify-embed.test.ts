import { describe, expect, it } from 'vitest';
import { spotifyEmbedUrl } from '@/lib/spotify';

describe('Playlist oficial incorporada', () => {
  it('incorpora exatamente a playlist fornecida sem alterar a identidade', () => {
    expect(spotifyEmbedUrl('https://open.spotify.com/playlist/2crP4ceyzeUjc4NuyvSc3G')).toBe('https://open.spotify.com/embed/playlist/2crP4ceyzeUjc4NuyvSc3G?theme=0');
  });
  it('não cria um player para endereço ausente ou de outra plataforma', () => {
    expect(spotifyEmbedUrl('')).toBeNull();
    expect(spotifyEmbedUrl('https://example.com/playlist/2crP4ceyzeUjc4NuyvSc3G')).toBeNull();
  });
});