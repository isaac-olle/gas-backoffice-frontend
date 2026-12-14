import { CursorRequest, ListResponse, pageSize } from '../../domain/CursorPage';
import { httpClient } from './httpClient';

interface PageDto<T> {
  items: T[];
  pagination: {
    limit: number;
    next_cursor: string | null;
    has_more: boolean;
    total: number;
  };
}

export async function getCollectionPage<Dto, Item>(
  path: string,
  { cursor, limit = pageSize, signal }: CursorRequest,
  toItem: (dto: Dto) => Item,
): Promise<ListResponse<Item>> {
  const query = new URLSearchParams({ limit: String(limit) });
  if (cursor !== null) query.set('cursor', cursor);

  const response = await httpClient.get<PageDto<Dto> | Dto[]>(`${path}?${query}`, signal);
  if (Array.isArray(response)) return response.map(toItem);

  const { pagination } = response;
  if (pagination.has_more && !pagination.next_cursor) {
    throw new Error('The server did not return a cursor for the next page.');
  }

  return {
    items: response.items.map(toItem),
    nextCursor: pagination.has_more ? pagination.next_cursor : null,
    total: pagination.total,
  };
}
