import { FormEvent, useState } from 'react';

interface ProtectedResourceUrlFormProps {
  initialUrl: string | null;
  onSave: (url: string) => Promise<void>;
}

export function ProtectedResourceUrlForm({ initialUrl, onSave }: ProtectedResourceUrlFormProps) {
  const [url, setUrl] = useState(initialUrl ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(url.trim());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error desant la URL');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-slate-800 pt-4">
      <label className="block text-sm text-slate-400">
        URL <span className="text-xs text-slate-500">(Optional)</span>
        <input type="url" value={url} disabled={saving} onChange={(event) => setUrl(event.target.value)}
          placeholder="https://api.example.com" pattern="https?://[^#]+"
          className="form-field mt-1 w-full font-mono" />
      </label>
      <p className="text-xs text-slate-500">HTTP or HTTPS URL without a fragment. Leave empty to remove the URL.</p>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <button type="submit" disabled={saving || url.trim() === (initialUrl ?? '')}
        className="button-primary">
        {saving ? 'Saving…' : 'Save URL'}
      </button>
    </form>
  );
}
