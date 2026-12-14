import { IClientRepository } from '../domain/IClientRepository';
import { Client } from '../domain/Client';
import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';

export function listClients(
  clientRepository: IClientRepository,
  request: CursorRequest,
): Promise<ListResponse<Client>> {
  return clientRepository.listClients(request);
}
