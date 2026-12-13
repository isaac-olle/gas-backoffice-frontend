import { ReactNode, useId } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  size?: 'default' | 'wide';
}

export function Modal({
  title,
  onClose,
  children,
  className = '',
  headerClassName = '',
  contentClassName = '',
  size = 'default',
}: ModalProps) {
  const titleId = useId();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-labelledby={titleId}
        className={`max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/50 ${size === 'wide' ? 'max-w-3xl' : 'max-w-lg'} ${className}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={`sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-5 py-3 ${headerClassName}`}>
          <h2 id={titleId} className="break-all text-lg font-semibold tracking-tight text-slate-100">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
            aria-label="Tancar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className={`p-5 ${contentClassName}`}>{children}</div>
      </div>
    </div>
  );
}

interface DetailRowProps {
  label: string;
  children: ReactNode;
}

export function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,7rem)_minmax(0,1fr)] items-baseline gap-3 border-b border-slate-800 py-2.5 last:border-0">
      <span className="text-xs leading-relaxed text-slate-400">{label}</span>
      <span className="break-words text-sm text-slate-200">{children}</span>
    </div>
  );
}
