import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import { ToastItem } from '../types/course';

interface ToastBannerProps {
  toast: ToastItem | null;
}

export function ToastBanner({ toast }: ToastBannerProps) {
  if (!toast) return null;

  const icon =
    toast.tone === 'badge' ? (
      <Award className="w-4 h-4 text-[#D97706] shrink-0" />
    ) : toast.tone === 'xp' ? (
      <Sparkles className="w-4 h-4 text-[#0284C7] shrink-0" />
    ) : (
      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
    );

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-toast-pop pointer-events-none"
    >
      <div className="flex items-center gap-3 px-4 py-2.5 bg-[#0F172A] text-white rounded-xl shadow-lg border border-white/10">
        {icon}
        <div className="flex items-center gap-2 text-sm whitespace-nowrap">
          <span className="font-semibold">{toast.title}</span>
          {toast.subtitle && (
            <>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="text-slate-300">{toast.subtitle}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
