import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';
import { GasError } from './GasError';

export interface IGasErrorRepository {
  listErrors(request: CursorRequest): Promise<ListResponse<GasError>>;
}
