import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { t, getRiskColor, getRiskBg } from '@/lib/i18n';
import { Settings as SettingsIcon, MapPin, Bell, Accessibility, Mic, User, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Settings({ lang = 'en', setLang }) {
  const queryClient = useQueryClient();
  const formRef = useRef(null);
  const [tab, setTab] = useState('profile');
  const [hasChanges, setHasChanges] = useState(false);

  const { data: config } = useQuery({
    queryKey: ['config'],
    queryFn: () => api.getConfig(),
  });

  const [formData, setFormData] = React.useState({
    battery_capacity_ah: 200,
    battery_voltage: 12,
    num_solar_panels: 4,
    panel_wattage: 300,
    inverter_capacity: 3000,
    installation_date: '',
    latitude: -1.2921,
    longitude: 36.8219,
    preferred_language: 'en',
    alert_sms: false,
    alert_email: true,
    alert_whatsapp: false,
    voice_enabled: true,
    font_size: 'normal',
    high_contrast: false,
    dark_mode: false,
  });

  useEffect(() => {
    if (config) {
      setFormData(prev => ({ ...prev, ...config }));
    }
  }, [config]);

  useEffect(() => {
    if (formData.dark_mode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [formData.dark_mode]);

  const mutation = useMutation({
    mutationFn: (data) => api.updateConfig(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['config']);
      setHasChanges(false);
    },
  });

  const handleChange = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
    if (formData.preferred_language !== lang) {
      setLang(formData.preferred_language);
    }
  };

  useEffect(() => {
    const speak = (e) => {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(e.currentTarget.textContent);
      utterance.lang = lang === 'sw' ? 'sw-KE' : 'en-US';
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    };

    const items = formRef.current?.querySelectorAll('.speak-on-hover') || [];
    items.forEach((item) => item.addEventListener('mouseenter', speak));
    return () => items.forEach((item) => item.removeEventListener('mouseenter', speak));
  }, [open, lang]);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'system', label: 'System', icon: SettingsIcon },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
  ];

  return (
    <div aria-label={t('settings', lang)} ref={formRef}>
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2 speak-on-hover">
        <SettingsIcon className="text-orange-500" size={24} />
        {t('settings', lang)}
      </h1>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2" role="tablist">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 whitespace-nowrap ${tab === id
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
              }`}
            role="tab"
            aria-selected={tab === id}
          >
            <Icon size={16} />
            {t(id === 'profile' ? 'profile' : id === 'system' ? 'systemSetup' : id === 'alerts' ? 'notifications' : 'Accessibility', lang) || label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <AnimatePresence mode="wait">
          {tab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 bg-white dark:bg-slate-800 p-6 rounded-2xl"
            >
              <div>
                <label className="block text-sm font-medium mb-1.5 speak-on-hover">{t('language', lang)}</label>
                <select
                  value={formData.preferred_language}
                  onChange={handleChange('preferred_language')}
                  className="w-full border dark:border-slate-600 rounded px-3 py-2.5 bg-white dark:bg-slate-800 speak-on-hover"
                >
                  <option value="en">English</option>
                  <option value="sw">Kiswahili</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                <p className="text-sm text-gray-500 dark:text-slate-400 speak-on-hover">{t('memberSince', lang)}: {new Date().toLocaleDateString()}</p>
              </div>
            </motion.div>
          )}

          {tab === 'system' && (
            <motion.div
              key="system"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 bg-white dark:bg-slate-800 p-6 rounded-2xl"
            >
              <div>
                <label className="block text-sm font-medium mb-1.5 speak-on-hover">{t('batteryAh', lang)}</label>
                <input
                  type="number"
                  value={formData.battery_capacity_ah}
                  onChange={handleChange('battery_capacity_ah')}
                  className="w-full border dark:border-slate-600 rounded px-3 py-2.5 bg-white dark:bg-slate-800 speak-on-hover"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 speak-on-hover">Number of Solar Panels</label>
                <select
                  value={formData.num_solar_panels}
                  onChange={handleChange('num_solar_panels')}
                  className="w-full border dark:border-slate-600 rounded px-3 py-2.5 bg-white dark:bg-slate-800 speak-on-hover"
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={4}>4</option>
                  <option value={6}>6</option>
                  <option value={8}>8</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 speak-on-hover">{t('location', lang)}</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="number"
                      step="0.0001"
                      placeholder="Latitude"
                      value={formData.latitude}
                      onChange={handleChange('latitude')}
                      className="w-full border dark:border-slate-600 rounded px-3 py-2.5 bg-white dark:bg-slate-800 speak-on-hover"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      step="0.0001"
                      placeholder="Longitude"
                      value={formData.longitude}
                      onChange={handleChange('longitude')}
                      className="w-full border dark:border-slate-600 rounded px-3 py-2.5 bg-white dark:bg-slate-800 speak-on-hover"
                    />
                  </div>
                </div>
                <a
                  href={`https://maps.google.com/?q=${formData.latitude},${formData.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-orange-500 hover:underline mt-2 inline-block speak-on-hover"
                >
                  View on Map
                </a>
              </div>
            </motion.div>
          )}

          {tab === 'alerts' && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 bg-white dark:bg-slate-800 p-6 rounded-2xl"
            >
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.alert_email}
                    onChange={handleChange('alert_email')}
                    className="w-5 h-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                  />
                  <span className="speak-on-hover">Email Alerts</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.alert_whatsapp}
                    onChange={handleChange('alert_whatsapp')}
                    className="w-5 h-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                  />
                  <span className="speak-on-hover">WhatsApp Alerts</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.alert_sms}
                    onChange={handleChange('alert_sms')}
                    className="w-5 h-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                  />
                  <span className="speak-on-hover">SMS Alerts</span>
                </label>
              </div>
            </motion.div>
          )}

          {tab === 'accessibility' && (
            <motion.div
              key="accessibility"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 bg-white dark:bg-slate-800 p-6 rounded-2xl"
            >
              <div>
                <label className="block text-sm font-medium mb-1.5 speak-on-hover">Font Size</label>
                <select
                  value={formData.font_size}
                  onChange={handleChange('font_size')}
                  className="w-full border dark:border-slate-600 rounded px-3 py-2.5 bg-white dark:bg-slate-800 speak-on-hover"
                >
                  <option value="normal">Normal</option>
                  <option value="large">Large</option>
                  <option value="xl">Extra Large</option>
                </select>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.high_contrast}
                  onChange={handleChange('high_contrast')}
                  className="w-5 h-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                />
                <span className="speak-on-hover">High Contrast Mode</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.dark_mode}
                  onChange={handleChange('dark_mode')}
                  className="w-5 h-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                />
                <span className="speak-on-hover">Dark Mode</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.voice_enabled}
                  onChange={handleChange('voice_enabled')}
                  className="w-5 h-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                />
                <span className="speak-on-hover">Voice Assistant Enabled</span>
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        {hasChanges && (
          <div className="sticky bottom-4 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 flex justify-end">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-6 py-2.5 bg-orange-500 dark:bg-orange-600 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 speak-on-hover"
            >
              {mutation.isPending ? t('loading', lang) : t('save', lang)}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}