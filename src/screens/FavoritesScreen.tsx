import React from 'react';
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
import { useFavorites } from '@/hooks/useFavorites';
import { useTickerStore } from '@/store/tickerStore';
import { useLanguage } from '@/hooks/useLanguage';
import { getStockBySymbol, Stock } from '@/data/stocks';
import { formatPrice, formatPercentage, getCurrencySymbol } from '@/utils/format';
import { FavoriteAsset } from '@/types/market';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function FavoritesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();

  const { favorites, hasFavorites, toggleFavorite } = useFavorites();
  const { tickers } = useTickerStore();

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

  const handleStockPress = (favorite: FavoriteAsset) => {
    const stock = getStockBySymbol(favorite.symbol);
    if (stock) {
      navigation.navigate('StockDetail', {
        symbol: stock.symbol,
        slug: stock.slug,
      });
    }
  };

  const handleRemoveFavorite = async (favorite: FavoriteAsset) => {
    const stock = getStockBySymbol(favorite.symbol);
    if (stock) {
      await toggleFavorite({
        symbol: stock.symbol,
        market: stock.category,
        name: stock.name,
        nameKo: stock.nameKo,
        slug: stock.slug,
      });
    }
  };

  const renderItem = ({ item }: { item: FavoriteAsset }) => {
    const stock = getStockBySymbol(item.symbol);
    if (!stock) return null;

    const ticker = tickers[stock.hyperliquidSymbol];
    const changePercent = ticker?.changePercent24h ?? 0;
    const isPositive = changePercent >= 0;

    return (
      <TouchableOpacity
        style={styles.stockItem}
        onPress={() => handleStockPress(item)}
      >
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
          <Text style={styles.priceText}>
            {formatPrice(ticker?.price, {
              currency: getCurrencySymbol(stock.category),
            })}
          </Text>
          <Text
            style={[
              styles.changeText,
              { color: isPositive ? colors.accent.green : colors.accent.red },
            ]}
          >
            {formatPercentage(changePercent)}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveFavorite(item)}
        >
          <Ionicons name="star" size={24} color={colors.accent.gold} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('favorites.title')}</Text>
        {hasFavorites && (
          <Text style={styles.countBadge}>{favorites.length}</Text>
        )}
      </View>

      {hasFavorites ? (
        <FlatList
          data={favorites}
          keyExtractor={(item) => `${item.symbol}-${item.market}`}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="star-outline" size={64} color={colors.text.muted} />
          <Text style={styles.emptyTitle}>{t('favorites.empty')}</Text>
          <Text style={styles.emptyHint}>{t('favorites.emptyHint')}</Text>
          <TouchableOpacity
            style={styles.searchButton}
            onPress={() =>
              navigation.navigate('MainTabs', { screen: 'Search' })
            }
          >
            <Ionicons name="search" size={18} color={colors.text.primary} />
            <Text style={styles.searchButtonText}>
              {t('favorites.goToSearch')}
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
    gap: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  countBadge: {
    backgroundColor: colors.accent.blue,
    color: colors.text.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 12,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    overflow: 'hidden',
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
  priceText: {
    color: colors.text.primary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  changeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  removeButton: {
    padding: spacing.xs,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    color: colors.text.secondary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.medium,
    marginTop: spacing.md,
  },
  emptyHint: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
    textAlign: 'center',
    maxWidth: 280,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.blue,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    marginTop: spacing.lg,
    gap: spacing.xs,
  },
  searchButtonText: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
});
