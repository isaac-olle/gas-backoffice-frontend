import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ListPagination } from '../../hooks/useCursorList';

export function Pagination({ label, pagination }: { label: string; pagination: ListPagination }) {
  const { page, total, pending, error, hasPage, hasPrevious, hasNext, previous, next, retry } = pagination;
  if (!hasPage && !error) return null;

  return (
    <nav aria-label={`${label} pagination`} aria-busy={pending} className="border-t border-slate-800 px-4 py-3 sm:px-5">
      {error && hasPage && <p role="alert" className="mb-3 text-sm text-red-400">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {hasPage && (
          <p role="status" className="text-sm tabular-nums text-slate-400">
            {pending ? 'Loading…' : <>Page {page}{total !== null && <> · {total.toLocaleString()} total</>}</>}
          </p>
        )}
        {error && <button type="button" className="button-secondary" onClick={retry} disabled={pending}>Retry</button>}
        {(hasPrevious || hasNext) && (
          <div className="ml-auto flex gap-2">
            <button type="button" className="button-secondary" onClick={previous} disabled={pending || !hasPrevious}>
              <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Previous
            </button>
            <button type="button" className="button-secondary" onClick={next} disabled={pending || !hasNext}>
              Next <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
