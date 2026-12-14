import { IProtectedResourceRepository } from '../domain/IProtectedResourceRepository';
import { ProtectedResource } from '../domain/ProtectedResource';
import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';

export function listProtectedResources(
  protectedResourceRepository: IProtectedResourceRepository,
  request: CursorRequest,
): Promise<ListResponse<ProtectedResource>> {
  return protectedResourceRepository.listProtectedResources(request);
}
