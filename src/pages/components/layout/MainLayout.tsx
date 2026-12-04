import { useId, useState } from 'react';
import { useAuth } from '../../../modules/auth/AuthContext';
import { isAdminRole } from '../../../modules/auth/domain/User';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useSubscriptions } from '../../hooks/useSubscriptions';
import { Dropdown } from '../forms/Dropdown';
import { Sidebar, SectionId } from './Sidebar';
import { Topbar } from './Topbar';
import { DashboardPage } from '../../DashboardPage';
import { UsersPage } from '../../UsersPage';
import { ErrorsPage } from '../../ErrorsPage';
import { EventsPage } from '../../EventsPage';
import { SubscriptionsPage } from '../../SubscriptionsPage';

const systemSections: SectionId[] = ['subscriptions', 'users', 'errors', 'events'];

export function MainLayout() {
  const { role, useCases } = useAuth();
  const { profile } = useUserProfile();
  const subscriptionList = useSubscriptions();
  const { subscriptions, loading, error, reload } = subscriptionList;
  const subscriptionLabelId = useId();
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard');
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState<string | null>(null);
  const isAdmin = isAdminRole(role);
  const gasSubscription = subscriptions.find(
    (subscription) => subscription.isSystem && subscription.name.trim().toLowerCase() === 'gas',
  );
  const activeSubscription = subscriptions.find((subscription) => subscription.id === selectedSubscriptionId)
    ?? (isAdmin ? gasSubscription : undefined)
    ?? subscriptions.find((subscription) => !subscription.isSystem)
    ?? subscriptions[0];
  const subscriptionId = activeSubscription?.id ?? '';
  const canAccessSystemSections = isAdmin && !!gasSubscription && subscriptionId === gasSubscription.id;
  const sections: SectionId[] = ['dashboard'];
  if (canAccessSystemSections) sections.push(...systemSections);
  const section = sections.includes(activeSection) ? activeSection : 'dashboard';

  const switchSubscription = (id: string) => {
    setSelectedSubscriptionId(id);
    if (id !== gasSubscription?.id && systemSections.includes(section)) {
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
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-400">
            <span id={subscriptionLabelId}>Subscription</span>
            <Dropdown
              value={subscriptionId}
              options={subscriptions.map((subscription) => ({ value: subscription.id, label: subscription.name }))}
              onChange={switchSubscription}
              placeholder={loading ? 'Loading subscriptions…' : error ? 'Subscriptions unavailable' : 'No subscriptions'}
              labelledBy={subscriptionLabelId}
              className="w-56"
            />
          </div>
        </Topbar>

        <main key={subscriptionId} className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 flex items-center gap-3 text-sm text-red-400" role="alert">
              <span>{error}</span>
              <button type="button" onClick={() => void reload()} className="rounded border border-slate-700 px-2 py-1 text-slate-200 hover:bg-slate-800">Retry</button>
            </div>
          )}
          {section === 'dashboard' && activeSubscription && (
            <DashboardPage activeSubscription={activeSubscription} />
          )}
          {section === 'subscriptions' && <SubscriptionsPage subscriptionList={subscriptionList} />}
          {section === 'users' && <UsersPage subscriptionList={subscriptionList} />}
          {section === 'errors' && <ErrorsPage />}
          {section === 'events' && <EventsPage />}
          {!loading && !error && !activeSubscription && (
            <p className="text-sm text-slate-400">No subscriptions available.</p>
          )}
        </main>
      </div>
    </div>
  );
}
