import { SyncBadge } from '@/components/activity/SyncBadge';
import { RouteMapView } from '@/components/map/RouteMapView';
import { MetricsGrid } from '@/components/tracking/MetricsGrid';
import { SPORT_META } from '@/constants/sports';
import { getMockActivityById } from '@/data/mockActivities';
import { colors } from '@/theme/colors';
import { GpsSample } from '@/types/activity';
import { formatActivityDate, formatClockTime } from '@/utils/formatters';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';


interface SampleSummary {
    count: number;
    firstTimestamp: number;
    lastTimestamp: number;
    averageIntervalSec: number;
    averageHorizontalAccuracy: number | null;
    minAltitude: number | null;
    maxAltitude: number | null;
    samplesWithoutSpeed: number;
}

function summarizeSamples(samples: GpsSample[]): SampleSummary | null {
    const first = samples[0];
    const last = samples[samples.length - 1];
    if (!first || !last) return null;

    let accuracySum = 0;
    let accuracyCount = 0;
    let minAltitude: number | null = null;
    let maxAltitude: number | null = null;
    let samplesWithoutSpeed = 0;

    for (const sample of samples) {
        if (sample.horizontalAccuracy !== null) {
            accuracySum += sample.horizontalAccuracy;
            accuracyCount += 1;
        }
        if (sample.altitude !== null) {
            minAltitude = minAltitude === null ? sample.altitude : Math.min(minAltitude, sample.altitude);
            maxAltitude = maxAltitude === null ? sample.altitude : Math.max(maxAltitude, sample.altitude);
        }
        if (sample.speed === null) samplesWithoutSpeed += 1;
    }

    return {
        count: samples.length,
        firstTimestamp: first.timestamp,
        lastTimestamp: last.timestamp,
        averageIntervalSec: samples.length > 1 ? (last.timestamp - first.timestamp) / 1000 / (samples.length - 1) : 0,
        averageHorizontalAccuracy: accuracyCount > 0 ? accuracySum / accuracyCount : null,
        minAltitude,
        maxAltitude,
        samplesWithoutSpeed,
    };
}

function formatSamplePreview(sample: GpsSample, index: number): string {
    const alt = sample.altitude !== null ? `${sample.altitude.toFixed(1)}m` : '—';
    const acc = sample.horizontalAccuracy !== null ? `±${sample.horizontalAccuracy.toFixed(0)}m` : '—';
    const spd = sample.speed !== null ? `${sample.speed.toFixed(1)}m/s` : '—';
    return `#${index + 1} ${sample.latitude.toFixed(5)}, ${sample.longitude.toFixed(5)} alt ${alt} ${acc} ${spd}`;
}

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
    );
}

export default function ActivityDetailScreen() {
    const params = useLocalSearchParams<{ id: string }>();
    const id = String(params.id);
    const activity = getMockActivityById(id);

    const summary = useMemo(
        () => (activity ? summarizeSamples(activity.samples) : null),
        [activity],
    );

    if (!activity) {
        return (
            <View style={styles.notFound}>
                <Stack.Screen options={{ title: 'Not found' }} />
                <Text style={styles.notFoundText}>This activity does not exist.</Text>
            </View>
        );
    }

    const meta = SPORT_META[activity.sportType];

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Stack.Screen options={{ title: meta.label }} />

            <View style={styles.header}>
                <View style={styles.iconCircle}>
                    <MaterialCommunityIcons name={meta.icon} size={28} color={colors.primary} />
                </View>
                <View style={styles.headerInfo}>
                    <Text style={styles.title}>{meta.label}</Text>
                    <Text style={styles.subtitle}>
                        {formatActivityDate(activity.startedAt)} · {formatClockTime(activity.startedAt)} –{' '}
                        {formatClockTime(activity.endedAt)}
                    </Text>
                </View>
                <SyncBadge status={activity.syncStatus} />
            </View>

            <RouteMapView samples={activity.samples} mode="summary" height={300} />

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Calculated metrics</Text>
                <Text style={styles.sectionHint}>Derived locally from the GPS samples.</Text>
            </View>
            <MetricsGrid metrics={activity.metrics} />

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Raw GPS samples</Text>
                <Text style={styles.sectionHint}>Original data as recorded. Preserved and synchronized untouched.</Text>
            </View>

            {summary ? (
                <View style={styles.card}>
                    <InfoRow label="Samples recorded" value={String(summary.count)} />
                    <InfoRow label="First fix" value={formatClockTime(summary.firstTimestamp)} />
                    <InfoRow label="Last fix" value={formatClockTime(summary.lastTimestamp)} />
                    <InfoRow label="Avg interval" value={`${summary.averageIntervalSec.toFixed(1)} s`} />
                    <InfoRow
                        label="Avg horizontal accuracy"
                        value={
                            summary.averageHorizontalAccuracy !== null
                                ? `±${summary.averageHorizontalAccuracy.toFixed(1)} m`
                                : '—'
                        }
                    />
                    <InfoRow
                        label="Altitude range"
                        value={
                            summary.minAltitude !== null && summary.maxAltitude !== null
                                ? `${Math.round(summary.minAltitude)} – ${Math.round(summary.maxAltitude)} m`
                                : '—'
                        }
                    />
                    <InfoRow label="Samples without speed" value={String(summary.samplesWithoutSpeed)} />
                </View>
            ) : (
                <View style={styles.card}>
                    <Text style={styles.sectionHint}>No GPS samples recorded.</Text>
                </View>
            )}

            {activity.samples.length > 0 && (
                <View style={styles.card}>
                    <Text style={styles.previewTitle}>First samples</Text>
                    {activity.samples.slice(0, 3).map((sample, index) => (
                        <Text key={sample.timestamp} style={styles.mono}>
                            {formatSamplePreview(sample, index)}
                        </Text>
                    ))}
                </View>
            )}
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
        gap: 14,
        paddingBottom: 32,
    },
    notFound: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
    },
    notFoundText: {
        fontSize: 16,
        color: colors.textMuted,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconCircle: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerInfo: {
        flex: 1,
        gap: 2,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.text,
    },
    subtitle: {
        fontSize: 13,
        color: colors.textMuted,
    },
    section: {
        gap: 2,
        marginTop: 6,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: colors.text,
    },
    sectionHint: {
        fontSize: 13,
        color: colors.textMuted,
    },
    card: {
        padding: 14,
        gap: 8,
        borderRadius: 14,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 14,
        color: colors.textMuted,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.text,
        fontVariant: ['tabular-nums'],
    },
    previewTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    mono: {
        fontSize: 11,
        color: colors.text,
        fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    },
});