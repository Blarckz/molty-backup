/**
 * Hero Card - Main display area with 2026 glassmorphism
 */
import React, { useRef, useEffect } from 'react';
import { View, Text, Pressable, Image, StyleSheet, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../../src/theme';
import { EmptyState } from './EmptyState';
import { AngleThumbnailStrip } from './AngleThumbnailStrip';
import { ResultActions } from './ResultActions';
import { Look, Angle, Mode } from '../../types/tryon';
import { isValidUrl } from '../../utils/normalizeJobResponse';

type HeroCardProps = {
  imageUri: string | null;
  mode: Mode;
  isEmpty: boolean;
  isGarmentPreview: boolean;
  activeLook?: Look | null;
  activePose?: Angle;
  profileComplete?: boolean;
  onChangePress?: () => void;
  onSelectPose?: (pose: Angle) => void;
  onProfilePress?: () => void;
  onDeleteLook?: () => void;
  onFavoriteLook?: () => void;
};

export const HeroCard: React.FC<HeroCardProps> = ({
  imageUri,
  mode,
  isEmpty,
  isGarmentPreview,
  activeLook,
  activePose,
  profileComplete,
  onChangePress,
  onSelectPose,
  onProfilePress,
  onDeleteLook,
  onFavoriteLook,
}) => {
  const imageOpacity = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  // Fade in image
  useEffect(() => {
    if (imageUri && !isEmpty) {
      imageOpacity.setValue(0);
      Animated.timing(imageOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [imageUri, isEmpty]);

  // Pop animation on result
  useEffect(() => {
    if (mode === 'done' && imageUri) {
      scaleAnim.setValue(0.92);
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 180,
        friction: 7,
        useNativeDriver: true,
      }).start();

      // Shimmer celebration
      Animated.sequence([
        Animated.timing(shimmerAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(shimmerAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start();
    }
  }, [mode, imageUri]);

  const showActions = mode === 'done' && activeLook && !isGarmentPreview;

  return (
    <View style={styles.container}>
      {/* Glassmorphism background glow */}
      <View style={styles.glowOuter} />
      
      {/* Profile Pill - Glassmorphism */}
      {onProfilePress && (
        <Pressable style={styles.profilePill} onPress={onProfilePress}>
          <Text style={styles.profilePillText}>Your profile</Text>
          {!profileComplete && (
            <View style={styles.profileBadge}>
              <Text style={styles.profileBadgeText}>!</Text>
            </View>
          )}
        </Pressable>
      )}

      {/* Content */}
      {isEmpty ? (
        <EmptyState />
      ) : imageUri && isValidUrl(imageUri) ? (
        <>
          {isGarmentPreview ? (
            <View style={styles.garmentMat}>
              <Animated.Image
                source={{ uri: imageUri }}
                style={[styles.garmentImage, { opacity: imageOpacity }]}
                resizeMode="contain"
              />
            </View>
          ) : (
            <Animated.View style={[styles.imageContainer, { transform: [{ scale: scaleAnim }] }]}>
              <Animated.Image
                source={{ uri: imageUri }}
                style={[styles.heroImage, { opacity: imageOpacity }]}
                resizeMode="cover"
              />
              
              {/* Celebration shimmer overlay */}
              <Animated.View 
                style={[
                  styles.shimmerOverlay,
                  { opacity: shimmerAnim }
                ]} 
                pointerEvents="none"
              >
                <LinearGradient
                  colors={['transparent', 'rgba(255,255,255,0.4)', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>

              {/* Action bar for results */}
              {showActions && (
                <ResultActions
                  imageUri={imageUri}
                  onDelete={onDeleteLook}
                  onFavorite={onFavoriteLook}
                />
              )}
            </Animated.View>
          )}

          {/* Pose Selector */}
          {activeLook && activePose && onSelectPose && (
            <View style={styles.poseSelector}>
              <AngleThumbnailStrip
                look={activeLook}
                activeAngle={activePose}
                onSelect={onSelectPose}
              />
            </View>
          )}

          {/* Change Button */}
          {mode === 'ready' && onChangePress && (
            <Pressable style={styles.changeButton} onPress={onChangePress}>
              <Text style={styles.changeButtonText}>Change</Text>
            </Pressable>
          )}
        </>
      ) : (
        <EmptyState />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
    marginBottom: spacing.sm,
    position: 'relative',
    padding: spacing.md,
  },
  glowOuter: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
  },
  profilePill: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  profilePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  profileBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 0.7,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  shimmerOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  garmentMat: {
    width: '100%',
    aspectRatio: 0.7,
    backgroundColor: '#FAF8F5',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: 24,
    overflow: 'hidden',
  },
  garmentImage: {
    width: '100%',
    height: '100%',
    borderRadius: radius.lg,
  },
  poseSelector: {
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.base,
  },
  changeButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    zIndex: 10,
  },
  changeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
