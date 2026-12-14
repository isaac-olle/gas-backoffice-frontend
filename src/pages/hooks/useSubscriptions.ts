import { useSubscriptionsContext } from '../../modules/subscriptions/SubscriptionsContext';
import { Subscription } from '../../modules/subscriptions/domain/Subscription';
import { useCollection } from './useCollection';
import { useCursorList } from './useCursorList';

export interface SubscriptionList {
  subscriptions: Subscription[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const fallbackError = 'Error carregant les subscripcions';

export function useSubscriptionOptions(): SubscriptionList {
  const { listSubscriptions } = useSubscriptionsContext();
  const { items, ...list } = useCollection(listSubscriptions, fallbackError);
  return { subscriptions: items, ...list };
}

export function useSubscriptions() {
  const { listSubscriptions } = useSubscriptionsContext();
  const { items, ...list } = useCursorList(listSubscriptions, fallbackError);
  return { subscriptions: items, ...list };
}
