import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { usePriceStore, TickerData } from '../../store/usePriceStore';
import { startPriceStream } from '../../services/priceSocket';

const TOKEN_ORDER = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE', 'ADA', 'AVAX', 'LINK', 'POL', 'ARB'];

const TOKEN_META: Record<string, { name: string; color: string }> = {
  BTC: { name: 'Bitcoin', color: '#f7931a' },
  ETH: { name: 'Ethereum', color: '#627eea' },
  SOL: { name: 'Solana', color: '#14f195' },
  BNB: { name: 'BNB', color: '#f3ba2f' },
  XRP: { name: 'XRP', color: '#00aae4' },
  DOGE: { name: 'Dogecoin', color: '#c2a633' },
  ADA: { name: 'Cardano', color: '#0033ad' },
  AVAX: { name: 'Avalanche', color: '#e84142' },
  LINK: { name: 'Chainlink', color: '#2a5ada' },
  POL: { name: 'Polygon', color: '#8247e5' },
  ARB: { name: 'Arbitrum', color: '#28a0f0' },
};

type FilterType = 'ALL' | 'GAINERS' | 'LOSERS';

export default function MarketsScreen() {
  const tickers = usePriceStore((s) => s.tickers);
  const isConnected = usePriceStore((s) => s.isConnected);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('ALL');

  useEffect(() => {
    startPriceStream();
  }, []);

  const allTokens: TickerData[] = useMemo(
    () =>
      TOKEN_ORDER.map(
        (sym) =>
          tickers[sym] ?? {
            symbol: sym,
            pair: `${sym}USDT`,
            price: 0,
            changePercent: 0,
            lastUpdated: 0,
          }
      ),
    [tickers]
  );

  const topGainer = useMemo(() => {
    const loaded = allTokens.filter((t) => t.price > 0);
    if (!loaded.length) return null;
    return loaded.reduce((best, cur) =>
      cur.changePercent > best.changePercent ? cur : best
    );
  }, [allTokens]);

  const filteredData = useMemo(() => {
    const list = allTokens.filter((item) => {
      const meta = TOKEN_META[item.symbol];
      const matchesSearch =
        item.symbol.toLowerCase().includes(search.toLowerCase()) ||
        meta.name.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;
      if (filter === 'GAINERS') return item.changePercent > 0;
      if (filter === 'LOSERS') return item.changePercent < 0;
      return true;
    });

    if (filter === 'GAINERS') {
      return [...list].sort((a, b) => b.changePercent - a.changePercent);
    }
    if (filter === 'LOSERS') {
      return [...list].sort((a, b) => a.changePercent - b.changePercent);
    }
    return list;
  }, [allTokens, search, filter]);

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Live Markets</Text>
          <Text style={styles.subtitle}>Real-Time Spot Feed</Text>
        </View>

        <View style={styles.statusPill}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isConnected ? '#22c55e' : '#f59e0b' },
            ]}
          />
          <Text style={styles.statusText}>
            {isConnected ? 'Live' : 'Connecting'}
          </Text>
        </View>
      </View>

      {/* Top Mover Highlight Card */}
      {topGainer && (
        <View style={styles.highlightCard}>
          <View style={styles.highlightLeft}>
            <Ionicons name="flame" size={18} color="#f59e0b" />
            <Text style={styles.highlightLabel}>Top 24h Mover:</Text>
            <Text style={styles.highlightSymbol}>{topGainer.symbol}</Text>
          </View>
          <Text
            style={[
              styles.highlightChange,
              { color: topGainer.changePercent >= 0 ? '#4ade80' : '#f87171' },
            ]}
          >
            {topGainer.changePercent >= 0 ? '+' : ''}
            {topGainer.changePercent.toFixed(2)}%
          </Text>
        </View>
      )}

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#64748b" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search BTC, Ethereum, Solana..."
          placeholderTextColor="#64748b"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#64748b" />
          </Pressable>
        )}
      </View>

      {/* Filter Pills */}
      <View style={styles.filterRow}>
        {(['ALL', 'GAINERS', 'LOSERS'] as FilterType[]).map((tab) => {
          const isActive = filter === tab;
          return (
            <Pressable
              key={tab}
              style={[styles.filterPill, isActive && styles.filterPillActive]}
              onPress={() => {
                Haptics.selectionAsync();
                setFilter(tab);
              }}
            >
              <Text
                style={[
                  styles.filterText,
                  isActive && styles.filterTextActive,
                ]}
              >
                {tab === 'ALL'
                  ? 'All Assets'
                  : tab === 'GAINERS'
                    ? 'Gainers'
                    : 'Losers'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Token List */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.symbol}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No tokens match this filter</Text>
          </View>
        }
        renderItem={({ item }) => {
          const meta = TOKEN_META[item.symbol];
          const isPositive = item.changePercent >= 0;

          return (
            <View style={styles.row}>
              <View style={styles.left}>
                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: `${meta.color}22` },
                  ]}
                >
                  <Text style={[styles.avatarText, { color: meta.color }]}>
                    {item.symbol[0]}
                  </Text>
                </View>

                <View>
                  <Text style={styles.symbol}>{item.symbol}</Text>
                  <Text style={styles.name}>{meta.name}</Text>
                </View>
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
                    {
                      backgroundColor: isPositive
                        ? 'rgba(34, 197, 94, 0.14)'
                        : 'rgba(239, 68, 68, 0.14)',
                    },
                  ]}
                >
                  <Ionicons
                    name={isPositive ? 'caret-up' : 'caret-down'}
                    size={11}
                    color={isPositive ? '#4ade80' : '#f87171'}
                  />
                  <Text
                    style={[
                      styles.change,
                      { color: isPositive ? '#4ade80' : '#f87171' },
                    ]}
                  >
                    {Math.abs(item.changePercent).toFixed(2)}%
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
  container: { flex: 1, backgroundColor: '#0B0E14', paddingHorizontal: 20, paddingTop: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { color: '#fff', fontSize: 24, fontWeight: '800' },
  subtitle: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#131823',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: '#e2e8f0', fontSize: 12, fontWeight: '600' },

  highlightCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#131823',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    marginBottom: 14,
  },
  highlightLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  highlightLabel: { color: '#94a3b8', fontSize: 13, fontWeight: '500' },
  highlightSymbol: { color: '#fff', fontSize: 14, fontWeight: '700' },
  highlightChange: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#131823',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    marginBottom: 14,
    gap: 10,
  },
  searchInput: { flex: 1, color: '#fff', fontSize: 14 },

  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#131823',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  filterPillActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    borderColor: '#6366f1',
  },
  filterText: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: '#fff' },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#131823',
    padding: 15,
    borderRadius: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 17, fontWeight: '800' },
  symbol: { color: '#fff', fontSize: 16, fontWeight: '700' },
  name: { color: '#94a3b8', fontSize: 13, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  price: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 5,
  },
  change: { fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },

  emptyBox: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { color: '#64748b', fontSize: 14 },
});