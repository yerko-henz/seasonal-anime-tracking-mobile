import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { Anime } from '../services/api';
import TrailerPlayer from './TrailerPlayer';

interface AnimeInfoTabsProps {
  anime: Anime;
}

type TabId = 'synopsis' | 'trailer' | 'cast' | 'details';

const TABS: { id: TabId; label: string }[] = [
  { id: 'synopsis', label: 'Synopsis' },
  { id: 'trailer', label: 'Trailer' },
  { id: 'cast', label: 'Cast' },
  { id: 'details', label: 'Details' },
];

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

export default function AnimeInfoTabs({ anime }: AnimeInfoTabsProps) {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>('synopsis');

  const renderContent = () => {
    switch (activeTab) {
      case 'synopsis':
        return (
          <ScrollView style={styles.tabContent} nestedScrollEnabled>
            <Text style={[styles.synopsisText, { color: colors.textBody }]}>
              {anime.description ? stripHtml(anime.description) : 'No synopsis available.'}
            </Text>
          </ScrollView>
        );
      case 'trailer':
        return (
          <View style={{ flex: 1 }}>
            {anime.trailer?.id ? (
              <TrailerPlayer videoId={anime.trailer.id} />
            ) : (
              <Text style={{ color: colors.textSecondary }}>No trailer available.</Text>
            )}
          </View>
        );
      case 'cast':
        return (
          <ScrollView style={styles.tabContent} nestedScrollEnabled>
            {anime.characters && anime.characters.length > 0 ? (
              anime.characters.map((char) => (
                <View key={char.name.full} style={[styles.castItem, { borderColor: colors.border }]}>
                  <Text style={[styles.characterName, { color: colors.textPrimary }]}>
                    {char.name.full}
                  </Text>
                  {char.voiceActors?.[0] && (
                    <Text style={[styles.voiceActor, { color: colors.textSecondary }]}>
                      (VA: {char.voiceActors[0].name.full})
                    </Text>
                  )}
                </View>
              ))
            ) : (
              <Text style={{ color: colors.textSecondary }}>No cast information available.</Text>
            )}
          </ScrollView>
        );
      case 'details':
        return (
          <ScrollView style={styles.tabContent} nestedScrollEnabled>
            <DetailRow label="Studio" value={anime.studios?.nodes?.map((s) => s.name).join(', ') || 'Unknown'} colors={colors} />
            <DetailRow label="Episodes" value={anime.episodes != null ? String(anime.episodes) : 'Unknown'} colors={colors} />
            <DetailRow label="Genres" value={anime.genres?.join(', ') || 'Unknown'} colors={colors} />
            <DetailRow label="Status" value={anime.status || 'Unknown'} colors={colors} />
          </ScrollView>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.tabsHeader, { borderColor: colors.border }]}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tabButton,
              activeTab === tab.id && { borderBottomColor: colors.accent },
            ]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text
              style={[
                styles.tabButtonText,
                { color: activeTab === tab.id ? colors.accent : colors.textSecondary },
                activeTab === tab.id && { fontWeight: '600' },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.tabsContent}>{renderContent()}</View>
    </View>
  );
}

function DetailRow({ label, value, colors }: { label: string; value: string; colors: any }) {
  return (
    <View style={[styles.detailRow, { borderColor: colors.border }]}>
      <Text style={[styles.detailLabel, { color: colors.textPrimary }]}>{label}:</Text>
      <Text style={[styles.detailValue, { color: colors.textSecondary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabsHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonText: {
    fontSize: 12,
  },
  tabsContent: {
    flex: 1,
    overflow: 'hidden',
  },
  tabContent: {
    flex: 1,
    maxHeight: 280,
  },
  synopsisText: {
    fontSize: 14,
    lineHeight: 20,
  },
  castItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  characterName: {
    fontWeight: '500',
    fontSize: 13,
  },
  voiceActor: {
    fontSize: 12,
    marginTop: 2,
  },
  detailRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  detailLabel: {
    fontWeight: '500',
    fontSize: 13,
    minWidth: 80,
  },
  detailValue: {
    fontSize: 13,
    flex: 1,
  },
});
