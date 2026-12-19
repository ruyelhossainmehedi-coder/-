import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastMessage } from '../types/portal';

interface ToastBannerProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export function ToastBanner({ toasts, onDismiss }: ToastBannerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.tone === 'success';
        const isError = toast.tone === 'error';

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm transition-all ${
              isSuccess
                ? 'border-[#15803D]/25 bg-white text-[#17211B]'
                : isError
                  ? 'border-[#DC2626]/25 bg-white text-[#7F1D1D]'
                  : 'border-[#E2E8E4] bg-white text-[#17211B]'
            }`}
          >
            <span className="mt-0.5 shrink-0">
              {isSuccess ? (
                <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              ) : isError ? (
                <AlertCircle className="h-4 w-4 text-[#DC2626]" />
              ) : (
                <Info className="h-4 w-4 text-[#526258]" />
              )}
            </span>
            <p className="flex-1 leading-snug">{toast.text}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="বার্তা বন্ধ করুন"
              className="shrink-0 rounded p-0.5 text-[#526258] transition-colors hover:bg-[#F6F8F6] hover:text-[#17211B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
