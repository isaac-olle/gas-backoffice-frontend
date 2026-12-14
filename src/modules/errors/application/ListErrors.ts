import { IGasErrorRepository } from '../domain/IGasErrorRepository';
import { GasError } from '../domain/GasError';
import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';

export function listErrors(
  gasErrorRepository: IGasErrorRepository,
  request: CursorRequest,
): Promise<ListResponse<GasError>> {
  return gasErrorRepository.listErrors(request);
}
