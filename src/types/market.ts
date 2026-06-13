export type MarketType =
  | 'US'
  | 'KR'
  | 'JP'
  | 'INDEX'
  | 'ETF'
  | 'COMMODITY'
  | 'FX'
  | 'SPECIAL'
  | 'SEMICONDUCTOR';

export type StockCategory = MarketType;

export type StockSector =
  | 'BigTech'
  | 'Semiconductors'
  | 'EV'
  | 'Fintech'
  | 'AI'
  | 'Retail'
  | 'Healthcare'
  | 'Space'
  | 'Entertainment'
  | 'Energy'
  | 'Metals'
  | 'Agriculture'
  | 'Currency'
  | 'Other';

export interface Stock {
  symbol: string;
  name: string;
  nameKo: string;
  nameJa?: string;
  nameZh?: string;
  namePt?: string;
  nameEs?: string;
  slug: string;
  category: StockCategory;
  sector?: StockSector;
  hyperliquidSymbol: string;
  // Search enhancement
  aliases?: string[];
  keywords?: string[];
}

export interface MarketAsset {
  symbol: string;
  name: string;
  nameKo?: string;
  nameJa?: string;
  nameZh?: string;
  namePt?: string;
  nameEs?: string;
  slug: string;
  market: MarketType;
  price: number | null;
  prevDayPx: number | null;
  change24h: number | null;
  changePercent24h: number | null;
  hyperliquidSymbol?: string;
}

export interface FavoriteAsset {
  market: MarketType;
  symbol: string;
  name: string;
  nameKo?: string;
  slug: string;
  addedAt: number;
}

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected';

export interface TickerData {
  price: number;
  prevDayPx: number;
  change24h: number;
  changePercent24h: number;
}
