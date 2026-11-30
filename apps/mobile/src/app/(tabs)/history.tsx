import { SyncBadge } from '@/components/activity/SyncBadge';
import { SPORT_META } from '@/constants/sports';
import { mockActivities } from '@/data/mockActivities';
import { colors } from '@/theme/colors';
import { ActivityRecord, SPORT_TYPES, SportType } from '@/types/activity';
import { formatActivityDate, formatClockTime, formatDistanceKm, formatDuration, formatPace, formatSpeedKmh } from '@/utils/formatters';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';



type Filter = 'all' | SportType;

const FILTERS: Filter[] = ['all', ...SPORT_TYPES];

interface ActivityRowProps {
    activity: ActivityRecord;
    onPress: () => void;
}

function ActivityRow({ activity, onPress }: ActivityRowProps) {
    const meta = SPORT_META[activity.sportType];
    const { metrics } = activity;
    const paceOrSpeed =
        activity.sportType === 'cycling'
            ? formatSpeedKmh(metrics.averageSpeedMps)
            : formatPace(metrics.averagePaceSecPerKm);

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${meta.label} on ${formatActivityDate(activity.startedAt)}`}
            onPress={onPress}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        >
            <View style={styles.iconCircle}>
                <MaterialCommunityIcons name={meta.icon} size={26} color={colors.primary} />
            </View>

            <View style={styles.cardBody}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{meta.label}</Text>
                    <Text style={styles.cardDistance}>{formatDistanceKm(metrics.distanceMeters)}</Text>
                </View>
                <Text style={styles.cardDate}>
                    {formatActivityDate(activity.startedAt)} · {formatClockTime(activity.startedAt)}
                </Text>
                <View style={styles.cardFooter}>
                    <Text style={styles.cardStats}>
                        {formatDuration(metrics.elapsedDurationSec)} · {paceOrSpeed}
                    </Text>
                    <SyncBadge status={activity.syncStatus} />
                </View>
            </View>
        </Pressable>
    );
}

export default function HistoryScreen() {
    const router = useRouter();
    const [filter, setFilter] = useState<Filter>('all');

    const activities = useMemo(
        () =>
            mockActivities
                .filter((activity) => filter === 'all' || activity.sportType === filter)
                .sort((a, b) => b.startedAt - a.startedAt),
        [filter],
    );

    return (
        <View style={styles.container}>
            <View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filters}
                >
                    {FILTERS.map((item) => {
                        const selected = item === filter;
                        return (
                            <Pressable
                                key={item}
                                accessibilityRole="button"
                                accessibilityState={{ selected }}
                                onPress={() => setFilter(item)}
                                style={[styles.chip, selected && styles.chipSelected]}
                            >
                                <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
                                    {item === 'all' ? 'All' : SPORT_META[item].label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </ScrollView>
            </View>

            <Text>Aca historia</Text>

            <FlatList
                data={activities}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <ActivityRow
                        activity={item}
                        onPress={() => router.push({ pathname: '/activity/[id]', params: { id: item.id } })}
                    />
                )}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Text style={styles.emptyText}>No activities for this sport yet.</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    filters: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    chipSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    chipLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textMuted,
    },
    chipLabelSelected: {
        color: colors.white,
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 24,
        gap: 10,
    },
    card: {
        flexDirection: 'row',
        gap: 12,
        padding: 14,
        borderRadius: 16,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cardPressed: {
        opacity: 0.85,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardBody: {
        flex: 1,
        gap: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.text,
    },
    cardDistance: {
        fontSize: 17,
        fontWeight: '800',
        color: colors.text,
        fontVariant: ['tabular-nums'],
    },
    cardDate: {
        fontSize: 13,
        color: colors.textMuted,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    cardStats: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.text,
        fontVariant: ['tabular-nums'],
    },
    empty: {
        alignItems: 'center',
        paddingVertical: 48,
    },
    emptyText: {
        color: colors.textMuted,
        fontSize: 15,
    },
});