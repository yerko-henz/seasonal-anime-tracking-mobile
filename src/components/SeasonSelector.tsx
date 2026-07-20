import React from 'react';
import { View, ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';

export interface SeasonOption {
  season: string;
  year: number;
}

interface SeasonSelectorProps {
  seasons: SeasonOption[];
  currentSeason: SeasonOption;
  onSelect: (season: SeasonOption) => void;
}

export default function SeasonSelector({ seasons, currentSeason, onSelect }: SeasonSelectorProps) {
  const { colors } = useTheme();

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.container, { paddingHorizontal: 16 }]}
      >
        {seasons.map((season) => {
          const isActive =
            season.season === currentSeason.season && season.year === currentSeason.year;

          return (
            <TouchableOpacity
              key={`${season.season}_${season.year}`}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? colors.accent : colors.bgSecondary,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => onSelect(season)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: isActive ? colors.bgPrimary : colors.textSecondary },
                ]}
              >
                {season.season} {season.year}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
