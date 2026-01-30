/**
 * Saved looks management hook with delete & favorites
 */
import { useState, useEffect, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Look, Angle } from '../types/tryon';
import { getSavedLooks, saveLook } from '../src/api';

const FAVORITES_KEY = '@tryon_favorites';

export const useSavedLooks = () => {
  const [looks, setLooks] = useState<Look[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [activeLookId, setActiveLookId] = useState<string | null>(null);
  const [activePose, setActivePose] = useState<Angle>('front');

  // Load saved looks and favorites
  useEffect(() => {
    const load = async () => {
      try {
        // Load looks
        const savedLooks = await getSavedLooks();
        const converted: Look[] = savedLooks.map(look => ({
          id: look.id,
          createdAt: look.createdAt || look.savedAt,
          garmentName: look.garmentName || 'Untitled',
          garmentThumbUri: look.localUri,
          results: {
            front: look.mainUrl,
            side: look.poseUrls[0] || look.mainUrl,
            walk: look.poseUrls[1] || look.poseUrls[0] || look.mainUrl,
          },
          selectedAngle: look.selectedAngle || 'front',
        }));
        setLooks(converted);

        // Load favorites
        const favData = await AsyncStorage.getItem(FAVORITES_KEY);
        if (favData) setFavorites(new Set(JSON.parse(favData)));
      } catch (error) {
        console.error('Failed to load looks:', error);
      }
    };
    load();
  }, []);

  // Get active look
  const activeLook = activeLookId ? looks.find(l => l.id === activeLookId) : null;

  // Select a look
  const selectLook = useCallback((look: Look) => {
    setActiveLookId(look.id);
    setActivePose(look.selectedAngle || 'front');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  // Select pose
  const selectPose = useCallback((pose: Angle) => {
    if (!activeLookId) return;
    setActivePose(pose);
    setLooks(prev =>
      prev.map(look =>
        look.id === activeLookId ? { ...look, selectedAngle: pose } : look
      )
    );
  }, [activeLookId]);

  // Add new look
  const addLook = useCallback(async (newLook: Look) => {
    try {
      await saveLook(newLook.results.front, {
        mainUrl: newLook.results.front,
        poseUrls: [newLook.results.front, newLook.results.side, newLook.results.walk],
        source: 'screenshot',
        jobId: newLook.id,
        garmentName: newLook.garmentName,
        selectedAngle: 'front',
      });
    } catch (error) {
      console.error('Failed to save look:', error);
    }

    setLooks(prev => {
      if (prev.find(l => l.id === newLook.id)) return prev;
      return [newLook, ...prev];
    });

    setActiveLookId(newLook.id);
    setActivePose('front');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  // Delete look
  const deleteLook = useCallback(async (id: string) => {
    setLooks(prev => prev.filter(l => l.id !== id));
    
    // Remove from favorites
    setFavorites(prev => {
      const next = new Set(prev);
      next.delete(id);
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      return next;
    });

    if (activeLookId === id) {
      setActiveLookId(null);
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, [activeLookId]);

  // Toggle favorite
  const toggleFavorite = useCallback(async (id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  // Check if favorited
  const isFavorited = useCallback((id: string) => favorites.has(id), [favorites]);

  // Clear active
  const clearActiveLook = useCallback(() => {
    setActiveLookId(null);
  }, []);

  return {
    looks,
    activeLook,
    activeLookId,
    activePose,
    selectLook,
    selectPose,
    addLook,
    deleteLook,
    toggleFavorite,
    isFavorited,
    clearActiveLook,
  };
};
