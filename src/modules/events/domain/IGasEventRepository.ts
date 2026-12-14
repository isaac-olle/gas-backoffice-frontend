import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';
import { GasEvent } from './GasEvent';

export interface IGasEventRepository {
  listEvents(request: CursorRequest): Promise<ListResponse<GasEvent>>;
}
