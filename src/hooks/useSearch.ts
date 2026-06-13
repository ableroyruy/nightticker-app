import { useState, useMemo, useCallback } from 'react';
import { stocks, Stock } from '@/data/stocks';
import { useTranslation } from 'react-i18next';

interface SearchResult {
  stock: Stock;
  score: number;
  matchType: 'symbol' | 'name' | 'alias' | 'keyword' | 'partial';
}

/**
 * Search hook with multi-language support and alias/keyword matching.
 * Search priority: 1. exact symbol, 2. exact name, 3. aliases, 4. keywords, 5. partial match
 */
export function useSearch() {
  const [query, setQuery] = useState('');
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language;

  const normalizeText = useCallback((text: string): string => {
    return text.toLowerCase().trim();
  }, []);

  const getLocalizedName = useCallback(
    (stock: Stock): string => {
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
    },
    [currentLanguage]
  );

  const searchResults = useMemo((): SearchResult[] => {
    if (!query || query.length < 1) {
      return [];
    }

    const normalizedQuery = normalizeText(query);
    const results: SearchResult[] = [];

    stocks.forEach((stock) => {
      let score = 0;
      let matchType: SearchResult['matchType'] = 'partial';

      // 1. Exact symbol match (highest priority)
      if (normalizeText(stock.symbol) === normalizedQuery) {
        score = 100;
        matchType = 'symbol';
      }
      // 2. Exact name match (current language)
      else if (normalizeText(getLocalizedName(stock)) === normalizedQuery) {
        score = 90;
        matchType = 'name';
      }
      // 3. Exact English name match
      else if (normalizeText(stock.name) === normalizedQuery) {
        score = 85;
        matchType = 'name';
      }
      // 4. Aliases match
      else if (
        stock.aliases?.some(
          (alias) => normalizeText(alias) === normalizedQuery
        )
      ) {
        score = 80;
        matchType = 'alias';
      }
      // 5. Keywords match
      else if (
        stock.keywords?.some(
          (keyword) => normalizeText(keyword) === normalizedQuery
        )
      ) {
        score = 70;
        matchType = 'keyword';
      }
      // 6. Symbol starts with query
      else if (normalizeText(stock.symbol).startsWith(normalizedQuery)) {
        score = 60;
        matchType = 'symbol';
      }
      // 7. Name starts with query
      else if (
        normalizeText(getLocalizedName(stock)).startsWith(normalizedQuery)
      ) {
        score = 55;
        matchType = 'name';
      }
      // 8. Aliases partial match (starts with)
      else if (
        stock.aliases?.some((alias) =>
          normalizeText(alias).startsWith(normalizedQuery)
        )
      ) {
        score = 50;
        matchType = 'alias';
      }
      // 9. Keywords partial match (starts with)
      else if (
        stock.keywords?.some((keyword) =>
          normalizeText(keyword).startsWith(normalizedQuery)
        )
      ) {
        score = 45;
        matchType = 'keyword';
      }
      // 10. Symbol contains query
      else if (normalizeText(stock.symbol).includes(normalizedQuery)) {
        score = 40;
        matchType = 'symbol';
      }
      // 11. Name contains query
      else if (
        normalizeText(getLocalizedName(stock)).includes(normalizedQuery) ||
        normalizeText(stock.name).includes(normalizedQuery) ||
        normalizeText(stock.nameKo).includes(normalizedQuery)
      ) {
        score = 35;
        matchType = 'name';
      }
      // 12. Aliases contains query
      else if (
        stock.aliases?.some((alias) =>
          normalizeText(alias).includes(normalizedQuery)
        )
      ) {
        score = 30;
        matchType = 'alias';
      }
      // 13. Keywords contains query
      else if (
        stock.keywords?.some((keyword) =>
          normalizeText(keyword).includes(normalizedQuery)
        )
      ) {
        score = 25;
        matchType = 'keyword';
      }

      if (score > 0) {
        results.push({ stock, score, matchType });
      }
    });

    // Sort by score (highest first)
    return results.sort((a, b) => b.score - a.score);
  }, [query, normalizeText, getLocalizedName]);

  const clearSearch = useCallback(() => {
    setQuery('');
  }, []);

  return {
    query,
    setQuery,
    searchResults,
    clearSearch,
    hasResults: searchResults.length > 0,
    isSearching: query.length > 0,
  };
}
