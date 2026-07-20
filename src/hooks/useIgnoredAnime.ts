import { useState, useCallback, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Anime } from '../services/api';

const STORAGE_KEY = 'ignored-anime';

interface IgnoredData {
  anime: (Anime & { ignoredAt: string })[];
}

async function getIgnoredData(): Promise<IgnoredData> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return { anime: [] };
    const parsed = JSON.parse(data);
    return { anime: parsed.anime || [] };
  } catch {
    return { anime: [] };
  }
}

async function saveIgnoredData(data: IgnoredData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Write failed — data preserved in memory
  }
}

export function useIgnoredAnime() {
  const [state, setState] = useState<IgnoredData>({ anime: [] });
  const [loaded, setLoaded] = useState(false);
  const isFirstRender = useRef(true);

  // Load initial data on mount
  useEffect(() => {
    getIgnoredData().then((data) => {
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
    saveIgnoredData(state);
  }, [state]);

  const addIgnored = useCallback((anime: Anime) => {
    setState((prev) => {
      if (prev.anime.some((a) => a.id === anime.id)) return prev;
      const item = { ...anime, ignoredAt: new Date().toISOString() };
      return { ...prev, anime: [...prev.anime, item] };
    });
  }, []);

  const removeIgnored = useCallback((animeId: number) => {
    setState((prev) => ({
      ...prev,
      anime: prev.anime.filter((a) => a.id !== animeId),
    }));
  }, []);

  const clearIgnored = useCallback(() => {
    setState((prev) => ({ ...prev, anime: [] }));
  }, []);

  const isIgnored = useCallback((animeId: number): boolean => {
    return state.anime.some((a) => a.id === animeId);
  }, [state.anime]);

  return {
    ignoredList: state.anime,
    addIgnored,
    removeIgnored,
    clearIgnored,
    isIgnored,
    loaded,
  };
}
