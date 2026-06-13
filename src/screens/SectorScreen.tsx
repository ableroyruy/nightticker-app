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
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { colors, spacing, typography } from '@/constants/theme';
import { RootStackParamList } from '@/navigation/types';
import { useTickerStore } from '@/store/tickerStore';
import { useFavorites } from '@/hooks/useFavorites';
import { useLanguage } from '@/hooks/useLanguage';
import { getStocksBySector, Stock, sectorNames, categoryNames } from '@/data/stocks';
import { formatPrice, formatPercentage, getCurrencySymbol } from '@/utils/format';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type SectorRouteProp = RouteProp<RootStackParamList, 'Sector'>;

export function SectorScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<SectorRouteProp>();
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();

  const { sector } = route.params;
  const stocks = getStocksBySector(sector);

  const { tickers } = useTickerStore();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Get localized sector name
  const getSectorName = (): string => {
    const names = sectorNames[sector];
    if (!names) return sector;
    switch (currentLanguage) {
      case 'ko': return names.ko;
      case 'ja': return names.ja;
      case 'zh': return names.zh;
      case 'pt': return names.pt;
      case 'es': return names.es;
      default: return names.en;
    }
  };

  // Get localized stock name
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

  const handleFavoriteToggle = async (stock: Stock) => {
    await toggleFavorite({
      symbol: stock.symbol,
      market: stock.category,
      name: stock.name,
      nameKo: stock.nameKo,
      slug: stock.slug,
    });
  };

  const renderStockItem = ({ item: stock }: { item: Stock }) => {
    const ticker = tickers[stock.hyperliquidSymbol];
    const changePercent = ticker?.changePercent24h ?? 0;
    const isPositive = changePercent >= 0;
    const isFav = isFavorite(stock.symbol, stock.category);

    const catNames = categoryNames[stock.category];
    const categoryName = currentLanguage === 'ko' ? catNames.ko : catNames.en;

    return (
      <TouchableOpacity
        style={styles.stockItem}
        onPress={() => handleStockPress(stock)}
      >
        <View style={styles.stockInfo}>
          <Text style={styles.stockName} numberOfLines={1}>
            {getLocalizedName(stock)}
          </Text>
          <View style={styles.stockMeta}>
            <Text style={styles.stockSymbol}>{stock.symbol}</Text>
            <Text style={styles.separator}>•</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Category', { category: stock.category })}
            >
              <Text style={styles.categoryText}>{categoryName}</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.stockPrice}>
          <Text style={styles.priceText}>
            {formatPrice(ticker?.price, { currency: getCurrencySymbol(stock.category) })}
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

  // Set header
  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: getSectorName(),
    });
  }, [navigation, currentLanguage]);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={stocks}
        keyExtractor={(item) => item.symbol}
        renderItem={renderStockItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="folder-open-outline" size={48} color={colors.text.muted} />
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
  separator: {
    color: colors.text.muted,
    marginHorizontal: spacing.xs,
  },
  categoryText: {
    color: colors.accent.blue,
    fontSize: typography.sizes.sm,
  },
  stockPrice: {
    alignItems: 'flex-end',
    marginRight: spacing.md,
  },
  priceText: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  changeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  favoriteButton: {
    padding: spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyText: {
    color: colors.text.muted,
    fontSize: typography.sizes.md,
    marginTop: spacing.md,
  },
});
