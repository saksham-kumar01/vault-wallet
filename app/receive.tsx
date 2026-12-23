import React from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { useWalletStore } from '../store/useWalletStore';
import { SUPPORTED_CHAINS } from '../core/web3/chains';

export default function ReceiveScreen() {
    const { address, activeChainId } = useWalletStore();
    const activeChain = SUPPORTED_CHAINS[activeChainId];

    if (!address) return null;

    return (
        <View style={styles.container}>
            <Stack.Screen
                options={{
                    title: `Receive ${activeChain.symbol}`,
                    headerStyle: { backgroundColor: '#09090b' },
                    headerTintColor: '#fff',
                }}
            />

            <View style={styles.badge}>
                <Text style={styles.badgeText}>{activeChain.name}</Text>
            </View>

            <View style={styles.qrWrapper}>
                <QRCode value={address} size={220} backgroundColor="#fff" color="#000" />
            </View>

            <Text style={styles.address}>{address}</Text>
            <Text style={styles.hint}>
                Only send {activeChain.symbol} or EVM tokens on {activeChain.name} to this address.
            </Text>

            <View style={styles.actions}>
                <Pressable
                    style={styles.primaryBtn}
                    onPress={async () => {
                        await Clipboard.setStringAsync(address);
                        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        Alert.alert('Copied', 'Wallet address copied to clipboard');
                    }}
                >
                    <Text style={styles.btnText}>Copy Address</Text>
                </Pressable>

                <Pressable
                    style={styles.secondaryBtn}
                    onPress={() => Share.share({ message: address })}
                >
                    <Text style={styles.btnText}>Share</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#09090b', alignItems: 'center', padding: 24, paddingTop: 36 },
    badge: { backgroundColor: '#18181b', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#27272a', marginBottom: 24 },
    badgeText: { color: '#e2e8f0', fontSize: 13, fontWeight: '600' },
    qrWrapper: { backgroundColor: '#fff', padding: 20, borderRadius: 24, marginBottom: 24 },
    address: { color: '#f8fafc', fontSize: 13, fontFamily: 'monospace', textAlign: 'center', marginBottom: 12, paddingHorizontal: 12 },
    hint: { color: '#94a3b8', fontSize: 13, textAlign: 'center', marginBottom: 32 },
    actions: { flexDirection: 'row', gap: 12, width: '100%' },
    primaryBtn: { flex: 1, backgroundColor: '#6366f1', padding: 16, borderRadius: 12, alignItems: 'center' },
    secondaryBtn: { flex: 1, backgroundColor: '#27272a', padding: 16, borderRadius: 12, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});