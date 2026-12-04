import { useState } from 'react';
import { useAuth } from '../../../modules/auth/AuthContext';
import { isAdminRole } from '../../../modules/auth/domain/User';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useSubscriptions } from '../../hooks/useSubscriptions';
import { Sidebar, SectionId } from './Sidebar';
import { Topbar } from './Topbar';
import { DashboardPage } from '../../DashboardPage';
import { UsersPage } from '../../UsersPage';
import { ErrorsPage } from '../../ErrorsPage';
import { EventsPage } from '../../EventsPage';
import { SubscriptionsPage } from '../../SubscriptionsPage';

const globalSections: SectionId[] = ['subscriptions', 'errors', 'events'];

export function MainLayout() {
  const { role, useCases } = useAuth();
  const { profile } = useUserProfile();
  const subscriptionList = useSubscriptions();
  const { subscriptions, loading, error, reload } = subscriptionList;
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard');
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState<string | null>(null);
  const isAdmin = isAdminRole(role);
  const globalSelected = isAdmin && selectedSubscriptionId === '';
  const activeSubscription = globalSelected ? undefined : (
    subscriptions.find((subscription) => subscription.id === selectedSubscriptionId)
    ?? subscriptions.find((subscription) => !subscription.isSystem)
    ?? subscriptions[0]
  );
  const globalView = isAdmin && (globalSelected || (!loading && !error && !activeSubscription));
  const subscriptionId = activeSubscription?.id ?? '';
  const sections: SectionId[] = ['dashboard'];
  if (isAdmin) sections.push('users');
  if (globalView) sections.push(...globalSections);
  const section = sections.includes(activeSection) ? activeSection : 'dashboard';

  const switchSubscription = (id: string) => {
    setSelectedSubscriptionId(id);
    if (id && globalSections.includes(section)) {
      setActiveSection('dashboard');
    }
  };

  const handleSignOut = async () => {
    try {
      await useCases.signOut();
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 bg-[radial-gradient(ellipse_26rem_18rem_at_top_left,theme(colors.red.900),theme(colors.slate.900)_100%)] flex">
      <Sidebar sections={sections} activeSection={section} onNavigate={setActiveSection} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar profile={profile} role={role} onSignOut={handleSignOut}>
          <label className="flex min-w-0 items-center gap-2 text-sm text-slate-400">
            <span>Subscription</span>
            <select
              value={globalView ? '' : activeSubscription?.id ?? 'unavailable'}
              onChange={(event) => switchSubscription(event.target.value)}
              disabled={!isAdmin && subscriptions.length === 0}
              className="min-w-0 max-w-64 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-red-500 disabled:opacity-60"
            >
              {isAdmin && <option value="">Global administration</option>}
              {!activeSubscription && !globalView && (
                <option value="unavailable" disabled>{loading ? 'Loading subscriptions…' : error ? 'Subscriptions unavailable' : 'No subscriptions'}</option>
              )}
              {subscriptions.map((subscription) => (
                <option key={subscription.id} value={subscription.id}>{subscription.name}</option>
              ))}
            </select>
          </label>
        </Topbar>

        <main key={subscriptionId} className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 flex items-center gap-3 text-sm text-red-400" role="alert">
              <span>{error}</span>
              <button type="button" onClick={() => void reload()} className="rounded border border-slate-700 px-2 py-1 text-slate-200 hover:bg-slate-800">Retry</button>
            </div>
          )}
          {section === 'dashboard' && (activeSubscription || globalView) && (
            <DashboardPage activeSubscription={activeSubscription} subscriptions={subscriptions} />
          )}
          {section === 'subscriptions' && globalView && <SubscriptionsPage subscriptionList={subscriptionList} />}
          {section === 'users' && isAdmin && (activeSubscription || globalView) && (
            <UsersPage activeSubscription={activeSubscription} subscriptionList={subscriptionList} />
          )}
          {section === 'errors' && globalView && <ErrorsPage />}
          {section === 'events' && globalView && <EventsPage />}
          {!loading && !error && !activeSubscription && !globalView && (
            <p className="text-sm text-slate-400">No subscriptions available.</p>
          )}
        </main>
      </div>
    </div>
  );
}
