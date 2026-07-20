import { useState, useCallback, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'seen-anime';

function getStorageKey(season: string, year: number): string {
  return `${season}_${year}`;
}

async function getSeenData(): Promise<Record<string, number[]>> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

async function saveSeenData(data: Record<string, number[]>): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Write failed — data preserved in memory
  }
}

export function useSeenAnime(season: string, year: number) {
  const storageKey = getStorageKey(season, year);
  const [seenIds, setSeenIds] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);
  const isFirstRender = useRef(true);

  // Load initial data on mount or when storageKey changes
  useEffect(() => {
    let cancelled = false;
    getSeenData().then((data) => {
      if (cancelled) return;
      setSeenIds(data[storageKey] || []);
      setLoaded(true);
    });
    return () => { cancelled = true; };
  }, [storageKey]);

  // Persist seenIds whenever they change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    getSeenData().then((data) => {
      data[storageKey] = seenIds;
      saveSeenData(data);
    });
  }, [seenIds, storageKey]);

  const markAsSeen = useCallback((animeId: number) => {
    setSeenIds((prev) => {
      if (prev.includes(animeId)) return prev;
      return [...prev, animeId];
    });
  }, []);

  const isSeen = useCallback((animeId: number): boolean => {
    return seenIds.includes(animeId);
  }, [seenIds]);

  const resetSeason = useCallback(() => {
    setSeenIds([]);
  }, []);

  return { seenIds, markAsSeen, isSeen, resetSeason, loaded };
}
