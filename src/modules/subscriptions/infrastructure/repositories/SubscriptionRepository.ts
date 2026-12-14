import { CursorRequest, ListResponse } from '../../../../shared/domain/CursorPage';
import { getCollectionPage } from '../../../../shared/infrastructure/http/getCollectionPage';
import { CreateSubscriptionInput, ISubscriptionRepository } from '../../domain/ISubscriptionRepository';
import { Subscription } from '../../domain/Subscription';
import { httpClient } from '../../../../shared/infrastructure/http/httpClient';

interface SubscriptionDto {
  id: string;
  name: string;
  is_system: boolean;
}

function toSubscription(dto: SubscriptionDto): Subscription {
  return {
    id: dto.id,
    name: dto.name,
    isSystem: dto.is_system,
  };
}

export class SubscriptionRepository implements ISubscriptionRepository {
  listSubscriptions(request: CursorRequest): Promise<ListResponse<Subscription>> {
    return getCollectionPage('/v1/backoffice/subscriptions', request, toSubscription);
  }

  async createSubscription(input: CreateSubscriptionInput): Promise<void> {
    await httpClient.put<void>(`/v1/backoffice/subscriptions/${input.id}`, {
      name: input.name,
    });
  }

  async deleteSubscription(subscriptionId: string): Promise<void> {
    await httpClient.delete(`/v1/backoffice/subscriptions/${subscriptionId}`);
  }
}
