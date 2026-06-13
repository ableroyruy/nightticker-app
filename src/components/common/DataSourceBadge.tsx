import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, spacing, typography } from '@/constants/theme';

/**
 * Badge to display data source information.
 * Shows "Hyperliquid Market Price" as data source reference.
 * Does NOT include referral links or trading CTAs.
 */
export function DataSourceBadge() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{t('dataSource.badge')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  text: {
    color: colors.text.muted,
    fontSize: typography.sizes.xs,
  },
});
