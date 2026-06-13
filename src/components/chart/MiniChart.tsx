import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { CandlestickChart } from 'react-native-wagmi-charts';
import { colors } from '@/constants/theme';
import { CandleData } from '@/hooks/useCandleData';

interface MiniChartProps {
  candles: CandleData[];
  loading?: boolean;
  error?: string | null;
  width?: number;
  height?: number;
}

export function MiniChart({
  candles,
  loading = false,
  error = null,
  width = 300,
  height = 120,
}: MiniChartProps) {
  // Transform candle data to the format expected by react-native-wagmi-charts
  const chartData = useMemo(() => {
    if (!candles || candles.length === 0) return [];

    return candles.map((candle) => ({
      timestamp: candle.time * 1000, // Convert to milliseconds
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
    }));
  }, [candles]);

  if (loading) {
    return (
      <View style={[styles.container, { width, height }]}>
        <ActivityIndicator size="small" color={colors.text.muted} />
      </View>
    );
  }

  if (error || chartData.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.noDataText}>--</Text>
      </View>
    );
  }

  return (
    <View style={[styles.chartContainer, { width, height }]}>
      <CandlestickChart.Provider data={chartData}>
        <CandlestickChart width={width} height={height}>
          <CandlestickChart.Candles
            positiveColor={colors.accent.green}
            negativeColor={colors.accent.red}
          />
        </CandlestickChart>
      </CandlestickChart.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  chartContainer: {
    overflow: 'hidden',
    borderRadius: 8,
  },
  noDataText: {
    color: colors.text.muted,
    fontSize: 14,
  },
});
