import { CursorRequest, ListResponse } from '../../../shared/domain/CursorPage';
import { Subscription } from './Subscription';

export interface CreateSubscriptionInput {
  id: string;
  name: string;
}

export interface ISubscriptionRepository {
  listSubscriptions(request: CursorRequest): Promise<ListResponse<Subscription>>;
  createSubscription(input: CreateSubscriptionInput): Promise<void>;
  deleteSubscription(subscriptionId: string): Promise<void>;
}
