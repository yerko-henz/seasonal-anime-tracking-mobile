import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import {
  GestureDetector,
  Gesture,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useTheme } from '../hooks/useTheme';
import { Anime } from '../services/api';
import AnimeInfoTabs from './AnimeInfoTabs';

interface AnimeSwipeCardProps {
  anime: Anime;
  deckCount: number;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

const SWIPE_THRESHOLD = 100;

export default function AnimeSwipeCard({
  anime,
  deckCount,
  onSwipeLeft,
  onSwipeRight,
}: AnimeSwipeCardProps) {
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();

  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);

  const title = anime.title.english || anime.title.romaji || 'Unknown Title';
  const coverImage = anime.coverImage?.extraLarge || anime.coverImage?.large || '';

  const currentEpisode = anime.nextAiringEpisode ? anime.nextAiringEpisode.episode - 1 : null;
  const totalEpisodes = anime.episodes;
  const episodeLabel =
    currentEpisode != null && anime.status === 'RELEASING'
      ? `${currentEpisode}${totalEpisodes != null ? `/${totalEpisodes}` : '/x'}`
      : null;

  const swipeLeftJS = () => {
    onSwipeLeft();
  };

  const swipeRightJS = () => {
    onSwipeRight();
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      // Gesture started
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
      rotate.value = event.translationX * 0.05;
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withSpring(windowWidth, { velocity: event.velocityX });
        runOnJS(swipeRightJS)();
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-windowWidth, { velocity: event.velocityX });
        runOnJS(swipeLeftJS)();
      } else {
        translateX.value = withSpring(0);
        rotate.value = withSpring(0);
      }
    });

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  // Track swipe direction for indicators
  const swipeDirectionStyle = useAnimatedStyle(() => {
    if (translateX.value > 50) {
      return { opacity: 1 };
    }
    return { opacity: 0 };
  });

  const skipIndicatorStyle = useAnimatedStyle(() => {
    if (translateX.value < -50) {
      return { opacity: 1 };
    }
    return { opacity: 0 };
  });

  return (
    <View style={styles.container}>
      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={[
            styles.card,
            cardAnimatedStyle,
            {
              backgroundColor: colors.bgCard,
              shadowColor: colors.shadow,
            },
          ]}
        >
          {/* Swipe indicators */}
          <Animated.View
            style={[
              styles.swipeIndicator,
              styles.swipeIndicatorRight,
              { borderColor: colors.success },
              swipeDirectionStyle,
            ]}
          >
            <Text style={[styles.swipeIndicatorText, { color: colors.success }]}>SAVE</Text>
          </Animated.View>
          <Animated.View
            style={[
              styles.swipeIndicator,
              styles.swipeIndicatorLeft,
              { borderColor: colors.danger },
              skipIndicatorStyle,
            ]}
          >
            <Text style={[styles.swipeIndicatorText, { color: colors.danger }]}>SKIP</Text>
          </Animated.View>

          {/* Cover section */}
          <View style={[styles.coverSection, { minHeight: 165 }]}>  
            <View style={[styles.coverContainer, { backgroundColor: colors.navPlaceholder }]}>
              {coverImage ? (
                <Image
                  source={{ uri: coverImage }}
                  style={styles.coverImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.coverPlaceholder}>
                  <Text style={{ color: colors.navPlaceholderIcon }}>No Image</Text>
                </View>
              )}
            </View>
            <View style={styles.coverOverlay}>
              <Text style={styles.animeTitle} numberOfLines={2}>
                {title}
              </Text>
            </View>
          </View>

          {/* Info section */}
          <View style={styles.infoSection}>
            {/* Badges */}
            <View style={styles.infoHeader}>
              {anime.meanScore && (
                <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
                  <Text style={[styles.badgeText, { color: colors.textPrimary }]}>
                    {anime.meanScore}/100
                  </Text>
                </View>
              )}
              <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
                <Text style={[styles.badgeText, { color: colors.textPrimary }]}>
                  {anime.format || 'Unknown'}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
                <Text style={[styles.badgeText, { color: colors.textPrimary }]}>
                  {anime.status || 'Unknown'}
                  {episodeLabel ? ` · ${episodeLabel}` : ''}
                </Text>
              </View>
            </View>

            {/* Tabs */}
            <AnimeInfoTabs anime={anime} />

            {/* Footer */}
            <View style={styles.cardFooter}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>Read more —</Text>
              <Text
                style={[styles.footerLink, { color: colors.textSecondary }]}
                onPress={() => {
                  // Open AniList link — we'll handle this in the screen
                }}
              >
                AniList
              </Text>
            </View>
          </View>
        </Animated.View>
      </GestureDetector>

      {/* Swipe hint */}
      <View style={styles.swipeHint}>
        <Text style={[styles.hintText, { color: colors.textSecondary }]}>Swipe left to pass</Text>
        <Text style={[styles.hintDivider, { color: colors.border }]}> · </Text>
        <Text style={[styles.hintText, { color: colors.textSecondary }]}>
          {deckCount} remaining
        </Text>
        <Text style={[styles.hintDivider, { color: colors.border }]}> · </Text>
        <Text style={[styles.hintText, { color: colors.textSecondary }]}>Swipe right to save</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 16,
  },
  card: {
    width: '100%',
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
  },
  coverSection: {
    flex: 0.34,
    minHeight: 165,
    position: 'relative',
  },
  coverContainer: {
    flex: 1,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingTop: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  animeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  infoSection: {
    flex: 0.66,
    padding: 16,
  },
  infoHeader: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  cardFooter: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 4,
  },
  footerText: {
    fontSize: 12,
  },
  footerLink: {
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  swipeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintText: {
    fontSize: 13,
  },
  hintDivider: {
    fontSize: 13,
  },
  swipeIndicator: {
    position: 'absolute',
    top: '40%',
    zIndex: 100,
    padding: 12,
    borderRadius: 10,
    borderWidth: 3,
    opacity: 0,
  },
  swipeIndicatorRight: {
    right: 16,
  },
  swipeIndicatorLeft: {
    left: 16,
  },
  swipeIndicatorText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
