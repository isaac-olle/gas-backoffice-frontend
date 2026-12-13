import { ReactNode, useState, useRef, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import { UserProfile } from '../../../modules/user_profile/domain/UserProfile';
import { UserRole } from '../../../modules/auth/domain/User';

interface TopbarProps {
  profile: UserProfile | null;
  role: UserRole | null;
  onSignOut: () => void;
  children: ReactNode;
}

export function Topbar({ profile, role, onSignOut, children }: TopbarProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = profile?.displayName
    ? profile.displayName
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-950 px-4 sm:px-8">
      {children}
      <div className="relative shrink-0" ref={containerRef}>
        <button
          type="button"
          aria-label="Account"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800"
        >
          {profile?.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt=""
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            initials
          )}
        </button>

        {open && (
          <div className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-xl shadow-black/30">
            <p className="text-sm font-medium text-slate-200 truncate">
              {profile?.displayName ?? 'Usuari'}
            </p>
            <p className="text-xs text-slate-400 truncate mt-0.5">{profile?.email}</p>
            {role && (
              <p className="text-xs text-slate-500 capitalize mt-1">
                Role: <span className="font-medium text-slate-300">{formatRole(role)}</span>
              </p>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="button-secondary mt-4 w-full"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

function formatRole(role: string): string {
  return role.replace(/[-_]+/g, ' ');
}
