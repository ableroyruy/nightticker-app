import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, spacing, typography } from '@/constants/theme';

interface DisclaimerProps {
  variant?: 'full' | 'short';
}

export function Disclaimer({ variant = 'short' }: DisclaimerProps) {
  const { t } = useTranslation();

  if (variant === 'short') {
    return (
      <View style={styles.shortContainer}>
        <Text style={styles.shortText}>{t('disclaimer.short')}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.fullContainer}>
      <View style={styles.fullContent}>
        <Text style={styles.title}>{t('disclaimer.title')}</Text>

        <View style={styles.section}>
          <Text style={styles.paragraph}>{t('disclaimer.purpose')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('disclaimer.dataTitle')}</Text>
          <Text style={styles.paragraph}>{t('disclaimer.dataDescription')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('disclaimer.notAdviceTitle')}</Text>
          <Text style={styles.paragraph}>{t('disclaimer.notAdviceDescription')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('disclaimer.noGuaranteeTitle')}</Text>
          <Text style={styles.paragraph}>{t('disclaimer.noGuaranteeDescription')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('disclaimer.responsibilityTitle')}</Text>
          <Text style={styles.paragraph}>{t('disclaimer.responsibilityDescription')}</Text>
        </View>

        <View style={styles.dataSource}>
          <Text style={styles.dataSourceText}>{t('disclaimer.dataSource')}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  shortContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
  },
  shortText: {
    color: colors.text.muted,
    fontSize: typography.sizes.xs,
    lineHeight: typography.sizes.xs * 1.5,
    textAlign: 'center',
  },
  fullContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  fullContent: {
    padding: spacing.lg,
  },
  title: {
    color: colors.text.primary,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  paragraph: {
    color: colors.text.secondary,
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * 1.6,
  },
  dataSource: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
  },
  dataSourceText: {
    color: colors.text.muted,
    fontSize: typography.sizes.xs,
    fontStyle: 'italic',
  },
});
