import { useCallback } from 'react';
import { useClientsContext } from '../../modules/clients/ClientsContext';
import { Client } from '../../modules/clients/domain/Client';
import { useCursorList } from './useCursorList';

export function useClients(subscriptionId: string) {
  const { useCases } = useClientsContext();
  const belongsToSubscription = useCallback(
    (item: Client) => item.subscriptionId === subscriptionId,
    [subscriptionId],
  );
  const { items, ...list } = useCursorList(useCases.listClients, 'Error carregant els clients', { filter: belongsToSubscription });
  return { clients: items, ...list };
}
