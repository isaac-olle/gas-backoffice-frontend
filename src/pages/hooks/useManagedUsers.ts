import { useUsersContext } from '../../modules/users/UsersContext';
import { useCursorList } from './useCursorList';

export function useManagedUsers() {
  const { useCases } = useUsersContext();
  const { items, ...list } = useCursorList(useCases.listManagedUsers, 'Error carregant els usuaris');
  return { managedUsers: items, ...list };
}
