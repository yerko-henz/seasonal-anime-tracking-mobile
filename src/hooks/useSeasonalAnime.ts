import { useState, useEffect, useCallback } from 'react';
import { getSeasonalAnime, Anime, Season } from '../services/api';

const seasonCache = new Map<string, Anime[]>();

export function getSeasonCount(season: Season, year: number): number {
  const cacheKey = `${season}_${year}`;
  return seasonCache.has(cacheKey) ? seasonCache.get(cacheKey)!.length : 0;
}

export function useSeasonalAnime(season: Season, year: number) {
  const cacheKey = `${season}_${year}`;
  const [animeList, setAnimeList] = useState<Anime[]>(() => {
    return seasonCache.get(cacheKey) || [];
  });
  const [loading, setLoading] = useState(() => !seasonCache.has(cacheKey));
  const [error, setError] = useState<string | null>(null);

  const fetchAnime = useCallback(async () => {
    if (seasonCache.has(cacheKey)) {
      setAnimeList(seasonCache.get(cacheKey)!);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getSeasonalAnime(season, year);
      seasonCache.set(cacheKey, data);
      setAnimeList(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load anime');
    } finally {
      setLoading(false);
    }
  }, [season, year, cacheKey]);

  useEffect(() => {
    fetchAnime();
  }, [fetchAnime]);

  return { animeList, loading, error, refetch: fetchAnime };
}
