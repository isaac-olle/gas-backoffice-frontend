import { IManagedUserRepository } from '../domain/IManagedUserRepository';
import { ManagedUser } from '../domain/ManagedUser';
import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';

export function listManagedUsers(
  managedUserRepository: IManagedUserRepository,
  request: CursorRequest,
): Promise<ListResponse<ManagedUser>> {
  return managedUserRepository.listManagedUsers(request);
}
