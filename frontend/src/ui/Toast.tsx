import { Button } from './Button';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export interface ToastProps {
  message: string;
  tone?: ToastTone;
  onDismiss?: () => void;
}

const toneBorders: Record<ToastTone, string> = {
  info: 'var(--accent-primary)',
  success: 'var(--accent-success)',
  warning: 'var(--accent-warning)',
  danger: 'var(--accent-danger)',
};

export function Toast({ message, tone = 'info', onDismiss }: ToastProps) {
  return (
    <div
      role="status"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        padding: 'var(--space-2) var(--space-3)',
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-default)',
        borderLeft: `3px solid ${toneBorders[tone]}`,
        borderRadius: 'var(--radius-md)',
        color: 'var(--text-primary)',
        fontSize: 'var(--text-sm)',
      }}
    >
      <span>{message}</span>
      {onDismiss && (
        <Button variant="ghost" size="sm" onClick={onDismiss} aria-label="Dismiss notification">
          ✕
        </Button>
      )}
    </div>
  );
}
