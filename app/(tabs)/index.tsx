import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useWalletStore } from '../../store/useWalletStore';
import { usePriceStore } from '../../store/usePriceStore';
import { startPriceStream } from '../../services/priceSocket';
import { CHAIN_LIST, SUPPORTED_CHAINS } from '../../core/web3/chains';
import { fetchNativeBalance } from '../../core/web3/rpcClient';

const CHAIN_GRADIENTS: Record<number, [string, string, string]> = {
  11155111: ['#1e1b4b', '#172554', '#0f172a'], // Sepolia Indigo
  80002: ['#2e1065', '#3b0764', '#0f172a'],    // Amoy Purple
  421614: ['#0c4a6e', '#172554', '#0f172a'],   // Arbitrum Sky
};

export default function WalletScreen() {
  const {
    address,
    mnemonic,
    hasWallet,
    isLocked,
    isLoading,
    activeChainId,
    setActiveChain,
    checkExistingWallet,
    createWallet,
    importWallet,
    unlockWallet,
    lockWallet,
    resetWallet,
  } = useWalletStore();

  const tickers = usePriceStore((s) => s.tickers);

  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [showSeed, setShowSeed] = useState(false);
  const [balance, setBalance] = useState<string>('0.0000');
  const [fetchingBalance, setFetchingBalance] = useState(false);

  const activeChain = SUPPORTED_CHAINS[activeChainId];
  const liveTicker = tickers[activeChain.symbol];
  const numericBalance = parseFloat(balance) || 0;
  const usdValue = liveTicker
    ? (numericBalance * liveTicker.price).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    : '0.00';

  const changePercent = liveTicker?.changePercent ?? 0;
  const isPositive = changePercent >= 0;

  useEffect(() => {
    checkExistingWallet();
    startPriceStream();
  }, []);

  const loadBalance = useCallback(async () => {
    if (!address) return;
    setFetchingBalance(true);
    try {
      const bal = await fetchNativeBalance(address, activeChainId);
      setBalance(bal);
    } catch (err) {
      console.warn('RPC Balance Error:', err);
      setBalance('—');
    } finally {
      setFetchingBalance(false);
    }
  }, [address, activeChainId]);

  useEffect(() => {
    if (address && !isLocked) {
      loadBalance();
    }
  }, [address, activeChainId, isLocked, loadBalance]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#818cf8" />
      </View>
    );
  }

  // 1. Biometric Lock Screen
  if (hasWallet && isLocked) {
    return (
      <View style={styles.center}>
        <View style={styles.lockIconCircle}>
          <Ionicons name="shield-checkmark" size={42} color="#818cf8" />
        </View>
        <Text style={styles.heroTitle}>Vault Locked</Text>
        <Text style={styles.heroSubtitle}>
          Verify your identity to access your multi-chain wallet
        </Text>
        <Pressable
          style={styles.primaryBtn}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            await unlockWallet();
          }}
        >
          <Ionicons name="finger-print" size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Unlock with Biometrics</Text>
        </Pressable>
      </View>
    );
  }

  // 2. Onboarding Screen
  if (!hasWallet) {
    return (
      <ScrollView contentContainerStyle={styles.onboardingContainer}>
        <View style={styles.lockIconCircle}>
          <Ionicons name="wallet" size={40} color="#818cf8" />
        </View>
        <Text style={styles.heroTitle}>Vault Wallet</Text>
        <Text style={styles.heroSubtitle}>
          Non-custodial EVM wallet with hardware-encrypted keys and live market feeds.
        </Text>

        <Pressable
          style={styles.primaryBtn}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            await createWallet();
          }}
        >
          <Ionicons name="add-circle-outline" size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Create New Wallet</Text>
        </Pressable>

        <Pressable
          style={styles.ghostBtn}
          onPress={() => setShowImport(!showImport)}
        >
          <Text style={styles.ghostBtnText}>
            {showImport ? 'Hide Import' : 'I already have a seed phrase'}
          </Text>
        </Pressable>

        {showImport && (
          <View style={styles.importCard}>
            <Text style={styles.sectionLabel}>12-Word Recovery Phrase</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your 12 words separated by spaces..."
              placeholderTextColor="#64748b"
              multiline
              value={importText}
              onChangeText={setImportText}
              autoCapitalize="none"
            />
            <Pressable
              style={styles.secondaryBtn}
              onPress={async () => {
                try {
                  await importWallet(importText);
                  setImportText('');
                } catch (err: any) {
                  Alert.alert('Import Failed', err.message);
                }
              }}
            >
              <Text style={styles.secondaryBtnText}>Import Wallet</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    );
  }

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

  const gradientColors =
    CHAIN_GRADIENTS[activeChainId] ?? ['#1e1b4b', '#172554', '#0f172a'];

  const handleCopyAddress = async () => {
    if (!address) return;
    await Clipboard.setStringAsync(address);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Address Copied', shortAddress);
  };

  // 3. Main Portfolio Dashboard
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={fetchingBalance}
          onRefresh={loadBalance}
          tintColor="#818cf8"
        />
      }
    >
      {/* Network Switcher Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chainBar}
        contentContainerStyle={{ gap: 8 }}
      >
        {CHAIN_LIST.map((chain) => {
          const isActive = chain.id === activeChainId;
          return (
            <Pressable
              key={chain.id}
              style={[
                styles.chainPill,
                isActive && {
                  backgroundColor: `${chain.accentColor}22`,
                  borderColor: chain.accentColor,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setActiveChain(chain.id);
              }}
            >
              <View
                style={[styles.chainDot, { backgroundColor: chain.accentColor }]}
              />
              <Text
                style={[
                  styles.chainPillText,
                  isActive && { color: '#fff' },
                ]}
              >
                {chain.shortName}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Gradient Portfolio Hero Card */}
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={styles.heroTopRow}>
          <Text style={styles.heroLabel}>Total Balance</Text>
          <Pressable style={styles.addressChip} onPress={handleCopyAddress}>
            <Text style={styles.addressChipText}>{shortAddress}</Text>
            <Ionicons name="copy-outline" size={13} color="#cbd5e1" />
          </Pressable>
        </View>

        <Text style={styles.usdBalance}>${usdValue}</Text>

        <View style={styles.nativeRow}>
          {fetchingBalance ? (
            <ActivityIndicator size="small" color="#cbd5e1" />
          ) : (
            <Text style={styles.nativeBalance}>
              {balance} {activeChain.symbol}
            </Text>
          )}
          {liveTicker && (
            <View
              style={[
                styles.changePill,
                { backgroundColor: isPositive ? '#052e16' : '#450a0a' },
              ]}
            >
              <Text
                style={[
                  styles.changePillText,
                  { color: isPositive ? '#4ade80' : '#f87171' },
                ]}
              >
                {isPositive ? '+' : ''}
                {changePercent.toFixed(2)}%
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>

      {/* 4-Button Circular Action Row */}
      <View style={styles.actionRow}>
        <ActionCircle
          icon="arrow-up"
          label="Send"
          accent="#6366f1"
          onPress={() => router.push('/send')}
        />
        <ActionCircle
          icon="arrow-down"
          label="Receive"
          accent="#10b981"
          onPress={() => router.push('/receive')}
        />
        <ActionCircle
          icon="copy-outline"
          label="Copy"
          accent="#3b82f6"
          onPress={handleCopyAddress}
        />
        <ActionCircle
          icon="open-outline"
          label="Explorer"
          accent="#a855f7"
          onPress={() => {
            if (address) {
              Linking.openURL(`${activeChain.explorerUrl}/address/${address}`);
            }
          }}
        />
      </View>

      {/* Assets Section */}
      <Text style={styles.sectionTitle}>Assets</Text>
      <View style={styles.assetCard}>
        <View style={styles.assetLeft}>
          <View
            style={[
              styles.tokenAvatar,
              { backgroundColor: `${activeChain.accentColor}25` },
            ]}
          >
            <Text style={[styles.tokenAvatarText, { color: activeChain.accentColor }]}>
              {activeChain.symbol[0]}
            </Text>
          </View>
          <View>
            <Text style={styles.assetName}>{activeChain.name}</Text>
            <Text style={styles.assetSub}>
              {liveTicker
                ? `$${liveTicker.price.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
                : 'Live price loading...'}
            </Text>
          </View>
        </View>

        <View style={styles.assetRight}>
          <Text style={styles.assetAmount}>
            {balance} {activeChain.symbol}
          </Text>
          <Text style={styles.assetUsd}>${usdValue}</Text>
        </View>
      </View>

      {/* Collapsible Security & Vault Drawer */}
      <Pressable
        style={styles.drawerHeader}
        onPress={() => {
          Haptics.selectionAsync();
          setShowSecurity(!showSecurity);
        }}
      >
        <View style={styles.drawerHeaderLeft}>
          <Ionicons name="shield-outline" size={18} color="#94a3b8" />
          <Text style={styles.drawerHeaderText}>Security & Vault Settings</Text>
        </View>
        <Ionicons
          name={showSecurity ? 'chevron-up' : 'chevron-down'}
          size={18}
          color="#94a3b8"
        />
      </Pressable>

      {showSecurity && (
        <View style={styles.securityBox}>
          <Text style={styles.sectionLabel}>Recovery Seed Phrase</Text>
          <View style={styles.seedBox}>
            <Text style={styles.mono}>
              {showSeed ? mnemonic : '•••• •••• •••• •••• •••• ••••'}
            </Text>
          </View>

          <View style={styles.securityActions}>
            <Pressable
              style={styles.smallBtn}
              onPress={() => setShowSeed(!showSeed)}
            >
              <Text style={styles.smallBtnText}>
                {showSeed ? 'Hide Phrase' : 'Reveal Phrase'}
              </Text>
            </Pressable>

            <Pressable style={styles.smallBtn} onPress={lockWallet}>
              <Text style={styles.smallBtnText}>Lock Vault</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.dangerBtn}
            onPress={() =>
              Alert.alert(
                'Reset Wallet',
                'This permanently deletes the key from this device. Continue?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: resetWallet },
                ]
              )
            }
          >
            <Text style={styles.dangerBtnText}>Wipe Wallet from Device</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

function ActionCircle({
  icon,
  label,
  accent,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  accent: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.actionItem}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
    >
      <View style={[styles.actionCircle, { backgroundColor: `${accent}20`, borderColor: `${accent}45` }]}>
        <Ionicons name={icon} size={22} color={accent} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B0E14' },
  center: { flex: 1, backgroundColor: '#0B0E14', justifyContent: 'center', alignItems: 'center', padding: 28 },
  onboardingContainer: { flexGrow: 1, backgroundColor: '#0B0E14', justifyContent: 'center', alignItems: 'center', padding: 24 },
  container: { flexGrow: 1, padding: 20, paddingBottom: 40 },

  lockIconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#1e1b4b',
    borderWidth: 1,
    borderColor: '#312e81',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  heroTitle: { color: '#fff', fontSize: 28, fontWeight: '800', marginBottom: 8 },
  heroSubtitle: { color: '#94a3b8', fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 32 },

  chainBar: { flexGrow: 0, marginBottom: 18 },
  chainPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#131823',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 7,
  },
  chainDot: { width: 7, height: 7, borderRadius: 4 },
  chainPillText: { color: '#94a3b8', fontSize: 13, fontWeight: '600' },

  heroCard: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  heroLabel: { color: '#cbd5e1', fontSize: 13, fontWeight: '600', letterSpacing: 0.4 },
  addressChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  addressChipText: { color: '#e2e8f0', fontSize: 12, fontFamily: 'monospace' },
  usdBalance: {
    color: '#fff',
    fontSize: 40,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    marginBottom: 8,
  },
  nativeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nativeBalance: {
    color: '#cbd5e1',
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  changePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  changePillText: { fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },

  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
    paddingHorizontal: 6,
  },
  actionItem: { alignItems: 'center', gap: 8 },
  actionCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  actionLabel: { color: '#cbd5e1', fontSize: 12, fontWeight: '600' },

  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 12 },
  assetCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#131823',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    marginBottom: 20,
  },
  assetLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tokenAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tokenAvatarText: { fontSize: 18, fontWeight: '800' },
  assetName: { color: '#fff', fontSize: 15, fontWeight: '700' },
  assetSub: { color: '#94a3b8', fontSize: 13, marginTop: 2, fontVariant: ['tabular-nums'] },
  assetRight: { alignItems: 'flex-end' },
  assetAmount: { color: '#fff', fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  assetUsd: { color: '#94a3b8', fontSize: 13, marginTop: 2, fontVariant: ['tabular-nums'] },

  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#131823',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  drawerHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  drawerHeaderText: { color: '#cbd5e1', fontSize: 14, fontWeight: '600' },
  securityBox: {
    backgroundColor: '#131823',
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  sectionLabel: { color: '#94a3b8', fontSize: 12, fontWeight: '600', marginBottom: 8 },
  seedBox: {
    backgroundColor: '#0B0E14',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 12,
  },
  mono: { color: '#f8fafc', fontSize: 13, fontFamily: 'monospace', lineHeight: 20 },
  securityActions: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  smallBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  smallBtnText: { color: '#e2e8f0', fontSize: 13, fontWeight: '600' },

  primaryBtn: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  ghostBtn: { marginTop: 16, padding: 10 },
  ghostBtnText: { color: '#818cf8', fontSize: 14, fontWeight: '600' },
  importCard: {
    width: '100%',
    backgroundColor: '#131823',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  input: {
    backgroundColor: '#0B0E14',
    color: '#fff',
    borderRadius: 12,
    padding: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 12,
  },
  secondaryBtn: { backgroundColor: '#27272a', padding: 14, borderRadius: 12, alignItems: 'center' },
  secondaryBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  dangerBtn: {
    backgroundColor: 'rgba(127, 29, 29, 0.35)',
    borderWidth: 1,
    borderColor: '#7f1d1d',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  dangerBtnText: { color: '#fca5a5', fontWeight: '600', fontSize: 13 },
});