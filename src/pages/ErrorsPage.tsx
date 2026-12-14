import { useState } from 'react';
import { Loader2, AlertCircle, AlertTriangle } from 'lucide-react';
import { useGasErrors } from './hooks/useGasErrors';
import { Pagination } from './components/layout/Pagination';
import { GasError } from '../modules/errors/domain/GasError';
import { Modal, DetailRow } from './components/modals/Modal';
import { PageLayout } from './components/layout/PageLayout';

export function ErrorsPage() {
  const [pageSize, setPageSize] = useState(10);
  const { errors, loading, error, pagination } = useGasErrors(pageSize);
  const [selectedError, setSelectedError] = useState<GasError | null>(null);

  return (
    <PageLayout title="Errors" action={
      <Pagination label="Errors" pagination={pagination} className="max-w-full" pageSize={{ value: pageSize, onChange: setPageSize }} />
    }>
    <section className="data-panel">
      {loading && (
        <div role="status" className="flex items-center justify-center py-10">
          <Loader2 aria-hidden="true" className="h-5 w-5 text-slate-400 motion-safe:animate-spin" />
          <span className="sr-only">Loading errors…</span>
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="flex items-center gap-2 px-5 py-6 text-sm text-red-400">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {!loading && !error && errors.length === 0 && (
        <p className="px-5 py-10 text-center text-sm text-slate-400">No errors recorded.</p>
      )}

      {!loading && !error && errors.length > 0 && (
        <div className="divide-y divide-slate-800">
          {errors.map((gasError) => (
            <button
              key={gasError.id}
              type="button"
              onClick={() => setSelectedError(gasError)}
              className="data-row grid gap-2 first:rounded-t-xl last:rounded-b-xl sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4"
            >
              <div className="min-w-0 flex items-start gap-3">
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <div className="min-w-0 break-words">
                  <p className="text-sm font-medium text-slate-200">{gasError.description}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <code className="max-w-full rounded bg-red-500/10 px-1.5 py-0.5 text-[11px] text-red-300">
                      {gasError.code}
                    </code>
                    <span className="text-xs text-slate-400">{gasError.type}</span>
                  </div>
                </div>
              </div>
              <time dateTime={gasError.occurredAt} className="pl-7 text-xs tabular-nums text-slate-400 sm:pl-0 sm:text-right">
                {new Date(gasError.occurredAt).toLocaleString()}
              </time>
            </button>
          ))}
        </div>
      )}

      {selectedError && (
        <Modal title={selectedError.code} onClose={() => setSelectedError(null)} size="wide">
          <DetailRow label="ID"><code className="text-xs">{selectedError.id}</code></DetailRow>
          <DetailRow label="Type">{selectedError.type}</DetailRow>
          <DetailRow label="Description">{selectedError.description}</DetailRow>
          <DetailRow label="Request ID"><code className="text-xs">{selectedError.requestId}</code></DetailRow>
          <DetailRow label="Occurred at">
            {new Date(selectedError.occurredAt).toLocaleString()}
          </DetailRow>
          <DetailRow label="Cause">
            {selectedError.cause.length > 0 ? selectedError.cause.join('; ') : '—'}
          </DetailRow>
          {selectedError.stackTrace && (
            <div className="mt-4">
              <h3 className="mb-2 text-xs font-medium text-slate-400">Stack trace</h3>
              <pre className="code-block"><code>{selectedError.stackTrace.origin}{'\n'}Line {selectedError.stackTrace.line}</code></pre>
            </div>
          )}
          {selectedError.details !== null && selectedError.details !== undefined && (
            <div className="mt-4">
              <h3 className="mb-2 text-xs font-medium text-slate-400">Details</h3>
              <pre className="code-block"><code>{JSON.stringify(selectedError.details, null, 2)}</code></pre>
            </div>
          )}
        </Modal>
      )}
    </section>
    </PageLayout>
  );
}
