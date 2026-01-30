/**
 * Queue Modal - View and manage queued items
 */
import React from 'react';
import { View, Text, Pressable, Image, Modal, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { colors, spacing, radius } from '../../src/theme';
import { QueueItem } from '../../types/tryon';
import { GENERATION_PHASES, SCREEN_WIDTH } from '../../utils/constants';

type QueueModalProps = {
  visible: boolean;
  queue: QueueItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
  onRefresh: () => void;
};

export const QueueModal: React.FC<QueueModalProps> = ({
  visible,
  queue,
  onClose,
  onRemove,
  onRetry,
  onRefresh,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.content} onPress={(e) => e.stopPropagation()}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Queue ({queue.length})</Text>
            <View style={styles.headerActions}>
              <Pressable style={styles.refreshBtn} onPress={onRefresh}>
                <Text style={styles.refreshText}>Refresh</Text>
              </Pressable>
              <Pressable onPress={onClose}>
                <Text style={styles.closeBtn}>✕</Text>
              </Pressable>
            </View>
          </View>

          {/* List */}
          <ScrollView style={styles.list}>
            {queue.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No items in queue</Text>
              </View>
            ) : (
              queue.map((item) => {
                const phaseText =
                  item.status === 'uploading'
                    ? 'Uploading…'
                    : item.status === 'generating'
                      ? GENERATION_PHASES[item.phaseIndex] || GENERATION_PHASES[0]
                      : item.status === 'failed'
                        ? 'Failed'
                        : 'Waiting…';

                return (
                  <View key={item.id} style={styles.item}>
                    <Image source={{ uri: item.garmentUri }} style={styles.itemImage} />
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.garmentName}</Text>
                      {item.status === 'failed' ? (
                        <View style={styles.errorBanner}>
                          <Text style={styles.errorText}>
                            {item.errorMessage || 'Generation failed. Tap to retry.'}
                          </Text>
                          <View style={styles.errorActions}>
                            <Pressable style={styles.retryBtn} onPress={() => onRetry(item.id)}>
                              <Text style={styles.retryText}>Retry</Text>
                            </Pressable>
                            <Pressable style={styles.removeBtn} onPress={() => onRemove(item.id)}>
                              <Text style={styles.removeBtnText}>Remove</Text>
                            </Pressable>
                          </View>
                        </View>
                      ) : (
                        <Text style={styles.itemStatus}>{phaseText}</Text>
                      )}
                    </View>
                    {item.status !== 'failed' && (
                      <Pressable style={styles.itemRemove} onPress={() => onRemove(item.id)}>
                        <Text style={styles.itemRemoveText}>✕</Text>
                      </Pressable>
                    )}
                  </View>
                );
              })
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    width: SCREEN_WIDTH * 0.85,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  refreshBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
  },
  refreshText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF',
  },
  closeBtn: {
    fontSize: 24,
    color: colors.textSecondary,
    fontWeight: '300',
  },
  list: {
    maxHeight: 400,
  },
  emptyContainer: {
    padding: spacing.xl,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 14,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: radius.md,
    marginRight: spacing.base,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  itemStatus: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  errorBanner: {
    backgroundColor: colors.error + '15',
    padding: spacing.sm,
    borderRadius: radius.md,
    marginTop: spacing.xs,
  },
  errorText: {
    fontSize: 12,
    color: colors.error,
    marginBottom: spacing.xs,
  },
  errorActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  retryBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF',
  },
  removeBtn: {
    backgroundColor: colors.borderLight,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  removeBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  itemRemove: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemRemoveText: {
    fontSize: 18,
    color: colors.textSecondary,
    fontWeight: '300',
  },
});
