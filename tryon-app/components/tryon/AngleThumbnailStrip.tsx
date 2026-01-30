/**
 * Angle Thumbnail Strip - Pose selector for generated looks
 */
import React, { useRef, useEffect } from 'react';
import { View, Text, Pressable, Image, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, radius } from '../../src/theme';
import { Look, Angle } from '../../types/tryon';

type AngleThumbnailStripProps = {
  look: Look;
  activeAngle: Angle;
  onSelect: (angle: Angle) => void;
};

export const AngleThumbnailStrip: React.FC<AngleThumbnailStripProps> = ({
  look,
  activeAngle,
  onSelect,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const angles: Array<{ key: Angle; label: string; uri: string }> = [
    { key: 'front', label: 'Front', uri: look.results.front },
    { key: 'side', label: 'Side', uri: look.results.side },
    { key: 'walk', label: 'Walk', uri: look.results.walk },
  ];

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      {angles.map((angle) => (
        <Pressable
          key={angle.key}
          style={styles.thumbnail}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onSelect(angle.key);
          }}
        >
          <View style={[styles.wrapper, activeAngle === angle.key && styles.wrapperActive]}>
            <Image source={{ uri: angle.uri }} style={styles.image} resizeMode="cover" />
          </View>
          <Text style={[styles.label, activeAngle === angle.key && styles.labelActive]}>
            {angle.label}
          </Text>
        </Pressable>
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
  },
  thumbnail: {
    width: 80,
    alignItems: 'center',
    gap: spacing.xs,
  },
  wrapper: {
    width: 80,
    height: 100,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  wrapperActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  labelActive: {
    fontWeight: '700',
    color: '#3B82F6',
  },
});
