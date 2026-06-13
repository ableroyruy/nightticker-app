import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, spacing, typography } from '@/constants/theme';

export function PrivacyScreen() {
  const { t } = useTranslation();

  const privacyPoints = [
    { key: 'noAccount', icon: 'person-outline' as const },
    { key: 'noPersonalData', icon: 'shield-checkmark-outline' as const },
    { key: 'localStorage', icon: 'phone-portrait-outline' as const },
    { key: 'languageStorage', icon: 'globe-outline' as const },
    { key: 'networkRequests', icon: 'wifi-outline' as const },
    { key: 'futureAds', icon: 'megaphone-outline' as const },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{t('privacy.title')}</Text>

        <View style={styles.pointsList}>
          {privacyPoints.map((point) => (
            <View key={point.key} style={styles.pointItem}>
              <View style={styles.iconContainer}>
                <Ionicons
                  name={point.icon}
                  size={24}
                  color={colors.accent.blue}
                />
              </View>
              <Text style={styles.pointText}>{t(`privacy.${point.key}`)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            NightTicker respects your privacy. This app is designed to work
            without collecting any personal information.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xl,
  },
  pointsList: {
    gap: spacing.md,
  },
  pointItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.background.card,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent.blue + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointText: {
    flex: 1,
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    lineHeight: typography.sizes.md * 1.5,
  },
  footer: {
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  footerText: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * 1.5,
    textAlign: 'center',
  },
});
