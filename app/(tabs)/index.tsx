import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../src/hooks/useTheme';
import { getCurrentSeason, Season } from '../../src/services/api';
import { useSeasonalAnime } from '../../src/hooks/useSeasonalAnime';
import { useLists } from '../../src/providers/ListsProvider';
import SeasonSelector, { SeasonOption } from '../../src/components/SeasonSelector';
import AnimeSwipeCard from '../../src/components/AnimeSwipeCard';

interface CurrentSeason {
  season: Season;
  year: number;
}

export default function DiscoverScreen() {
  const { colors } = useTheme();

  const currentSeasonData = useMemo(() => getCurrentSeason(), []);
  const [selectedSeason, setSelectedSeason] = useState<CurrentSeason>(currentSeasonData);

  // Generate available seasons (2 previous, current, 1 next)
  const seasons = useMemo(() => {
    const { season, year } = currentSeasonData;
    const seasonOrder: Season[] = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];
    const currentIdx = seasonOrder.indexOf(season);

    const result: SeasonOption[] = [];
    for (let i = -2; i <= 1; i++) {
      let idx = currentIdx + i;
      let adjustedYear = year;
      if (idx < 0) {
        idx += 4;
        adjustedYear -= 1;
      } else if (idx >= 4) {
        idx -= 4;
        adjustedYear += 1;
      }
      result.push({
        season: seasonOrder[idx],
        year: adjustedYear,
      });
    }
    return result;
  }, [currentSeasonData]);

  // Fetch anime for selected season
  const { animeList, loading, error } = useSeasonalAnime(
    selectedSeason.season,
    selectedSeason.year
  );

  // Watch later + ignored lists
  const { watchLater, ignoredList, addWatchLater, isSaved, addIgnored } = useLists();

  // Filter out saved and ignored anime
  const filteredAnime = useMemo(() => {
    const watchLaterIds = new Set(watchLater.map((a) => a.id));
    const ignoredIds = new Set(ignoredList.map((a) => a.id));
    return animeList.filter(
      (anime) => !watchLaterIds.has(anime.id) && !ignoredIds.has(anime.id)
    );
  }, [animeList, watchLater, ignoredList]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const currentAnime = filteredAnime[currentIndex] || null;

  const handleSeasonChange = (season: SeasonOption) => {
    setSelectedSeason({ season: season.season as Season, year: season.year });
    setCurrentIndex(0);
  };

  // Swiping left/right adds the anime to its list, which causes filteredAnime
  // to recompute and exclude it. The same currentIndex then points to the next
  // anime. When the deck is exhausted, currentAnime becomes null and the empty
  // state renders.
  const handleSwipeLeft = () => {
    if (currentAnime) {
      addIgnored(currentAnime);
    }
  };

  const handleSwipeRight = () => {
    if (currentAnime && !isSaved(currentAnime.id)) {
      addWatchLater(currentAnime);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <SeasonSelector
        seasons={seasons}
        currentSeason={selectedSeason}
        onSelect={handleSeasonChange}
      />

      <View style={styles.mainContent}>
        {loading ? (
          <View style={styles.statusContainer}>
            <Text style={[styles.statusText, { color: colors.textSecondary }]}>
              Loading seasonal anime...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.statusContainer}>
            <Text style={[styles.statusText, { color: colors.danger }]}>{error}</Text>
          </View>
        ) : !currentAnime ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              No more anime to discover!
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Try selecting a different season or check your Saved and Ignored lists.
            </Text>
          </View>
        ) : (
          <AnimeSwipeCard
            key={currentAnime.id}
            anime={currentAnime}
            deckCount={filteredAnime.length - currentIndex}
            onSwipeLeft={handleSwipeLeft}
            onSwipeRight={handleSwipeRight}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  statusContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 18,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
