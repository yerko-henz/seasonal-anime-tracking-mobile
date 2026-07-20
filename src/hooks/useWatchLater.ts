import { useState, useCallback, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Anime } from '../services/api';

const STORAGE_KEY = 'watch-later';

interface WatchLaterData {
  anime: (Anime & { savedAt: string })[];
  lastRefreshedAt: string | null;
}

async function getWatchLaterData(): Promise<WatchLaterData> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return { anime: [], lastRefreshedAt: null };
    const parsed = JSON.parse(data);
    return {
      anime: parsed.anime || [],
      lastRefreshedAt: parsed.lastRefreshedAt || null,
    };
  } catch {
    return { anime: [], lastRefreshedAt: null };
  }
}

async function saveWatchLaterData(data: WatchLaterData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Write failed — data preserved in memory
  }
}

export function useWatchLater() {
  const [state, setState] = useState<WatchLaterData>({ anime: [], lastRefreshedAt: null });
  const [loaded, setLoaded] = useState(false);
  const isFirstRender = useRef(true);

  // Load initial data on mount
  useEffect(() => {
    getWatchLaterData().then((data) => {
      setState(data);
      setLoaded(true);
    });
  }, []);

  // Persist state changes (skip initial load-triggered write)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveWatchLaterData(state);
  }, [state]);

  const add = useCallback((anime: Anime) => {
    setState((prev) => {
      if (prev.anime.some((a) => a.id === anime.id)) return prev;
      const item = { ...anime, savedAt: new Date().toISOString() };
      return { ...prev, anime: [...prev.anime, item] };
    });
  }, []);

  const remove = useCallback((animeId: number) => {
    setState((prev) => ({
      ...prev,
      anime: prev.anime.filter((a) => a.id !== animeId),
    }));
  }, []);

  const clear = useCallback(() => {
    setState((prev) => ({ ...prev, anime: [] }));
  }, []);

  const refresh = useCallback((animeArray: Anime[]) => {
    setState((prev) => {
      const refreshedAnime = prev.anime.map((saved) => {
        const fresh = animeArray.find((a) => a.id === saved.id);
        return fresh ? { ...saved, ...fresh } : saved;
      });
      return { ...prev, anime: refreshedAnime };
    });
  }, []);

  const setLastRefreshedAt = useCallback((timestamp: string) => {
    setState((prev) => ({ ...prev, lastRefreshedAt: timestamp }));
  }, []);

  const isSaved = useCallback((animeId: number): boolean => {
    return state.anime.some((a) => a.id === animeId);
  }, [state.anime]);

  return {
    watchLater: state.anime,
    add,
    remove,
    clear,
    isSaved,
    refresh,
    lastRefreshedAt: state.lastRefreshedAt,
    setLastRefreshedAt,
    loaded,
  };
}
