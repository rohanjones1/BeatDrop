const MUSICAPI_BASE_URL = 'https://api.musicapi.com/v1';

function getToken() {
  const token = import.meta.env.VITE_MUSICAPI_TOKEN;
  if (!token) {
    throw new Error(
      'VITE_MUSICAPI_TOKEN is not set. Add it to your .env file.'
    );
  }
  return token;
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const url = `${MUSICAPI_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (response.status === 429) {
    throw new Error('MusicAPI rate limit exceeded. Please retry later.');
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `MusicAPI request failed [${response.status}]: ${response.statusText}${body ? ` — ${body}` : ''}`
    );
  }

  return response.json();
}

/**
 * Search for tracks by query string.
 * Returns an array of track objects with metadata and preview URLs.
 */
export async function searchTracks(query, { limit = 10 } = {}) {
  if (!query) return [];

  const params = new URLSearchParams({
    q: query,
    type: 'track',
    limit: String(limit),
  });

  const data = await request(`/search?${params}`);
  const items = data.tracks?.items ?? [];

  return items.map((track) => ({
    id: track.id,
    title: track.title,
    artist: track.artist?.name ?? 'Unknown Artist',
    album: track.album?.name ?? '',
    previewUrl: track.preview_url ?? null,
    artwork: track.album?.images?.[0]?.url ?? null,
    duration: track.duration_ms ?? 0,
    externalUrl: track.external_url ?? null,
  }));
}

/**
 * Fetch full metadata for a single track by ID.
 */
export async function getTrack(trackId) {
  const track = await request(`/tracks/${encodeURIComponent(trackId)}`);

  return {
    id: track.id,
    title: track.title,
    artist: track.artist?.name ?? 'Unknown Artist',
    album: track.album?.name ?? '',
    previewUrl: track.preview_url ?? null,
    artwork: track.album?.images?.[0]?.url ?? null,
    duration: track.duration_ms ?? 0,
    genre: track.genre ?? null,
    releaseDate: track.release_date ?? null,
    externalUrl: track.external_url ?? null,
  };
}

/**
 * Get the audio preview URL for a track.
 * Returns null if no preview is available.
 */
export async function getPreviewUrl(trackId) {
  const track = await getTrack(trackId);
  return track.previewUrl;
}

/**
 * Search and return the first matching track's metadata + preview.
 * Convenience wrapper used for quick lookups in the map UI.
 */
export async function getMusicMetadataAndPreview(query) {
  const results = await searchTracks(query, { limit: 1 });
  return results.length > 0 ? results[0] : null;
}
