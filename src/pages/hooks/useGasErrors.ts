import { useErrorsContext } from '../../modules/errors/ErrorsContext';
import { useCursorList } from './useCursorList';

export function useGasErrors() {
  const { useCases } = useErrorsContext();
  const { items, ...list } = useCursorList(useCases.listErrors, 'Error carregant els errors');
  return { errors: items, ...list };
}
