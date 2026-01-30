/**
 * Normalize API job response to standard format
 */
import { Angle, NormalizedJobResponse } from '../types/tryon';
import { devLog, devLogError } from './logger';

export const isValidUrl = (url: string | undefined | null): boolean => {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('file://');
};

export const normalizeJobResponse = (
  response: any,
  baseUrl: string
): NormalizedJobResponse => {
  devLog('Normalize', 'Raw response:', JSON.stringify(response).substring(0, 300));

  if (response?.errorCode) {
    devLogError('Normalize', 'Error code found:', response.errorCode);
    return {
      status: 'error',
      errorMessage: response.errorCode || 'Unknown error',
    };
  }

  const status = response?.status === 'done' 
    ? 'done' 
    : response?.status === 'error' 
      ? 'error' 
      : 'processing';

  let results: Record<Angle, string> | undefined;

  // Extract results from response
  if (response?.result?.mainUrl && Array.isArray(response.result.poseUrls) && response.result.poseUrls.length >= 2) {
    const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    
    const normalizeUrl = (url: string) => {
      if (url.startsWith('http')) return url;
      const normalized = url.startsWith('/') ? url : `/${url}`;
      return `${normalizedBaseUrl}${normalized}`;
    };

    results = {
      front: normalizeUrl(response.result.mainUrl),
      side: normalizeUrl(response.result.poseUrls[0]),
      walk: normalizeUrl(response.result.poseUrls[1]),
    };
  } else if (response?.resultImageUrl) {
    const legacyUrl = response.resultImageUrl.startsWith('http')
      ? response.resultImageUrl
      : `${baseUrl}${response.resultImageUrl}`;
    results = { front: legacyUrl, side: legacyUrl, walk: legacyUrl };
  }

  // Validate results if done
  if (status === 'done' && (!results || !isValidUrl(results.front))) {
    devLog('Normalize', 'Done but results invalid, treating as processing');
    return { status: 'processing', progress: 90 };
  }

  return { status, progress: status === 'done' ? 100 : undefined, results };
};
