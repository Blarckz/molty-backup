/**
 * TryOn API Client
 */
import { getDefaultBaseUrl } from '../utils/constants';
import { devLog, devLogError } from '../utils/logger';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_STORAGE_KEY = '@tryon_profile';
const PROFILE_ID_KEY = '@tryon_profile_id';

// Types
export type FitProfile = {
  id: string;
  photos: {
    frontUri: string | null;
    sideUri: string | null;
    mirrorUri: string | null;
  };
  createdAt: number;
  updatedAt: number;
};

export type CreateJobParams = {
  garmentPhotoUri: string;
  category: string;
  uploadPolicyAccepted: boolean;
  profileId: string;
};

export type JobResponse = {
  jobId: string;
  status: string;
  progress?: number;
  results?: {
    front?: string;
    side?: string;
    walk?: string;
  };
  error?: string;
};

// Get base URL
const getBaseUrl = (): string => {
  return getDefaultBaseUrl();
};

// Fetch wrapper with error handling
const apiFetch = async (endpoint: string, options: RequestInit = {}): Promise<any> => {
  const url = `${getBaseUrl()}${endpoint}`;
  devLog('API', `${options.method || 'GET'} ${url}`);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    devLogError('API', `Request failed: ${endpoint}`, error);
    throw error;
  }
};

// Profile Management (stored locally for now)
export const getFitProfile = async (): Promise<FitProfile | null> => {
  try {
    const stored = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return null;
  } catch (error) {
    devLogError('API', 'Failed to get profile', error);
    return null;
  }
};

export const saveFitProfile = async (profile: FitProfile): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    await AsyncStorage.setItem(PROFILE_ID_KEY, profile.id);
    return true;
  } catch (error) {
    devLogError('API', 'Failed to save profile', error);
    return false;
  }
};

export const getCurrentProfileId = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(PROFILE_ID_KEY);
  } catch (error) {
    devLogError('API', 'Failed to get profile ID', error);
    return null;
  }
};

export const createProfile = async (photos: {
  frontUri: string;
  sideUri: string;
  mirrorUri: string;
}): Promise<FitProfile> => {
  const profile: FitProfile = {
    id: `profile-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    photos: {
      frontUri: photos.frontUri,
      sideUri: photos.sideUri,
      mirrorUri: photos.mirrorUri,
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  // Try to register with backend (optional)
  try {
    const formData = new FormData();
    
    if (photos.frontUri) {
      formData.append('front', {
        uri: photos.frontUri,
        type: 'image/jpeg',
        name: 'front.jpg',
      } as any);
    }
    if (photos.sideUri) {
      formData.append('side', {
        uri: photos.sideUri,
        type: 'image/jpeg',
        name: 'side.jpg',
      } as any);
    }
    if (photos.mirrorUri) {
      formData.append('mirror', {
        uri: photos.mirrorUri,
        type: 'image/jpeg',
        name: 'mirror.jpg',
      } as any);
    }

    const response = await fetch(`${getBaseUrl()}/api/profiles`, {
      method: 'POST',
      body: formData,
    });

    if (response.ok) {
      const data = await response.json();
      profile.id = data.profileId || profile.id;
    }
  } catch (error) {
    devLog('API', 'Backend registration skipped (offline mode)');
  }

  // Save locally
  await saveFitProfile(profile);
  return profile;
};

// TryOn Job Management
export const createTryOnJob = async (params: CreateJobParams): Promise<JobResponse> => {
  const formData = new FormData();
  
  formData.append('garment', {
    uri: params.garmentPhotoUri,
    type: 'image/jpeg',
    name: 'garment.jpg',
  } as any);
  formData.append('profileId', params.profileId);
  formData.append('category', params.category);

  const response = await fetch(`${getBaseUrl()}/api/tryon`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return await response.json();
};

export const getJobStatus = async (jobId: string): Promise<JobResponse> => {
  return await apiFetch(`/api/tryon/${jobId}`);
};
