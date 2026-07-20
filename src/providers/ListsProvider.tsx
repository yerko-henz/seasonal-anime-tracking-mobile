import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Anime } from '../services/api';

// ─── Types ───

interface WatchLaterItem extends Anime {
  savedAt: string;
}

interface IgnoredItem extends Anime {
  ignoredAt: string;
}

interface ListsState {
  watchLater: WatchLaterItem[];
  ignored: IgnoredItem[];
  lastRefreshedAt: string | null;
}

interface ListsContextValue {
  watchLater: WatchLaterItem[];
  ignoredList: IgnoredItem[];
  loaded: boolean;
  lastRefreshedAt: string | null;

  addWatchLater: (anime: Anime) => void;
  removeWatchLater: (animeId: number) => void;
  clearWatchLater: () => void;
  isSaved: (animeId: number) => boolean;
  refreshWatchLater: (animeArray: Anime[]) => void;
  setLastRefreshedAt: (timestamp: string) => void;

  addIgnored: (anime: Anime) => void;
  removeIgnored: (animeId: number) => void;
  clearIgnored: () => void;
  isIgnored: (animeId: number) => boolean;
}

// ─── Context ───

const ListsContext = createContext<ListsContextValue | null>(null);

// ─── Storage helpers ───

const WATCH_LATER_KEY = 'watch-later';
const IGNORED_KEY = 'ignored-anime';

async function loadFromStorage(): Promise<ListsState> {
  const [watchLaterData, ignoredData] = await Promise.all([
    AsyncStorage.getItem(WATCH_LATER_KEY).then((d) =>
      d ? JSON.parse(d) : { anime: [] }
    ),
    AsyncStorage.getItem(IGNORED_KEY).then((d) =>
      d ? JSON.parse(d) : { anime: [] }
    ),
  ]);
  return {
    watchLater: watchLaterData.anime || [],
    ignored: ignoredData.anime || [],
    lastRefreshedAt: watchLaterData.lastRefreshedAt || null,
  };
}

async function persistWatchLater(state: ListsState): Promise<void> {
  try {
    await AsyncStorage.setItem(
      WATCH_LATER_KEY,
      JSON.stringify({ anime: state.watchLater, lastRefreshedAt: state.lastRefreshedAt })
    );
  } catch {
    // write failed — in-memory state is preserved
  }
}

async function persistIgnored(state: ListsState): Promise<void> {
  try {
    await AsyncStorage.setItem(
      IGNORED_KEY,
      JSON.stringify({ anime: state.ignored })
    );
  } catch {
    // write failed — in-memory state is preserved
  }
}

// ─── Provider ───

export function ListsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ListsState>({
    watchLater: [],
    ignored: [],
    lastRefreshedAt: null,
  });
  const [loaded, setLoaded] = useState(false);
  const isFirstRender = useRef(true);

  // Load from storage on mount
  useEffect(() => {
    loadFromStorage().then((data) => {
      setState(data);
      setLoaded(true);
    });
  }, []);

  // Persist changes (skip initial load)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    persistWatchLater(state);
    persistIgnored(state);
  }, [state]);

  // ─── Watch later actions ───

  const addWatchLater = useCallback((anime: Anime) => {
    setState((prev) => {
      if (prev.watchLater.some((a) => a.id === anime.id)) return prev;
      const item: WatchLaterItem = { ...anime, savedAt: new Date().toISOString() };
      return { ...prev, watchLater: [...prev.watchLater, item] };
    });
  }, []);

  const removeWatchLater = useCallback((animeId: number) => {
    setState((prev) => ({
      ...prev,
      watchLater: prev.watchLater.filter((a) => a.id !== animeId),
    }));
  }, []);

  const clearWatchLater = useCallback(() => {
    setState((prev) => ({ ...prev, watchLater: [] }));
  }, []);

  const isSaved = useCallback(
    (animeId: number): boolean => state.watchLater.some((a) => a.id === animeId),
    [state.watchLater]
  );

  const refreshWatchLater = useCallback((animeArray: Anime[]) => {
    setState((prev) => {
      const refreshed = prev.watchLater.map((saved) => {
        const fresh = animeArray.find((a) => a.id === saved.id);
        return fresh ? { ...saved, ...fresh } : saved;
      });
      return { ...prev, watchLater: refreshed };
    });
  }, []);

  const setLastRefreshedAt = useCallback((timestamp: string) => {
    setState((prev) => ({ ...prev, lastRefreshedAt: timestamp }));
  }, []);

  // ─── Ignored actions ───

  const addIgnored = useCallback((anime: Anime) => {
    setState((prev) => {
      if (prev.ignored.some((a) => a.id === anime.id)) return prev;
      const item: IgnoredItem = { ...anime, ignoredAt: new Date().toISOString() };
      return { ...prev, ignored: [...prev.ignored, item] };
    });
  }, []);

  const removeIgnored = useCallback((animeId: number) => {
    setState((prev) => ({
      ...prev,
      ignored: prev.ignored.filter((a) => a.id !== animeId),
    }));
  }, []);

  const clearIgnored = useCallback(() => {
    setState((prev) => ({ ...prev, ignored: [] }));
  }, []);

  const isIgnored = useCallback(
    (animeId: number): boolean => state.ignored.some((a) => a.id === animeId),
    [state.ignored]
  );

  const value: ListsContextValue = {
    watchLater: state.watchLater,
    ignoredList: state.ignored,
    loaded,
    lastRefreshedAt: state.lastRefreshedAt,

    addWatchLater,
    removeWatchLater,
    clearWatchLater,
    isSaved,
    refreshWatchLater,
    setLastRefreshedAt,

    addIgnored,
    removeIgnored,
    clearIgnored,
    isIgnored,
  };

  return <ListsContext.Provider value={value}>{children}</ListsContext.Provider>;
}

// ─── Consumer hook ───

export function useLists(): ListsContextValue {
  const ctx = useContext(ListsContext);
  if (!ctx) {
    throw new Error('useLists must be used within a <ListsProvider>');
  }
  return ctx;
}
