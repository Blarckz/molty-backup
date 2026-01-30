/**
 * Saved Looks Dock - 2026 Premium swipe-up sheet
 */
import React, { useCallback } from 'react';
import { View, Text, Pressable, Image, FlatList, StyleSheet } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, spacing, radius } from '../../src/theme';
import { Look } from '../../types/tryon';
import { COLLAPSED_HEIGHT, EXPANDED_HEIGHT, COLLAPSED_TRANSLATE_Y, SCREEN_WIDTH } from '../../utils/constants';

type SavedLooksDockProps = {
  looks: Look[];
  activeLookId: string | null;
  onSelectLook: (look: Look) => void;
};

// Look Card with glow
const LookCard: React.FC<{
  look: Look;
  isActive: boolean;
  onSelect: () => void;
}> = ({ look, isActive, onSelect }) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect();
  };

  return (
    <Pressable onPress={handlePress}>
      <View style={[styles.card, isActive && styles.cardActive]}>
        {isActive && <View style={styles.cardGlow} />}
        <Image
          source={{ uri: look.results[look.selectedAngle] }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        {look.isNewUntil && Date.now() < look.isNewUntil && (
          <LinearGradient
            colors={['#10B981', '#059669']}
            style={styles.newBadge}
          >
            <Text style={styles.newBadgeText}>NEW</Text>
          </LinearGradient>
        )}
      </View>
    </Pressable>
  );
};

export const SavedLooksDock: React.FC<SavedLooksDockProps> = ({
  looks,
  activeLookId,
  onSelectLook,
}) => {
  const translateY = useSharedValue(COLLAPSED_TRANSLATE_Y);
  const isExpanded = useSharedValue(false);
  const startY = useSharedValue(COLLAPSED_TRANSLATE_Y);

  const handleSelect = useCallback((look: Look) => {
    onSelectLook(look);
    translateY.value = withSpring(COLLAPSED_TRANSLATE_Y, { damping: 20, stiffness: 300 });
    isExpanded.value = false;
  }, [onSelectLook]);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateY.value = Math.max(0, Math.min(COLLAPSED_TRANSLATE_Y, startY.value + e.translationY));
    })
    .onEnd((e) => {
      const midpoint = COLLAPSED_TRANSLATE_Y / 2;
      let target: number;

      if (e.velocityY < -500) {
        target = 0;
        isExpanded.value = true;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (e.velocityY > 500) {
        target = COLLAPSED_TRANSLATE_Y;
        isExpanded.value = false;
      } else if (translateY.value < midpoint) {
        target = 0;
        isExpanded.value = true;
      } else {
        target = COLLAPSED_TRANSLATE_Y;
        isExpanded.value = false;
      }

      translateY.value = withSpring(target, { damping: 20, stiffness: 300 });
    });

  const toggleExpanded = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const target = isExpanded.value ? COLLAPSED_TRANSLATE_Y : 0;
    isExpanded.value = !isExpanded.value;
    translateY.value = withSpring(target, { damping: 20, stiffness: 300 });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.value, [0, COLLAPSED_TRANSLATE_Y], [0.3, 1]),
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.container, animatedStyle]}>
        {/* Handle */}
        <Pressable onPress={toggleExpanded} style={styles.handleArea}>
          <Animated.View style={[styles.handle, handleOpacity]} />
          <Text style={styles.swipeHint}>Swipe up for saved looks</Text>
        </Pressable>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Your Closet</Text>
            <Text style={styles.count}>{looks.length} looks</Text>
          </View>

          {looks.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.skeletonRow}>
                {[1, 2, 3].map(i => (
                  <View key={i} style={styles.skeleton}>
                    <LinearGradient
                      colors={['rgba(0,0,0,0.03)', 'rgba(0,0,0,0.06)', 'rgba(0,0,0,0.03)']}
                      style={StyleSheet.absoluteFill}
                    />
                  </View>
                ))}
              </View>
              <Text style={styles.emptyText}>Your looks will appear here</Text>
            </View>
          ) : (
            <FlatList
              data={looks}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.list}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <LookCard
                  look={item}
                  isActive={item.id === activeLookId}
                  onSelect={() => handleSelect(item)}
                />
              )}
            />
          )}
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: EXPANDED_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 20,
    zIndex: 1000,
  },
  handleArea: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  handle: {
    width: 48,
    height: 5,
    backgroundColor: '#000',
    borderRadius: 999,
    marginBottom: spacing.xs,
  },
  swipeHint: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.base,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  count: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  list: {
    paddingLeft: spacing.sm,
    paddingRight: spacing.xl,
    paddingVertical: spacing.sm,
  },
  card: {
    width: SCREEN_WIDTH * 0.38,
    aspectRatio: 0.72,
    marginRight: spacing.md,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F5F5F5',
  },
  cardActive: {
    borderWidth: 3,
    borderColor: '#3B82F6',
  },
  cardGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: '#3B82F6',
    opacity: 0.15,
    borderRadius: 30,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  newBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  newBadgeText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  empty: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  skeleton: {
    width: SCREEN_WIDTH * 0.25,
    aspectRatio: 0.72,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
