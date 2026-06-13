import { create } from 'zustand';
import { ConnectionStatus, TickerData } from '@/types/market';

interface TickerStore {
  tickers: Record<string, TickerData>;
  status: ConnectionStatus;
  lastUpdate: Date | null;

  setTicker: (symbol: string, data: TickerData) => void;
  setTickers: (tickers: Record<string, TickerData>) => void;
  setStatus: (status: ConnectionStatus) => void;
  setLastUpdate: (date: Date) => void;
  getTicker: (symbol: string) => TickerData | undefined;
  clearTickers: () => void;
}

export const useTickerStore = create<TickerStore>((set, get) => ({
  tickers: {},
  status: 'disconnected',
  lastUpdate: null,

  setTicker: (symbol, data) =>
    set((state) => ({
      tickers: {
        ...state.tickers,
        [symbol]: data,
      },
    })),

  setTickers: (tickers) => set({ tickers }),

  setStatus: (status) => set({ status }),

  setLastUpdate: (date) => set({ lastUpdate: date }),

  getTicker: (symbol) => get().tickers[symbol],

  clearTickers: () => set({ tickers: {} }),
}));

// Selectors for optimized re-renders
export const selectTicker = (symbol: string) => (state: TickerStore) =>
  state.tickers[symbol];

export const selectStatus = (state: TickerStore) => state.status;

export const selectLastUpdate = (state: TickerStore) => state.lastUpdate;

export const selectAllTickers = (state: TickerStore) => state.tickers;
