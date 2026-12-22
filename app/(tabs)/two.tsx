import React, { useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { usePriceStore, TickerData } from '../../store/usePriceStore';
import { startPriceStream } from '../../services/priceSocket';

const TOKEN_ORDER = ['BTC', 'ETH', 'SOL', 'POL', 'ARB'];

const TOKEN_NAMES: Record<string, string> = {
  BTC: 'Bitcoin',
  ETH: 'Ethereum',
  SOL: 'Solana',
  POL: 'Polygon',
  ARB: 'Arbitrum',
};

export default function MarketsScreen() {
  const tickers = usePriceStore((s) => s.tickers);
  const isConnected = usePriceStore((s) => s.isConnected);

  useEffect(() => {
    startPriceStream();
  }, []);

  const data: TickerData[] = TOKEN_ORDER.map(
    (sym) =>
      tickers[sym] ?? {
        symbol: sym,
        pair: `${sym}USDT`,
        price: 0,
        changePercent: 0,
        lastUpdated: 0,
      }
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Live Markets</Text>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isConnected ? '#22c55e' : '#f59e0b' },
            ]}
          />
          <Text style={styles.statusText}>
            {isConnected ? 'Live ' : 'Connecting...'}
          </Text>
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.symbol}
        renderItem={({ item }) => {
          const isPositive = item.changePercent >= 0;
          return (
            <View style={styles.row}>
              <View>
                <Text style={styles.symbol}>{item.symbol}</Text>
                <Text style={styles.name}>{TOKEN_NAMES[item.symbol]}</Text>
              </View>

              <View style={styles.right}>
                <Text style={styles.price}>
                  {item.price > 0
                    ? `$${item.price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: item.price < 2 ? 4 : 2,
                    })}`
                    : '—'}
                </Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: isPositive ? '#052e16' : '#450a0a' },
                  ]}
                >
                  <Text
                    style={[
                      styles.change,
                      { color: isPositive ? '#4ade80' : '#f87171' },
                    ]}
                  >
                    {isPositive ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b', padding: 20, paddingTop: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { color: '#fff', fontSize: 26, fontWeight: '700' },
  statusRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#18181b', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: '#27272a' },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusText: { color: '#e2e8f0', fontSize: 12, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#18181b', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#27272a' },
  symbol: { color: '#fff', fontSize: 17, fontWeight: '700' },
  name: { color: '#94a3b8', fontSize: 13, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  price: { color: '#fff', fontSize: 17, fontWeight: '600', fontFamily: 'monospace' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginTop: 4 },
  change: { fontSize: 12, fontWeight: '700' },
});