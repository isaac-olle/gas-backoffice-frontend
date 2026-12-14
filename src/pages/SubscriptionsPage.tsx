import { useState } from 'react';
import { AlertCircle, Loader2, Plus, Trash2 } from 'lucide-react';
import { Subscription } from '../modules/subscriptions/domain/Subscription';
import { useSubscriptions } from './hooks/useSubscriptions';
import { DetailRow, Modal } from './components/modals/Modal';
import { useSubscriptionsContext } from '../modules/subscriptions/SubscriptionsContext';
import { PageLayout } from './components/layout/PageLayout';
import { Pagination } from './components/layout/Pagination';

export function SubscriptionsPage({ reloadSubscriptionOptions }: { reloadSubscriptionOptions: () => Promise<void> }) {
  const { subscriptions, loading, error, reload, pagination } = useSubscriptions();
  const { createSubscription, deleteSubscription } = useSubscriptionsContext();
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [subscriptionToDelete, setSubscriptionToDelete] = useState<Subscription | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateError(null);
    try {
      await createSubscription({ id: crypto.randomUUID(), name: name.trim() });
      await Promise.all([reload(), reloadSubscriptionOptions()]);
      setName('');
      setShowCreate(false);
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : 'Error creant la subscripció');
    }
  };

  const confirmDelete = async () => {
    if (!subscriptionToDelete || subscriptionToDelete.isSystem) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteSubscription(subscriptionToDelete.id);
      await Promise.all([reload(), reloadSubscriptionOptions()]);
      setSubscriptionToDelete(null);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Error eliminant la subscripció');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageLayout title="Subscriptions" action={
        <button type="button" onClick={() => setShowCreate(true)} className="button-primary">
          <Plus className="h-4 w-4" /> New subscription
        </button>
    }>
    <section className="data-panel">

      {showCreate && (
        <Modal title="New subscription" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="grid gap-4">
            <label className="text-sm text-slate-400">
              Name <span className="text-xs text-slate-500">(Required)</span>
              <input required value={name} onChange={(event) => setName(event.target.value)} className="form-field mt-1 w-full" />
            </label>
            {createError && <p className="text-sm text-red-400">{createError}</p>}
            <button type="submit" disabled={!name.trim()} className="button-primary">Create subscription</button>
          </form>
        </Modal>
      )}

      {loading && (
        <div role="status" className="flex items-center justify-center py-10">
          <Loader2 aria-hidden="true" className="h-5 w-5 text-slate-400 motion-safe:animate-spin" />
          <span className="sr-only">Loading subscriptions…</span>
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="flex items-center gap-2 px-5 py-6 text-sm text-red-400">
          <AlertCircle aria-hidden="true" className="h-4 w-4" />
          {error}
        </div>
      )}

      {!loading && !error && subscriptions.length === 0 && (
        <p className="px-5 py-10 text-center text-sm text-slate-400">No subscriptions yet.</p>
      )}

      {!loading && !error && subscriptions.length > 0 && (
        <div className="overflow-x-auto rounded-xl">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">ID</th>
              <th scope="col" className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((subscription) => (
              <tr
                key={subscription.id}
                onClick={() => setSelectedSubscription(subscription)}
              >
                <td>
                  <button type="button" className="rounded-sm text-left font-medium text-slate-100" onClick={(event) => {
                    event.stopPropagation();
                    setSelectedSubscription(subscription);
                  }}>{subscription.name}</button>
                </td>
                <td className="font-mono text-xs text-slate-400">{subscription.id}</td>
                <td className="text-right">
                  {!subscription.isSystem && <button type="button" title="Delete subscription" onClick={(event) => { event.stopPropagation(); setDeleteError(null); setSubscriptionToDelete(subscription); }} className="inline-flex rounded-md p-1.5 text-slate-500 hover:bg-red-950/40 hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}

      <Pagination label="Subscriptions" pagination={pagination} />

      {selectedSubscription && (
        <Modal title={selectedSubscription.name} onClose={() => setSelectedSubscription(null)}>
          <DetailRow label="ID"><code className="text-xs">{selectedSubscription.id}</code></DetailRow>
        </Modal>
      )}

      {subscriptionToDelete && !subscriptionToDelete.isSystem && (
        <Modal title="Delete subscription" onClose={() => setSubscriptionToDelete(null)}>
          <div className="space-y-4">
            <p className="flex items-start gap-2 rounded-lg border border-red-800/60 bg-red-950/40 px-3 py-2 text-sm font-medium text-red-300">
              <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              This is a destructive action.
            </p>
            <p className="text-sm text-slate-300">Are you sure you want to delete <span className="font-medium text-slate-100">{subscriptionToDelete.name}</span>?</p>
            {deleteError && <p className="text-sm text-red-400">{deleteError}</p>}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setSubscriptionToDelete(null)} className="button-secondary">Cancel</button>
              <button type="button" onClick={() => void confirmDelete()} disabled={deleting} className="button-danger">{deleting ? 'Deleting…' : 'Delete'}</button>
            </div>
          </div>
        </Modal>
      )}
    </section>
    </PageLayout>
  );
}
