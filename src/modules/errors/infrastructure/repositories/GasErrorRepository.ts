import { CursorRequest, ListResponse } from '../../../../shared/domain/CursorPage';
import { getCollectionPage } from '../../../../shared/infrastructure/http/getCollectionPage';
import { IGasErrorRepository } from '../../domain/IGasErrorRepository';
import { GasError, GasErrorStackTrace } from '../../domain/GasError';

// DTO d'error tal com el retorna el backend (snake_case).
interface GasErrorDto {
  error_id: string;
  type: string;
  code: string;
  description: string;
  details?: unknown;
  cause?: string[] | null;
  stack_trace?: GasErrorStackTrace | null;
  request_id: string;
  occurred_at: string;
}

function toGasError(dto: GasErrorDto): GasError {
  return {
    id: dto.error_id,
    type: dto.type,
    code: dto.code,
    description: dto.description,
    details: dto.details ?? null,
    cause: dto.cause ?? [],
    stackTrace: dto.stack_trace ?? null,
    requestId: dto.request_id,
    occurredAt: dto.occurred_at,
  };
}

export class GasErrorRepository implements IGasErrorRepository {
  listErrors(request: CursorRequest): Promise<ListResponse<GasError>> {
    return getCollectionPage('/v1/backoffice/errors', request, toGasError);
  }
}
