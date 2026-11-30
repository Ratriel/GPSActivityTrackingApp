import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';



const CONFIRM_WORD = 'DELETE';

const DELETION_SCOPE: string[] = [
    'Your authentication account',
    'Your user profile',
    'All your activity records',
    'All GPS coordinates and route files',
    'Any other personal data associated with your account',
];

export default function ProfileScreen() {
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [confirmText, setConfirmText] = useState('');

    const canConfirm = confirmText.trim() === CONFIRM_WORD;

    const closeModal = (): void => {
        setDeleteModalVisible(false);
        setConfirmText('');
    };

    const handleConfirmDelete = (): void => {
        closeModal();
        Alert.alert(
            'Not connected yet',
            'This is a UI-only placeholder. In a later phase this will start the backend deletion flow.',
        );
    };

    return (
        <ScrollView contentContainerStyle={styles.content} style={styles.container}>
            <View style={styles.userCard}>
                <Ionicons name="person-circle" size={64} color={colors.primary} />
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>Alex Runner</Text>
                    <Text style={styles.userEmail}>alex@example.com</Text>
                    <Text style={styles.userHint}>Placeholder profile — authentication not connected.</Text>
                </View>
            </View>

            <Text style={styles.sectionTitle}>Privacy & location</Text>
            <View style={styles.card}>
                <Text style={styles.paragraph}>
                    Your location is sensitive personal data. The app only reads your GPS position while you are
                    recording an activity.
                </Text>
                <Text style={styles.paragraph}>
                    For each activity we store: latitude, longitude, timestamp, altitude, accuracy, speed and heading,
                    plus the metrics calculated from them. Data is linked to your account only, so you can see your
                    routes on your other devices.
                </Text>

                <View style={styles.divider} />

                <View style={styles.row}>
                    <Text style={styles.rowLabel}>Location permission</Text>
                    <Text style={styles.rowValue}>While using the app (mock)</Text>
                </View>

                <View style={styles.divider} />

                <Pressable
                    accessibilityRole="button"
                    onPress={() => Alert.alert('Privacy policy', 'The privacy policy link will be available here.')}
                    style={styles.row}
                >
                    <Text style={styles.rowLabel}>Privacy policy</Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>
            </View>

            <Text style={styles.sectionTitle}>Account</Text>
            <View style={styles.card}>
                <Text style={styles.paragraph}>
                    You can permanently delete your account and all the data associated with it.
                </Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Delete account"
                    onPress={() => setDeleteModalVisible(true)}
                    style={({ pressed }) => [styles.dangerButton, pressed && styles.pressed]}
                >
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                    <Text style={styles.dangerButtonLabel}>Delete account</Text>
                </Pressable>
            </View>

            <Modal visible={deleteModalVisible} transparent animationType="fade" onRequestClose={closeModal}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.overlay}
                >
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Delete your account?</Text>
                        <Text style={styles.modalText}>This action is permanent and cannot be undone. It will delete:</Text>

                        {DELETION_SCOPE.map((item) => (
                            <View key={item} style={styles.bulletRow}>
                                <Text style={styles.bullet}>•</Text>
                                <Text style={styles.bulletText}>{item}</Text>
                            </View>
                        ))}

                        <Text style={styles.modalText}>
                            Type <Text style={styles.confirmWord}>{CONFIRM_WORD}</Text> to confirm.
                        </Text>
                        <TextInput
                            value={confirmText}
                            onChangeText={setConfirmText}
                            autoCapitalize="characters"
                            autoCorrect={false}
                            placeholder={CONFIRM_WORD}
                            placeholderTextColor={colors.textMuted}
                            style={styles.input}
                            accessibilityLabel="Type DELETE to confirm account deletion"
                        />

                        <View style={styles.modalActions}>
                            <Pressable
                                accessibilityRole="button"
                                onPress={closeModal}
                                style={[styles.modalButton, styles.cancelButton]}
                            >
                                <Text style={styles.cancelLabel}>Cancel</Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityState={{ disabled: !canConfirm }}
                                disabled={!canConfirm}
                                onPress={handleConfirmDelete}
                                style={[styles.modalButton, styles.deleteButton, !canConfirm && styles.deleteButtonDisabled]}
                            >
                                <Text style={styles.deleteLabel}>Delete permanently</Text>
                            </Pressable>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: 16,
        gap: 12,
        paddingBottom: 32,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        padding: 16,
        borderRadius: 16,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    userInfo: {
        flex: 1,
        gap: 2,
    },
    userName: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.text,
    },
    userEmail: {
        fontSize: 14,
        color: colors.textMuted,
    },
    userHint: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 4,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginTop: 8,
    },
    card: {
        padding: 16,
        gap: 10,
        borderRadius: 16,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    paragraph: {
        fontSize: 14,
        lineHeight: 20,
        color: colors.text,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 4,
    },
    rowLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
    rowValue: {
        fontSize: 14,
        color: colors.textMuted,
    },
    dangerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: colors.danger,
        backgroundColor: colors.dangerSoft,
    },
    dangerButtonLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.danger,
    },
    pressed: {
        opacity: 0.85,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(17,24,39,0.55)',
        justifyContent: 'center',
        padding: 20,
    },
    modalCard: {
        backgroundColor: colors.surface,
        borderRadius: 20,
        padding: 20,
        gap: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.text,
    },
    modalText: {
        fontSize: 14,
        lineHeight: 20,
        color: colors.text,
    },
    bulletRow: {
        flexDirection: 'row',
        gap: 8,
        paddingLeft: 4,
    },
    bullet: {
        fontSize: 14,
        color: colors.danger,
    },
    bulletText: {
        flex: 1,
        fontSize: 14,
        color: colors.text,
    },
    confirmWord: {
        fontWeight: '800',
        color: colors.danger,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        color: colors.text,
        backgroundColor: colors.background,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 6,
    },
    modalButton: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 14,
        borderRadius: 12,
    },
    cancelButton: {
        backgroundColor: colors.background,
    },
    cancelLabel: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
    },
    deleteButton: {
        backgroundColor: colors.danger,
    },
    deleteButtonDisabled: {
        opacity: 0.4,
    },
    deleteLabel: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.white,
    },
});