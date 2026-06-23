import React from 'react';
import { Menu, LogOut, Globe, Shield } from 'lucide-react';
import { t } from '@/lib/i18n';
import { useAuth } from '@/App';

const pageTitles = {
  '/': 'dashboard',
  '/dashboard': 'dashboard',
  '/analytics': 'analytics',
  '/reports': 'reports',
  '/alerts': 'alerts',
  '/settings': 'settings',
  '/profile': 'profile',
  '/admin': 'admin',
};

export default function TopBar({ lang = 'en', setLang, onMenuOpen }) {
  const { user, logout } = useAuth();
  const location = window.location.pathname;
  const titleKey = Object.keys(pageTitles).find((k) => location.startsWith(k)) || '/';
  const title = t(pageTitles[titleKey], lang);

  const toggleLang = () => setLang(lang === 'en' ? 'sw' : 'en');

  return (
    <header className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 px-4 py-3 flex items-center justify-between md:hidden" aria-label="Top bar">
      <button onClick={onMenuOpen} aria-label="Open menu" className="sidebar-focusable min-h-[44px]">
        <Menu size={24} />
      </button>
      <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-100 speak-on-hover">{title}</h2>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleLang}
          className="flex items-center gap-1 px-2 py-1 text-sm border dark:border-slate-600 rounded hover:bg-gray-50 dark:hover:bg-slate-700 sidebar-focusable min-h-[44px]"
          aria-label="Toggle language"
        >
          <Globe size={16} aria-hidden="true" />
          <span>{lang.toUpperCase()}</span>
        </button>
        {user?.role === 'admin' && (
          <span className="px-2 py-1 text-xs bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 rounded-full font-medium">
            <Shield size={12} className="inline mr-1" aria-hidden="true" />
            ADMIN
          </span>
        )}
        <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">
          {user?.email?.[0]?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}