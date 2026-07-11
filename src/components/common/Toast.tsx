import { useAppStore } from '../../store/appStore';
import './Toast.css';

export function Toast() {
  const toast = useAppStore((s) => s.toast);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (!toast) return null;

  return (
    <div className="toast animate-slide-up" role="status">
      <span className="toast__message">{toast.message}</span>
      {toast.action && (
        <button
          className="toast__action"
          onClick={() => { toast.action!.onClick(); dismissToast(); }}
        >
          {toast.action.label}
        </button>
      )}
      <button className="toast__close" onClick={dismissToast} aria-label="Dismiss">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.292 5.292a1 1 0 0 1 0 1.414l-5.586 5.586 5.586 5.586a1 1 0 1 1-1.414 1.414l-5.586-5.586-5.586 5.586a1 1 0 0 1-1.414-1.414l5.586-5.586L5.292 6.706a1 1 0 0 1 1.414-1.414l5.586 5.586 5.586-5.586a1 1 0 0 1 1.414 0z" />
        </svg>
      </button>
    </div>
  );
}
