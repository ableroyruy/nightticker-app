import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { colors, spacing, typography } from '@/constants/theme';
import { RootStackParamList } from '@/navigation/types';
import { useLanguage } from '@/hooks/useLanguage';
import { useTickerStore } from '@/store/tickerStore';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { t } = useTranslation();
  const { currentLanguageInfo, supportedLanguages, setLanguage } = useLanguage();
  const { status } = useTickerStore();

  const menuItems = [
    {
      section: 'Language',
      items: supportedLanguages.map((lang) => ({
        key: lang.code,
        label: lang.nativeName,
        sublabel: lang.name,
        isSelected: currentLanguageInfo?.code === lang.code,
        onPress: () => setLanguage(lang.code),
      })),
    },
    {
      section: 'Legal',
      items: [
        {
          key: 'disclaimer',
          label: t('disclaimer.title'),
          icon: 'document-text-outline' as const,
          onPress: () => navigation.navigate('Disclaimer'),
        },
        {
          key: 'privacy',
          label: t('privacy.title'),
          icon: 'shield-checkmark-outline' as const,
          onPress: () => navigation.navigate('Privacy'),
        },
      ],
    },
    {
      section: 'Info',
      items: [
        {
          key: 'version',
          label: 'Version',
          value: '1.0.0',
        },
        {
          key: 'status',
          label: 'Connection',
          value: t(`connection.${status}`),
          valueColor:
            status === 'connected'
              ? colors.accent.green
              : status === 'connecting'
              ? colors.accent.gold
              : colors.accent.red,
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {menuItems.map((section) => (
          <View key={section.section} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.section}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, index) => (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.menuItem,
                    index < section.items.length - 1 && styles.menuItemBorder,
                  ]}
                  onPress={'onPress' in item ? item.onPress : undefined}
                  disabled={!('onPress' in item)}
                >
                  <View style={styles.menuItemLeft}>
                    {'icon' in item && item.icon && (
                      <Ionicons
                        name={item.icon}
                        size={20}
                        color={colors.text.secondary}
                        style={styles.menuIcon}
                      />
                    )}
                    <View>
                      <Text style={styles.menuLabel}>{item.label}</Text>
                      {'sublabel' in item && item.sublabel && (
                        <Text style={styles.menuSublabel}>{item.sublabel}</Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.menuItemRight}>
                    {'value' in item && item.value && (
                      <Text
                        style={[
                          styles.menuValue,
                          'valueColor' in item &&
                            item.valueColor && { color: item.valueColor },
                        ]}
                      >
                        {item.value}
                      </Text>
                    )}
                    {'isSelected' in item && item.isSelected && (
                      <Ionicons
                        name="checkmark"
                        size={20}
                        color={colors.accent.blue}
                      />
                    )}
                    {'onPress' in item && !('isSelected' in item) && (
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={colors.text.muted}
                      />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Data Source Notice */}
        <View style={styles.dataSourceNotice}>
          <Text style={styles.dataSourceText}>
            Data may be based on Hyperliquid Market Prices.
          </Text>
          <Text style={styles.dataSourceText}>
            Prices are for informational purposes only.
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
    padding: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  sectionContent: {
    backgroundColor: colors.background.card,
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    marginRight: spacing.sm,
  },
  menuLabel: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
  },
  menuSublabel: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    marginTop: 2,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  menuValue: {
    color: colors.text.secondary,
    fontSize: typography.sizes.sm,
  },
  dataSourceNotice: {
    alignItems: 'center',
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  dataSourceText: {
    color: colors.text.muted,
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
});
