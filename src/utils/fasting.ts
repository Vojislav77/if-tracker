import { FastEntry } from '../types';

export interface ProtocolOption {
  value: string;
  label: string;
  hours?: number;
}

export const PROTOCOL_OPTIONS: ProtocolOption[] = [
  { value: '12', label: '12:12 · Beginner', hours: 12 },
  { value: '14', label: '14:10 · Moderate', hours: 14 },
  { value: '16', label: '16:8 · Popular', hours: 16 },
  { value: '18', label: '18:6 · Advanced', hours: 18 },
  { value: '20', label: '20:4 · Warrior', hours: 20 },
  { value: '23', label: '23:1 · OMAD', hours: 23 },
  { value: 'flex', label: 'FLEX · Custom hours' },
];

export function formatTimer(ms: number): string {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatDuration(ms: number): string {
  const totalMin = Math.floor(Math.max(0, ms) / 60000);
  const hours = Math.floor(totalMin / 60);
  const minutes = totalMin % 60;
  return `${hours}h ${minutes}m`;
}

export function formatClockTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatEntryDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getFastingStage(elapsedMs: number): string {
  const hours = elapsedMs / 3600000;
  if (hours < 4) return 'Digesting';
  if (hours < 12) return 'Glucose steady';
  if (hours < 16) return 'Fat burning';
  if (hours < 24) return 'Ketosis';
  return 'Autophagy';
}

export function buildHistoryCsv(entries: FastEntry[]): string {
  const header = 'Date,Target Hours,Duration,Status,Notes';
  const rows = entries.map((entry) => {
    const dateStr = new Date(entry.startTime).toLocaleString().replace(/"/g, '""');
    const duration = formatDuration(entry.endTime - entry.startTime);
    const notes = (entry.notes || '').replace(/"/g, '""');
    return `"${dateStr}",${entry.targetHours},"${duration}",${entry.status},"${notes}"`;
  });
  return [header, ...rows].join('\n');
}
