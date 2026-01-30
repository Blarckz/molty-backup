/**
 * Image picker hook - unified screenshot selection
 */
import { useCallback } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { generateGarmentName } from '../utils/constants';

type PickResult = {
  uri: string;
  name: string;
} | null;

export const useImagePicker = () => {
  const pickImage = useCallback(async (): Promise<PickResult> => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return {
          uri: result.assets[0].uri,
          name: generateGarmentName(),
        };
      }
      return null;
    } catch (error) {
      console.error('Failed to pick image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      return null;
    }
  }, []);

  return { pickImage };
};
