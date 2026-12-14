import { CursorRequest, ListResponse } from '../../../../shared/domain/CursorPage';
import { getCollectionPage } from '../../../../shared/infrastructure/http/getCollectionPage';
import {
  CreateProtectedResourceInput,
  IProtectedResourceRepository,
  UpdateProtectedResourceUrlInput,
} from '../../domain/IProtectedResourceRepository';
import { ProtectedResource } from '../../domain/ProtectedResource';
import { httpClient } from '../../../../shared/infrastructure/http/httpClient';

// DTO de protected resource tal com el retorna el backend (snake_case).
interface ProtectedResourceDto {
  id: string;
  name: string;
  subscription_id: string;
  url?: string | null;
  author_id: string;
  author_role: string;
  is_system: boolean;
  enabled: boolean;
  scope_ids?: string[] | null;
  version: number;
}

function toProtectedResource(dto: ProtectedResourceDto): ProtectedResource {
  return {
    id: dto.id,
    name: dto.name,
    subscriptionId: dto.subscription_id,
    url: dto.url || null,
    status: dto.enabled ? 'active' : 'inactive',
    authorId: dto.author_id,
    authorRole: dto.author_role,
    isSystem: dto.is_system,
    scopes: dto.scope_ids ?? [],
    version: dto.version,
  };
}

export class ProtectedResourceRepository implements IProtectedResourceRepository {
  listProtectedResources(request: CursorRequest): Promise<ListResponse<ProtectedResource>> {
    return getCollectionPage('/v1/backoffice/protected-resources', request, toProtectedResource);
  }

  async createProtectedResource(input: CreateProtectedResourceInput): Promise<void> {
    await httpClient.put<void>(
      `/v1/backoffice/subscriptions/${input.subscriptionId}/protected-resources/${input.id}`,
      { name: input.name, url: input.url ?? '' },
    );
  }

  async updateProtectedResourceUrl(input: UpdateProtectedResourceUrlInput): Promise<void> {
    await httpClient.patch<void>(
      `/v1/backoffice/protected-resources/${encodeURIComponent(input.id)}/url`,
      { url: input.url.trim() },
    );
  }
}
