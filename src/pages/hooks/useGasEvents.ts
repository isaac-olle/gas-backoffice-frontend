import { useEventsContext } from '../../modules/events/EventsContext';
import { useCursorList } from './useCursorList';

export function useGasEvents() {
  const { useCases } = useEventsContext();
  const { items, ...list } = useCursorList(useCases.listEvents, 'Error carregant els events');
  return { events: items, ...list };
}
