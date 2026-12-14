import { useErrorsContext } from '../../modules/errors/ErrorsContext';
import { useCursorList } from './useCursorList';

export function useGasErrors(limit: number) {
  const { useCases } = useErrorsContext();
  const { items, ...list } = useCursorList(useCases.listErrors, 'Error carregant els errors', { limit });
  return { errors: items, ...list };
}
