import { AlertCircle, X } from 'lucide-react';

export default function ErrorMessage({ message, details = [], onDismiss, className = '' }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`rounded-xl border border-rose-500/30 bg-rose-950/35 px-4 py-3.5 text-sm text-rose-200 flex items-start gap-3 ${className}`}
    >
      <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
      <div className="flex-1 space-y-1">
        <p className="font-medium text-rose-100">{message}</p>
        {details.length > 0 && (
          <ul className="list-disc list-inside text-xs text-rose-200/85 space-y-0.5">
            {details.map((item, idx) => (
              <li key={idx}>{item.message || item}</li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="text-rose-300/70 hover:text-rose-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
