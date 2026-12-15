import { FormEvent, useRef, useState } from 'react';
import { Plus } from 'lucide-react';

interface ProtectedResourceScopesProps {
  scopeIds: string[];
  scopeNames: Record<string, string>;
  onCreate: (id: string, name: string) => Promise<void>;
}

export function ProtectedResourceScopes({ scopeIds, scopeNames, onCreate }: ProtectedResourceScopesProps) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const draft = useRef<{ id: string; name: string } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (saving || !trimmedName) return;

    setSaving(true);
    setError(null);
    try {
      if (draft.current?.name !== trimmedName) {
        draft.current = { id: crypto.randomUUID(), name: trimmedName };
      }
      await onCreate(draft.current.id, draft.current.name);
      draft.current = null;
      setName('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error creating the scope.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-label="Scopes" className="mt-4 space-y-3 border-t border-slate-800 pt-4">
      <h3 className="text-sm font-semibold text-slate-100">Scopes</h3>
      <div aria-live="polite">
        {scopeIds.length === 0 ? (
          <p className="text-sm text-slate-400">No scopes defined.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {scopeIds.map((id) => (
              <li key={id} className="max-w-full break-all rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-200">
                {scopeNames[id] ?? id}
              </li>
            ))}
          </ul>
        )}
      </div>
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 text-sm text-slate-400">
            Scope name
            <input
              type="text"
              required
              value={name}
              readOnly={saving}
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
              className="form-field mt-1 w-full"
            />
          </label>
          <button type="submit" className="button-primary shrink-0" disabled={saving || !name.trim()}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            {saving ? 'Creating…' : 'Create scope'}
          </button>
        </div>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      </form>
    </section>
  );
}
