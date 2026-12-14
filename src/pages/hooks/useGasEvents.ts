import { useEventsContext } from '../../modules/events/EventsContext';
import { useCursorList } from './useCursorList';

export function useGasEvents(limit: number) {
  const { useCases } = useEventsContext();
  const { items, ...list } = useCursorList(useCases.listEvents, 'Error carregant els events', { limit });
  return { events: items, ...list };
}
