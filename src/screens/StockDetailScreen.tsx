import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { colors, spacing, typography } from '@/constants/theme';
import { RootStackParamList } from '@/navigation/types';
import { useTickerStore } from '@/store/tickerStore';
import { usePageViewStore } from '@/store/pageViewStore';
import { useFavorites } from '@/hooks/useFavorites';
import { useLanguage } from '@/hooks/useLanguage';
import { useCandleData } from '@/hooks/useCandleData';
import { getStockBySymbol, getRelatedStocks, Stock, categoryNames, sectorNames } from '@/data/stocks';
import { formatPrice, formatPercentage, getCurrencySymbol } from '@/utils/format';
import { Disclaimer } from '@/components/common/Disclaimer';
import { MiniChart } from '@/components/chart/MiniChart';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type StockDetailRouteProp = RouteProp<RootStackParamList, 'StockDetail'>;

export function StockDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<StockDetailRouteProp>();
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();

  const { symbol } = route.params;
  const stock = getStockBySymbol(symbol);
  const relatedStocks = stock ? getRelatedStocks(stock, 10) : [];

  const { tickers } = useTickerStore();
  const { recordPageView, getRankForSymbol } = usePageViewStore();
  const { isFavorite, toggleFavorite } = useFavorites();
  const rankInfo = stock ? getRankForSymbol(stock.symbol) : null;

  // Record page view
  useEffect(() => {
    if (stock) {
      recordPageView(stock.symbol);
    }
  }, [stock, recordPageView]);

  // Fetch candle data for chart
  const { candles, loading: chartLoading, error: chartError } = useCandleData(
    stock?.symbol || ''
  );

  // Get localized name
  const getLocalizedName = (s: Stock): string => {
    switch (currentLanguage) {
      case 'ko': return s.nameKo;
      case 'ja': return s.nameJa || s.name;
      case 'zh': return s.nameZh || s.name;
      case 'pt': return s.namePt || s.name;
      case 'es': return s.nameEs || s.name;
      default: return s.name;
    }
  };

  // Get localized category name
  const getCategoryDisplayName = (cat: string): string => {
    const names = categoryNames[cat as keyof typeof categoryNames];
    if (!names) return cat;
    switch (currentLanguage) {
      case 'ko': return names.ko;
      case 'ja': return names.ja;
      case 'zh': return names.zh;
      case 'pt': return names.pt;
      case 'es': return names.es;
      default: return names.en;
    }
  };

  // Get localized sector name
  const getSectorDisplayName = (sec: string): string => {
    const names = sectorNames[sec as keyof typeof sectorNames];
    if (!names) return sec;
    switch (currentLanguage) {
      case 'ko': return names.ko;
      case 'ja': return names.ja;
      case 'zh': return names.zh;
      case 'pt': return names.pt;
      case 'es': return names.es;
      default: return names.en;
    }
  };

  if (!stock) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorState}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.text.muted} />
          <Text style={styles.errorText}>Stock not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const ticker = tickers[stock.hyperliquidSymbol];
  const isFav = isFavorite(stock.symbol, stock.category);
  const changePercent = ticker?.changePercent24h ?? 0;
  const isPositive = changePercent >= 0;
  const currencySymbol = getCurrencySymbol(stock.category);

  const handleFavoriteToggle = async () => {
    await toggleFavorite({
      symbol: stock.symbol,
      market: stock.category,
      name: stock.name,
      nameKo: stock.nameKo,
      slug: stock.slug,
    });
  };

  const handleCategoryPress = () => {
    navigation.navigate('Category', { category: stock.category });
  };

  const handleSectorPress = () => {
    if (stock.sector) {
      navigation.navigate('Sector', { sector: stock.sector });
    }
  };

  const handleRelatedStockPress = (relatedStock: Stock) => {
    navigation.push('StockDetail', {
      symbol: relatedStock.symbol,
      slug: relatedStock.slug,
    });
  };

  // Set header options
  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleFavoriteToggle} style={styles.headerButton}>
          <Ionicons
            name={isFav ? 'star' : 'star-outline'}
            size={24}
            color={isFav ? colors.accent.gold : colors.text.primary}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, isFav]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Stock Header */}
      <View style={styles.stockHeader}>
        <View style={styles.stockNameRow}>
          <Text style={styles.stockName}>{getLocalizedName(stock)}</Text>
          {rankInfo && rankInfo.rank <= 10 && (
            <TouchableOpacity
              style={[
                styles.rankBadge,
                rankInfo.rank <= 3 && styles.topRankBadge,
              ]}
              onPress={() => navigation.navigate('PopularRanking')}
            >
              <Ionicons
                name={rankInfo.rank <= 3 ? 'flame' : 'trending-up'}
                size={12}
                color={rankInfo.rank <= 3 ? colors.accent.gold : colors.accent.blue}
              />
              <Text style={[
                styles.rankBadgeText,
                rankInfo.rank <= 3 && styles.topRankBadgeText,
              ]}>
                #{rankInfo.rank}
              </Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.stockMeta}>
          <Text style={styles.stockSymbol}>{stock.symbol}</Text>
          <Text style={styles.stockMetaSeparator}>•</Text>
          <TouchableOpacity onPress={handleCategoryPress}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{getCategoryDisplayName(stock.category)}</Text>
            </View>
          </TouchableOpacity>
          {stock.sector && (
            <>
              <Text style={styles.stockMetaSeparator}>•</Text>
              <TouchableOpacity onPress={handleSectorPress}>
                <Text style={styles.sectorText}>{getSectorDisplayName(stock.sector)}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* Price Section - Simplified */}
      <View style={styles.priceSection}>
        <Text style={styles.currentPrice}>
          {formatPrice(ticker?.price, { currency: currencySymbol })}
        </Text>
        <View style={styles.changeRow}>
          <View
            style={[
              styles.changeBadge,
              {
                backgroundColor: isPositive
                  ? colors.accent.green + '20'
                  : colors.accent.red + '20',
              },
            ]}
          >
            <Ionicons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={16}
              color={isPositive ? colors.accent.green : colors.accent.red}
            />
            <Text
              style={[
                styles.changePercent,
                { color: isPositive ? colors.accent.green : colors.accent.red },
              ]}
            >
              {formatPercentage(changePercent)}
            </Text>
          </View>
        </View>
      </View>

      {/* Chart Section */}
      <View style={styles.chartSection}>
        <MiniChart
          candles={candles}
          loading={chartLoading}
          error={chartError}
          width={Dimensions.get('window').width - spacing.md * 2}
          height={150}
        />
      </View>

      {/* Related Stocks */}
      {relatedStocks.length > 0 && (
        <View style={styles.relatedSection}>
          <Text style={styles.sectionTitle}>{t('stockDetail.relatedStocks')}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.relatedScroll}
          >
            {relatedStocks.map((related) => {
              const relatedTicker = tickers[related.hyperliquidSymbol];
              const relatedChange = relatedTicker?.changePercent24h ?? 0;
              const relatedPositive = relatedChange >= 0;
              const relatedFav = isFavorite(related.symbol, related.category);

              return (
                <TouchableOpacity
                  key={related.symbol}
                  style={styles.relatedCard}
                  onPress={() => handleRelatedStockPress(related)}
                >
                  <View style={styles.relatedHeader}>
                    <Text style={styles.relatedSymbol}>{related.symbol}</Text>
                    {relatedFav && (
                      <Ionicons name="star" size={12} color={colors.accent.gold} />
                    )}
                  </View>
                  <Text style={styles.relatedName} numberOfLines={1}>
                    {getLocalizedName(related)}
                  </Text>
                  <Text style={styles.relatedPrice}>
                    {formatPrice(relatedTicker?.price, {
                      currency: getCurrencySymbol(related.category),
                    })}
                  </Text>
                  <Text
                    style={[
                      styles.relatedChange,
                      { color: relatedPositive ? colors.accent.green : colors.accent.red },
                    ]}
                  >
                    {formatPercentage(relatedChange)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Disclaimer */}
      <Disclaimer variant="short" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  headerButton: {
    padding: spacing.xs,
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorText: {
    color: colors.text.muted,
    fontSize: typography.sizes.md,
    marginTop: spacing.md,
  },
  stockHeader: {
    padding: spacing.md,
  },
  stockName: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  stockMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    flexWrap: 'wrap',
  },
  stockSymbol: {
    color: colors.text.muted,
    fontSize: typography.sizes.md,
  },
  stockMetaSeparator: {
    color: colors.text.muted,
    marginHorizontal: spacing.xs,
  },
  categoryBadge: {
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryText: {
    color: colors.accent.blue,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  sectorText: {
    color: colors.accent.blue,
    fontSize: typography.sizes.sm,
  },
  priceSection: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  chartSection: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  currentPrice: {
    fontSize: 42,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    gap: spacing.xs,
  },
  changePercent: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  relatedSection: {
    paddingTop: spacing.lg,
  },
  relatedScroll: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  relatedCard: {
    backgroundColor: colors.background.card,
    borderRadius: 12,
    padding: spacing.md,
    width: 130,
  },
  relatedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  relatedSymbol: {
    color: colors.text.muted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  relatedName: {
    color: colors.text.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
  },
  relatedPrice: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  relatedChange: {
    fontSize: typography.sizes.sm,
    marginTop: 4,
  },
  stockNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.blueBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  topRankBadge: {
    backgroundColor: colors.accent.goldBg,
  },
  rankBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.accent.blue,
  },
  topRankBadgeText: {
    color: colors.accent.gold,
  },
});
