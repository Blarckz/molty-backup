/**
 * TryOn Queue Management Hook
 * Handles job creation, polling, and queue processing
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { QueueItem, Look, Mode } from '../types/tryon';
import { normalizeJobResponse } from '../utils/normalizeJobResponse';
import { 
  GENERATION_TIMEOUT_MS, 
  POLL_INTERVAL_MS, 
  MAX_POLL_ERRORS,
  GENERATION_PHASES,
  getDefaultBaseUrl 
} from '../utils/constants';
import { devLog, devLogError } from '../utils/logger';
import { createTryOnJob, getJobStatus, getCurrentProfileId, getFitProfile } from '../src/api';

type UseTryOnQueueProps = {
  onJobComplete: (look: Look) => void;
};

export const useTryOnQueue = ({ onJobComplete }: UseTryOnQueueProps) => {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [mode, setMode] = useState<Mode>('idle');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);

  // Refs
  const baseUrlRef = useRef(getDefaultBaseUrl());
  const queueRef = useRef<QueueItem[]>([]);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const phaseIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const watchdogRef = useRef<NodeJS.Timeout | null>(null);
  const inFlightRef = useRef(false);

  // Sync queue ref
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    inFlightRef.current = false;
  }, []);

  // Phase rotation
  useEffect(() => {
    if (mode === 'generating' && activeItemId) {
      const item = queue.find(q => q.id === activeItemId);
      if (item?.status === 'generating') {
        phaseIntervalRef.current = setInterval(() => {
          setCurrentPhaseIndex(prev => {
            const next = (prev + 1) % GENERATION_PHASES.length;
            setQueue(prevQueue =>
              prevQueue.map(q =>
                q.id === activeItemId ? { ...q, phaseIndex: next } : q
              )
            );
            return next;
          });
        }, 3000);
      }
    }
    return () => {
      if (phaseIntervalRef.current) clearInterval(phaseIntervalRef.current);
    };
  }, [mode, activeItemId, queue]);

  // Watchdog timer
  useEffect(() => {
    if (mode === 'generating' && activeItemId) {
      const item = queue.find(q => q.id === activeItemId);
      if (item?.jobId && item.startedAt) {
        const remaining = Math.max(0, GENERATION_TIMEOUT_MS - (Date.now() - item.startedAt));
        watchdogRef.current = setTimeout(() => {
          devLogError('Watchdog', `Job timed out: ${item.jobId}`);
          setQueue(prev =>
            prev.map(q =>
              q.id === activeItemId
                ? { ...q, status: 'failed', errorMessage: 'Generation timed out. Tap to retry.' }
                : q
            )
          );
          setActiveItemId(null);
          setActiveJobId(null);
          setMode('idle');
          stopPolling();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }, remaining);
      }
    }
    return () => {
      if (watchdogRef.current) clearTimeout(watchdogRef.current);
    };
  }, [mode, activeItemId, queue, stopPolling]);

  // Polling effect
  useEffect(() => {
    if (!activeJobId) {
      stopPolling();
      return;
    }

    const item = queueRef.current.find(q => q.jobId === activeJobId);
    if (!item || (item.status !== 'generating' && item.status !== 'waiting')) {
      stopPolling();
      return;
    }

    let pollCount = 0;

    const poll = async () => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      pollCount++;

      try {
        devLog('Poll', `[${pollCount}] Polling ${activeJobId}`);
        const response = await getJobStatus(activeJobId);
        const normalized = normalizeJobResponse(response, baseUrlRef.current);

        setQueue(prev =>
          prev.map(q =>
            q.jobId === activeJobId
              ? { ...q, lastPollAt: Date.now(), attempts: pollCount, status: normalized.status === 'processing' ? 'generating' : q.status }
              : q
          )
        );

        if (normalized.status === 'done' && normalized.results) {
          devLog('Poll', `Job complete: ${activeJobId}`);
          stopPolling();
          if (phaseIntervalRef.current) clearInterval(phaseIntervalRef.current);
          if (watchdogRef.current) clearTimeout(watchdogRef.current);

          const currentItem = queueRef.current.find(q => q.jobId === activeJobId);
          const newLook: Look = {
            id: activeJobId,
            createdAt: Date.now(),
            garmentName: currentItem?.garmentName || 'Untitled',
            garmentThumbUri: currentItem?.garmentUri,
            results: normalized.results,
            selectedAngle: 'front',
            isNewUntil: Date.now() + 10000,
          };

          onJobComplete(newLook);
          setQueue(prev => prev.filter(q => q.jobId !== activeJobId));
          setActiveItemId(null);
          setActiveJobId(null);
          setMode('done');
        } else if (normalized.status === 'error') {
          devLogError('Poll', `Job failed: ${activeJobId}`, normalized.errorMessage);
          stopPolling();
          setQueue(prev =>
            prev.map(q =>
              q.jobId === activeJobId
                ? { ...q, status: 'failed', errorMessage: normalized.errorMessage || 'Generation failed' }
                : q
            )
          );
          setActiveItemId(null);
          setActiveJobId(null);
          setMode('idle');
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
      } catch (error) {
        devLogError('Poll', 'Error:', error);
        const item = queueRef.current.find(q => q.jobId === activeJobId);
        if ((item?.errorCount || 0) >= MAX_POLL_ERRORS) {
          stopPolling();
          setQueue(prev =>
            prev.map(q =>
              q.jobId === activeJobId
                ? { ...q, status: 'failed', errorMessage: 'Connection error. Tap to retry.' }
                : q
            )
          );
          setActiveItemId(null);
          setActiveJobId(null);
          setMode('idle');
        } else {
          setQueue(prev =>
            prev.map(q =>
              q.jobId === activeJobId
                ? { ...q, errorCount: (q.errorCount || 0) + 1 }
                : q
            )
          );
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    poll();
    pollIntervalRef.current = setInterval(poll, POLL_INTERVAL_MS);

    return () => stopPolling();
  }, [activeJobId, onJobComplete, stopPolling]);

  // Add to queue
  const addToQueue = useCallback(async (garmentUri: string, garmentName: string) => {
    const profile = await getFitProfile();
    const profileId = await getCurrentProfileId();

    if (!profile || !profileId) {
      Alert.alert('Profile Required', 'Please set up your profile first.');
      return false;
    }

    const item: QueueItem = {
      id: `queue-${Date.now()}-${Math.random()}`,
      garmentUri,
      garmentName,
      status: activeItemId ? 'waiting' : 'uploading',
      progress: 0,
      phaseIndex: 0,
      startedAt: Date.now(),
    };

    setQueue(prev => [...prev, item]);

    if (!activeItemId) {
      setActiveItemId(item.id);
      setMode('generating');
      processItem(item, profileId);
    }

    return true;
  }, [activeItemId]);

  // Process queue item
  const processItem = async (item: QueueItem, profileId: string) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    try {
      devLog('Process', `Creating job for ${item.id}`);
      const response = await createTryOnJob({
        garmentPhotoUri: item.garmentUri,
        category: 'outfit',
        uploadPolicyAccepted: true,
        profileId,
      });

      const jobId = response?.jobId;
      if (!jobId) {
        throw new Error('No jobId in response');
      }

      devLog('Process', `Job created: ${jobId}`);
      setQueue(prev =>
        prev.map(q =>
          q.id === item.id ? { ...q, jobId, status: 'generating' } : q
        )
      );
      setActiveJobId(jobId);
    } catch (error) {
      devLogError('Process', 'Failed:', error);
      setQueue(prev =>
        prev.map(q =>
          q.id === item.id
            ? { ...q, status: 'failed', errorMessage: 'Failed to start generation. Tap to retry.' }
            : q
        )
      );
      setActiveItemId(null);
      setMode('idle');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      inFlightRef.current = false;
    }
  };

  // Remove from queue
  const removeFromQueue = useCallback((id: string) => {
    const item = queue.find(q => q.id === id);
    setQueue(prev => prev.filter(q => q.id !== id));
    if (activeItemId === id) {
      setActiveItemId(null);
      setMode('idle');
    }
    if (item?.jobId === activeJobId) {
      setActiveJobId(null);
    }
  }, [queue, activeItemId, activeJobId]);

  // Retry failed item
  const retryItem = useCallback(async (id: string) => {
    const item = queue.find(q => q.id === id);
    if (!item) return;

    const profileId = await getCurrentProfileId();
    if (!profileId) {
      Alert.alert('Profile Required', 'Please set up your profile first.');
      return;
    }

    setQueue(prev =>
      prev.map(q =>
        q.id === id
          ? { ...q, status: 'uploading', errorMessage: undefined, jobId: undefined, errorCount: 0, startedAt: Date.now() }
          : q
      )
    );
    setActiveItemId(id);
    setMode('generating');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    processItem({ ...item, jobId: undefined, status: 'uploading' }, profileId);
  }, [queue]);

  return {
    queue,
    mode,
    setMode,
    currentPhaseIndex,
    currentPhaseText: GENERATION_PHASES[currentPhaseIndex],
    addToQueue,
    removeFromQueue,
    retryItem,
    isGenerating: mode === 'generating',
  };
};
