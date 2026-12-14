import { ISubscriptionRepository } from '../domain/ISubscriptionRepository';
import { Subscription } from '../domain/Subscription';
import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';

export function listSubscriptions(
  subscriptionRepository: ISubscriptionRepository,
  request: CursorRequest,
): Promise<ListResponse<Subscription>> {
  return subscriptionRepository.listSubscriptions(request);
}
