const MIN_DURATION = 1;
const MAX_DURATION = 180;

export const FOCUS_PRESET_DURATIONS = [15, 25, 45, 60] as const;

export function clampFocusDuration(minutes: number): number {
  return Math.min(MAX_DURATION, Math.max(MIN_DURATION, Math.round(minutes)));
}

export function parseCustomDuration(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return clampFocusDuration(parsed);
}

export function formatCountdown(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatDurationLabel(minutes: number): string {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    if (remainder === 0) return `${hours} hr`;
    return `${hours} hr, ${remainder} min`;
  }

  return `${minutes} min`;
}

export function formatEndTime(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function formatRemainingShort(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  return `${totalSeconds}s`;
}

export const FOCUS_BREAK_OPTIONS = [0, 5, 10, 15] as const;

export function formatBreakLabel(minutes: number): string {
  if (minutes <= 0) return 'Off';
  return `${minutes} min break`;
}

export function isPresetDuration(minutes: number): boolean {
  return FOCUS_PRESET_DURATIONS.includes(minutes as (typeof FOCUS_PRESET_DURATIONS)[number]);
}
