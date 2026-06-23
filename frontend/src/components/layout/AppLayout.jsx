import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import AIChatButton from '@/components/chat/AIChatButton';
import VoiceAssistantButton from '@/components/voice/VoiceAssistantButton';
import { useAuth } from '@/App';
import { t } from '@/lib/i18n';

export default function AppLayout({ lang, setLang }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleToggleLang = () => setLang(l => l === 'en' ? 'sw' : 'en');
    window.addEventListener('toggle-language', handleToggleLang);
    return () => window.removeEventListener('toggle-language', handleToggleLang);
  }, [setLang]);

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900">
      <div className="sr-only" aria-live="polite" aria-atomic="true" id="screen-reader-announcer">
        {t('dashboard', lang)} - SolarSense AI
      </div>

      <Sidebar
        lang={lang}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        aria-label={t('dashboard', lang)}
      />

      <div className="flex flex-col flex-1 overflow-hidden md:ml-0">
        <TopBar
          lang={lang}
          setLang={setLang}
          onMenuOpen={() => setSidebarOpen(true)}
          aria-label="Top navigation"
        />
        <main
          className="flex-1 overflow-auto p-4 sm:p-6 max-w-6xl mx-auto w-full"
          aria-label="Main content"
          id="main-content"
          tabIndex="-1"
        >
          <Outlet />
        </main>
      </div>

      <AIChatButton lang={lang} aria-label="Open AI Assistant" />
      <VoiceAssistantButton lang={lang} batteryData={[]} aria-label="Voice Assistant" />
    </div>
  );
}