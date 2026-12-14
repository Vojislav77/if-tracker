import React from 'react';
import { Droplets, RotateCcw, Minus } from 'lucide-react';
import { WaterData } from '../types';

interface WaterCardProps {
  water: WaterData;
  onAddWater: (liters: number) => void;
  onUndoWater: () => void;
  onChangeTarget: (target: number) => void;
  onResetWater: () => void;
}

const QUICK_AMOUNTS = [
  { label: '+250 ml', value: 0.25 },
  { label: '+500 ml', value: 0.5 },
  { label: '+750 ml', value: 0.75 },
  { label: '+1 L', value: 1 },
];

export const WaterCard: React.FC<WaterCardProps> = ({
  water,
  onAddWater,
  onUndoWater,
  onChangeTarget,
  onResetWater,
}) => {
  const percent = Math.min(100, Math.round((water.current / Math.max(0.5, water.target)) * 100));
  const isComplete = water.current >= water.target;

  return (
    <section className="panel-card water-card" aria-label="Water intake">
      <div className="panel-header">
        <div className="panel-title-group">
          <Droplets size={18} className="icon-water" />
          <h2>Water intake</h2>
        </div>

        <div className="water-target-control">
          <label htmlFor="water-target-input" className="muted-label">
            Daily target
          </label>
          <input
            id="water-target-input"
            type="number"
            className="win-input compact-num tabular-nums"
            min={0.5}
            max={10}
            step={0.5}
            value={water.target}
            onChange={(e) => {
              const parsed = parseFloat(e.target.value);
              if (!Number.isNaN(parsed)) {
                onChangeTarget(Math.max(0.5, Math.min(10, parsed)));
              }
            }}
          />
          <span className="muted-label">L</span>
        </div>
      </div>

      <div className="water-readout-row">
        <div className="water-readout">
          <span className={`water-value tabular-nums ${isComplete ? 'complete' : ''}`}>
            {water.current.toFixed(2).replace(/\.00$/, '.0')} L
          </span>
          <span className="water-of tabular-nums">
            of {water.target.toFixed(1)} L today ({percent}%)
          </span>
        </div>

        <div className="water-mini-actions">
          {water.current > 0 && (
            <>
              <button
                type="button"
                className="subtle-btn"
                onClick={onUndoWater}
                title="Remove 250 ml"
              >
                <Minus size={14} />
                250 ml
              </button>
              <button
                type="button"
                className="subtle-btn"
                onClick={onResetWater}
                title="Reset today's water intake"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            </>
          )}
        </div>
      </div>

      <div className="progress-track">
        <div
          className={`progress-fill water ${isComplete ? 'complete' : ''}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="water-quick-bar">
        {QUICK_AMOUNTS.map((item) => (
          <button
            key={item.value}
            type="button"
            className="water-add-btn"
            onClick={() => onAddWater(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
};
