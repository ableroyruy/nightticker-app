import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { stocks } from '@/data/stocks';

interface PageViewRecord {
  symbol: string;
  timestamp: number;
}

interface RankingSnapshot {
  rankings: { symbol: string; count: number }[];
  timestamp: number;
}

export interface SearchRankingItem {
  symbol: string;
  count: number;
  rank: number;
  previousRank: number | null;
  rankChange: number | null;
}

interface PageViewState {
  records: PageViewRecord[];
  snapshot: RankingSnapshot | null;
  rankings: SearchRankingItem[];
  recordPageView: (symbol: string) => void;
  calculateRankings: () => void;
  saveSnapshot: () => void;
  getTopRankings: (limit?: number) => SearchRankingItem[];
  getRankForSymbol: (symbol: string) => SearchRankingItem | null;
}

export const usePageViewStore = create<PageViewState>()(
  persist(
    (set, get) => ({
      records: [],
      snapshot: null,
      rankings: [],

      recordPageView: (symbol: string) => {
        const now = Date.now();
        const last48h = now - 48 * 60 * 60 * 1000;

        set((state) => {
          const newRecords = [
            ...state.records.filter((r) => r.timestamp > last48h),
            { symbol, timestamp: now },
          ];
          return { records: newRecords };
        });

        // Recalculate rankings
        get().calculateRankings();
      },

      calculateRankings: () => {
        const state = get();
        const now = Date.now();
        const last24h = now - 24 * 60 * 60 * 1000;
        const last48h = now - 48 * 60 * 60 * 1000;

        // Filter records from last 24h
        const recentRecords = state.records.filter((r) => r.timestamp > last24h);

        // Count views per symbol
        const countMap = new Map<string, number>();
        recentRecords.forEach((r) => {
          countMap.set(r.symbol, (countMap.get(r.symbol) || 0) + 1);
        });

        // If no view data, return popular stocks as default
        if (countMap.size === 0) {
          const defaultStocks = stocks.slice(0, 10);
          const defaultRankings = defaultStocks.map((stock, index) => ({
            symbol: stock.symbol,
            count: 10 - index,
            rank: index + 1,
            previousRank: null,
            rankChange: null,
          }));
          set({ rankings: defaultRankings });
          return;
        }

        // Create current rankings
        const currentRankings = Array.from(countMap.entries())
          .map(([symbol, count]) => ({ symbol, count }))
          .sort((a, b) => b.count - a.count);

        // Get previous rank map from snapshot
        const previousRankMap = new Map<string, number>();
        if (state.snapshot && state.snapshot.timestamp > last48h) {
          state.snapshot.rankings.forEach((item, index) => {
            previousRankMap.set(item.symbol, index + 1);
          });
        }

        // Build final rankings with rank changes
        const rankings = currentRankings.map((item, index) => {
          const rank = index + 1;
          const previousRank = previousRankMap.get(item.symbol) ?? null;
          const rankChange = previousRank !== null ? previousRank - rank : null;
          return {
            symbol: item.symbol,
            count: item.count,
            rank,
            previousRank,
            rankChange,
          };
        });

        set({ rankings });
      },

      saveSnapshot: () => {
        const state = get();
        const now = Date.now();
        const last24h = now - 24 * 60 * 60 * 1000;

        const recentRecords = state.records.filter((r) => r.timestamp > last24h);

        const countMap = new Map<string, number>();
        recentRecords.forEach((r) => {
          countMap.set(r.symbol, (countMap.get(r.symbol) || 0) + 1);
        });

        const snapshotRankings = Array.from(countMap.entries())
          .map(([symbol, count]) => ({ symbol, count }))
          .sort((a, b) => b.count - a.count);

        const snapshot: RankingSnapshot = {
          rankings: snapshotRankings,
          timestamp: now,
        };

        set({ snapshot });
      },

      getTopRankings: (limit: number = 10) => {
        return get().rankings.slice(0, limit);
      },

      getRankForSymbol: (symbol: string) => {
        return get().rankings.find((r) => r.symbol === symbol) ?? null;
      },
    }),
    {
      name: 'nightticker-page-views',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        records: state.records,
        snapshot: state.snapshot,
      }),
      onRehydrateStorage: () => (state) => {
        // Calculate rankings after rehydration
        if (state) {
          state.calculateRankings();
        }
      },
    }
  )
);
