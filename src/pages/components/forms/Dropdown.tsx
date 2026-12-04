import { KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface DropdownProps<T extends string> {
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  labelledBy?: string;
  className?: string;
}

export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  placeholder,
  labelledBy,
  className = 'mt-1',
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const valueId = useId();
  const listId = useId();
  const selectedIndex = options.findIndex((option) => option.value === value);
  const expanded = open && options.length > 0;

  useEffect(() => {
    if (!expanded) return;

    listRef.current?.querySelectorAll('button')[Math.max(selectedIndex, 0)]?.focus();
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [expanded, selectedIndex]);

  const closeAndFocusTrigger = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeAndFocusTrigger();
      return;
    }

    const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
    const currentIndex = buttons.indexOf(event.target as HTMLButtonElement);
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowDown': nextIndex = Math.min(currentIndex + 1, buttons.length - 1); break;
      case 'ArrowUp': nextIndex = Math.max(currentIndex - 1, 0); break;
      case 'Home': nextIndex = 0; break;
      case 'End': nextIndex = buttons.length - 1; break;
      default: return;
    }

    event.preventDefault();
    buttons[nextIndex]?.focus();
  };

  return (
    <div
      ref={containerRef}
      className={`relative min-w-0 ${className}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={options.length === 0}
        aria-labelledby={labelledBy ? `${labelledBy} ${valueId}` : undefined}
        aria-haspopup="listbox"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        onClick={() => setOpen((isOpen) => !isOpen)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-xl border bg-slate-900 px-4 py-2 text-left text-sm font-medium text-slate-200 shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:opacity-60 ${expanded ? 'border-red-500/60' : 'border-slate-700 enabled:hover:border-slate-500 enabled:hover:bg-slate-800'}`}
      >
        <span id={valueId} className="truncate">{options[selectedIndex]?.label ?? placeholder ?? value}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-slate-400 motion-safe:transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>
      {expanded && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-labelledby={labelledBy ?? valueId}
          onKeyDown={handleListKeyDown}
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-xl shadow-black/30 motion-safe:animate-[dropdown-open_140ms_ease-out]"
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={index === selectedIndex}
              onClick={() => {
                onChange(option.value);
                closeAndFocusTrigger();
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-red-400 ${index === selectedIndex ? 'bg-red-500/10 font-medium text-red-200' : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'}`}
            >
              <span className="min-w-0 break-words">{option.label}</span>
              {index === selectedIndex && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-red-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
