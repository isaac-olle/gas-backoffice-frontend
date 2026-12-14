import { IGasEventRepository } from '../domain/IGasEventRepository';
import { GasEvent } from '../domain/GasEvent';
import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';

export function listEvents(
  repository: IGasEventRepository,
  request: CursorRequest,
): Promise<ListResponse<GasEvent>> {
  return repository.listEvents(request);
}
