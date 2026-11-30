import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

interface NavbarProps {
  clubName: string;
  themeColor: string;
  onLogout: () => void;
  currentTime: Date;
}

export const Navbar: React.FC<NavbarProps> = ({
  clubName,
  themeColor,
  onLogout,
  currentTime,
}) => {
  const { user, settings } = useAppContext();
  
  // Build tabs based on user permissions
  const allTabs: { id: string; label: string; path: string; permission?: string }[] = [
    { id: 'counter', label: 'Tables', path: '/', permission: 'can_manage_billiard' },
    { id: 'ps4', label: 'PS4', path: '/ps4', permission: 'can_manage_ps4' },
    { id: 'bar', label: 'Bar', path: '/bar', permission: 'can_manage_bar' },
    { id: 'analytics', label: 'Stats', path: '/analytics', permission: 'can_view_analytics' },
    { id: 'admin', label: 'Admin', path: '/admin', permission: 'can_manage_settings' },
  ];
  
  // Pages switched off in the settings (Admin > Paramètres)
  const disabledPaths = new Set<string>();
  if (settings.ps4_enabled === false) disabledPaths.add('/ps4');
  if (settings.bar_enabled === false) disabledPaths.add('/bar');

  // Filter tabs based on user permissions (admin sees all)
  const tabs = allTabs.filter(tab => {
    if (disabledPaths.has(tab.path)) return false;
    if (user?.role === 'admin') return true;
    if (!tab.permission) return true;
    return user?.[tab.permission as keyof typeof user] === true;
  });

  return (
    <nav className="sticky top-0 z-[60] bg-black/80 backdrop-blur-2xl border-b border-white/5 px-4 md:px-8 py-3 md:py-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3 md:gap-6 min-w-0">
        <h2
          style={{ color: themeColor }}
          className="font-black text-2xl italic tracking-tighter whitespace-nowrap"
        >
          {clubName}
        </h2>
        <div className="flex bg-zinc-900/50 p-1 rounded-2xl border border-white/5 gap-1 overflow-x-auto max-w-full">
          {tabs.map(t => (
            <NavLink
              key={t.id}
              to={t.path}
              className={({ isActive }) =>
                `px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                  isActive
                    ? 'bg-zinc-800 text-white shadow-xl'
                    : 'text-zinc-500 hover:text-white'
                }`
              }
            >
              {t.label}
            </NavLink>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4 text-xs font-bold text-zinc-500">
        {currentTime.toLocaleTimeString('fr-FR')}
        <button
          onClick={onLogout}
          className="p-2.5 bg-zinc-900 rounded-xl hover:bg-red-500/20 text-zinc-500 hover:text-red-500 border border-white/5"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
