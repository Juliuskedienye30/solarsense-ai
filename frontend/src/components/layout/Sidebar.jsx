import React, { useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Bell,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '@/App';
import { t } from '@/lib/i18n';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'dashboard', shortcut: 'd' },
  { to: '/analytics', icon: BarChart3, label: 'analytics', shortcut: 'a' },
  { to: '/onboarding', icon: Sun, label: 'onboarding', shortcut: 'o' },
  { to: '/reports', icon: FileText, label: 'reports', shortcut: 'r' },
  { to: '/alerts', icon: Bell, label: 'alerts', shortcut: 't' },
  { to: '/settings', icon: Settings, label: 'settings', shortcut: 's' },
];

export default function Sidebar({ lang = 'en', isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const closeBtnRef = useRef(null);
  const firstNavItemRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          onClose();
          closeBtnRef.current?.focus();
        }
        if (e.key === 'Tab') {
          const focusables = document.querySelectorAll('.sidebar-focusable');
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              last.focus();
              e.preventDefault();
            } else if (!e.shiftKey && document.activeElement === last) {
              first.focus();
              e.preventDefault();
            }
          }
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      const timer = setTimeout(() => firstNavItemRef.current?.focus(), 100);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        clearTimeout(timer);
      };
    }
  }, [isOpen, onClose]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={onClose}
          aria-label="Close menu overlay"
        />
      )}
      <aside
        className={`
          bg-white dark:bg-slate-800 border-r dark:border-slate-700 w-64 flex flex-col p-4
          fixed md:static inset-y-0 left-0 z-40
          transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
          transition-transform duration-200
        `}
        aria-label="Sidebar"
        aria-hidden={!isOpen && window.innerWidth < 768}
      >
        <div className="mb-8 px-2 sidebar-focusable">
          <div className="flex items-center gap-2">
            <Sun className="text-orange-500" size={24} aria-hidden="true" />
            <h1 className="text-xl font-bold text-orange-500">SolarSense AI</h1>
          </div>
        </div>

        <nav className="flex-1" role="navigation">
          {navItems.map(({ to, icon: Icon, label, shortcut }, index) => (
            <NavLink
              key={to}
              ref={index === 0 ? firstNavItemRef : undefined}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg mb-1 sidebar-focusable min-h-[44px] ${isActive
                  ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400'
                  : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`
              }
              onClick={onClose}
              aria-label={`${t(label, lang)}${shortcut ? ` (Alt+${shortcut})` : ''}`}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{t(label, lang)}</span>
            </NavLink>
          ))}

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-lg mb-1 sidebar-focusable min-h-[44px] ${isActive
                ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400'
                : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
              }`
            }
            onClick={onClose}
            aria-label={t('profile', lang)}
          >
            <User size={20} aria-hidden="true" />
            <span>{t('profile', lang)}</span>
          </NavLink>

          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg mb-1 sidebar-focusable min-h-[44px] ${isActive
                  ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400'
                  : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`
              }
              onClick={onClose}
              aria-label={t('admin', lang)}
            >
              <Shield size={20} aria-hidden="true" />
              <span>{t('admin', lang)}</span>
            </NavLink>
          )}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-3 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 sidebar-focusable min-h-[44px]"
          aria-label={t('logout', lang)}
        >
          <LogOut size={20} aria-hidden="true" />
          <span>{t('logout', lang)}</span>
        </button>
      </aside>
    </>
  );
}