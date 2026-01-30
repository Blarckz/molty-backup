/**
 * Result Actions Bar - Share, favorite, delete etc.
 * 2026 glassmorphism style
 */
import React from 'react';
import { View, Text, Pressable, StyleSheet, Share, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { colors, spacing } from '../../src/theme';

type ResultActionsProps = {
  imageUri: string;
  isFavorited?: boolean;
  onFavorite?: () => void;
  onDelete?: () => void;
  onCompare?: () => void;
};

export const ResultActions: React.FC<ResultActionsProps> = ({
  imageUri,
  isFavorited = false,
  onFavorite,
  onDelete,
  onCompare,
}) => {
  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: 'Check out this outfit I tried on! 👗✨',
        url: imageUri,
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handleSaveToGallery = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow access to save photos.');
        return;
      }

      // Download if remote URL
      let localUri = imageUri;
      if (imageUri.startsWith('http')) {
        const filename = `tryon_${Date.now()}.jpg`;
        const downloadPath = `${FileSystem.cacheDirectory}${filename}`;
        const { uri } = await FileSystem.downloadAsync(imageUri, downloadPath);
        localUri = uri;
      }

      await MediaLibrary.saveToLibraryAsync(localUri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved!', 'Image saved to your gallery.');
    } catch (error) {
      console.error('Save failed:', error);
      Alert.alert('Error', 'Failed to save image.');
    }
  };

  const handleFavorite = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onFavorite?.();
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Delete Look', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        {/* Favorite */}
        <Pressable style={styles.action} onPress={handleFavorite}>
          <Text style={styles.icon}>{isFavorited ? '❤️' : '🤍'}</Text>
        </Pressable>

        {/* Save to Gallery */}
        <Pressable style={styles.action} onPress={handleSaveToGallery}>
          <Text style={styles.icon}>💾</Text>
        </Pressable>

        {/* Compare */}
        {onCompare && (
          <Pressable style={styles.action} onPress={onCompare}>
            <Text style={styles.icon}>⚖️</Text>
          </Pressable>
        )}

        {/* Share */}
        <Pressable style={styles.action} onPress={handleShare}>
          <Text style={styles.icon}>📤</Text>
        </Pressable>

        {/* Delete */}
        <Pressable style={styles.action} onPress={handleDelete}>
          <Text style={styles.icon}>🗑️</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(20px)',
    borderRadius: 999,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  action: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 22,
  },
});
