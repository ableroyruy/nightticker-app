import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { colors, spacing, typography } from '@/constants/theme';
import { RootStackParamList } from '@/navigation/types';
import { useSearch } from '@/hooks/useSearch';
import { useTickerStore } from '@/store/tickerStore';
import { useFavorites } from '@/hooks/useFavorites';
import { useLanguage } from '@/hooks/useLanguage';
import { formatPrice, formatPercentage, getCurrencySymbol } from '@/utils/format';
import { Stock } from '@/types/market';
import { getPopularStocks } from '@/data/stocks';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function SearchScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();
  const inputRef = useRef<TextInput>(null);

  const { query, setQuery, searchResults, clearSearch, hasResults, isSearching } =
    useSearch();
  const { tickers } = useTickerStore();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Auto focus on screen mount
  useEffect(() => {
    const timeout = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timeout);
  }, []);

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

  const popularStocks = getPopularStocks();

  const handleStockPress = (stock: Stock) => {
    Keyboard.dismiss();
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

  const renderSearchResult = ({ item }: { item: typeof searchResults[0] }) => {
    const { stock } = item;
    const ticker = tickers[stock.hyperliquidSymbol];
    const changePercent = ticker?.changePercent24h ?? 0;
    const isPositive = changePercent >= 0;
    const isFav = isFavorite(stock.symbol, stock.category);

    return (
      <TouchableOpacity
        style={styles.resultItem}
        onPress={() => handleStockPress(stock)}
      >
        <View style={styles.resultInfo}>
          <Text style={styles.resultName} numberOfLines={1}>
            {getLocalizedName(stock)}
          </Text>
          <View style={styles.resultMeta}>
            <Text style={styles.resultSymbol}>{stock.symbol}</Text>
            <Text style={styles.resultCategory}>• {stock.category}</Text>
          </View>
        </View>
        <View style={styles.resultPrice}>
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

  const renderPopularItem = (stock: Stock) => {
    const ticker = tickers[stock.hyperliquidSymbol];
    const changePercent = ticker?.changePercent24h ?? 0;
    const isPositive = changePercent >= 0;

    return (
      <TouchableOpacity
        key={stock.symbol}
        style={styles.popularItem}
        onPress={() => handleStockPress(stock)}
      >
        <Text style={styles.popularName} numberOfLines={1}>{getLocalizedName(stock)}</Text>
        <Text
          style={[
            styles.popularChange,
            { color: isPositive ? colors.accent.green : colors.accent.red },
          ]}
        >
          {formatPercentage(changePercent)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header with Search Input */}
      <View style={styles.header}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={colors.text.muted} />
          <TextInput
            ref={inputRef}
            style={styles.searchInput}
            placeholder={t('search.placeholder')}
            placeholderTextColor={colors.text.muted}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Ionicons
                name="close-circle"
                size={20}
                color={colors.text.muted}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      {isSearching ? (
        hasResults ? (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.stock.symbol}
            renderItem={renderSearchResult}
            contentContainerStyle={styles.resultsList}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
        ) : (
          <View style={styles.noResults}>
            <Ionicons
              name="search-outline"
              size={48}
              color={colors.text.muted}
            />
            <Text style={styles.noResultsText}>{t('search.noResults')}</Text>
            <Text style={styles.noResultsHint}>{t('search.noResultsHint')}</Text>
          </View>
        )
      ) : (
        <View style={styles.defaultContent}>
          {/* Popular Stocks */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('search.popularStocks')}</Text>
            <View style={styles.popularGrid}>
              {popularStocks.map(renderPopularItem)}
            </View>
          </View>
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.text.primary,
    fontSize: typography.sizes.md,
  },
  resultsList: {
    padding: spacing.md,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  resultSymbol: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
  },
  resultCategory: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    marginLeft: spacing.xs,
  },
  resultPrice: {
    alignItems: 'flex-end',
    marginRight: spacing.sm,
  },
  priceText: {
    color: colors.text.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  changeText: {
    fontSize: typography.sizes.sm,
    marginTop: 2,
  },
  favoriteButton: {
    padding: spacing.xs,
  },
  noResults: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  noResultsText: {
    color: colors.text.secondary,
    fontSize: typography.sizes.md,
    marginTop: spacing.md,
  },
  noResultsHint: {
    color: colors.text.muted,
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  defaultContent: {
    flex: 1,
    padding: spacing.md,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: colors.text.secondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  popularGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  popularItem: {
    backgroundColor: colors.background.card,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  popularName: {
    color: colors.text.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    maxWidth: 80,
  },
  popularChange: {
    fontSize: typography.sizes.xs,
  },
});
