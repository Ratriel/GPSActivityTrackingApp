/**
 * Domain types for GPS activity tracking.
 *
 * IMPORTANT: raw data (GpsSample) and derived data (ActivityMetrics) are kept
 * as separate types on purpose. Raw samples are the source of truth and must be
 * preserved and synchronized untouched; metrics can always be recomputed.
 */

export const SPORT_TYPES = ['running', 'walking', 'hiking', 'cycling'] as const;

export type SportType = (typeof SPORT_TYPES)[number];

export type SyncStatus = 'synced' | 'pending';

/** A single raw GPS sample, exactly as reported by the device. */
export interface GpsSample {
    latitude: number;
    longitude: number;
    /** Unix epoch in milliseconds. */
    timestamp: number;
    /** Meters above sea level. */
    altitude: number | null;
    /** Meters. */
    horizontalAccuracy: number | null;
    /** Meters. */
    verticalAccuracy: number | null;
    /** Meters per second. */
    speed: number | null;
    /** Degrees from true north, 0-359. */
    heading: number | null;
}

/** Metrics calculated locally from GPS samples. Never raw data. */
export interface ActivityMetrics {
    distanceMeters: number;
    /** Wall-clock time from start to finish, including pauses and stops. */
    elapsedDurationSec: number;
    /** Time actually spent moving. */
    movingDurationSec: number;
    /** Null when there is not enough movement to compute a pace. */
    averagePaceSecPerKm: number | null;
    averageSpeedMps: number;
    elevationGainMeters: number;
}

export interface ActivityRecord {
    id: string;
    sportType: SportType;
    /** Unix epoch in milliseconds. */
    startedAt: number;
    /** Unix epoch in milliseconds. */
    endedAt: number;
    metrics: ActivityMetrics;
    samples: GpsSample[];
    syncStatus: SyncStatus;
}