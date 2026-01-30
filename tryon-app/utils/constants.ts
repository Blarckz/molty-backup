/**
 * TryOn Constants
 */
import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Dock dimensions
export const COLLAPSED_HEIGHT = 260;
export const EXPANDED_HEIGHT = Math.round(SCREEN_HEIGHT * 0.55);
export const COLLAPSED_TRANSLATE_Y = EXPANDED_HEIGHT - COLLAPSED_HEIGHT;

// Timeouts
export const GENERATION_TIMEOUT_MS = 150000;
export const POLL_INTERVAL_MS = 1500;
export const MAX_POLL_ERRORS = 3;

// Generation phases
export const GENERATION_PHASES = [
  'Preparing fit model…',
  'Extracting garment shape…',
  'Matching lighting…',
  'Generating angles…',
  'Finalizing details…',
  'Almost done…',
];

// Garment name generator
const GARMENT_NAMES = ['Jacket', 'Sweater', 'Dress', 'Shirt', 'Top', 'Outfit'];
export const generateGarmentName = (): string => {
  return GARMENT_NAMES[Math.floor(Math.random() * GARMENT_NAMES.length)];
};

// API URL helper
export const getDefaultBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.trim();
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:3001' : 'http://localhost:3001';
};

// Screen dimensions export
export { SCREEN_WIDTH, SCREEN_HEIGHT };
