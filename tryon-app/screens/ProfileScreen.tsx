/**
 * Profile Screen - 3-Photo Upload Flow
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, spacing, radius } from '../src/theme';
import { RootStackParamList } from '../types/navigation';
import { useImagePicker } from '../hooks/useImagePicker';
import { createProfile, getFitProfile } from '../src/api';

type PhotoType = 'front' | 'side' | 'mirror';

type PhotoState = {
  front: string | null;
  side: string | null;
  mirror: string | null;
};

const PHOTO_CONFIG: { type: PhotoType; label: string; hint: string }[] = [
  { type: 'front', label: 'Front', hint: 'Stand facing the camera' },
  { type: 'side', label: 'Side', hint: 'Turn 90° to your right' },
  { type: 'mirror', label: 'Full Body', hint: 'Full length mirror selfie' },
];

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { pickImage } = useImagePicker();
  
  const [photos, setPhotos] = useState<PhotoState>({
    front: null,
    side: null,
    mirror: null,
  });
  const [isCreating, setIsCreating] = useState(false);

  const photoCount = Object.values(photos).filter(Boolean).length;
  const isComplete = photoCount === 3;

  const handlePickPhoto = useCallback(async (type: PhotoType) => {
    const result = await pickImage();
    if (result) {
      setPhotos(prev => ({ ...prev, [type]: result.uri }));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [pickImage]);

  const handleRemovePhoto = useCallback((type: PhotoType) => {
    setPhotos(prev => ({ ...prev, [type]: null }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleCreateProfile = useCallback(async () => {
    if (!isComplete) {
      Alert.alert('Photos Required', 'Please add all 3 photos to create your profile.');
      return;
    }

    setIsCreating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await createProfile({
        frontUri: photos.front!,
        sideUri: photos.side!,
        mirrorUri: photos.mirror!,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.navigate('TryOn');
    } catch (error) {
      Alert.alert('Error', 'Failed to create profile. Please try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsCreating(false);
    }
  }, [photos, isComplete, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.h1}>Create your</Text>
          <Text style={styles.h1Accent}>fit profile</Text>
          <Text style={styles.subtitle}>
            Add 3 photos so we can show you how clothes will look on you
          </Text>
        </View>

        {/* Photo Grid */}
        <View style={styles.photoGrid}>
          {PHOTO_CONFIG.map(({ type, label, hint }) => (
            <Pressable
              key={type}
              style={styles.photoCard}
              onPress={() => photos[type] ? handleRemovePhoto(type) : handlePickPhoto(type)}
            >
              {photos[type] ? (
                <>
                  <Image source={{ uri: photos[type]! }} style={styles.photoImage} />
                  <View style={styles.photoOverlay}>
                    <View style={styles.checkBadge}>
                      <Text style={styles.checkText}>✓</Text>
                    </View>
                  </View>
                  <Pressable
                    style={styles.removeButton}
                    onPress={() => handleRemovePhoto(type)}
                  >
                    <Text style={styles.removeText}>×</Text>
                  </Pressable>
                </>
              ) : (
                <View style={styles.photoPlaceholder}>
                  <View style={styles.addIcon}>
                    <Text style={styles.addIconText}>+</Text>
                  </View>
                  <Text style={styles.photoLabel}>{label}</Text>
                  <Text style={styles.photoHint}>{hint}</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        {/* Progress */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(photoCount / 3) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>{photoCount}/3 photos added</Text>
      </ScrollView>

      {/* CTA Button */}
      <View style={styles.ctaContainer}>
        <Pressable
          style={[styles.ctaButton, !isComplete && styles.ctaDisabled]}
          onPress={handleCreateProfile}
          disabled={!isComplete || isCreating}
        >
          <LinearGradient
            colors={isComplete ? ['#3B82F6', '#8B5CF6'] : ['#CBD5E1', '#CBD5E1']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            {isCreating ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.ctaText}>Create your profile</Text>
            )}
          </LinearGradient>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F7',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: spacing.lg,
    paddingBottom: 120,
  },
  header: {
    marginBottom: spacing.xl,
  },
  h1: {
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 48,
    letterSpacing: -1.2,
    color: '#1A1A1A',
  },
  h1Accent: {
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 48,
    letterSpacing: -1.2,
    color: '#3B82F6',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 17,
    fontWeight: '500',
    color: '#666',
    marginTop: spacing.xs,
    lineHeight: 24,
  },
  photoGrid: {
    gap: spacing.md,
  },
  photoCard: {
    width: '100%',
    aspectRatio: 1.2,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderStyle: 'dashed',
    overflow: 'hidden',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '700',
  },
  removeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '600',
    marginTop: -2,
  },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  addIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addIconText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#3B82F6',
  },
  photoLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: spacing.xs,
  },
  photoHint: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    textAlign: 'center',
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: 3,
    marginTop: spacing.xl,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  ctaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 34,
    backgroundColor: '#FAF9F7',
  },
  ctaButton: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  ctaDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  ctaGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

export default ProfileScreen;
