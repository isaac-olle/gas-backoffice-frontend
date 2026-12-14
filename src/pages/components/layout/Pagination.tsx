import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ListPagination } from '../../hooks/useCursorList';

interface PaginationProps {
  label: string;
  pagination: ListPagination;
  className?: string;
  pageSize?: { value: number; onChange: (limit: number) => void };
}

export function Pagination({
  label,
  pagination,
  className = 'border-t border-slate-800 px-4 py-3 sm:px-5',
  pageSize,
}: PaginationProps) {
  const { page, total, pending, error, hasPage, hasPrevious, hasNext, previous, next, retry } = pagination;
  if (!hasPage && !error && !pageSize) return null;

  return (
    <nav aria-label={`${label} pagination`} aria-busy={pending} className={className}>
      {error && hasPage && <p role="alert" className="mb-3 text-sm text-red-400">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {(hasPage || pending) && (
          <p role="status" className="text-sm tabular-nums text-slate-400">
            {pending ? 'Loading…' : <>Page {page}{total !== null && <> · {total.toLocaleString()} total</>}</>}
          </p>
        )}
        {error && <button type="button" className="button-secondary" onClick={retry} disabled={pending}>Retry</button>}
        {pageSize && (
          <label className="flex items-center gap-2 text-sm text-slate-400">
            Rows per page
            <select
              className="form-field min-h-10"
              value={pageSize.value}
              onChange={(event) => pageSize.onChange(Number(event.target.value))}
            >
              {[10, 25, 50, 100].map((limit) => <option key={limit} value={limit}>{limit}</option>)}
            </select>
          </label>
        )}
        {(hasPrevious || hasNext || pageSize) && (
          <div className="ml-auto flex flex-wrap gap-2">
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
