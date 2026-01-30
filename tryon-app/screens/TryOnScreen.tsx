/**
 * TryOn Screen - 2026 Premium Edition
 */
import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing } from '../src/theme';
import { RootStackParamList } from '../types/navigation';
import { getFitProfile } from '../src/api';
import { COLLAPSED_HEIGHT } from '../utils/constants';

// Hooks
import { useImagePicker } from '../hooks/useImagePicker';
import { useSavedLooks } from '../hooks/useSavedLooks';
import { useTryOnQueue } from '../hooks/useTryOnQueue';

// Components
import {
  HeroCard,
  PrimaryCTA,
  QueueRow,
  GenerationStatus,
  SavedLooksDock,
  QueueModal,
} from '../components/tryon';

const TryOnScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Hooks
  const { pickImage } = useImagePicker();
  const { 
    looks, 
    activeLook, 
    activeLookId, 
    activePose, 
    selectLook, 
    selectPose, 
    addLook, 
    clearActiveLook,
    deleteLook,
    toggleFavorite,
  } = useSavedLooks();
  
  const { 
    queue, 
    mode, 
    setMode, 
    currentPhaseText, 
    addToQueue, 
    removeFromQueue, 
    retryItem, 
    isGenerating 
  } = useTryOnQueue({ onJobComplete: addLook });

  // Local state
  const [activeGarmentUri, setActiveGarmentUri] = useState<string | null>(null);
  const [activeGarmentName, setActiveGarmentName] = useState('Untitled');
  const [profileComplete, setProfileComplete] = useState(false);
  const [showQueueModal, setShowQueueModal] = useState(false);
  const [savedStatusVisible, setSavedStatusVisible] = useState(false);
  const savedStatusOpacity = React.useRef(new Animated.Value(0)).current;

  // Load profile
  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        const profile = await getFitProfile();
        if (profile) {
          const count = [profile.photos.frontUri, profile.photos.sideUri, profile.photos.mirrorUri].filter(Boolean).length;
          setProfileComplete(count === 3);
        }
      };
      loadProfile();
    }, [])
  );

  // Saved status animation
  useEffect(() => {
    if (savedStatusVisible) {
      Animated.timing(savedStatusOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      const timer = setTimeout(() => {
        Animated.timing(savedStatusOpacity, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
          setSavedStatusVisible(false);
        });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [savedStatusVisible]);

  // Watch for completion
  useEffect(() => {
    if (mode === 'done' && activeLookId) setSavedStatusVisible(true);
  }, [mode, activeLookId]);

  // Handlers
  const handlePickScreenshot = useCallback(async () => {
    const result = await pickImage();
    if (result) {
      setActiveGarmentUri(result.uri);
      setActiveGarmentName(result.name);
      setMode('ready');
      clearActiveLook();
    }
  }, [pickImage, setMode, clearActiveLook]);

  const handleGenerate = useCallback(async () => {
    if (!activeGarmentUri) return;
    const success = await addToQueue(activeGarmentUri, activeGarmentName);
    if (success) setActiveGarmentUri(null);
  }, [activeGarmentUri, activeGarmentName, addToQueue]);

  const handleButtonPress = useCallback(() => {
    mode === 'ready' ? handleGenerate() : handlePickScreenshot();
  }, [mode, handleGenerate, handlePickScreenshot]);

  const handleDeleteLook = useCallback(() => {
    if (activeLookId) {
      deleteLook?.(activeLookId);
      clearActiveLook();
      setMode('idle');
    }
  }, [activeLookId, deleteLook, clearActiveLook, setMode]);

  // Derived state
  const isEmpty = mode === 'idle' && !activeGarmentUri && !activeLookId && looks.length === 0;
  const isGarmentPreview = !activeLookId && activeGarmentUri !== null;
  const activeImageUri = activeLookId && activeLook ? activeLook.results[activePose] : activeGarmentUri;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.root}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Background gradients */}
          <View style={styles.bgGradient1} pointerEvents="none" />
          <View style={styles.bgGradient2} pointerEvents="none" />

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.h1}>Try on anything.</Text>
            <Text style={styles.h1Accent}>Instantly.</Text>
            <Text style={styles.subtitle}>Stop wasting money on clothes that don't fit.</Text>
          </View>

          {/* Hero Card */}
          <HeroCard
            imageUri={activeImageUri}
            mode={mode}
            isEmpty={isEmpty}
            isGarmentPreview={isGarmentPreview}
            activeLook={activeLook}
            activePose={activeLook ? activePose : undefined}
            profileComplete={profileComplete}
            onChangePress={handlePickScreenshot}
            onSelectPose={selectPose}
            onProfilePress={() => navigation.navigate('Profile')}
            onDeleteLook={handleDeleteLook}
            onFavoriteLook={() => toggleFavorite?.(activeLookId!)}
          />

          {/* Saved Status */}
          {savedStatusVisible && (
            <Animated.View style={[styles.savedStatus, { opacity: savedStatusOpacity }]}>
              <Text style={styles.savedStatusText}>✓ Saved to Your Closet</Text>
            </Animated.View>
          )}

          {/* CTA Dock */}
          <View style={styles.ctaDock}>
            {isGenerating && <GenerationStatus phaseText={currentPhaseText} />}
            <PrimaryCTA queueLength={queue.length} onPress={handleButtonPress} />
            <QueueRow queue={queue} onPress={() => setShowQueueModal(true)} />
          </View>
        </ScrollView>

        {/* Bottom Sheet */}
        <SavedLooksDock looks={looks} activeLookId={activeLookId} onSelectLook={selectLook} />

        {/* Queue Modal */}
        <QueueModal
          visible={showQueueModal}
          queue={queue}
          onClose={() => setShowQueueModal(false)}
          onRemove={removeFromQueue}
          onRetry={retryItem}
          onRefresh={() => {}}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F7',
  },
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: spacing.lg,
    paddingBottom: COLLAPSED_HEIGHT + 32,
  },
  bgGradient1: {
    position: 'absolute',
    top: -120,
    left: -100,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: 'rgba(251, 207, 232, 0.25)',
  },
  bgGradient2: {
    position: 'absolute',
    top: 200,
    right: -150,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(191, 219, 254, 0.2)',
  },
  header: {
    marginBottom: spacing.lg,
    paddingTop: spacing.sm,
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
  },
  savedStatus: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.base,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  savedStatusText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#059669',
  },
  ctaDock: {
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
});

export default TryOnScreen;
