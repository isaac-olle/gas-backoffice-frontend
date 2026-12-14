import { CursorRequest, ListResponse } from '../../../../shared/domain/CursorPage';
import { getCollectionPage } from '../../../../shared/infrastructure/http/getCollectionPage';
import { IGasEventRepository } from '../../domain/IGasEventRepository';
import { GasEvent } from '../../domain/GasEvent';

interface GasEventDto {
  event_id: string;
  event_type: string;
  aggregate_id: string;
  aggregate_type: string;
  author_id: string | null;
  author_role: string | null;
  payload: unknown;
  occurred_at: string;
}

export class GasEventRepository implements IGasEventRepository {
  listEvents(request: CursorRequest): Promise<ListResponse<GasEvent>> {
    return getCollectionPage('/v1/backoffice/events', request, (dto: GasEventDto) => ({
      id: dto.event_id,
      type: dto.event_type,
      aggregateId: dto.aggregate_id,
      aggregateType: dto.aggregate_type,
      authorId: dto.author_id ?? null,
      authorRole: dto.author_role ?? null,
      payload: dto.payload,
      occurredAt: dto.occurred_at,
    }));
  }
}
