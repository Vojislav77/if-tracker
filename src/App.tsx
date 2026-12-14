import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Play, Square, Check, Sun, Volume2, VolumeX } from 'lucide-react';
import { CountMode, FastEntry, NotifFlags, ThemeMode, ToastItem, WaterData } from './types';
import {
  DEFAULT_NOTIF_FLAGS,
  loadCountMode,
  loadHistory,
  loadNotifFlags,
  loadSoundEnabled,
  loadTheme,
  loadWaterData,
  saveHistory,
  saveNotifFlags,
  saveTheme,
  saveWaterData,
} from './utils/storage';
import {
  buildHistoryCsv,
  formatClockTime,
  PROTOCOL_OPTIONS,
} from './utils/fasting';
import { playChime } from './utils/sound';
import { TimerRing } from './components/TimerRing';
import { WaterCard } from './components/WaterCard';
import { HistoryCard } from './components/HistoryCard';
import { ToastStack } from './components/ToastStack';

function parseStoredGoal(): { selectedGoal: string; flexHours: number } {
  try {
    const savedGoal = localStorage.getItem('selectedGoal') || '16';
    const savedFlex = parseInt(localStorage.getItem('flexHours') || '24', 10);
    const validFlex = Number.isNaN(savedFlex) ? 24 : Math.max(1, Math.min(72, savedFlex));
    return { selectedGoal: savedGoal, flexHours: validFlex };
  } catch {
    return { selectedGoal: '16', flexHours: 24 };
  }
}

function parseStoredStartTime(): number | null {
  try {
    const raw = localStorage.getItem('fastStart');
    if (!raw) return null;
    const parsed = parseInt(raw, 10);
    return Number.isNaN(parsed) ? null : parsed;
  } catch {
    return null;
  }
}

export const App: React.FC = () => {
  const initialGoal = useMemo(() => parseStoredGoal(), []);
  const initialStart = useMemo(() => parseStoredStartTime(), []);

  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());
  const [countMode, setCountMode] = useState<CountMode>(() => loadCountMode());

  const [selectedGoal, setSelectedGoal] = useState<string>(initialGoal.selectedGoal);
  const [flexHours, setFlexHours] = useState<number>(initialGoal.flexHours);

  const [startTime, setStartTime] = useState<number | null>(initialStart);
  const [now, setNow] = useState<number>(() => Date.now());
  const [water, setWater] = useState<WaterData>(() => loadWaterData());
  const [history, setHistory] = useState<FastEntry[]>(() => loadHistory());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notifFlagsRef = useRef<NotifFlags>(loadNotifFlags());
  const fastLoggedRef = useRef<boolean>(Boolean(localStorage.getItem('fastLogged')));

  const goalHours = useMemo(() => {
    if (selectedGoal === 'flex') {
      return Math.max(1, Math.min(72, flexHours || 16));
    }
    const parsed = parseInt(selectedGoal, 10);
    return Number.isNaN(parsed) || parsed < 1 ? 16 : parsed;
  }, [selectedGoal, flexHours]);

  const isFasting = startTime !== null;
  const elapsedMs = isFasting ? Math.max(0, now - startTime) : 0;
  const goalMs = goalHours * 3600000;
  const goalReached = isFasting && elapsedMs >= goalMs;

  const pushToast = useCallback((title: string, body: string, variant: 'info' | 'success' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, body, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const triggerAlert = useCallback(
    (title: string, body: string, chime: 'start' | 'mid' | 'hour' | 'complete') => {
      pushToast(title, body, chime === 'complete' ? 'success' : 'info');

      if (soundEnabled) {
        playChime(chime);
      }

      if ('vibrate' in navigator) {
        try {
          navigator.vibrate(chime === 'complete' ? [180, 90, 180] : [90, 45, 90]);
        } catch {
          // ignore
        }
      }

      if (window.ifTrackerApi?.isElectron) {
        window.ifTrackerApi.showNotification(title, body).catch(() => {});
      } else if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(title, { body, icon: './icon-128.png' });
        } catch {
          // ignore
        }
      }
    },
    [pushToast, soundEnabled]
  );

  // Sync theme attribute and Electron background
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    saveTheme(theme);
    window.ifTrackerApi?.setThemeBackground(theme).catch(() => {});
  }, [theme]);

  // Persist sound preference
  useEffect(() => {
    try {
      localStorage.setItem('soundEnabled', String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  // Midnight water reset check every minute
  useEffect(() => {
    const checkDay = () => {
      const today = new Date().toDateString();
      setWater((prev) => {
        if (prev.date !== today) {
          const reset: WaterData = { target: prev.target, current: 0, date: today };
          saveWaterData(reset);
          return reset;
        }
        return prev;
      });
    };
    const id = window.setInterval(checkDay, 60000);
    return () => window.clearInterval(id);
  }, []);

  // Main 1-second fasting timer loop & milestone notifications
  useEffect(() => {
    if (!isFasting || startTime === null) return;

    const evaluateTick = () => {
      const currentNow = Date.now();
      setNow(currentNow);
      const elapsed = Math.max(0, currentNow - startTime);
      const targetMs = goalHours * 3600000;
      const flags = notifFlagsRef.current;
      let changed = false;

      if (!flags.middle && elapsed >= targetMs / 2 && elapsed < targetMs) {
        triggerAlert('Halfway there', `You have completed 50% of your ${goalHours}h fast.`, 'mid');
        flags.middle = true;
        changed = true;
      }

      if (targetMs > 3600000 && !flags.oneHour && elapsed >= targetMs - 3600000 && elapsed < targetMs) {
        triggerAlert('One hour remaining', 'Final stretch of your fasting window.', 'hour');
        flags.oneHour = true;
        changed = true;
      }

      if (elapsed >= targetMs) {
        if (!flags.complete) {
          triggerAlert('Fast complete', `You reached your ${goalHours}h fasting goal.`, 'complete');
          flags.complete = true;
          changed = true;
        }
        if (!fastLoggedRef.current) {
          const entry: FastEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            startTime,
            endTime: startTime + targetMs,
            targetHours: goalHours,
            status: 'completed',
            notes: '',
          };
          setHistory((prev) => {
            const next = [entry, ...prev];
            saveHistory(next);
            return next;
          });
          fastLoggedRef.current = true;
          try {
            localStorage.setItem('fastLogged', '1');
          } catch {
            // ignore
          }
        }
      }

      if (changed) {
        saveNotifFlags(flags);
      }
    };

    evaluateTick();
    const id = window.setInterval(evaluateTick, 1000);
    return () => window.clearInterval(id);
  }, [isFasting, startTime, goalHours, triggerAlert]);

  const handleGoalSelect = (value: string) => {
    setSelectedGoal(value);
    try {
      localStorage.setItem('selectedGoal', value);
    } catch {
      // ignore
    }
  };

  const handleFlexHoursChange = (val: number) => {
    const clamped = Math.max(1, Math.min(72, val));
    setFlexHours(clamped);
    try {
      localStorage.setItem('flexHours', String(clamped));
    } catch {
      // ignore
    }
  };

  const handleModeChange = (mode: CountMode) => {
    setCountMode(mode);
    try {
      localStorage.setItem('countMode', mode);
    } catch {
      // ignore
    }
  };

  const handleToggleFast = () => {
    if (isFasting && startTime !== null) {
      const endTime = Date.now();
      if (!fastLoggedRef.current) {
        const entry: FastEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          startTime,
          endTime,
          targetHours: goalHours,
          status: endTime - startTime >= goalMs ? 'completed' : 'cancelled',
          notes: '',
        };
        setHistory((prev) => {
          const next = [entry, ...prev];
          saveHistory(next);
          return next;
        });
      }

      setStartTime(null);
      fastLoggedRef.current = false;
      notifFlagsRef.current = { ...DEFAULT_NOTIF_FLAGS };
      saveNotifFlags(notifFlagsRef.current);
      try {
        localStorage.removeItem('fastStart');
        localStorage.removeItem('fastLogged');
      } catch {
        // ignore
      }
      pushToast(
        goalReached ? 'Fast logged' : 'Fast ended',
        goalReached
          ? `Your ${goalHours}h fast has been saved to history.`
          : 'Session saved to fasting history.',
        goalReached ? 'success' : 'info'
      );
    } else {
      if (!window.ifTrackerApi?.isElectron && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }

      const startedAt = Date.now();
      setStartTime(startedAt);
      setNow(startedAt);
      fastLoggedRef.current = false;
      notifFlagsRef.current = {
        start: true,
        middle: false,
        oneHour: false,
        complete: false,
      };
      saveNotifFlags(notifFlagsRef.current);
      try {
        localStorage.setItem('fastStart', String(startedAt));
        localStorage.removeItem('fastLogged');
      } catch {
        // ignore
      }
      triggerAlert('Fast started', `Tracking a ${goalHours}h fasting window.`, 'start');
    }
  };

  const handleAddWater = (liters: number) => {
    setWater((prev) => {
      const nextCurrent = Math.min(10, Math.round((prev.current + liters) * 100) / 100);
      const next = { ...prev, current: nextCurrent };
      saveWaterData(next);
      return next;
    });
  };

  const handleUndoWater = () => {
    setWater((prev) => {
      const nextCurrent = Math.max(0, Math.round((prev.current - 0.25) * 100) / 100);
      const next = { ...prev, current: nextCurrent };
      saveWaterData(next);
      return next;
    });
  };

  const handleChangeWaterTarget = (target: number) => {
    setWater((prev) => {
      const next = { ...prev, target };
      saveWaterData(next);
      return next;
    });
  };

  const handleResetWater = () => {
    if (!window.confirm('Reset today’s water intake to 0 L?')) return;
    setWater((prev) => {
      const next = { ...prev, current: 0 };
      saveWaterData(next);
      return next;
    });
  };

  const handleUpdateNote = (id: string, notes: string) => {
    setHistory((prev) => {
      const next = prev.map((entry) => (entry.id === id ? { ...entry, notes } : entry));
      saveHistory(next);
      return next;
    });
  };

  const handleDeleteEntry = (id: string) => {
    if (!window.confirm('Delete this fasting entry?')) return;
    setHistory((prev) => {
      const next = prev.filter((entry) => entry.id !== id);
      saveHistory(next);
      return next;
    });
  };

  const handleClearHistory = () => {
    if (history.length === 0) return;
    if (!window.confirm('Clear all fasting history? This cannot be undone.')) return;
    setHistory([]);
    saveHistory([]);
  };

  const handleExportCsv = async () => {
    if (history.length === 0) return;
    const csv = buildHistoryCsv(history);
    const filename = `if-tracker-history-${new Date().toISOString().slice(0, 10)}.csv`;

    if (window.ifTrackerApi?.isElectron) {
      const res = await window.ifTrackerApi.exportCsv(csv, filename);
      if (res.saved) {
        pushToast('Export complete', 'Fasting history saved as CSV.', 'success');
      }
      return;
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    pushToast('Export complete', `Downloaded ${filename}.`, 'success');
  };

  return (
    <div className="app-shell">
      <header className="title-bar">
        <div className="brand-group">
          <img src="./icon-64.png" alt="" className="brand-icon" width={26} height={26} />
          <h1>IF Tracker</h1>
        </div>

        <div className="toolbar-actions">
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => setSoundEnabled((prev) => !prev)}
            title={soundEnabled ? 'Mute milestone chimes' : 'Enable milestone chimes'}
            aria-label={soundEnabled ? 'Mute milestone chimes' : 'Enable milestone chimes'}
          >
            {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>

          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      <main className="workspace">
        <section className="panel-card timer-card" aria-label="Fasting timer">
          <TimerRing
            isFasting={isFasting}
            goalReached={goalReached}
            elapsedMs={elapsedMs}
            goalHours={goalHours}
            countMode={countMode}
          />

          <div className="window-strip">
            <div className="window-cell">
              <span className="window-label">Started</span>
              <span className="window-time tabular-nums">
                {startTime ? formatClockTime(startTime) : '--:--'}
              </span>
            </div>
            <div className="window-divider" />
            <div className="window-cell">
              <span className="window-label">Target end</span>
              <span className="window-time tabular-nums">
                {startTime ? formatClockTime(startTime + goalMs) : '--:--'}
              </span>
            </div>
          </div>

          <div className="timer-controls">
            <div className="control-field">
              <label htmlFor="protocol-select" className="field-label">
                Fasting protocol
              </label>
              <select
                id="protocol-select"
                className="win-select"
                value={selectedGoal}
                disabled={isFasting && selectedGoal !== 'flex'}
                onChange={(e) => handleGoalSelect(e.target.value)}
              >
                {PROTOCOL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {selectedGoal === 'flex' && (
              <div className="control-field">
                <label htmlFor="flex-hours-input" className="field-label">
                  Custom duration (1–72 hours)
                </label>
                <input
                  id="flex-hours-input"
                  type="number"
                  className="win-input tabular-nums"
                  min={1}
                  max={72}
                  value={flexHours}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) handleFlexHoursChange(parsed);
                  }}
                />
              </div>
            )}

            <div className="segmented-control" role="group" aria-label="Timer display mode">
              <button
                type="button"
                className={`segmented-btn ${countMode === 'up' ? 'active' : ''}`}
                onClick={() => handleModeChange('up')}
              >
                Count up
              </button>
              <button
                type="button"
                className={`segmented-btn ${countMode === 'down' ? 'active' : ''}`}
                onClick={() => handleModeChange('down')}
              >
                Count down
              </button>
            </div>

            <button
              type="button"
              className={`primary-cta ${isFasting ? (goalReached ? 'complete' : 'end') : 'start'}`}
              onClick={handleToggleFast}
            >
              {isFasting ? (
                goalReached ? (
                  <>
                    <Check size={18} />
                    Finish &amp; reset timer
                  </>
                ) : (
                  <>
                    <Square size={16} />
                    End fast
                  </>
                )
              ) : (
                <>
                  <Play size={16} />
                  Start fast
                </>
              )}
            </button>
          </div>
        </section>

        <div className="right-column">
          <WaterCard
            water={water}
            onAddWater={handleAddWater}
            onUndoWater={handleUndoWater}
            onChangeTarget={handleChangeWaterTarget}
            onResetWater={handleResetWater}
          />

          <HistoryCard
            history={history}
            onUpdateNote={handleUpdateNote}
            onDeleteEntry={handleDeleteEntry}
            onExportCsv={handleExportCsv}
            onClearHistory={handleClearHistory}
          />
        </div>
      </main>

      <ToastStack toasts={toasts} />
    </div>
  );
};

export default App;
