/**
 * Pure formatting helpers. No side effects, no React, no map provider.
 */

const pad2 = (value: number): string => String(value).padStart(2, '0');

/** 5230 -> "5.23 km" */
export function formatDistanceKm(meters: number): string {
    const safe = Number.isFinite(meters) ? Math.max(0, meters) : 0;
    return `${(safe / 1000).toFixed(2)} km`;
}

/** 332 -> "5:32 /km". Null or invalid -> "--:-- /km" */
export function formatPace(secPerKm: number | null): string {
    if (secPerKm === null || !Number.isFinite(secPerKm) || secPerKm <= 0) {
        return '--:-- /km';
    }
    const total = Math.round(secPerKm);
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes}:${pad2(seconds)} /km`;
}

/** 6.5 m/s -> "23.4 km/h" */
export function formatSpeedKmh(metersPerSecond: number): string {
    const safe = Number.isFinite(metersPerSecond) ? Math.max(0, metersPerSecond) : 0;
    return `${(safe * 3.6).toFixed(1)} km/h`;
}

/** 3725 -> "01:02:05" */
export function formatDuration(totalSeconds: number): string {
    const total = Number.isFinite(totalSeconds) ? Math.max(0, Math.round(totalSeconds)) : 0;
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

/** 123.4 -> "123 m" */
export function formatElevation(meters: number): string {
    const safe = Number.isFinite(meters) ? Math.max(0, meters) : 0;
    return `${Math.round(safe)} m`;
}

/** Epoch ms -> "Sat, 28 Nov 2026" */
export function formatActivityDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

/** Epoch ms -> "07:30" */
export function formatClockTime(timestamp: number): string {
    return new Date(timestamp).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
    });
}