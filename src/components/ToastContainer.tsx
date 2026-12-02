import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useLms();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((t) => {
        const icon =
          t.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#397653] shrink-0" strokeWidth={1.75} />
          ) : t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#B84A43] shrink-0" strokeWidth={1.75} />
          ) : (
            <Info className="w-4 h-4 text-[#B87945] shrink-0" strokeWidth={1.75} />
          );

        return (
          <div
            key={t.id}
            className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] px-3.5 py-2.5 flex items-start justify-between gap-2.5 text-xs text-[#252821]"
          >
            <div className="flex items-start gap-2">
              {icon}
              <span>{t.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[#77796F] hover:text-[#252821]"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
