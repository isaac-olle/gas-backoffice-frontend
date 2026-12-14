export const pageSize = 50;

export interface CursorRequest {
  cursor: string | null;
  limit?: number;
  signal?: AbortSignal;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  total: number | null;
}

// Older API versions return the full collection as an array.
export type ListResponse<T> = CursorPage<T> | T[];
export type FetchPage<T> = (request: CursorRequest) => Promise<ListResponse<T>>;

export function advanceCursor(next: string | null, seen: Set<string | null>) {
  if (next !== null) {
    if (seen.has(next)) throw new Error('The server returned a repeated pagination cursor.');
    seen.add(next);
  }
  return next;
}

export async function collectItems<T>(fetchPage: FetchPage<T>, signal: AbortSignal): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | null = null;
  const seen = new Set<string | null>([cursor]);

  do {
    signal.throwIfAborted();
    const page = await fetchPage({ cursor, signal });
    signal.throwIfAborted();
    if (Array.isArray(page)) return page;
    for (const item of page.items) items.push(item);
    cursor = advanceCursor(page.nextCursor, seen);
  } while (cursor !== null);

  return items;
}
