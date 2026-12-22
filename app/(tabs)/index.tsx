import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useWalletStore } from '../../store/useWalletStore';

export default function WalletScreen() {
  const {
    address,
    mnemonic,
    hasWallet,
    isLocked,
    isLoading,
    checkExistingWallet,
    createWallet,
    importWallet,
    unlockWallet,
    lockWallet,
    resetWallet,
  } = useWalletStore();

  const [importText, setImportText] = useState('');
  const [showSeed, setShowSeed] = useState(false);

  useEffect(() => {
    checkExistingWallet();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  // 1. Locked State (Biometric Gate)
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

  // 2. Onboarding State (No Wallet Yet)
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

  // 3. Unlocked Wallet State
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>My Vault</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Wallet Address</Text>
        <Text style={styles.mono}>{address}</Text>
        <Pressable
          style={styles.smallBtn}
          onPress={async () => {
            if (address) {
              await Clipboard.setStringAsync(address);
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert('Copied', 'Wallet address copied to clipboard');
            }
          }}
        >
          <Text style={styles.smallBtnText}>Copy Address</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Recovery Seed Phrase</Text>
        <Text style={styles.mono}>
          {showSeed ? mnemonic : '•••• •••• •••• •••• •••• ••••'}
        </Text>
        <Pressable style={styles.smallBtn} onPress={() => setShowSeed(!showSeed)}>
          <Text style={styles.smallBtnText}>{showSeed ? 'Hide' : 'Reveal'} Seed Phrase</Text>
        </Pressable>
      </View>

      <Pressable style={styles.secondaryBtn} onPress={lockWallet}>
        <Text style={styles.btnText}>Lock Vault</Text>
      </Pressable>

      <Pressable
        style={styles.dangerBtn}
        onPress={() =>
          Alert.alert('Reset Wallet', 'This deletes the key from this device. Continue?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: resetWallet },
          ])
        }
      >
        <Text style={styles.btnText}>Reset / Wipe Wallet</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: '#09090b', justifyContent: 'center', alignItems: 'center', padding: 24 },
  container: { flexGrow: 1, backgroundColor: '#09090b', padding: 20, paddingTop: 40 },
  title: { color: '#fff', fontSize: 28, fontWeight: '700', marginBottom: 6 },
  subtitle: { color: '#94a3b8', fontSize: 15, marginBottom: 28 },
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