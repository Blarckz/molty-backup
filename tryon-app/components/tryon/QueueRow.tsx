/**
 * Queue Row - Compact status indicator
 */
import React from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, spacing, radius } from '../../src/theme';
import { QueueItem } from '../../types/tryon';
import { GENERATION_PHASES } from '../../utils/constants';

type QueueRowProps = {
  queue: QueueItem[];
  onPress: () => void;
};

export const QueueRow: React.FC<QueueRowProps> = ({ queue, onPress }) => {
  const generatingItems = queue.filter(q => q.status === 'generating' || q.status === 'uploading');
  const isGenerating = generatingItems.length > 0;
  const currentItem = generatingItems[0];

  // Status text
  let statusText = '';
  if (currentItem?.status === 'uploading') {
    statusText = 'Preparing…';
  } else if (currentItem?.status === 'generating') {
    const phase = GENERATION_PHASES[currentItem.phaseIndex || 0];
    const count = generatingItems.length > 1 ? `1 of ${generatingItems.length} • ` : '';
    statusText = `Generating ${count}${phase}`;
  }

  return (
    <Pressable style={styles.container} onPress={onPress}>
      <View style={styles.content}>
        {isGenerating && (
          <ActivityIndicator size="small" color={colors.accent} style={styles.spinner} />
        )}
        <Text style={styles.text}>
          {statusText ? (
            <>
              <Text style={styles.statusText}>{statusText}</Text>
              {queue.length > 0 && <Text style={styles.separator}> • Tap to view</Text>}
            </>
          ) : (
            <>
              <Text>Outfits queued: {queue.length} / 5</Text>
              {queue.length > 0 && <Text style={styles.chevron}> →</Text>}
            </>
          )}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
    marginTop: spacing.xs,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    marginRight: spacing.xs,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  statusText: {
    color: colors.accent,
  },
  separator: {
    color: colors.textMuted,
  },
  chevron: {
    color: colors.textSecondary,
  },
});
