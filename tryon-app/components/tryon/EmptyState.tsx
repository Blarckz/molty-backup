/**
 * Empty State Infographic
 */
import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors, spacing, radius } from '../../src/theme';

// Assets - update paths as needed
const HERO_GARMENT = require('../../assets/hero_garment.png');
const HERO_RESULT = require('../../assets/hero_result.png');

export const EmptyState: React.FC = () => (
  <View style={styles.container}>
    <Text style={styles.title}>See it styled on you</Text>
    <View style={styles.flow}>
      <View style={styles.card}>
        <Image source={HERO_GARMENT} style={styles.image} resizeMode="cover" />
      </View>
      <View style={styles.arrow}>
        <Text style={styles.arrowText}>→</Text>
      </View>
      <View style={styles.card}>
        <Image source={HERO_RESULT} style={styles.image} resizeMode="cover" />
      </View>
    </View>
    <Text style={styles.subtitle}>Drop a screenshot → instant try-on</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  flow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  card: {
    width: 140,
    height: 180,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  arrow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 24,
    color: colors.accent,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
