import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { colors, spacing, typography } from '@/constants/theme';
import { RootStackParamList } from '@/navigation/types';
import { useFavorites } from '@/hooks/useFavorites';
import { useTickerStore } from '@/store/tickerStore';
import { usePageViewStore } from '@/store/pageViewStore';
import { useHyperliquidTicker } from '@/hooks/useHyperliquidTicker';
import { useLanguage } from '@/hooks/useLanguage';
import {
  stocks,
  getStockBySymbol,
  getStocksByCategory,
  categoryNames,
  Stock,
  StockCategory,
} from '@/data/stocks';
import { formatPrice, formatPercentage, getCurrencySymbol } from '@/utils/format';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Categories to display on home
const DISPLAY_CATEGORIES: StockCategory[] = [
  'US',
  'KR',
  'JP',
  'INDEX',
  'ETF',
  'COMMODITY',
  'FX',
  'SPECIAL',
];

// Representative stocks per category (first 3)
const getRepresentativeStocks = (category: StockCategory): Stock[] => {
  return getStocksByCategory(category).slice(0, 3);
};

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { t } = useTranslation();
  const { currentLanguage, cycleLanguage, currentLanguageInfo } = useLanguage();
  const { favorites, hasFavorites } = useFavorites();
  const { tickers, status } = useTickerStore();
  const { getTopRankings } = usePageViewStore();

  // Connect to WebSocket
  useHyperliquidTicker();

  // Get localized name
  const getLocalizedName = (stock: Stock): string => {
    switch (currentLanguage) {
      case 'ko': return stock.nameKo;
      case 'ja': return stock.nameJa || stock.name;
      case 'zh': return stock.nameZh || stock.name;
      case 'pt': return stock.namePt || stock.name;
      case 'es': return stock.nameEs || stock.name;
      default: return stock.name;
    }
  };

  // Get localized category name
  const getCategoryName = (category: StockCategory): string => {
    const names = categoryNames[category];
    switch (currentLanguage) {
      case 'ko': return names.ko;
      case 'ja': return names.ja;
      case 'zh': return names.zh;
      case 'pt': return names.pt;
      case 'es': return names.es;
      default: return names.en;
    }
  };

  // Get category icon
  const getCategoryIcon = (category: StockCategory): string => {
    switch (category) {
      case 'US': return '🇺🇸';
      case 'KR': return '🇰🇷';
      case 'JP': return '🇯🇵';
      case 'INDEX': return '📊';
      case 'ETF': return '📈';
      case 'COMMODITY': return '🛢️';
      case 'FX': return '💱';
      case 'SPECIAL': return '⚡';
      default: return '📋';
    }
  };

  const handleStockPress = (stock: Stock) => {
    navigation.navigate('StockDetail', {
      symbol: stock.symbol,
      slug: stock.slug,
    });
  };

  const handleCategoryPress = (category: StockCategory) => {
    navigation.navigate('Category', { category });
  };

  const renderFavoriteItem = (symbol: string) => {
    const stock = getStockBySymbol(symbol);
    if (!stock) return null;

    const ticker = tickers[stock.hyperliquidSymbol];
    const changePercent = ticker?.changePercent24h ?? 0;
    const isPositive = changePercent >= 0;

    return (
      <TouchableOpacity
        key={symbol}
        style={styles.favoriteItem}
        onPress={() => handleStockPress(stock)}
      >
        <View style={styles.favoriteInfo}>
          <Text style={styles.favoriteName} numberOfLines={1}>
            {getLocalizedName(stock)}
          </Text>
          <Text style={styles.favoriteSymbol}>{stock.symbol}</Text>
        </View>
        <View style={styles.favoritePrice}>
          <Text style={styles.favoritePriceText}>
            {formatPrice(ticker?.price, { currency: getCurrencySymbol(stock.category) })}
          </Text>
          <Text
            style={[
              styles.favoriteChangeText,
              { color: isPositive ? colors.accent.green : colors.accent.red },
            ]}
          >
            {formatPercentage(changePercent)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCategoryPreview = (category: StockCategory) => {
    const categoryStocks = getRepresentativeStocks(category);
    if (categoryStocks.length === 0) return null;

    return (
      <View key={category} style={styles.categoryPreview}>
        <TouchableOpacity
          style={styles.categoryHeader}
          onPress={() => handleCategoryPress(category)}
        >
          <View style={styles.categoryTitleRow}>
            <Text style={styles.categoryIcon}>{getCategoryIcon(category)}</Text>
            <Text style={styles.categoryTitle}>{getCategoryName(category)}</Text>
          </View>
          <View style={styles.seeMoreRow}>
            <Text style={styles.seeMoreText}>{t('common.seeMore')}</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.accent.blue} />
          </View>
        </TouchableOpacity>

        <View style={styles.stocksRow}>
          {categoryStocks.map((stock) => {
            const ticker = tickers[stock.hyperliquidSymbol];
            const changePercent = ticker?.changePercent24h ?? 0;
            const isPositive = changePercent >= 0;

            return (
              <TouchableOpacity
                key={stock.symbol}
                style={styles.stockCard}
                onPress={() => handleStockPress(stock)}
              >
                <Text style={styles.stockCardSymbol}>{stock.symbol}</Text>
                <Text style={styles.stockCardName} numberOfLines={1}>
                  {getLocalizedName(stock)}
                </Text>
                <Text style={styles.stockCardPrice}>
                  {formatPrice(ticker?.price, { currency: getCurrencySymbol(stock.category) })}
                </Text>
                <Text
                  style={[
                    styles.stockCardChange,
                    { color: isPositive ? colors.accent.green : colors.accent.red },
                  ]}
                >
                  {formatPercentage(changePercent)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>NightTicker</Text>
        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  status === 'connected'
                    ? colors.accent.green
                    : status === 'connecting'
                    ? colors.accent.gold
                    : colors.accent.red,
              },
            ]}
          />
          <TouchableOpacity style={styles.languageButton} onPress={cycleLanguage}>
            <Text style={styles.languageText}>
              {currentLanguageInfo?.nativeName.substring(0, 2).toUpperCase() || 'EN'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="settings-outline" size={22} color={colors.text.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => navigation.navigate('MainTabs', { screen: 'Search' })}
        >
          <Ionicons name="search" size={20} color={colors.text.muted} />
          <Text style={styles.searchPlaceholder}>{t('home.searchPlaceholder')}</Text>
        </TouchableOpacity>

        {/* Popular Ranking Section */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => navigation.navigate('PopularRanking')}
          >
            <View style={styles.sectionTitleRow}>
              <Ionicons name="trending-up" size={18} color={colors.accent.blue} />
              <Text style={styles.sectionTitle}>{t('popular.title')}</Text>
            </View>
            <View style={styles.seeMoreRow}>
              <Text style={styles.seeMoreText}>{t('common.seeMore')}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.accent.blue} />
            </View>
          </TouchableOpacity>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.popularScrollContent}
          >
            {getTopRankings(5).map((item, index) => {
              const stock = getStockBySymbol(item.symbol);
              if (!stock) return null;
              const ticker = tickers[stock.hyperliquidSymbol];
              const changePercent = ticker?.changePercent24h ?? 0;
              const isPositive = changePercent >= 0;

              return (
                <TouchableOpacity
                  key={item.symbol}
                  style={styles.popularCard}
                  onPress={() => handleStockPress(stock)}
                >
                  <View style={styles.popularRankBadge}>
                    <Text style={[
                      styles.popularRankText,
                      index < 3 && styles.popularTopRankText,
                    ]}>
                      {item.rank}
                    </Text>
                  </View>
                  <Text style={styles.popularName} numberOfLines={1}>
                    {getLocalizedName(stock)}
                  </Text>
                  <Text style={styles.popularPrice}>
                    {formatPrice(ticker?.price, { currency: getCurrencySymbol(stock.category) })}
                  </Text>
                  <View style={styles.popularChangeRow}>
                    <View style={[
                      styles.popularChangeBadge,
                      { backgroundColor: isPositive ? colors.accent.greenBg : colors.accent.redBg },
                    ]}>
                      <Text style={[
                        styles.popularChangeArrow,
                        { color: isPositive ? colors.accent.green : colors.accent.red },
                      ]}>
                        {isPositive ? '▲' : '▼'}
                      </Text>
                    </View>
                    <Text style={[
                      styles.popularChangeText,
                      { color: isPositive ? colors.accent.green : colors.accent.red },
                    ]}>
                      {formatPercentage(changePercent)}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Favorites Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="star" size={18} color={colors.accent.gold} />
              <Text style={styles.sectionTitle}>{t('common.favorites')}</Text>
            </View>
          </View>

          {!hasFavorites ? (
            <View style={styles.emptyState}>
              <Ionicons name="star-outline" size={32} color={colors.text.muted} />
              <Text style={styles.emptyText}>{t('home.favoritesEmpty')}</Text>
              <Text style={styles.emptyHint}>{t('home.favoritesEmptyHint')}</Text>
            </View>
          ) : (
            <View style={styles.favoritesList}>
              {favorites.slice(0, 5).map((fav) => renderFavoriteItem(fav.symbol))}
              {favorites.length > 5 && (
                <TouchableOpacity
                  style={styles.viewAllButton}
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Favorites' })}
                >
                  <Text style={styles.viewAllText}>
                    {t('common.viewAll')} ({favorites.length})
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Category Quick Links */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="grid-outline" size={18} color={colors.accent.blue} />
              <Text style={styles.sectionTitle}>{t('home.categories')}</Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryChips}
          >
            {DISPLAY_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category}
                style={styles.categoryChip}
                onPress={() => handleCategoryPress(category)}
              >
                <Text style={styles.categoryChipIcon}>{getCategoryIcon(category)}</Text>
                <Text style={styles.categoryChipText}>{getCategoryName(category)}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Category Previews */}
        {DISPLAY_CATEGORIES.map((category) => renderCategoryPreview(category))}

        {/* Data Source Notice */}
        <View style={styles.dataSourceNotice}>
          <Text style={styles.dataSourceText}>{t('dataSource.badge')}</Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  languageButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
  },
  languageText: {
    color: colors.text.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  settingsButton: {
    padding: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  searchPlaceholder: {
    color: colors.text.muted,
    fontSize: typography.sizes.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  emptyText: {
    color: colors.text.secondary,
    fontSize: typography.sizes.md,
    marginTop: spacing.sm,
  },
  emptyHint: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  favoritesList: {
    backgroundColor: colors.background.card,
    borderRadius: 12,
    overflow: 'hidden',
  },
  favoriteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  favoriteInfo: {
    flex: 1,
  },
  favoriteName: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  favoriteSymbol: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    marginTop: 2,
  },
  favoritePrice: {
    alignItems: 'flex-end',
  },
  favoritePriceText: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  favoriteChangeText: {
    fontSize: typography.sizes.sm,
    marginTop: 2,
  },
  viewAllButton: {
    padding: spacing.md,
    alignItems: 'center',
  },
  viewAllText: {
    color: colors.accent.blue,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  categoryChips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.xs,
  },
  categoryChipIcon: {
    fontSize: 16,
  },
  categoryChipText: {
    color: colors.text.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  categoryPreview: {
    marginBottom: spacing.lg,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  categoryIcon: {
    fontSize: 18,
  },
  categoryTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  seeMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeMoreText: {
    color: colors.accent.blue,
    fontSize: typography.sizes.sm,
  },
  stocksRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stockCard: {
    flex: 1,
    backgroundColor: colors.background.card,
    borderRadius: 12,
    padding: spacing.md,
  },
  stockCardSymbol: {
    color: colors.text.muted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  stockCardName: {
    color: colors.text.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  stockCardPrice: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginTop: spacing.sm,
  },
  stockCardChange: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  dataSourceNotice: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },
  dataSourceText: {
    color: colors.text.muted,
    fontSize: typography.sizes.xs,
  },
  popularScrollContent: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  popularCard: {
    backgroundColor: colors.background.card,
    borderRadius: 12,
    padding: spacing.md,
    width: 120,
    alignItems: 'center',
  },
  popularRankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  popularRankText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.secondary,
  },
  popularTopRankText: {
    color: colors.accent.gold,
  },
  popularName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  popularPrice: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  popularChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  popularChangeBadge: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  popularChangeArrow: {
    fontSize: 8,
  },
  popularChangeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
});
