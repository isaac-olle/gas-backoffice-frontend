import { LayoutDashboard, Users as UsersIcon, AlertTriangle, Activity, CreditCard, LucideIcon } from 'lucide-react';
import { GasStationIcon } from '../icons/GasStationIcon';

export type SectionId = 'dashboard' | 'subscriptions' | 'users' | 'errors' | 'events';

interface NavItem {
  id: SectionId;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Clients & Resources', icon: LayoutDashboard },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'users', label: 'Users', icon: UsersIcon },
  { id: 'errors', label: 'Errors', icon: AlertTriangle },
  { id: 'events', label: 'Events', icon: Activity },
];

interface SidebarProps {
  sections: SectionId[];
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
}

export function Sidebar({ sections, activeSection, onNavigate }: SidebarProps) {
  const items = NAV_ITEMS.filter((item) => sections.includes(item.id));

  return (
    <aside className="flex shrink-0 flex-col border-b border-slate-800 bg-slate-900 lg:sticky lg:top-0 lg:h-screen lg:w-56 lg:border-b-0 lg:border-r">
      <div className="flex h-14 shrink-0 items-center gap-3 px-4 lg:h-16 lg:px-5">
        <div className="rounded-lg bg-red-500/10 p-2 text-red-400">
          <GasStationIcon className="h-5 w-5" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-slate-100">
          GAS
        </span>
      </div>

      <nav aria-label="Main navigation" className="flex flex-wrap gap-1 px-3 pb-3 pt-1 lg:flex-col lg:flex-nowrap lg:overflow-y-auto lg:pt-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeSection;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
              className={`relative flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors lg:w-full ${
                isActive
                  ? 'bg-slate-800 text-slate-100 before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-red-500'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
