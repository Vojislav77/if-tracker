import React from 'react';
import { CountMode } from '../types';
import { formatTimer, getFastingStage } from '../utils/fasting';

interface TimerRingProps {
  isFasting: boolean;
  goalReached: boolean;
  elapsedMs: number;
  goalHours: number;
  countMode: CountMode;
}

export const TimerRing: React.FC<TimerRingProps> = ({
  isFasting,
  goalReached,
  elapsedMs,
  goalHours,
  countMode,
}) => {
  const goalMs = Math.max(1, goalHours) * 3600000;
  const progress = isFasting ? Math.min(1, Math.max(0, elapsedMs / goalMs)) : 0;
  const percent = Math.round(progress * 100);

  const size = 248;
  const stroke = 12;
  const center = size / 2;
  const radius = center - stroke - 10;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const displayTime = !isFasting
    ? countMode === 'down'
      ? formatTimer(goalMs)
      : '00:00:00'
    : countMode === 'up'
      ? formatTimer(goalReached ? goalMs : elapsedMs)
      : formatTimer(Math.max(0, goalMs - elapsedMs));

  const statusText = !isFasting
    ? 'Ready to fast'
    : goalReached
      ? 'Fast complete'
      : countMode === 'up'
        ? 'Fasting'
        : 'Time remaining';

  const statusClass = !isFasting
    ? 'ring-status ready'
    : goalReached
      ? 'ring-status complete'
      : 'ring-status fasting';

  const subText = !isFasting
    ? `${goalHours}h target window`
    : goalReached
      ? `${goalHours}h goal reached`
      : `${percent}% · ${getFastingStage(elapsedMs)}`;

  const tickStep = goalHours <= 12 ? 2 : goalHours <= 24 ? 4 : 6;
  const ticks: number[] = [];
  for (let h = 0; h < goalHours; h += tickStep) {
    ticks.push(h / goalHours);
  }

  return (
    <div className="timer-ring-wrap">
      <svg
        className="timer-ring-svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Fasting progress ${percent}%`}
      >
        <defs>
          <linearGradient id="fastingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-end)" />
          </linearGradient>
          <linearGradient id="completeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--success)" />
            <stop offset="100%" stopColor="var(--accent-end)" />
          </linearGradient>
        </defs>

        {/* Subtle outer hour tick marks */}
        {ticks.map((fraction, idx) => {
          const angle = fraction * 2 * Math.PI - Math.PI / 2;
          const r1 = radius + stroke / 2 + 4;
          const r2 = radius + stroke / 2 + 8;
          const x1 = center + r1 * Math.cos(angle);
          const y1 = center + r1 * Math.sin(angle);
          const x2 = center + r2 * Math.cos(angle);
          const y2 = center + r2 * Math.sin(angle);
          const reached = isFasting && progress >= fraction;
          return (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={reached ? (goalReached ? 'var(--success)' : 'var(--accent)') : 'var(--border-strong)'}
              strokeWidth={1.75}
              strokeLinecap="round"
              opacity={reached ? 0.85 : 0.55}
            />
          );
        })}

        {/* Track circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--bg-surface-hover)"
          strokeWidth={stroke}
        />

        {/* Progress arc */}
        <circle
          className="timer-ring-progress"
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={goalReached ? 'url(#completeGrad)' : 'url(#fastingGrad)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </svg>

      <div className="timer-ring-center">
        <span className={statusClass}>{statusText}</span>
        <div className="timer-digits tabular-nums">{displayTime}</div>
        <span className="timer-subtext">{subText}</span>
      </div>
    </div>
  );
};
