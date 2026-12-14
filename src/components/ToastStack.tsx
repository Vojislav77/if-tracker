import React from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import { ToastItem } from '../types';

interface ToastStackProps {
  toasts: ToastItem[];
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.variant}`}>
          <div className="toast-icon">
            {toast.variant === 'success' ? <CheckCircle2 size={18} /> : <Bell size={18} />}
          </div>
          <div className="toast-copy">
            <div className="toast-title">{toast.title}</div>
            <div className="toast-body">{toast.body}</div>
          </div>
        </div>
      ))}
    </div>
  );
};
