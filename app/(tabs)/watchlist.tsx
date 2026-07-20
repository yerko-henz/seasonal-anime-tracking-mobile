import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../src/hooks/useTheme';
import { useLists } from '../../src/providers/ListsProvider';
import { getAnimeByIds } from '../../src/services/api';
import WatchlistTable from '../../src/components/WatchlistTable';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export default function WatchlistScreen() {
  const { colors } = useTheme();
  const {
    watchLater,
    ignoredList,
    removeWatchLater,
    refreshWatchLater,
    removeIgnored,
    lastRefreshedAt,
    setLastRefreshedAt,
  } = useLists();
  const [activeTab, setActiveTab] = useState<'saved' | 'ignored'>('saved');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== 'saved' || watchLater.length === 0) return;

    const shouldRefresh =
      !lastRefreshedAt ||
      Date.now() - new Date(lastRefreshedAt).getTime() > ONE_DAY_MS;

    if (!shouldRefresh) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    getAnimeByIds(watchLater.map((a) => a.id))
      .then((fresh) => {
        if (cancelled) return;
        refreshWatchLater(fresh);
        setLastRefreshedAt(new Date().toISOString());
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, watchLater.length, lastRefreshedAt, refreshWatchLater, setLastRefreshedAt]);

  const list = activeTab === 'saved' ? watchLater : ignoredList;
  const emptyMessage =
    activeTab === 'saved'
      ? 'Your watchlist is empty. Go discover some anime!'
      : 'No ignored anime yet. Swipe left on discover to add some.';
  const onRemove = activeTab === 'saved' ? removeWatchLater : removeIgnored;

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.content, { paddingHorizontal: 16 }]}>
        {/* Tabs */}
        <View style={[styles.tabs, { borderColor: colors.border }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'saved' && { borderBottomColor: colors.accent },
            ]}
            onPress={() => setActiveTab('saved')}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'saved' ? colors.accent : colors.textSecondary },
                activeTab === 'saved' && { fontWeight: '600' },
              ]}
            >
              Saved ({watchLater.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'ignored' && { borderBottomColor: colors.accent },
            ]}
            onPress={() => setActiveTab('ignored')}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'ignored' ? colors.accent : colors.textSecondary },
                activeTab === 'ignored' && { fontWeight: '600' },
              ]}
            >
              Ignored ({ignoredList.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Status messages */}
        {loading && (
          <Text style={[styles.status, { color: colors.textSecondary }]}>
            Refreshing airing info...
          </Text>
        )}
        {error && (
          <Text style={[styles.status, styles.error, { color: colors.danger }]}>
            {error} (showing stored data)
          </Text>
        )}

        {/* Content */}
        {list.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {emptyMessage}
          </Text>
        ) : (
          <WatchlistTable anime={list} onRemove={onRemove} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 16,
  },
  tabs: {
    flexDirection: 'row',
    gap: 4,
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  status: {
    fontSize: 14,
    paddingVertical: 8,
  },
  error: {},
  emptyText: {
    fontSize: 15,
    paddingVertical: 16,
  },
});
