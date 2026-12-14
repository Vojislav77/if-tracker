export type CountMode = 'up' | 'down';
export type ThemeMode = 'light' | 'dark';

export interface FastEntry {
  id: string;
  startTime: number;
  endTime: number;
  targetHours: number;
  status: 'completed' | 'cancelled';
  notes: string;
}

export interface WaterData {
  target: number;
  current: number;
  date: string;
}

export interface NotifFlags {
  start: boolean;
  middle: boolean;
  oneHour: boolean;
  complete: boolean;
}

export interface ToastItem {
  id: string;
  title: string;
  body: string;
  variant: 'info' | 'success';
}

export interface IFTrackerApi {
  isElectron: boolean;
  showNotification: (title: string, body: string) => Promise<boolean>;
  exportCsv: (
    csvContent: string,
    defaultName: string
  ) => Promise<{ saved: boolean; filePath?: string }>;
  setThemeBackground: (theme: ThemeMode) => Promise<void>;
}

declare global {
  interface Window {
    ifTrackerApi?: IFTrackerApi;
  }
}
