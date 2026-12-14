import { useCallback, useEffect, useRef, useState } from 'react';
import { advanceCursor, CursorPage, FetchPage, pageSize } from '../../shared/domain/CursorPage';

type CursorHistory = (string | null)[];

interface LoadedPage<T> {
  history: CursorHistory;
  page: CursorPage<T>;
}

interface ListOptions<T> {
  filter?: (item: T) => boolean;
  limit?: number;
}

export function useCursorList<T>(
  fetchPage: FetchPage<T>,
  fallbackError: string,
  { filter, limit = pageSize }: ListOptions<T> = {},
) {
  const [loaded, setLoaded] = useState<LoadedPage<T> | null>(null);
  const [pending, setPending] = useState(true);
  const [failure, setFailure] = useState<{ message: string; history: CursorHistory } | null>(null);
  const request = useRef<AbortController | null>(null);
  const legacyItems = useRef<T[] | null>(null);

  const load = useCallback(async (history: CursorHistory) => {
    request.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setPending(true);
    setFailure(null);
    if (history.length === 1 && history[0] === null) legacyItems.current = null;

    try {
      let cursor = history[history.length - 1];
      const seen = new Set(history);
      let page: CursorPage<T>;

      while (true) {
        const response = legacyItems.current ?? await fetchPage({ cursor, limit, signal });
        if (signal.aborted) return;

        if (Array.isArray(response)) {
          legacyItems.current = response;
          const items = filter ? response.filter(filter) : response;
          const start = (history.length - 1) * limit;
          const end = start + limit;
          // Legacy arrays are sliced locally. This position is never sent to the API.
          page = { items: items.slice(start, end), nextCursor: end < items.length ? String(end) : null, total: items.length };
          break;
        }

        const items = filter ? response.items.filter(filter) : response.items;
        const nextCursor = advanceCursor(response.nextCursor, seen);
        const total = filter
          ? history.length === 1 && nextCursor === null ? items.length : null
          : response.total;
        page = { items, nextCursor, total };
        if (!filter || items.length > 0 || nextCursor === null) break;

        // The API scopes by authorization. Skip pages outside the selected subscription.
        cursor = nextCursor;
      }

      setLoaded((current) => {
        // A sparse or changing list may end before another visible page is found.
        if (current && history.length > current.history.length && page.items.length === 0 && page.nextCursor === null) {
          return { ...current, page: { ...current.page, nextCursor: null } };
        }
        return { history, page };
      });
    } catch (error: unknown) {
      if (!signal.aborted) {
        setFailure({ message: error instanceof Error ? error.message : fallbackError, history });
      }
    } finally {
      if (!signal.aborted) setPending(false);
    }
  }, [fetchPage, fallbackError, filter, limit]);

  const reload = useCallback(() => load([null]), [load]);
  useEffect(() => {
    setLoaded(null);
    void reload();
    return () => request.current?.abort();
  }, [reload]);

  const nextCursor = loaded?.page.nextCursor ?? null;
  return {
    items: loaded?.page.items ?? [],
    loading: !loaded && pending,
    error: !loaded ? failure?.message ?? null : null,
    reload,
    pagination: {
      page: loaded?.history.length ?? 1,
      total: loaded?.page.total ?? null,
      pending,
      error: failure?.message ?? null,
      hasPage: loaded !== null,
      hasPrevious: (loaded?.history.length ?? 0) > 1,
      hasNext: nextCursor !== null,
      previous: () => { if (!pending && loaded && loaded.history.length > 1) void load(loaded.history.slice(0, -1)); },
      next: () => { if (!pending && loaded && nextCursor !== null) void load([...loaded.history, nextCursor]); },
      retry: () => { if (!pending && failure) void load(failure.history); },
    },
  };
}

export type ListPagination = ReturnType<typeof useCursorList>['pagination'];
