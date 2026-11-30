import { useMemo, useState } from 'react';
import { type LayoutChangeEvent, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { colors } from '../../theme/colors';
import type { GpsSample } from '../../types/activity';

/**
 * SINGLE INTEGRATION POINT FOR MAPS.
 *
 * The rest of the app only knows this component and its props
 * (`samples`, `mode`). To integrate Apple MapKit on iOS (react-native-maps with
 * PROVIDER_DEFAULT), replace the internals of this file only:
 *   - <MapView> fitted to the samples' bounding box
 *   - <Polyline> with the samples' coordinates
 *   - <Marker> for start / end (summary) or current position (live)
 * Keep the props contract unchanged.
 */

export type RouteMapMode = 'live' | 'summary';

interface RouteMapViewProps {
    samples: GpsSample[];
    mode: RouteMapMode;
    height?: number;
    style?: StyleProp<ViewStyle>;
}

interface Point {
    x: number;
    y: number;
}

const PADDING = 28;
const MAX_RENDER_POINTS = 400;

/** Reduces the number of drawn points but always keeps the first and last one. */
function decimate(samples: GpsSample[]): GpsSample[] {
    if (samples.length <= MAX_RENDER_POINTS) return samples;
    const stride = Math.ceil(samples.length / MAX_RENDER_POINTS);
    const result: GpsSample[] = [];
    for (let i = 0; i < samples.length; i += stride) {
        result.push(samples[i]);
    }
    const last = samples[samples.length - 1];
    if (result[result.length - 1] !== last) result.push(last);
    return result;
}

/** Equirectangular projection fitted to the box, preserving aspect ratio. */
function projectSamples(samples: GpsSample[], width: number, height: number): Point[] {
    if (samples.length === 0 || width <= 0 || height <= 0) return [];

    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLon = Infinity;
    let maxLon = -Infinity;
    for (const s of samples) {
        if (s.latitude < minLat) minLat = s.latitude;
        if (s.latitude > maxLat) maxLat = s.latitude;
        if (s.longitude < minLon) minLon = s.longitude;
        if (s.longitude > maxLon) maxLon = s.longitude;
    }

    const lonScale = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
    const realSpanX = (maxLon - minLon) * lonScale;
    const realSpanY = maxLat - minLat;
    const spanX = Math.max(realSpanX, 1e-6);
    const spanY = Math.max(realSpanY, 1e-6);

    const availableW = width - 2 * PADDING;
    const availableH = height - 2 * PADDING;
    const scale = Math.min(availableW / spanX, availableH / spanY);
    const offsetX = PADDING + (availableW - realSpanX * scale) / 2;
    const offsetY = PADDING + (availableH - realSpanY * scale) / 2;

    return samples.map((s) => ({
        x: offsetX + (s.longitude - minLon) * lonScale * scale,
        y: offsetY + (maxLat - s.latitude) * scale,
    }));
}

export function RouteMapView({ samples, mode, height = 260, style }: RouteMapViewProps) {
    const [width, setWidth] = useState(0);

    const points = useMemo(
        () => projectSamples(decimate(samples), width, height),
        [samples, width, height],
    );

    const handleLayout = (event: LayoutChangeEvent): void => {
        setWidth(event.nativeEvent.layout.width);
    };

    const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const start = points[0];
    const end = points[points.length - 1];
    const isEmpty = samples.length === 0;

    return (
        <View style={[styles.container, { height }, style]} onLayout={handleLayout}>
            {width > 0 && (
                <Svg width={width} height={height}>
                    {[1, 2, 3].map((i) => (
                        <Line
                            key={`v${i}`}
                            x1={(width / 4) * i}
                            y1={0}
                            x2={(width / 4) * i}
                            y2={height}
                            stroke={colors.mapGrid}
                            strokeWidth={1}
                        />
                    ))}
                    {[1, 2].map((i) => (
                        <Line
                            key={`h${i}`}
                            x1={0}
                            y1={(height / 3) * i}
                            x2={width}
                            y2={(height / 3) * i}
                            stroke={colors.mapGrid}
                            strokeWidth={1}
                        />
                    ))}

                    {points.length > 1 && (
                        <Polyline
                            points={polylinePoints}
                            fill="none"
                            stroke={colors.primary}
                            strokeWidth={4}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                        />
                    )}

                    {start && (
                        <Circle cx={start.x} cy={start.y} r={7} fill={colors.success} stroke={colors.white} strokeWidth={2} />
                    )}

                    {mode === 'summary' && end && points.length > 1 && (
                        <Circle cx={end.x} cy={end.y} r={7} fill={colors.danger} stroke={colors.white} strokeWidth={2} />
                    )}

                    {mode === 'live' && end && (
                        <>
                            <Circle cx={end.x} cy={end.y} r={14} fill={colors.primary} opacity={0.25} />
                            <Circle cx={end.x} cy={end.y} r={7} fill={colors.primary} stroke={colors.white} strokeWidth={2} />
                        </>
                    )}
                </Svg>
            )}

            {isEmpty && (
                <View style={styles.emptyOverlay} pointerEvents="none">
                    <Text style={styles.emptyText}>
                        {mode === 'live' ? 'Waiting for GPS data…' : 'No GPS data for this activity'}
                    </Text>
                </View>
            )}

            <View style={styles.badge} pointerEvents="none">
                <Text style={styles.badgeText}>MAP PLACEHOLDER</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        backgroundColor: colors.mapBackground,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
    },
    emptyOverlay: {
        ...StyleSheet.absoluteFill,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: {
        color: colors.textMuted,
        fontSize: 14,
        fontWeight: '500',
    },
    badge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: 'rgba(255,255,255,0.85)',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.6,
        color: colors.textMuted,
    },
});