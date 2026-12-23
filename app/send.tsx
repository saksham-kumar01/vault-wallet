import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { useWalletStore } from '../store/useWalletStore';
import { SUPPORTED_CHAINS } from '../core/web3/chains';
import {
    estimateNativeTransferGas,
    sendNativeTransaction,
} from '../core/web3/txService';
import { authenticateWithBiometrics } from '../core/storage/secureVault';

export default function SendScreen() {
    const { address, mnemonic, activeChainId } = useWalletStore();
    const activeChain = SUPPORTED_CHAINS[activeChainId];

    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [gasFee, setGasFee] = useState<string | null>(null);
    const [estimating, setEstimating] = useState(false);
    const [sending, setSending] = useState(false);
    const [txResult, setTxResult] = useState<{
        hash: string;
        explorerUrl: string;
    } | null>(null);

    const handleEstimateGas = async () => {
        if (!address || !recipient || !amount) {
            Alert.alert('Missing Fields', 'Enter both recipient address and amount.');
            return;
        }
        setEstimating(true);
        setGasFee(null);
        try {
            const est = await estimateNativeTransferGas(
                activeChainId,
                address,
                recipient.trim(),
                amount.trim()
            );
            setGasFee(est.estimatedFeeEth);
        } catch (err: any) {
            Alert.alert('Estimation Failed', err.message || 'Could not estimate gas');
        } finally {
            setEstimating(false);
        }
    };

    const handleSend = async () => {
        if (!mnemonic || !recipient || !amount) {
            Alert.alert('Missing Fields', 'Enter recipient address and amount.');
            return;
        }

        const authed = await authenticateWithBiometrics(
            `Confirm sending ${amount} ${activeChain.symbol}`
        );
        if (!authed) return;

        setSending(true);
        try {
            const result = await sendNativeTransaction(
                mnemonic,
                activeChainId,
                recipient.trim(),
                amount.trim()
            );
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setTxResult(result);
        } catch (err: any) {
            Alert.alert('Transaction Failed', err.shortMessage || err.message);
        } finally {
            setSending(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Stack.Screen
                options={{
                    title: `Send ${activeChain.symbol}`,
                    headerStyle: { backgroundColor: '#09090b' },
                    headerTintColor: '#fff',
                }}
            />

            <Text style={styles.networkTag}>Network: {activeChain.name}</Text>

            <Text style={styles.label}>Recipient Address</Text>
            <TextInput
                style={styles.input}
                placeholder="0x..."
                placeholderTextColor="#64748b"
                value={recipient}
                onChangeText={setRecipient}
                autoCapitalize="none"
                autoCorrect={false}
            />

            <Text style={styles.label}>Amount ({activeChain.symbol})</Text>
            <TextInput
                style={styles.input}
                placeholder="0.001"
                placeholderTextColor="#64748b"
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
            />

            <Pressable
                style={styles.secondaryBtn}
                onPress={handleEstimateGas}
                disabled={estimating}
            >
                {estimating ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.btnText}>Estimate EIP-1559 Gas Fee</Text>
                )}
            </Pressable>

            {gasFee && (
                <View style={styles.gasBox}>
                    <Text style={styles.gasLabel}>Estimated Network Fee</Text>
                    <Text style={styles.gasValue}>
                        ~{gasFee} {activeChain.symbol}
                    </Text>
                </View>
            )}

            <Pressable
                style={[styles.primaryBtn, sending && { opacity: 0.6 }]}
                onPress={handleSend}
                disabled={sending}
            >
                {sending ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.btnText}>Sign & Send with Biometrics</Text>
                )}
            </Pressable>

            {txResult && (
                <View style={styles.successCard}>
                    <Text style={styles.successTitle}>Transaction Broadcasted!</Text>
                    <Text style={styles.hashText} numberOfLines={1}>
                        Hash: {txResult.hash}
                    </Text>
                    <Pressable
                        style={styles.explorerBtn}
                        onPress={() => Linking.openURL(txResult.explorerUrl)}
                    >
                        <Text style={styles.explorerBtnText}>View on Block Explorer</Text>
                    </Pressable>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, backgroundColor: '#09090b', padding: 20 },
    networkTag: { color: '#a1a1aa', fontSize: 13, fontWeight: '600', marginBottom: 20 },
    label: { color: '#e2e8f0', fontSize: 14, fontWeight: '600', marginBottom: 8 },
    input: { backgroundColor: '#18181b', color: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#27272a', marginBottom: 16, fontFamily: 'monospace' },
    primaryBtn: { backgroundColor: '#6366f1', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
    secondaryBtn: { backgroundColor: '#27272a', padding: 14, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
    btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
    gasBox: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#18181b', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#27272a', marginBottom: 8 },
    gasLabel: { color: '#94a3b8', fontSize: 13 },
    gasValue: { color: '#4ade80', fontSize: 13, fontWeight: '700', fontFamily: 'monospace' },
    successCard: { backgroundColor: '#052e16', borderRadius: 16, padding: 16, marginTop: 20, borderWidth: 1, borderColor: '#166534' },
    successTitle: { color: '#4ade80', fontSize: 16, fontWeight: '700', marginBottom: 6 },
    hashText: { color: '#dcfce7', fontSize: 12, fontFamily: 'monospace', marginBottom: 12 },
    explorerBtn: { backgroundColor: '#16a34a', padding: 12, borderRadius: 10, alignItems: 'center' },
    explorerBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});