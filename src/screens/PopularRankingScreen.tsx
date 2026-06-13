import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { colors, spacing, typography } from '@/constants/theme';
import { RootStackParamList } from '@/navigation/types';
import { usePageViewStore, SearchRankingItem } from '@/store/pageViewStore';
import { useTickerStore } from '@/store/tickerStore';
import { useLanguage } from '@/hooks/useLanguage';
import { getStockBySymbol, Stock } from '@/data/stocks';
import { formatPrice, formatPercentage, getCurrencySymbol } from '@/utils/format';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function PopularRankingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();
  const { rankings, calculateRankings } = usePageViewStore();
  const { tickers } = useTickerStore();

  useEffect(() => {
    calculateRankings();
  }, [calculateRankings]);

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

  const handleStockPress = (stock: Stock) => {
    navigation.navigate('StockDetail', {
      symbol: stock.symbol,
      slug: stock.slug,
    });
  };

  const renderRankItem = ({ item }: { item: SearchRankingItem }) => {
    const stock = getStockBySymbol(item.symbol);
    if (!stock) return null;

    const ticker = tickers[stock.hyperliquidSymbol];
    const changePercent = ticker?.changePercent24h ?? 0;
    const change24h = ticker?.change24h ?? 0;
    const isPositive = changePercent >= 0;

    return (
      <TouchableOpacity
        style={styles.rankItem}
        onPress={() => handleStockPress(stock)}
      >
        {/* Rank */}
        <View style={styles.rankBadge}>
          <Text style={[
            styles.rankNumber,
            item.rank <= 3 && styles.topRankNumber,
          ]}>
            {item.rank}
          </Text>
        </View>

        {/* Stock Info */}
        <View style={styles.stockInfo}>
          <Text style={styles.stockName} numberOfLines={1}>
            {getLocalizedName(stock)}
          </Text>
          <Text style={styles.stockCategory}>{stock.category}</Text>
        </View>

        {/* Price Info */}
        <View style={styles.priceInfo}>
          <Text style={styles.priceText}>
            {formatPrice(ticker?.price, { currency: getCurrencySymbol(stock.category) })}
          </Text>
          <View style={styles.changeRow}>
            {/* Change Amount with background */}
            <View style={[
              styles.changeAmountBadge,
              { backgroundColor: isPositive ? colors.accent.greenBg : colors.accent.redBg },
            ]}>
              <Text style={[
                styles.changeArrow,
                { color: isPositive ? colors.accent.green : colors.accent.red },
              ]}>
                {isPositive ? '▲' : '▼'}
              </Text>
              <Text style={[
                styles.changeAmountText,
                { color: isPositive ? colors.accent.green : colors.accent.red },
              ]}>
                {isPositive ? '+' : ''}{formatPrice(Math.abs(change24h))}
              </Text>
            </View>
            {/* Change Percent */}
            <Text style={[
              styles.changePercentText,
              { color: isPositive ? colors.accent.green : colors.accent.red },
            ]}>
              {formatPercentage(changePercent)}
            </Text>
          </View>
        </View>

        {/* Rank Change */}
        <View style={styles.rankChangeContainer}>
          {item.rankChange === null ? (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>NEW</Text>
            </View>
          ) : item.rankChange === 0 ? (
            <Text style={styles.rankChangeNeutral}>-</Text>
          ) : (
            <View style={styles.rankChangeRow}>
              <Text style={[
                styles.rankChangeArrow,
                { color: item.rankChange > 0 ? colors.accent.green : colors.accent.red },
              ]}>
                {item.rankChange > 0 ? '▲' : '▼'}
              </Text>
              <Text style={[
                styles.rankChangeValue,
                { color: item.rankChange > 0 ? colors.accent.green : colors.accent.red },
              ]}>
                {Math.abs(item.rankChange)}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Ionicons name="trending-up" size={24} color={colors.accent.blue} />
          <Text style={styles.headerTitle}>{t('popular.title')}</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      {/* Description */}
      <View style={styles.descriptionContainer}>
        <View style={styles.timeframeBadge}>
          <Ionicons name="time-outline" size={14} color={colors.text.muted} />
          <Text style={styles.timeframeText}>{t('popular.timeframe')}</Text>
        </View>
      </View>

      {/* Rankings List */}
      <FlatList
        data={rankings}
        renderItem={renderRankItem}
        keyExtractor={(item) => item.symbol}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search" size={48} color={colors.text.muted} />
            <Text style={styles.emptyTitle}>{t('popular.noData')}</Text>
            <Text style={styles.emptyDescription}>{t('popular.noDataDescription')}</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  headerRight: {
    width: 32,
  },
  descriptionContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  timeframeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  timeframeText: {
    fontSize: typography.sizes.sm,
    color: colors.text.muted,
  },
  listContent: {
    padding: spacing.md,
  },
  separator: {
    height: spacing.sm,
  },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumber: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.text.secondary,
  },
  topRankNumber: {
    color: colors.accent.gold,
  },
  stockInfo: {
    flex: 1,
    minWidth: 0,
  },
  stockName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  stockCategory: {
    fontSize: typography.sizes.xs,
    color: colors.text.muted,
    marginTop: 2,
  },
  priceInfo: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 4,
  },
  changeAmountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  changeArrow: {
    fontSize: 8,
  },
  changeAmountText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  changePercentText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  rankChangeContainer: {
    width: 40,
    alignItems: 'center',
  },
  newBadge: {
    backgroundColor: colors.accent.blueBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.accent.blue,
  },
  rankChangeNeutral: {
    fontSize: typography.sizes.sm,
    color: colors.text.muted,
  },
  rankChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  rankChangeArrow: {
    fontSize: 8,
  },
  rankChangeValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  emptyDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.muted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
