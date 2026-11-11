import { describe, expect, it } from 'vitest';
import { readInstitution, spotifyPlaylistSchema, institutionalSchema } from '@/lib/institutional';

describe('Spotify playlist configuration', () => {
  // Synthetic IDs validate URL structure only; these are never published destinations.
  const playlist = 'https://open.spotify.com/playlist/ABCDEFGHIJKLMNOPQRSTUV';
  it('leaves the destination empty until the leadership configures it', () => {
    expect(readInstitution(undefined).spotify).toBe('');
    expect(spotifyPlaylistSchema.parse('')).toBe('');
  });
  it('accepts a Spotify playlist with share parameters and localized paths', () => {
    expect(spotifyPlaylistSchema.parse(`${playlist}?si=share`)).toBe(`${playlist}?si=share`);
    expect(spotifyPlaylistSchema.safeParse(playlist.replace('/playlist/', '/intl-pt/playlist/')).success).toBe(true);
    expect(institutionalSchema.parse({ ...readInstitution(undefined), spotify: playlist }).spotify).toBe(playlist);
  });
  it('rejects non-playlist and non-Spotify destinations in the shared server validator', () => {
    for (const url of [playlist.replace('https:', 'http:'), playlist.replace('open.spotify.com', 'open.spotify.com.evil.test'), playlist.replace('/playlist/', '/track/'), 'https://open.spotify.com/playlist/ficticio', 'javascript:alert(1)']) {
      expect(institutionalSchema.safeParse({ ...readInstitution(undefined), spotify: url }).success).toBe(false);
    }
  });
});