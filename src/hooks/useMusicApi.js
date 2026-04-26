import { useState, useEffect, useRef } from 'react';
import { searchTracks } from '../lib/musicapi';

/**
 * React hook for searching tracks via MusicAPI.com.
 * Debounces the query and returns { results, loading, error }.
 */
export function useMusicApiSearch(query, { limit = 10, debounceMs = 300 } = {}) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!query) {
      setResults([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const timeout = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const tracks = await searchTracks(query, { limit });
        if (!controller.signal.aborted) {
          setResults(tracks);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, debounceMs);

    return () => {
      clearTimeout(timeout);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [query, limit, debounceMs]);

  return { results, loading, error };
}
