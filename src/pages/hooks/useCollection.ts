import { useCallback, useEffect, useRef, useState } from 'react';
import { collectItems, FetchPage } from '../../shared/domain/CursorPage';

export function useCollection<T>(fetchPage: FetchPage<T>, fallbackError: string, enabled = true) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  const reload = useCallback(async () => {
    if (!enabled) return;
    request.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setLoading(true);
    setError(null);
    try {
      const result = await collectItems(fetchPage, signal);
      if (!signal.aborted) setItems(result);
    } catch (err: unknown) {
      if (!signal.aborted) setError(err instanceof Error ? err.message : fallbackError);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [enabled, fetchPage, fallbackError]);

  useEffect(() => {
    void reload();
    return () => request.current?.abort();
  }, [reload]);

  return { items, loading, error, reload };
}
