import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import type { ActivityMetrics } from '../../types/activity';
import {
    formatDistanceKm,
    formatDuration,
    formatElevation,
    formatPace,
    formatSpeedKmh,
} from '../../utils/formatters';

interface MetricsGridProps {
    metrics: ActivityMetrics;
}

interface Tile {
    label: string;
    value: string;
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
    const tiles: Tile[] = [
        { label: 'Distance', value: formatDistanceKm(metrics.distanceMeters) },
        { label: 'Elapsed time', value: formatDuration(metrics.elapsedDurationSec) },
        { label: 'Moving time', value: formatDuration(metrics.movingDurationSec) },
        { label: 'Avg pace', value: formatPace(metrics.averagePaceSecPerKm) },
        { label: 'Avg speed', value: formatSpeedKmh(metrics.averageSpeedMps) },
        { label: 'Elevation gain', value: formatElevation(metrics.elevationGainMeters) },
    ];

    return (
        <View style={styles.grid}>
            {tiles.map((tile) => (
                <View key={tile.label} style={styles.tile}>
                    <Text style={styles.label}>{tile.label}</Text>
                    <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
                        {tile.value}
                    </Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 10,
    },
    tile: {
        width: '48.5%',
        backgroundColor: colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        paddingVertical: 14,
        paddingHorizontal: 14,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
        marginBottom: 4,
    },
    value: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
        fontVariant: ['tabular-nums'],
    },
});