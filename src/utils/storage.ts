import { CountMode, FastEntry, NotifFlags, ThemeMode, WaterData } from '../types';

export const DEFAULT_NOTIF_FLAGS: NotifFlags = {
  start: false,
  middle: false,
  oneHour: false,
  complete: false,
};

export function safeParse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // ignore
  }
}

export function loadHistory(): FastEntry[] {
  const raw = safeParse<FastEntry[]>('ifHistory', []);
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => ({
    id: String(item.id ?? Date.now()),
    startTime: Number(item.startTime) || Date.now(),
    endTime: Number(item.endTime) || Date.now(),
    targetHours: Number(item.targetHours) || 16,
    status: item.status === 'completed' ? 'completed' : 'cancelled',
    notes: typeof item.notes === 'string' ? item.notes : '',
  }));
}

export function saveHistory(entries: FastEntry[]): void {
  try {
    localStorage.setItem('ifHistory', JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function loadWaterData(): WaterData {
  const today = new Date().toDateString();
  const data = safeParse<Partial<WaterData>>('waterData', {
    target: 2,
    current: 0,
    date: today,
  });
  const target =
    typeof data.target === 'number' && !Number.isNaN(data.target)
      ? Math.max(0.5, Math.min(10, data.target))
      : 2;

  if (data.date !== today) {
    const fresh: WaterData = { target, current: 0, date: today };
    saveWaterData(fresh);
    return fresh;
  }

  return {
    target,
    current:
      typeof data.current === 'number' && !Number.isNaN(data.current)
        ? Math.max(0, Math.min(10, data.current))
        : 0,
    date: today,
  };
}

export function saveWaterData(data: WaterData): void {
  try {
    localStorage.setItem('waterData', JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function loadNotifFlags(): NotifFlags {
  const flags = safeParse<Partial<NotifFlags>>('notifFlags', DEFAULT_NOTIF_FLAGS);
  return {
    start: Boolean(flags.start),
    middle: Boolean(flags.middle),
    oneHour: Boolean(flags.oneHour),
    complete: Boolean(flags.complete),
  };
}

export function saveNotifFlags(flags: NotifFlags): void {
  try {
    localStorage.setItem('notifFlags', JSON.stringify(flags));
  } catch {
    // ignore
  }
}

export function loadCountMode(): CountMode {
  try {
    const saved = localStorage.getItem('countMode');
    if (saved === 'down' || saved === 'up') return saved;
  } catch {
    // ignore
  }
  return 'up';
}

export function loadSoundEnabled(): boolean {
  try {
    const saved = localStorage.getItem('soundEnabled');
    if (saved === 'false') return false;
  } catch {
    // ignore
  }
  return true;
}
