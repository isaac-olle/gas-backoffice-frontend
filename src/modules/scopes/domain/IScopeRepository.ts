import { Scope } from './Scope';

export interface CreateScopeInput {
  id: string;
  subscriptionId: string;
  protectedResourceId: string;
  name: string;
}

export interface IScopeRepository {
  getScope(scopeId: string): Promise<Scope>;
  createScope(input: CreateScopeInput): Promise<void>;
}
