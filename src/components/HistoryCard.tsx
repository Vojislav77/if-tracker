import React from 'react';
import { CalendarClock, Download, Trash2 } from 'lucide-react';
import { FastEntry } from '../types';
import { formatDuration, formatEntryDate } from '../utils/fasting';

interface HistoryCardProps {
  history: FastEntry[];
  onUpdateNote: (id: string, note: string) => void;
  onDeleteEntry: (id: string) => void;
  onExportCsv: () => void;
  onClearHistory: () => void;
}

export const HistoryCard: React.FC<HistoryCardProps> = ({
  history,
  onUpdateNote,
  onDeleteEntry,
  onExportCsv,
  onClearHistory,
}) => {
  const weekCutoff = Date.now() - 7 * 24 * 3600000;
  const weekEntries = history.filter((h) => h.startTime >= weekCutoff);
  const totalFasts = weekEntries.length;
  const totalHours = weekEntries.reduce((sum, h) => sum + Math.max(0, h.endTime - h.startTime) / 3600000, 0);
  const avgHours = totalFasts > 0 ? totalHours / totalFasts : 0;
  const completedCount = weekEntries.filter((h) => h.status === 'completed').length;
  const completionRate = totalFasts > 0 ? Math.round((completedCount / totalFasts) * 100) : 0;

  return (
    <section className="panel-card history-card" aria-label="Fasting history and weekly summary">
      <div className="panel-header">
        <div className="panel-title-group">
          <CalendarClock size={18} className="icon-accent" />
          <h2>Fasting history</h2>
        </div>

        <div className="panel-actions">
          <button
            type="button"
            className="subtle-btn"
            onClick={onExportCsv}
            disabled={history.length === 0}
            title="Export history to CSV"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            type="button"
            className="subtle-btn danger-hover"
            onClick={onClearHistory}
            disabled={history.length === 0}
            title="Clear all fasting history"
          >
            <Trash2 size={14} />
            Clear
          </button>
        </div>
      </div>

      <div className="stats-strip" aria-label="Last 7 days summary">
        <div className="stat-cell">
          <span className="stat-value tabular-nums">{totalFasts}</span>
          <span className="stat-label">7-day fasts</span>
        </div>
        <div className="stat-cell">
          <span className="stat-value tabular-nums">{totalHours.toFixed(1)}h</span>
          <span className="stat-label">Total fasted</span>
        </div>
        <div className="stat-cell">
          <span className="stat-value tabular-nums">{avgHours.toFixed(1)}h</span>
          <span className="stat-label">Average</span>
        </div>
        <div className="stat-cell">
          <span className="stat-value tabular-nums">{completionRate}%</span>
          <span className="stat-label">Completed</span>
        </div>
      </div>

      <div className="history-list">
        {history.length === 0 ? (
          <div className="empty-state">
            Complete your first fast to view your log and 7-day trends here.
          </div>
        ) : (
          history.map((entry) => {
            const isCompleted = entry.status === 'completed';
            const durationMs = Math.max(0, entry.endTime - entry.startTime);
            return (
              <div key={entry.id} className="history-row">
                <div className="history-row-main">
                  <div className="history-row-top">
                    <span className="history-duration tabular-nums">
                      {formatDuration(durationMs)}
                    </span>
                    <span className="history-goal tabular-nums">
                      / {entry.targetHours}h goal
                    </span>
                    <span className={`status-pill ${isCompleted ? 'completed' : 'ended'}`}>
                      {isCompleted ? 'Completed' : 'Ended early'}
                    </span>
                    <span className="history-date">{formatEntryDate(entry.startTime)}</span>
                  </div>

                  <input
                    type="text"
                    className="note-input"
                    defaultValue={entry.notes}
                    placeholder="Add a note about energy, mood, or meals..."
                    aria-label="Fasting note"
                    onBlur={(e) => {
                      if (e.target.value !== entry.notes) {
                        onUpdateNote(entry.id, e.target.value);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        (e.target as HTMLInputElement).blur();
                      }
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="icon-ghost-btn"
                  onClick={() => onDeleteEntry(entry.id)}
                  title="Delete entry"
                  aria-label="Delete fasting entry"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
