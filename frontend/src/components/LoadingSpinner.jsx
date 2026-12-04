import { AlertCircle } from 'lucide-react';

export const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600" />
    <p className="mt-3 text-sm font-medium text-slate-500">{message}</p>
  </div>
);

export const ErrorAlert = ({ message, onRetry }) => (
  <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 sm:flex-row sm:items-center">
    <div className="flex items-center gap-3">
      <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
      <p className="text-sm font-medium">{message}</p>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
      >
        Try Again
      </button>
    )}
  </div>
);
