import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { colors, spacing, typography } from '@/constants/theme';
import { RootStackParamList, MainTabParamList } from '@/navigation/types';
import { useTickerStore } from '@/store/tickerStore';
import { useFavorites } from '@/hooks/useFavorites';
import { useLanguage } from '@/hooks/useLanguage';
import { stocks, Stock } from '@/data/stocks';
import { formatPrice, formatPercentage, getCurrencySymbol } from '@/utils/format';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RankingRouteProp = RouteProp<MainTabParamList, 'Ranking'>;

type FilterType = 'gainers' | 'losers';
type MarketFilter = 'all' | 'US' | 'KR' | 'JP' | 'INDEX' | 'ETF' | 'COMMODITY' | 'FX' | 'SPECIAL';

export function RankingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RankingRouteProp>();
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();

  const [filterType, setFilterType] = useState<FilterType>(
    route.params?.filter || 'gainers'
  );
  const [marketFilter, setMarketFilter] = useState<MarketFilter>('all');

  const { tickers } = useTickerStore();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Get localized name
  const getLocalizedName = (stock: Stock): string => {
    switch (currentLanguage) {
      case 'ko':
        return stock.nameKo;
      case 'ja':
        return stock.nameJa || stock.name;
      case 'zh':
        return stock.nameZh || stock.name;
      case 'pt':
        return stock.namePt || stock.name;
      case 'es':
        return stock.nameEs || stock.name;
      default:
        return stock.name;
    }
  };

  // Filter and sort stocks
  const rankedStocks = useMemo(() => {
    let filtered = stocks;

    // Apply market filter
    if (marketFilter !== 'all') {
      filtered = stocks.filter((s) => s.category === marketFilter);
    }

    // Map with ticker data
    const withTickers = filtered.map((stock) => {
      const ticker = tickers[stock.hyperliquidSymbol];
      return {
        stock,
        ticker,
        changePercent: ticker?.changePercent24h ?? null,
      };
    });

    // Filter out stocks without price data
    const withPrices = withTickers.filter((item) => item.changePercent !== null);

    // Sort by change percent
    const sorted = withPrices.sort((a, b) => {
      if (filterType === 'gainers') {
        return (b.changePercent ?? 0) - (a.changePercent ?? 0);
      }
      return (a.changePercent ?? 0) - (b.changePercent ?? 0);
    });

    return sorted;
  }, [stocks, tickers, filterType, marketFilter]);

  const handleStockPress = (stock: Stock) => {
    navigation.navigate('StockDetail', {
      symbol: stock.symbol,
      slug: stock.slug,
    });
  };

  const handleFavoriteToggle = async (stock: Stock) => {
    await toggleFavorite({
      symbol: stock.symbol,
      market: stock.category,
      name: stock.name,
      nameKo: stock.nameKo,
      slug: stock.slug,
    });
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: typeof rankedStocks[0];
    index: number;
  }) => {
    const { stock, ticker, changePercent } = item;
    const isPositive = (changePercent ?? 0) >= 0;
    const isFav = isFavorite(stock.symbol, stock.category);

    return (
      <TouchableOpacity
        style={styles.stockItem}
        onPress={() => handleStockPress(stock)}
      >
        <View style={styles.rankBadge}>
          <Text style={styles.rankText}>{index + 1}</Text>
        </View>
        <View style={styles.stockInfo}>
          <Text style={styles.stockName} numberOfLines={1}>
            {getLocalizedName(stock)}
          </Text>
          <View style={styles.stockMeta}>
            <Text style={styles.stockSymbol}>{stock.symbol}</Text>
            <Text style={styles.stockCategory}>• {stock.category}</Text>
          </View>
        </View>
        <View style={styles.stockPrice}>
          <Text
            style={[
              styles.changeText,
              { color: isPositive ? colors.accent.green : colors.accent.red },
            ]}
          >
            {formatPercentage(changePercent)}
          </Text>
          <Text style={styles.priceText}>
            {formatPrice(ticker?.price, {
              currency: getCurrencySymbol(stock.category),
            })}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => handleFavoriteToggle(stock)}
        >
          <Ionicons
            name={isFav ? 'star' : 'star-outline'}
            size={20}
            color={isFav ? colors.accent.gold : colors.text.muted}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const marketFilters: { key: MarketFilter; label: string }[] = [
    { key: 'all', label: t('ranking.filters.all') },
    { key: 'US', label: t('ranking.filters.us') },
    { key: 'KR', label: t('ranking.filters.kr') },
    { key: 'JP', label: t('ranking.filters.jp') },
    { key: 'INDEX', label: t('ranking.filters.index') },
    { key: 'ETF', label: t('ranking.filters.etf') },
    { key: 'COMMODITY', label: t('ranking.filters.commodity') },
    { key: 'FX', label: t('ranking.filters.fx') },
    { key: 'SPECIAL', label: t('ranking.filters.special') },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('ranking.title')}</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {/* Gainers/Losers Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              filterType === 'gainers' && styles.toggleButtonActive,
            ]}
            onPress={() => setFilterType('gainers')}
          >
            <Ionicons
              name="trending-up"
              size={16}
              color={
                filterType === 'gainers'
                  ? colors.accent.green
                  : colors.text.muted
              }
            />
            <Text
              style={[
                styles.toggleText,
                filterType === 'gainers' && styles.toggleTextActive,
                filterType === 'gainers' && { color: colors.accent.green },
              ]}
            >
              {t('ranking.gainers')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              filterType === 'losers' && styles.toggleButtonActive,
            ]}
            onPress={() => setFilterType('losers')}
          >
            <Ionicons
              name="trending-down"
              size={16}
              color={
                filterType === 'losers' ? colors.accent.red : colors.text.muted
              }
            />
            <Text
              style={[
                styles.toggleText,
                filterType === 'losers' && styles.toggleTextActive,
                filterType === 'losers' && { color: colors.accent.red },
              ]}
            >
              {t('ranking.losers')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Market Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.marketFiltersScroll}
        >
          {marketFilters.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.marketFilter,
                marketFilter === filter.key && styles.marketFilterActive,
              ]}
              onPress={() => setMarketFilter(filter.key)}
            >
              <Text
                style={[
                  styles.marketFilterText,
                  marketFilter === filter.key && styles.marketFilterTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* List */}
      <FlatList
        data={rankedStocks}
        keyExtractor={(item) => item.stock.symbol}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name="bar-chart-outline"
              size={48}
              color={colors.text.muted}
            />
            <Text style={styles.emptyText}>{t('common.noData')}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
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
  filterContainer: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  toggleContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    gap: spacing.xs,
  },
  toggleButtonActive: {
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  toggleText: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  toggleTextActive: {
    fontWeight: typography.weights.semibold,
  },
  marketFiltersScroll: {
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  marketFilter: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    marginRight: spacing.xs,
  },
  marketFilterActive: {
    backgroundColor: colors.accent.blue,
  },
  marketFilterText: {
    color: colors.text.secondary,
    fontSize: typography.sizes.sm,
  },
  marketFilterTextActive: {
    color: colors.text.primary,
    fontWeight: typography.weights.medium,
  },
  listContent: {
    padding: spacing.md,
  },
  stockItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  rankText: {
    color: colors.text.secondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  stockInfo: {
    flex: 1,
  },
  stockName: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  stockMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  stockSymbol: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
  },
  stockCategory: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    marginLeft: spacing.xs,
  },
  stockPrice: {
    alignItems: 'flex-end',
    marginRight: spacing.sm,
  },
  changeText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  priceText: {
    color: colors.text.secondary,
    fontSize: typography.sizes.sm,
    marginTop: 2,
  },
  favoriteButton: {
    padding: spacing.xs,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    marginTop: spacing.xl * 2,
  },
  emptyText: {
    color: colors.text.muted,
    fontSize: typography.sizes.md,
    marginTop: spacing.md,
  },
});
