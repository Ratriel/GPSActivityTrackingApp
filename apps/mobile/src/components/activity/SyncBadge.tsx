import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import type { SyncStatus } from '../../types/activity';

interface SyncBadgeProps {
    status: SyncStatus;
}

export function SyncBadge({ status }: SyncBadgeProps) {
    const synced = status === 'synced';
    const tint = synced ? colors.success : colors.warning;

    return (
        <View style={[styles.badge, { backgroundColor: synced ? colors.successSoft : colors.warningSoft }]}>
            <Ionicons name={synced ? 'cloud-done-outline' : 'cloud-upload-outline'} size={12} color={tint} />
            <Text style={[styles.label, { color: tint }]}>{synced ? 'Synced' : 'Pending'}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
    },
    label: {
        fontSize: 11,
        fontWeight: '700',
    },
});