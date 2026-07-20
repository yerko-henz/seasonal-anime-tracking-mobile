import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { Anime } from '../services/api';

interface WatchlistTableProps {
  anime: Anime[];
  onRemove: (id: number) => void;
}

function formatDate(timestamp?: number): string {
  if (!timestamp) return 'Unknown';
  const date = new Date(timestamp * 1000);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function getCurrentAiringEpisode(anime: Anime): string {
  if (anime.status === 'FINISHED') return 'Finished';
  if (!anime.nextAiringEpisode) return 'Not airing';
  return String(anime.nextAiringEpisode.episode);
}

function getEstimatedFinalDate(anime: Anime): string {
  if (anime.status === 'FINISHED') return 'Finished';
  if (!anime.nextAiringEpisode || !anime.episodes) return 'Unknown';
  const nextEpisode = anime.nextAiringEpisode.episode;
  const totalEpisodes = anime.episodes;
  const remaining = totalEpisodes - nextEpisode;
  if (remaining < 0) return 'Unknown';
  const finalTimestamp = anime.nextAiringEpisode.airingAt + remaining * 7 * 24 * 60 * 60;
  return formatDate(finalTimestamp);
}

export default function WatchlistTable({ anime, onRemove }: WatchlistTableProps) {
  const { colors } = useTheme();

  const renderRow = ({ item }: { item: Anime }) => {
    const title = item.title?.english || item.title?.romaji || 'Unknown';
    const coverUrl = item.coverImage?.large || item.coverImage?.extraLarge || '';

    return (
      <View style={[styles.row, { borderColor: colors.border }]}>
        <View style={styles.cellCover}>
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              style={styles.cover}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.coverPlaceholder, { backgroundColor: colors.navPlaceholder }]} />
          )}
        </View>
        <View style={styles.cellInfo}>
          <Text style={[styles.titleText, { color: colors.textPrimary }]} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.meanScore != null ? item.meanScore : '-'}
            </Text>
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {getCurrentAiringEpisode(item)}
            </Text>
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.episodes != null ? item.episodes : '?'}
            </Text>
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {getEstimatedFinalDate(item)}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.removeButton, { backgroundColor: colors.danger }]}
          onPress={() => onRemove(item.id)}
        >
          <Text style={[styles.removeButtonText, { color: colors.bgPrimary }]}>Remove</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={[styles.container, { borderColor: colors.border, backgroundColor: colors.bgCard }]}>
      {/* Table header */}
      <View style={[styles.headerRow, { backgroundColor: colors.bgSecondary, borderColor: colors.border }]}>
        <Text style={[styles.headerText, styles.colCover, { color: colors.textPrimary }]}>Image</Text>
        <Text style={[styles.headerText, styles.colInfo, { color: colors.textPrimary }]}>Title</Text>
        <Text style={[styles.headerText, { color: colors.textPrimary }]}>Score</Text>
        <Text style={[styles.headerText, { color: colors.textPrimary }]}>Airing</Text>
        <Text style={[styles.headerText, { color: colors.textPrimary }]}>Ep</Text>
        <Text style={[styles.headerText, { color: colors.textPrimary }]}>End</Text>
        <Text style={[styles.headerText, { color: colors.textPrimary }]}>Actions</Text>
      </View>

      <FlatList
        data={anime}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderRow}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
  },
  headerText: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 36,
    textAlign: 'center',
  },
  colCover: {
    minWidth: 44,
  },
  colInfo: {
    flex: 1,
    textAlign: 'left',
    minWidth: 80,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
  },
  cellCover: {
    width: 40,
    height: 53,
    marginRight: 8,
  },
  cover: {
    width: 40,
    height: 53,
    borderRadius: 6,
  },
  coverPlaceholder: {
    width: 40,
    height: 53,
    borderRadius: 6,
  },
  cellInfo: {
    flex: 1,
    marginRight: 4,
  },
  titleText: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metaText: {
    fontSize: 11,
    minWidth: 30,
  },
  removeButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  removeButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
