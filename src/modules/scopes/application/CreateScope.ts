import { CreateScopeInput, IScopeRepository } from '../domain/IScopeRepository';

export function createScope(scopeRepository: IScopeRepository, input: CreateScopeInput): Promise<void> {
  return scopeRepository.createScope(input);
}
