import { useCallback } from 'react';
import { useProtectedResourcesContext } from '../../modules/protected_resources/ProtectedResourcesContext';
import { ProtectedResource } from '../../modules/protected_resources/domain/ProtectedResource';
import { useCursorList } from './useCursorList';

export function useProtectedResources(subscriptionId: string) {
  const { useCases } = useProtectedResourcesContext();
  const belongsToSubscription = useCallback(
    (item: ProtectedResource) => item.subscriptionId === subscriptionId,
    [subscriptionId],
  );
  const { items, ...list } = useCursorList(useCases.listProtectedResources, 'Error carregant els protected resources', { filter: belongsToSubscription });
  return { protectedResources: items, ...list };
}
