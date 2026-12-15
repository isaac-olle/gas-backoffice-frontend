import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Boxes, ShieldCheck, Loader2, AlertCircle, Plus } from 'lucide-react';
import { useClients } from './hooks/useClients';
import { useProtectedResources } from './hooks/useProtectedResources';
import { useScopeNames } from './hooks/useScopeNames';
import { useAuthorNames } from './hooks/useAuthorNames';
import { useClientsContext } from '../modules/clients/ClientsContext';
import { useProtectedResourcesContext } from '../modules/protected_resources/ProtectedResourcesContext';
import { useScopesContext } from '../modules/scopes/ScopesContext';
import { Client } from '../modules/clients/domain/Client';
import { ProtectedResource } from '../modules/protected_resources/domain/ProtectedResource';
import { Subscription } from '../modules/subscriptions/domain/Subscription';
import { Modal, DetailRow } from './components/modals/Modal';
import { ProtectedResourceUrlForm } from './components/forms/ProtectedResourceUrlForm';
import { ProtectedResourceScopes } from './components/forms/ProtectedResourceScopes';
import { PageLayout } from './components/layout/PageLayout';
import { Pagination } from './components/layout/Pagination';
import { ListPagination } from './hooks/useCursorList';
import { useCollection } from './hooks/useCollection';

export function DashboardPage({ activeSubscription }: { activeSubscription: Subscription }) {
  const subscriptionId = activeSubscription.id;
  const {
    clients,
    loading: clientsLoading,
    error: clientsError,
    reload: clientReload,
    pagination: clientsPagination,
  } = useClients(subscriptionId);
  const {
    protectedResources,
    loading: resourcesLoading,
    error: resourcesError,
    reload: resourceReload,
    pagination: resourcesPagination,
  } = useProtectedResources(subscriptionId);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientTab, setClientTab] = useState<'information' | 'scopes'>('information');
  const [selectedResource, setSelectedResource] = useState<ProtectedResource | null>(null);
  // The backend projects scope IDs onto protected resources after creation.
  const [createdScopeIds, setCreatedScopeIds] = useState<Record<string, string[]>>({});
  const { names: scopeNames, resolve: resolveScopeNames, remember: rememberScopeName } = useScopeNames();
  const { names: authorNames, resolve: resolveAuthorNames } = useAuthorNames();
  const { useCases: clientUseCases } = useClientsContext();
  const { useCases: resourceUseCases } = useProtectedResourcesContext();
  const { useCases: scopeUseCases } = useScopesContext();
  const [creationMode, setCreationMode] = useState<'client' | 'resource' | null>(null);
  const [creationStep, setCreationStep] = useState(1);
  const [selectedAllowedScopeIds, setSelectedAllowedScopeIds] = useState<Set<string>>(new Set());
  const [creationName, setCreationName] = useState('');
  const [creationResourceUrl, setCreationResourceUrl] = useState('');
  const [redirectUris, setRedirectUris] = useState('http://localhost:3000/oidc/callback/google');
  const [isPublic, setIsPublic] = useState(false);
  const [useClientSecret, setUseClientSecret] = useState(true);
  const [secretId, setSecretId] = useState('');
  const [secret, setSecret] = useState('');
  const [useAssertionKey, setUseAssertionKey] = useState(false);
  const [keyId, setKeyId] = useState('');
  const [key, setKey] = useState('');
  const [creating, setCreating] = useState(false);
  const [creationError, setCreationError] = useState<string | null>(null);

  const choosingScopes = creationMode === 'client' && creationStep === 3;
  const viewingScopes = clientTab === 'scopes' && selectedClient !== null && selectedClient.allowedScopes.length > 0;
  const {
    items: scopeResources,
    loading: scopeResourcesLoading,
    error: scopeResourcesError,
    reload: reloadScopeResources,
  } = useCollection(
    resourceUseCases.listProtectedResources,
    'Error carregant els recursos protegits',
    choosingScopes || viewingScopes,
  );
  const subscriptionResources = useMemo(
    () => scopeResources.filter((resource) => resource.subscriptionId === subscriptionId).map((resource) => ({
      ...resource,
      scopes: mergeScopeIds(resource.scopes, createdScopeIds[resource.id]),
    })),
    [scopeResources, subscriptionId, createdScopeIds],
  );
  const availableScopeIds = useMemo(
    () => Array.from(new Set(subscriptionResources.flatMap((resource) => resource.scopes))),
    [subscriptionResources],
  );
  const selectedResourceScopeIds = useMemo(
    () => selectedResource ? mergeScopeIds(selectedResource.scopes, createdScopeIds[selectedResource.id]) : [],
    [selectedResource, createdScopeIds],
  );

  const openCreation = (mode: 'client' | 'resource') => {
    setCreationMode(mode);
    setCreationStep(1);
    setSelectedAllowedScopeIds(new Set());
    setCreationName('');
    setCreationResourceUrl('');
    setRedirectUris('http://localhost:3000/oidc/callback/google');
    setIsPublic(false);
    setUseClientSecret(true);
    setSecretId(crypto.randomUUID());
    setSecret('');
    setUseAssertionKey(false);
    setKeyId('');
    setKey('');
    setCreationError(null);
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!creationMode || !creationName.trim()) return;
    if (creationMode === 'client' && creationStep < 3) {
      if (creationStep === 2 && (!useClientSecret && !useAssertionKey)) {
        setCreationError('Select at least one authentication method.');
        return;
      }
      setCreationStep((step) => step + 1);
      return;
    }
    if (creationMode === 'client' && (!useClientSecret && !useAssertionKey)) {
      setCreationError('Select at least one authentication method.');
      return;
    }
    setCreating(true);
    setCreationError(null);
    try {
      if (creationMode === 'resource') {
        await resourceUseCases.createProtectedResource({
          id: crypto.randomUUID(),
          subscriptionId,
          name: creationName.trim(),
          url: creationResourceUrl.trim() || null,
        });
      } else {
        await clientUseCases.createClient({
          id: crypto.randomUUID(),
          subscriptionId,
          name: creationName.trim(),
          allowedGrantTypes: ['authorization_code'],
          redirectUris: redirectUris.split('\n').map((uri) => uri.trim()).filter(Boolean),
          public: isPublic,
          authentication: {
            ...(useClientSecret && secretId.trim() && secret
              ? { clientSecret: { id: secretId.trim(), secret } }
              : {}),
            ...(useAssertionKey && keyId.trim() && key
              ? { clientAssertionKey: { id: keyId.trim(), key, format: 'PEM' } }
              : {}),
          },
          allowedScopes: Array.from(selectedAllowedScopeIds),
        });
      }
      setCreationMode(null);
      setCreationName('');
      if (creationMode === 'resource') await resourceReload();
      else await clientReload();
    } catch (err: unknown) {
      setCreationError(err instanceof Error ? err.message : 'Error creant el recurs');
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    if (choosingScopes) resolveScopeNames(availableScopeIds.map((scopeId) => ({ scopeId })));
  }, [choosingScopes, availableScopeIds, resolveScopeNames]);

  useEffect(() => {
    if (!selectedClient) return;
    resolveAuthorNames([selectedClient.authorId]);
    resolveScopeNames(
      selectedClient.allowedScopes.map((scopeId) => ({ scopeId })),
    );
  }, [selectedClient, resolveAuthorNames, resolveScopeNames]);

  useEffect(() => {
    if (!selectedResource) return;
    resolveAuthorNames([selectedResource.authorId]);
    resolveScopeNames(
      selectedResourceScopeIds.map((scopeId) => ({ scopeId })),
    );
  }, [selectedResource, selectedResourceScopeIds, resolveAuthorNames, resolveScopeNames]);

  return (
    <PageLayout title="Clients & Protected Resources">
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Panel
        title="Clients"
        icon={Boxes}
        loading={clientsLoading}
        error={clientsError}
        empty={clients.length === 0}
        pagination={clientsPagination}
        action={
          <button type="button" aria-label="New client" onClick={() => openCreation('client')} className="button-primary">
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>New<span className="hidden sm:inline"> client</span></span>
          </button>
        }
      >
        <div className="divide-y divide-slate-800">
          {clients.map((client) => (
            <button
              key={client.id}
              type="button"
              onClick={() => { setClientTab('information'); setSelectedClient(client); }}
              className="data-row flex items-center justify-between gap-3 last:rounded-b-xl"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{client.name}</p>
                <p className="text-xs text-slate-500 font-mono truncate mt-1">{client.id}</p>
              </div>
              <StatusBadge status={client.status} />
            </button>
          ))}
        </div>
      </Panel>

      <Panel
        title="Protected Resources"
        icon={ShieldCheck}
        loading={resourcesLoading}
        error={resourcesError}
        empty={protectedResources.length === 0}
        pagination={resourcesPagination}
        action={
          <button type="button" aria-label="New resource" onClick={() => openCreation('resource')} className="button-primary">
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>New<span className="hidden sm:inline"> resource</span></span>
          </button>
        }
      >
        <div className="divide-y divide-slate-800">
          {protectedResources.map((resource) => (
            <button
              key={resource.id}
              type="button"
              onClick={() => setSelectedResource(resource)}
              className="data-row flex items-center justify-between gap-3 last:rounded-b-xl"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{resource.name}</p>
                <p className="text-xs text-slate-500 font-mono truncate mt-1">{resource.id}</p>
              </div>
              <StatusBadge status={resource.status} />
            </button>
          ))}
        </div>
      </Panel>

      {selectedClient && (
        <Modal title={selectedClient.name} onClose={() => setSelectedClient(null)} size="wide">
          <nav aria-label="Client details" className="mb-5 flex gap-4 border-b border-slate-800">
            {(['information', 'scopes'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={clientTab === tab}
                onClick={() => setClientTab(tab)}
                className={`border-b-2 px-1 pb-3 text-sm font-medium ${clientTab === tab ? 'border-slate-200 text-slate-100' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                {tab === 'information' ? 'Information' : 'Allowed scopes'}
              </button>
            ))}
          </nav>
          {clientTab === 'information' ? <div className="grid gap-x-6 sm:grid-cols-2">
          <DetailRow label="ID"><code className="text-xs">{selectedClient.id}</code></DetailRow>
          <DetailRow label="Status">{selectedClient.status}</DetailRow>
          <DetailRow label="Subscription">
            {activeSubscription.name}
          </DetailRow>
          <DetailRow label="Author">{authorNames[selectedClient.authorId] ?? selectedClient.authorId}</DetailRow>
          <DetailRow label="Author role">{selectedClient.authorRole}</DetailRow>
          <DetailRow label="Public">{selectedClient.public ? 'Yes' : 'No'}</DetailRow>
          <DetailRow label="System">{selectedClient.isSystem ? 'Yes' : 'No'}</DetailRow>
          <DetailRow label="OCC version">{selectedClient.version}</DetailRow>
          <DetailRow label="Allowed grant types">
            {selectedClient.allowedGrantTypes.join(', ') || '—'}
          </DetailRow>
          <DetailRow label="Redirect URIs">
            <code className="text-xs">{selectedClient.redirectUris.join(', ') || '—'}</code>
          </DetailRow>
          <DetailRow label="Secret IDs"><code className="text-xs">{selectedClient.secretIds.join(', ') || '—'}</code></DetailRow>
          </div> : <div className="space-y-4">
            {selectedClient.allowedScopes.length === 0 ? (
              <p className="text-sm text-slate-500">No allowed scopes.</p>
            ) : <>
              {scopeResourcesLoading && <p role="status" className="text-sm text-slate-400">Loading protected resources…</p>}
              {scopeResourcesError && <p role="alert" className="text-sm text-red-400">{scopeResourcesError}</p>}
              {[
                ...subscriptionResources.map((resource) => ({
                  id: resource.id,
                  name: resource.name,
                  scopes: resource.scopes.filter((scopeId) => selectedClient.allowedScopes.includes(scopeId)),
                })),
                ...(!scopeResourcesLoading ? [{
                  id: 'unresolved-scopes',
                  name: 'Other scopes',
                  scopes: selectedClient.allowedScopes.filter((scopeId) => !availableScopeIds.includes(scopeId)),
                }] : []),
              ].filter((group) => group.scopes.length > 0).map((group) => (
                <section key={group.id} className="rounded-lg border border-slate-800 p-4">
                  <h4 className="mb-3 text-sm font-semibold text-slate-200">{group.name}</h4>
                  <ul className="flex flex-wrap gap-2">
                    {group.scopes.map((scopeId) => (
                      <li key={scopeId} className="break-all rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300">{scopeNames[scopeId] ?? scopeId}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </>}
          </div>}
        </Modal>
      )}

      {selectedResource && (
        <Modal title={selectedResource.name} onClose={() => setSelectedResource(null)}>
          <DetailRow label="ID"><code className="text-xs">{selectedResource.id}</code></DetailRow>
          <DetailRow label="Status">{selectedResource.status}</DetailRow>
          <DetailRow label="Author">{authorNames[selectedResource.authorId] ?? selectedResource.authorId}</DetailRow>
          <DetailRow label="Author role">{selectedResource.authorRole}</DetailRow>
          <DetailRow label="System">{selectedResource.isSystem ? 'Yes' : 'No'}</DetailRow>
          <DetailRow label="OCC version">{selectedResource.version}</DetailRow>
          <ProtectedResourceUrlForm key={selectedResource.id} initialUrl={selectedResource.url}
            onSave={async (url) => {
              await resourceUseCases.updateProtectedResourceUrl({ id: selectedResource.id, url });
              setSelectedResource((current) => current?.id === selectedResource.id ? { ...current, url: url || null } : current);
              await resourceReload();
            }} />
          <ProtectedResourceScopes
            key={`scopes-${selectedResource.id}`}
            scopeIds={selectedResourceScopeIds}
            scopeNames={scopeNames}
            onCreate={async (id, name) => {
              const { id: protectedResourceId, subscriptionId } = selectedResource;
              await scopeUseCases.createScope({ id, subscriptionId, protectedResourceId, name });
              rememberScopeName(id, name);
              setCreatedScopeIds((current) => ({
                ...current,
                [protectedResourceId]: mergeScopeIds(current[protectedResourceId] ?? [], [id]),
              }));
            }}
          />
        </Modal>
      )}

      {creationMode && (
        <Modal
          title={creationMode === 'client' ? 'New client' : 'New protected resource'}
          onClose={() => setCreationMode(null)}
        >
          {creationMode === 'client' && (
            <div className="mb-5 flex flex-wrap items-center gap-2 text-xs">
              <span className={`rounded-full px-3 py-1 ${creationStep === 1 ? 'bg-slate-100 font-medium text-slate-950' : 'bg-slate-800 text-slate-400'}`}>1. Information</span>
              <span className={`rounded-full px-3 py-1 ${creationStep === 2 ? 'bg-slate-100 font-medium text-slate-950' : 'bg-slate-800 text-slate-400'}`}>2. Authentication</span>
              <span className={`rounded-full px-3 py-1 ${creationStep === 3 ? 'bg-slate-100 font-medium text-slate-950' : 'bg-slate-800 text-slate-400'}`}>3. Allowed scopes</span>
            </div>
          )}
          <form onSubmit={handleCreate} className="grid gap-4">
            {(creationMode === 'resource' || creationStep === 1) && <DetailRow label="Subscription">{activeSubscription.name}</DetailRow>}
            {(creationMode === 'resource' || creationStep === 1) && <label className="text-sm text-slate-400">
              Name <span className="text-xs text-slate-500">(Required)</span>
              <input required value={creationName} onChange={(event) => setCreationName(event.target.value)} className="form-field mt-1 w-full" />
            </label>}
            {creationMode === 'resource' && (
              <label className="text-sm text-slate-400">
                URL <span className="text-xs text-slate-500">(Optional)</span>
                <input type="url" value={creationResourceUrl} onChange={(event) => setCreationResourceUrl(event.target.value)} placeholder="https://api.example.com" pattern="https?://[^#]+" className="form-field mt-1 w-full font-mono" />
                <span className="mt-1 block text-xs text-slate-500">HTTP or HTTPS URL without a fragment. Leave empty for no URL.</span>
              </label>
            )}
            {creationMode === 'client' && creationStep === 1 && (
              <>
                <label className="text-sm text-slate-400">
                  Allowed grant types
                  <input value="authorization_code" readOnly className="form-field mt-1 w-full font-mono" />
                </label>
                <label className="text-sm text-slate-400">
                  Redirect URIs <span className="text-xs text-slate-500">(one per line)</span>
                  <textarea required value={redirectUris} onChange={(event) => setRedirectUris(event.target.value)} rows={3} className="form-field mt-1 w-full font-mono" />
                </label>
                <button type="button" role="switch" aria-checked={isPublic} onClick={() => setIsPublic((value) => !value)} className="flex items-center gap-3 text-sm text-slate-400">
                  <span className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${isPublic ? 'bg-slate-500' : 'bg-slate-700'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${isPublic ? 'translate-x-6' : 'translate-x-1'}`} /></span>
                  Public: {isPublic ? 'true' : 'false'}
                </button>
              </>
            )}
            {creationMode === 'client' && creationStep === 2 && (
              <>
                <p className="text-sm text-slate-400">Configure at least one authentication method.</p>
                <button type="button" role="switch" aria-checked={useClientSecret} onClick={() => setUseClientSecret((value) => !value)} className="flex items-center gap-3 text-sm text-slate-400">
                  <span className={`relative inline-flex h-6 w-11 shrink-0 rounded-full ${useClientSecret ? 'bg-slate-500' : 'bg-slate-700'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${useClientSecret ? 'translate-x-6' : 'translate-x-1'}`} /></span>
                  Client secret
                </button>
                {useClientSecret && <div className="grid gap-3 rounded-lg border border-slate-800 p-3">
                  <input required placeholder="Secret" value={secret} onChange={(event) => setSecret(event.target.value)} className="form-field w-full font-mono" />
                </div>}
                <button type="button" role="switch" aria-checked={useAssertionKey} onClick={() => setUseAssertionKey((value) => !value)} className="flex items-center gap-3 text-sm text-slate-400">
                  <span className={`relative inline-flex h-6 w-11 shrink-0 rounded-full ${useAssertionKey ? 'bg-slate-500' : 'bg-slate-700'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${useAssertionKey ? 'translate-x-6' : 'translate-x-1'}`} /></span>
                  Client assertion key
                </button>
                {useAssertionKey && <div className="grid gap-3 rounded-lg border border-slate-800 p-3">
                  <div className="flex gap-2">
                    <input readOnly placeholder="Key ID" value={keyId} className="form-field min-w-0 flex-1 font-mono" />
                    <button type="button" onClick={() => setKeyId(crypto.randomUUID())} className="button-secondary shrink-0">Generate UUID</button>
                  </div>
                  <textarea required placeholder="-----BEGIN PUBLIC KEY-----" value={key} onChange={(event) => setKey(event.target.value)} rows={5} className="form-field w-full font-mono" />
                  <p className="text-xs text-slate-500">Format: PEM</p>
                </div>}
              </>
            )}
            {choosingScopes && (
              <>
                <p className="text-sm text-slate-400">Select the scopes this client is allowed to use.</p>
                {scopeResourcesLoading && <p role="status" className="text-sm text-slate-400">Loading scopes…</p>}
                {scopeResourcesError && (
                  <div className="flex items-center gap-3">
                    <p role="alert" className="text-sm text-red-400">{scopeResourcesError}</p>
                    <button type="button" className="button-secondary" onClick={() => void reloadScopeResources()}>Retry</button>
                  </div>
                )}
                {!scopeResourcesLoading && !scopeResourcesError && availableScopeIds.length === 0 && (
                  <p className="text-sm text-slate-500">No scopes available.</p>
                )}
                {availableScopeIds.length > 0 && (
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {availableScopeIds.map((scopeId) => {
                      const selected = selectedAllowedScopeIds.has(scopeId);
                      return (
                        <button
                          key={scopeId}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setSelectedAllowedScopeIds((current) => {
                            const next = new Set(current);
                            if (selected) next.delete(scopeId);
                            else next.add(scopeId);
                            return next;
                          })}
                          className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm ${selected ? 'border-slate-500 bg-slate-800 text-slate-100' : 'border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                        >
                          <span>{scopeNames[scopeId] ?? scopeId}</span>
                          <span className={`h-4 w-4 rounded border ${selected ? 'border-slate-300 bg-slate-300' : 'border-slate-600'}`} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
            {creationError && <p className="text-sm text-red-400">{creationError}</p>}
            <div className="flex gap-3">
              {creationMode === 'client' && creationStep > 1 && <button type="button" onClick={() => setCreationStep((step) => step - 1)} className="button-secondary w-full">Back</button>}
              <button type="submit" disabled={creating || !creationName.trim() || (choosingScopes && scopeResourcesLoading) || (creationMode === 'client' && creationStep === 2 && (!useClientSecret && !useAssertionKey || (useClientSecret && (!secretId.trim() || !secret)) || (useAssertionKey && (!keyId.trim() || !key))))} className="button-primary w-full">
                {creating ? 'Creating…' : creationMode === 'client' && creationStep < 3 ? 'Next' : creationMode === 'client' ? 'Create client' : 'Create resource'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
    </PageLayout>
  );
}

function mergeScopeIds(existing: string[], created: string[] = []) {
  return Array.from(new Set([...existing, ...created]));
}

function StatusBadge({ status }: { status: 'active' | 'inactive' }) {
  const isActive = status === 'active';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium ${
        isActive
          ? 'text-emerald-400 border-emerald-800 bg-emerald-950/50'
          : 'text-slate-400 border-slate-700 bg-slate-800'
      }`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

interface PanelProps {
  title: string;
  icon: typeof Boxes;
  loading: boolean;
  error: string | null;
  empty: boolean;
  pagination: ListPagination;
  children: React.ReactNode;
  action?: React.ReactNode;
}

function Panel({ title, icon: Icon, loading, error, empty, pagination, children, action }: PanelProps) {
  return (
    <section className="data-panel min-w-0">
      <div className="flex min-h-[4.5rem] flex-wrap items-center gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
          <h2 className="text-base font-semibold leading-tight text-slate-100">{title}</h2>
        </div>
        {action && <div className="ml-auto">{action}</div>}
      </div>

      {loading && (
        <div role="status" className="flex items-center justify-center py-10">
          <Loader2 aria-hidden="true" className="h-5 w-5 text-slate-400 motion-safe:animate-spin" />
          <span className="sr-only">Loading {title.toLowerCase()}…</span>
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="flex items-center gap-2 px-5 py-6 text-sm text-red-400">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {!loading && !error && empty && (
        <p className="px-5 py-10 text-center text-sm text-slate-400">No {title.toLowerCase()} yet.</p>
      )}

      {!loading && !error && !empty && children}
      <Pagination label={title} pagination={pagination} />
    </section>
  );
}
