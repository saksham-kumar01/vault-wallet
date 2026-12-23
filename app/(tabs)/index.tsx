import React, { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useWalletStore } from '../../store/useWalletStore';
import { usePriceStore } from '../../store/usePriceStore';
import { startPriceStream } from '../../services/priceSocket';
import { CHAIN_LIST, SUPPORTED_CHAINS } from '../../core/web3/chains';
import { fetchNativeBalance } from '../../core/web3/rpcClient';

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
  const [showSeed, setShowSeed] = useState(false);
  const [balance, setBalance] = useState<string>('0.0000');
  const [fetchingBalance, setFetchingBalance] = useState(false);

  const activeChain = SUPPORTED_CHAINS[activeChainId];
  const liveTicker = tickers[activeChain.symbol];
  const numericBalance = parseFloat(balance) || 0;
  const usdValue = liveTicker
    ? (numericBalance * liveTicker.price).toFixed(2)
    : '0.00';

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
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (hasWallet && isLocked) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Vault Locked</Text>
        <Text style={styles.subtitle}>Authenticate to access your wallet</Text>
        <Pressable style={styles.primaryBtn} onPress={unlockWallet}>
          <Text style={styles.btnText}>Unlock with Biometrics</Text>
        </Pressable>
      </View>
    );
  }

  if (!hasWallet) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Vault Wallet</Text>
        <Text style={styles.subtitle}>Non-custodial multi-chain EVM wallet</Text>

        <Pressable
          style={styles.primaryBtn}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            await createWallet();
          }}
        >
          <Text style={styles.btnText}>Create New Wallet</Text>
        </Pressable>

        <View style={styles.divider} />

        <Text style={styles.label}>Or Import Existing 12-Word Seed Phrase</Text>
        <TextInput
          style={styles.input}
          placeholder="enter your 12 words separated by spaces..."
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
          <Text style={styles.btnText}>Import Wallet</Text>
        </Pressable>
      </ScrollView>
    );
  }

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={fetchingBalance}
          onRefresh={loadBalance}
          tintColor="#6366f1"
        />
      }
    >
      {/* Network Switcher */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chainBar}
      >
        {CHAIN_LIST.map((chain) => {
          const isActive = chain.id === activeChainId;
          return (
            <Pressable
              key={chain.id}
              style={[
                styles.chainPill,
                isActive && {
                  backgroundColor: chain.accentColor,
                  borderColor: chain.accentColor,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setActiveChain(chain.id);
              }}
            >
              <Text style={styles.chainPillText}>{chain.shortName}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Balance Hero Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.networkLabel}>{activeChain.name}</Text>
        {fetchingBalance ? (
          <ActivityIndicator color="#fff" style={{ marginVertical: 14 }} />
        ) : (
          <Text style={styles.balanceText}>
            {balance} <Text style={styles.symbolText}>{activeChain.symbol}</Text>
          </Text>
        )}

        <Text style={styles.usdText}>
          ≈ ${usdValue} USD
          {liveTicker
            ? `  •  1 ${activeChain.symbol} = $${liveTicker.price.toLocaleString()}`
            : ''}
        </Text>

        <Pressable
          style={styles.addressPill}
          onPress={async () => {
            if (address) {
              await Clipboard.setStringAsync(address);
              await Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success
              );
              Alert.alert('Copied', `${address}`);
            }
          }}
        >
          <Text style={styles.addressPillText}>{shortAddress} • Copy</Text>
        </Pressable>
      </View>

      {/* Send / Receive Actions */}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
        <Pressable
          style={[styles.primaryBtn, { flex: 1 }]}
          onPress={() => router.push('/send')}
        >
          <Text style={styles.btnText}>Send</Text>
        </Pressable>
        <Pressable
          style={[styles.secondaryBtn, { flex: 1, marginTop: 0, backgroundColor: '#10b981' }]}
          onPress={() => router.push('/receive')}
        >
          <Text style={styles.btnText}>Receive</Text>
        </Pressable>
      </View>

      {/* Seed Phrase Card */}
      <View style={styles.card}>
        <Text style={styles.label}>Recovery Seed Phrase</Text>
        <Text style={styles.mono}>
          {showSeed ? mnemonic : '•••• •••• •••• •••• •••• ••••'}
        </Text>
        <Pressable
          style={styles.smallBtn}
          onPress={() => setShowSeed(!showSeed)}
        >
          <Text style={styles.smallBtnText}>
            {showSeed ? 'Hide' : 'Reveal'} Seed Phrase
          </Text>
        </Pressable>
      </View>

      <Pressable style={styles.secondaryBtn} onPress={lockWallet}>
        <Text style={styles.btnText}>Lock Vault</Text>
      </Pressable>

      <Pressable
        style={styles.dangerBtn}
        onPress={() =>
          Alert.alert(
            'Reset Wallet',
            'This deletes the key from this device. Continue?',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: resetWallet },
            ]
          )
        }
      >
        <Text style={styles.btnText}>Reset / Wipe Wallet</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: '#09090b', justifyContent: 'center', alignItems: 'center', padding: 24 },
  container: { flexGrow: 1, backgroundColor: '#09090b', padding: 20, paddingTop: 24 },
  title: { color: '#fff', fontSize: 28, fontWeight: '700', marginBottom: 6 },
  subtitle: { color: '#94a3b8', fontSize: 15, marginBottom: 28 },
  chainBar: { flexGrow: 0, marginBottom: 20 },
  chainPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', marginRight: 10 },
  chainPillText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  balanceCard: { backgroundColor: '#18181b', borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#27272a' },
  networkLabel: { color: '#a1a1aa', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  balanceText: { color: '#fff', fontSize: 38, fontWeight: '700', marginBottom: 6 },
  symbolText: { color: '#94a3b8', fontSize: 20, fontWeight: '600' },
  usdText: { color: '#94a3b8', fontSize: 14, marginBottom: 16 },
  addressPill: { backgroundColor: '#27272a', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  addressPillText: { color: '#e2e8f0', fontSize: 13, fontFamily: 'monospace' },
  card: { backgroundColor: '#18181b', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#27272a' },
  label: { color: '#a1a1aa', fontSize: 13, marginBottom: 8, fontWeight: '600' },
  mono: { color: '#f8fafc', fontSize: 14, fontFamily: 'monospace', lineHeight: 22 },
  input: { backgroundColor: '#18181b', color: '#fff', borderRadius: 12, padding: 14, minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: '#27272a', marginBottom: 12 },
  primaryBtn: { backgroundColor: '#6366f1', padding: 16, borderRadius: 12, alignItems: 'center', width: '100%' },
  secondaryBtn: { backgroundColor: '#27272a', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  dangerBtn: { backgroundColor: '#7f1d1d', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  smallBtn: { marginTop: 12, alignSelf: 'flex-start', backgroundColor: '#27272a', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  smallBtnText: { color: '#e2e8f0', fontSize: 13, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#27272a', marginVertical: 24 },
});