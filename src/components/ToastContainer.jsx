import React from 'react';
import { useToast } from '../context/ShopContext';
import { CheckCircle, Info, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed top-4 inset-x-4 sm:top-auto sm:bottom-6 sm:left-6 sm:right-auto sm:w-full sm:max-w-md z-50 flex flex-col gap-2.5 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-forest-950/95 text-beige-100 border border-moss-700/80 rounded-xl p-4 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 animate-slideUp"
        >
          <div className="flex items-center gap-3 min-w-0">
            {toast.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-moss-400 shrink-0" />
            ) : (
              <Info className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            <span className="text-sm font-medium break-words">{toast.message}</span>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-forest-400 hover:text-beige-100 p-1 rounded-lg transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
