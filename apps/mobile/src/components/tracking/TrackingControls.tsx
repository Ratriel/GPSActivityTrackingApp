import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';

export type TrackingStatus = 'idle' | 'recording' | 'paused';

interface TrackingControlsProps {
    status: TrackingStatus;
    onStart: () => void;
    onPause: () => void;
    onResume: () => void;
    onFinish: () => void;
}

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface ControlButtonProps {
    label: string;
    icon: ComponentProps<typeof Ionicons>['name'];
    variant: ButtonVariant;
    onPress: () => void;
}

const VARIANT_STYLES: Record<ButtonVariant, { background: string; foreground: string }> = {
    primary: { background: colors.primary, foreground: colors.white },
    secondary: { background: colors.primarySoft, foreground: colors.primary },
    danger: { background: colors.danger, foreground: colors.white },
};

function ControlButton({ label, icon, variant, onPress }: ControlButtonProps) {
    const { background, foreground } = VARIANT_STYLES[variant];
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={onPress}
        // style={({ pressed }) => [styles.button, { backgroundColor: background }, pressed && styles.pressed]}
        >
            <Ionicons name={icon} size={22} color={foreground} />
            <Text style={[styles.buttonLabel, { color: foreground }]}>{label}</Text>
        </Pressable>
    );
}

export function TrackingControls({ status, onStart, onPause, onResume, onFinish }: TrackingControlsProps) {
    if (status === 'idle') {
        return (
            <View style={styles.row}>
                <ControlButton label="Start" icon="play" variant="primary" onPress={onStart} />
            </View>
        );
    }

    return (
        <View style={styles.row}>
            {status === 'recording' ? (
                <ControlButton label="Pause" icon="pause" variant="secondary" onPress={onPause} />
            ) : (
                <ControlButton label="Resume" icon="play" variant="primary" onPress={onResume} />
            )}
            <ControlButton label="Finish" icon="stop" variant="danger" onPress={onFinish} />
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        borderRadius: 16,
    },
    pressed: {
        opacity: 0.85,
    },
    buttonLabel: {
        fontSize: 17,
        fontWeight: '700',
    },
});