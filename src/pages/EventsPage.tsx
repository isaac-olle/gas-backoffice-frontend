import { useState } from 'react';
import { Activity, AlertCircle, Loader2 } from 'lucide-react';
import { GasEvent } from '../modules/events/domain/GasEvent';
import { useGasEvents } from './hooks/useGasEvents';
import { Pagination } from './components/layout/Pagination';
import { DetailRow, Modal } from './components/modals/Modal';
import { PageLayout } from './components/layout/PageLayout';

export function EventsPage() {
  const [pageSize, setPageSize] = useState(10);
  const { events, loading, error, pagination } = useGasEvents(pageSize);
  const [selectedEvent, setSelectedEvent] = useState<GasEvent | null>(null);

  return (
    <PageLayout title="Events" action={
      <Pagination label="Events" pagination={pagination} className="max-w-full" pageSize={{ value: pageSize, onChange: setPageSize }} />
    }>
    <section className="data-panel">
      {loading && (
        <div role="status" className="flex items-center justify-center py-10">
          <Loader2 aria-hidden="true" className="h-5 w-5 text-slate-400 motion-safe:animate-spin" />
          <span className="sr-only">Loading events…</span>
        </div>
      )}
      {!loading && error && (
        <div role="alert" className="flex items-center gap-2 px-5 py-6 text-sm text-red-400">
          <AlertCircle className="w-4 h-4" />{error}
        </div>
      )}
      {!loading && !error && events.length === 0 && (
        <p className="px-5 py-10 text-center text-sm text-slate-400">No events yet.</p>
      )}
      {!loading && !error && events.length > 0 && (
        <div className="divide-y divide-slate-800">
          {events.map((event) => (
            <button key={event.id} type="button" onClick={() => setSelectedEvent(event)}
              className="data-row grid gap-2 first:rounded-t-xl last:rounded-b-xl sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4">
              <div className="min-w-0 flex items-start gap-3">
                <Activity aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0 break-words">
                  <p className="text-sm font-medium text-slate-200">{event.type}</p>
                  <p className="mt-1 text-xs text-slate-400">{event.aggregateType} <span aria-hidden="true">·</span> <code>{event.aggregateId}</code></p>
                </div>
              </div>
              <time dateTime={event.occurredAt} className="pl-7 text-xs tabular-nums text-slate-400 sm:pl-0 sm:text-right">{new Date(event.occurredAt).toLocaleString()}</time>
            </button>
          ))}
        </div>
      )}
      {selectedEvent && (
        <Modal title={selectedEvent.type} onClose={() => setSelectedEvent(null)} size="wide">
          <DetailRow label="ID"><code className="text-xs">{selectedEvent.id}</code></DetailRow>
          <DetailRow label="Type">{selectedEvent.type}</DetailRow>
          <DetailRow label="Aggregate type">{selectedEvent.aggregateType}</DetailRow>
          <DetailRow label="Aggregate ID"><code className="text-xs">{selectedEvent.aggregateId}</code></DetailRow>
          <DetailRow label="Author ID"><code className="text-xs">{selectedEvent.authorId ?? '—'}</code></DetailRow>
          <DetailRow label="Author role">{selectedEvent.authorRole ?? '—'}</DetailRow>
          <DetailRow label="Occurred at">{new Date(selectedEvent.occurredAt).toLocaleString()}</DetailRow>
          <div className="mt-4">
            <h3 className="mb-2 text-xs font-medium text-slate-400">Payload</h3>
            <pre className="code-block"><code>{JSON.stringify(selectedEvent.payload ?? null, null, 2)}</code></pre>
          </div>
        </Modal>
      )}
    </section>
    </PageLayout>
  );
}
