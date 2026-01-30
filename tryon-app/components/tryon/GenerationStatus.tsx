/**
 * Generation Status Row - Shows current generation phase
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../src/theme';

type GenerationStatusProps = {
  phaseText: string;
};

export const GenerationStatus: React.FC<GenerationStatusProps> = ({ phaseText }) => (
  <View style={styles.container}>
    <Text style={styles.text}>{phaseText}</Text>
    <Text style={styles.subtext}>Add more items while we work.</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtext: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
