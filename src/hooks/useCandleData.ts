import { useState, useEffect, useRef, useCallback } from 'react';
import { API } from '@/constants/api';

const CANDLE_INTERVAL = '5m';
const FIVE_MINUTES_MS = 5 * 60 * 1000;
const CACHE_TTL = 120000; // 2 minutes
const POLL_INTERVAL = 300000; // 5 minutes

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface RawCandle {
  t: number;
  o: string;
  h: string;
  l: string;
  c: string;
  v: string;
}

interface CacheEntry {
  data: CandleData[];
  timestamp: number;
}

// In-memory cache
const cache = new Map<string, CacheEntry>();

function getCachedData(symbol: string): CandleData[] | null {
  const entry = cache.get(symbol);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL && entry.data.length > 0) {
    return entry.data;
  }
  return null;
}

async function fetchCandlesFromAPI(symbol: string): Promise<CandleData[]> {
  try {
    // Round timestamp to 5-minute intervals
    const now = Math.floor(Date.now() / FIVE_MINUTES_MS) * FIVE_MINUTES_MS;
    const startTime = now - 6 * 60 * 60 * 1000; // 6 hours

    // Ensure symbol has xyz: prefix
    const coin = symbol.startsWith('xyz:') ? symbol : `xyz:${symbol}`;

    const response = await fetch(API.REST_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'candleSnapshot',
        req: {
          coin,
          interval: CANDLE_INTERVAL,
          startTime,
          endTime: now,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const rawData: RawCandle[] = await response.json();

    if (!Array.isArray(rawData)) {
      return [];
    }

    const candles = rawData.map((c) => ({
      time: Math.floor(c.t / 1000),
      open: parseFloat(c.o),
      high: parseFloat(c.h),
      low: parseFloat(c.l),
      close: parseFloat(c.c),
      volume: parseFloat(c.v),
    }));

    // Cache the result
    cache.set(symbol, {
      data: candles,
      timestamp: Date.now(),
    });

    return candles;
  } catch (error) {
    console.warn(`Failed to fetch candles for ${symbol}:`, error);
    return [];
  }
}

interface UseCandleDataResult {
  candles: CandleData[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useCandleData(symbol: string): UseCandleDataResult {
  const normalizedSymbol = symbol.toUpperCase();
  const mountedRef = useRef(true);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [candles, setCandles] = useState<CandleData[]>(() => {
    const cached = getCachedData(normalizedSymbol);
    return cached || [];
  });
  const [loading, setLoading] = useState(!getCachedData(normalizedSymbol));
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!mountedRef.current) return;

    // Check cache first
    const cached = getCachedData(normalizedSymbol);
    if (cached) {
      setCandles(cached);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    const data = await fetchCandlesFromAPI(normalizedSymbol);

    if (!mountedRef.current) return;

    if (data.length > 0) {
      setCandles(data);
      setError(null);
    } else {
      setError('No data available');
    }
    setLoading(false);
  }, [normalizedSymbol]);

  const refetch = useCallback(() => {
    cache.delete(normalizedSymbol);
    loadData();
  }, [normalizedSymbol, loadData]);

  useEffect(() => {
    mountedRef.current = true;

    // Initial load
    loadData();

    // Set up polling
    pollIntervalRef.current = setInterval(() => {
      cache.delete(normalizedSymbol);
      loadData();
    }, POLL_INTERVAL);

    return () => {
      mountedRef.current = false;
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [normalizedSymbol, loadData]);

  return { candles, loading, error, refetch };
}
