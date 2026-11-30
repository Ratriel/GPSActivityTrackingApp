import { RouteMapView } from '@/components/map/RouteMapView';
import { MetricsGrid } from '@/components/tracking/MetricsGrid';
import { SportSelector } from '@/components/tracking/SportSelector';
import { TrackingControls, TrackingStatus } from '@/components/tracking/TrackingControls';
import { colors } from '@/theme/colors';
import { ActivityMetrics, GpsSample, SportType } from '@/types/activity';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';



/**
 * Record screen with a LOCAL SIMULATION of GPS recording (no expo-location yet).
 * Each second while recording, one fake GpsSample is produced.
 */

const BASE_POINT = { latitude: 40.4153, longitude: -3.6845, altitude: 660 };
const SIM_SPEED_MPS: Record<SportType, number> = {
    running: 2.8,
    walking: 1.4,
    hiking: 1.1,
    cycling: 6,
};
const METERS_PER_DEG_LAT = 111_320;
const SIM_ELEVATION_THRESHOLD_M = 0.15;

interface Session {
    samples: GpsSample[];
    elapsedSec: number;
    movingSec: number;
    distanceMeters: number;
    elevationGainMeters: number;
}

interface FinishedSummary {
    sportType: SportType;
    metrics: ActivityMetrics;
    samples: GpsSample[];
}

const EMPTY_SESSION: Session = {
    samples: [],
    elapsedSec: 0,
    movingSec: 0,
    distanceMeters: 0,
    elevationGainMeters: 0,
};

function createInitialSession(now: number): Session {
    return {
        ...EMPTY_SESSION,
        samples: [
            {
                latitude: BASE_POINT.latitude,
                longitude: BASE_POINT.longitude,
                timestamp: now,
                altitude: BASE_POINT.altitude,
                horizontalAccuracy: 5,
                verticalAccuracy: 4,
                speed: 0,
                heading: 0,
            },
        ],
    };
}

function tickRecording(prev: Session, sport: SportType, now: number): Session {
    const last = prev.samples[prev.samples.length - 1];
    if (!last) return prev;

    const speed = SIM_SPEED_MPS[sport] * (0.9 + Math.random() * 0.2);
    const heading = ((last.heading ?? 0) + 2 + (Math.random() - 0.5) * 16 + 360) % 360;
    const rad = (heading * Math.PI) / 180;
    const latitude = last.latitude + (speed * Math.cos(rad)) / METERS_PER_DEG_LAT;
    const longitude =
        last.longitude +
        (speed * Math.sin(rad)) / (METERS_PER_DEG_LAT * Math.cos((last.latitude * Math.PI) / 180));
    const previousAltitude = last.altitude ?? BASE_POINT.altitude;
    const altitude = previousAltitude + (Math.random() - 0.5) * 0.4;
    const altitudeDelta = altitude - previousAltitude;

    const sample: GpsSample = {
        latitude,
        longitude,
        timestamp: now,
        altitude,
        horizontalAccuracy: 5,
        verticalAccuracy: 4,
        speed,
        heading: Math.round(heading),
    };

    return {
        samples: [...prev.samples, sample],
        elapsedSec: prev.elapsedSec + 1,
        movingSec: prev.movingSec + 1,
        distanceMeters: prev.distanceMeters + speed,
        elevationGainMeters:
            prev.elevationGainMeters + (altitudeDelta > SIM_ELEVATION_THRESHOLD_M ? altitudeDelta : 0),
    };
}

function toMetrics(session: Session): ActivityMetrics {
    const km = session.distanceMeters / 1000;
    return {
        distanceMeters: session.distanceMeters,
        elapsedDurationSec: session.elapsedSec,
        movingDurationSec: session.movingSec,
        averagePaceSecPerKm: km > 0 && session.movingSec > 0 ? session.movingSec / km : null,
        averageSpeedMps: session.movingSec > 0 ? session.distanceMeters / session.movingSec : 0,
        elevationGainMeters: session.elevationGainMeters,
    };
}

const STATUS_LABEL: Record<TrackingStatus, string> = {
    idle: 'Ready',
    recording: 'Recording',
    paused: 'Paused',
};

const STATUS_COLOR: Record<TrackingStatus, string> = {
    idle: colors.textMuted,
    recording: colors.danger,
    paused: colors.warning,
};

export default function RecordScreen() {
    const [sport, setSport] = useState<SportType>('running');
    const [status, setStatus] = useState<TrackingStatus>('idle');
    const [session, setSession] = useState<Session>(EMPTY_SESSION);
    const [summary, setSummary] = useState<FinishedSummary | null>(null);

    // Keeps the latest session available inside Alert callbacks (avoids stale closures).
    const sessionRef = useRef<Session>(session);
    useEffect(() => {
        sessionRef.current = session;
    }, [session]);

    useEffect(() => {
        if (status === 'idle') return;

        const timer = setInterval(() => {
            setSession((prev) =>
                status === 'recording'
                    ? tickRecording(prev, sport, Date.now())
                    : { ...prev, elapsedSec: prev.elapsedSec + 1 },
            );
        }, 1000);

        return () => clearInterval(timer);
    }, [status, sport]);

    const handleStart = useCallback(() => {
        setSummary(null);
        setSession(createInitialSession(Date.now()));
        setStatus('recording');
    }, []);

    const handlePause = useCallback(() => setStatus('paused'), []);
    const handleResume = useCallback(() => setStatus('recording'), []);

    const handleFinish = useCallback(() => {
        Alert.alert('Finish activity?', 'Recording will stop. (Mock: the activity is not saved yet.)', [
            { text: 'Keep recording', style: 'cancel' },
            {
                text: 'Finish',
                style: 'destructive',
                onPress: () => {
                    const finished = sessionRef.current;
                    setSummary({ sportType: sport, metrics: toMetrics(finished), samples: finished.samples });
                    setSession(EMPTY_SESSION);
                    setStatus('idle');
                },
            },
        ]);
    }, [sport]);

    const showSummary = summary !== null && status === 'idle';

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <SportSelector selected={sport} onSelect={setSport} disabled={status !== 'idle'} />

                <View style={styles.statusRow}>
                    <View style={[styles.statusDot, { backgroundColor: STATUS_COLOR[status] }]} />
                    <Text style={styles.statusText}>{showSummary ? 'Finished' : STATUS_LABEL[status]}</Text>
                </View>

                {showSummary && summary ? (
                    <>
                        <Text style={styles.summaryTitle}>Activity summary</Text>
                        <Text style={styles.summaryHint}>Simulated session (mock). Not saved to History yet.</Text>
                        <RouteMapView samples={summary.samples} mode="summary" height={280} />
                        <MetricsGrid metrics={summary.metrics} />
                    </>
                ) : (
                    <>
                        <RouteMapView samples={session.samples} mode="live" height={280} />
                        <MetricsGrid metrics={toMetrics(session)} />
                    </>
                )}
            </ScrollView>

            <View style={styles.footer}>
                <TrackingControls
                    status={status}
                    onStart={handleStart}
                    onPause={handlePause}
                    onResume={handleResume}
                    onFinish={handleFinish}
                />
            </View>
        </View>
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
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.text,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    summaryTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.text,
    },
    summaryHint: {
        fontSize: 13,
        color: colors.textMuted,
        marginTop: -8,
    },
    footer: {
        padding: 16,
        paddingTop: 12,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
});