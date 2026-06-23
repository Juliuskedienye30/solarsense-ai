import React, { useState, useEffect, createContext, useContext } from 'react';
import { Outlet, Navigate, BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Loader2 } from "lucide-react";
import { api, onAuthLogout } from '@/api/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Profile from '@/pages/Profile';
import Dashboard from '@/pages/Dashboard';
import Analytics from '@/pages/Analytics';
import Reports from '@/pages/Reports';
import Alerts from '@/pages/Alerts';
import Settings from '@/pages/Settings';
import Admin from '@/pages/Admin';
import Onboarding from '@/pages/Onboarding';

// Layout
import AppLayout from '@/components/layout/AppLayout';

const queryClient = new QueryClient();

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  useEffect(() => {
    onAuthLogout(() => {
      setUser(null);
      queryClient.clear();
    });
  }, []);

  useEffect(() => {
    if (localStorage.getItem('access_token')) {
      api.me().then(setUser).catch(() => localStorage.removeItem('access_token')).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && !loading) {
      api.getConfig().then((config) => {
        const hasConfig = config && (config.battery_capacity_ah || config.num_solar_panels);
        setNeedsOnboarding(!hasConfig);
      }).catch(() => {
        setNeedsOnboarding(true);
      });
    }
  }, [user, loading]);

  const login = async (email, password) => {
    const { access_token } = await api.login(email, password);
    localStorage.setItem('access_token', access_token);
    localStorage.removeItem('demo_data_seeded');
    try {
      const me = await api.me();
      setUser(me);
      return me;
    } catch {
      localStorage.removeItem('access_token');
      localStorage.removeItem('demo_data_seeded');
      throw new Error('Login failed. Please try again.');
    }
  };

  const logout = () => { localStorage.removeItem('access_token'); localStorage.removeItem('demo_data_seeded'); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, needsOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

function setupHoverSpeech(lang) {
  const speak = (event) => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(event.currentTarget.textContent);
    utterance.lang = lang === 'sw' ? 'sw-KE' : 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const items = document.querySelectorAll('.speak-on-hover');
  items.forEach((item) => item.addEventListener('mouseenter', speak));
  return () => items.forEach((item) => item.removeEventListener('mouseenter', speak));
}

function ProtectedRoute() {
  const { user, loading, needsOnboarding } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (needsOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}

function AdminRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <div className="text-center p-6 bg-white dark:bg-slate-800 rounded-2xl max-w-md" role="alert" aria-live="polite">
          <h2 className="text-xl font-bold mb-2 text-red-600 dark:text-red-400">Access denied</h2>
          <p className="text-gray-600 dark:text-slate-400 mb-4">Admin privileges required. Redirecting to dashboard...</p>
          <button onClick={() => window.location.href = '/dashboard'} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

export default function App() {
  const [lang, setLang] = useState('en');

  useEffect(() => setupHoverSpeech(lang), [lang]);

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/onboarding" element={<Onboarding lang={lang} />} />
              <Route element={<AppLayout lang={lang} setLang={setLang} />}>
                <Route path="/" element={<Dashboard lang={lang} />} />
                <Route path="/dashboard" element={<Dashboard lang={lang} />} />
                <Route path="/analytics" element={<Analytics lang={lang} />} />
                <Route path="/reports" element={<Reports lang={lang} />} />
                <Route path="/alerts" element={<Alerts lang={lang} />} />
                <Route path="/settings" element={<Settings lang={lang} setLang={setLang} />} />
                <Route path="/profile" element={<Profile lang={lang} />} />
              </Route>
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<Admin lang={lang} />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </QueryClientProvider>
    </AuthProvider>
  );
}