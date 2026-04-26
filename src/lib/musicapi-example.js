/**
 * MusicAPI.com Integration — Example Usage
 *
 * This file demonstrates how to use the MusicAPI service module
 * in the BeatDrop map-based music discovery app.
 *
 * Before running, ensure VITE_MUSICAPI_TOKEN is set in your .env file.
 */

import {
  searchTracks,
  getTrack,
  getPreviewUrl,
  getMusicMetadataAndPreview,
} from './musicapi.js';

// ── 1. Search for tracks ────────────────────────────────────────────
async function exampleSearch() {
  try {
    const tracks = await searchTracks('Perfect Ed Sheeran', { limit: 5 });
    console.log(`Found ${tracks.length} track(s):`);
    tracks.forEach((t) => {
      console.log(`  • ${t.title} — ${t.artist} (preview: ${t.previewUrl})`);
    });
    return tracks;
  } catch (err) {
    console.error('Search failed:', err.message);
    return [];
  }
}

// ── 2. Get full track metadata by ID ────────────────────────────────
async function exampleGetTrack(trackId) {
  try {
    const track = await getTrack(trackId);
    console.log('Track details:', {
      title: track.title,
      artist: track.artist,
      album: track.album,
      genre: track.genre,
      duration: `${Math.round(track.duration / 1000)}s`,
      previewUrl: track.previewUrl,
    });
    return track;
  } catch (err) {
    console.error('Failed to get track:', err.message);
    return null;
  }
}

// ── 3. Fetch just the preview URL ───────────────────────────────────
async function examplePreview(trackId) {
  try {
    const url = await getPreviewUrl(trackId);
    if (url) {
      console.log('Preview URL:', url);
    } else {
      console.log('No preview available for this track.');
    }
    return url;
  } catch (err) {
    console.error('Preview fetch failed:', err.message);
    return null;
  }
}

// ── 4. Quick metadata + preview lookup (map drop flow) ──────────────
async function exampleQuickLookup() {
  try {
    const result = await getMusicMetadataAndPreview('Perfect Ed Sheeran');
    if (result) {
      console.log('Quick lookup result:', result);
    } else {
      console.log('No results found.');
    }
    return result;
  } catch (err) {
    console.error('Quick lookup failed:', err.message);
    return null;
  }
}

// ── Run all examples ────────────────────────────────────────────────
async function runExamples() {
  console.log('=== MusicAPI.com Integration Examples ===\n');

  console.log('--- Search ---');
  const tracks = await exampleSearch();

  if (tracks.length > 0) {
    const firstId = tracks[0].id;

    console.log('\n--- Get Track ---');
    await exampleGetTrack(firstId);

    console.log('\n--- Preview URL ---');
    await examplePreview(firstId);
  }

  console.log('\n--- Quick Lookup ---');
  await exampleQuickLookup();
}

runExamples();
