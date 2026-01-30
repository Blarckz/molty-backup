/**
 * TryOn Types
 */

export type Angle = 'front' | 'side' | 'walk';

export type Look = {
  id: string;
  createdAt: number;
  garmentName: string;
  garmentThumbUri?: string;
  results: Record<Angle, string>;
  selectedAngle: Angle;
  isNewUntil?: number;
};

export type QueueItemStatus = 'waiting' | 'uploading' | 'generating' | 'failed';

export type QueueItem = {
  id: string;
  garmentUri: string;
  garmentName: string;
  status: QueueItemStatus;
  progress: number;
  phaseIndex: number;
  startedAt?: number;
  errorMessage?: string;
  jobId?: string;
  attempts?: number;
  errorCount?: number;
  lastPollAt?: number;
  lastError?: string;
  lastResponse?: string;
};

export type Mode = 'idle' | 'ready' | 'generating' | 'done';

export type NormalizedJobResponse = {
  status: 'processing' | 'done' | 'error';
  progress?: number;
  results?: Record<Angle, string>;
  errorMessage?: string;
};
