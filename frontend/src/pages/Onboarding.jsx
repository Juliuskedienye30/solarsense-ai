import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { t } from '@/lib/i18n';
import { Sun, Battery, Zap, MapPin, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SMART_DEFAULTS = {
  battery_capacity_ah: 200,
  num_solar_panels: 4,
  latitude: -1.2921,
  longitude: 36.8219,
};

export default function Onboarding({ lang = 'en' }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [batteryCapacity, setBatteryCapacity] = useState(200);
  const [panelCount, setPanelCount] = useState(4);
  const [location, setLocation] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const formRef = useRef(null);

  const mutation = useMutation({
    mutationFn: (data) => api.updateConfig(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['config']);
      navigate('/dashboard', { replace: true });
    },
  });

  useEffect(() => {
    const speak = (e) => {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(e.currentTarget.textContent);
      utterance.lang = lang === 'sw' ? 'sw-KE' : 'en-US';
      window.speechSynthesis.speak(utterance);
    };

    const items = formRef.current?.querySelectorAll('.speak-on-hover') || [];
    items.forEach((item) => item.addEventListener('mouseenter', speak));
    return () => items.forEach((item) => item.removeEventListener('mouseenter', speak));
  }, [lang]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocation(SMART_DEFAULTS.latitude + ',' + SMART_DEFAULTS.longitude);
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(`${pos.coords.latitude},${pos.coords.longitude}`);
        setDetecting(false);
      },
      () => {
        setLocation(SMART_DEFAULTS.latitude + ',' + SMART_DEFAULTS.longitude);
        setDetecting(false);
      }
    );
  };

  const handleSkip = () => {
    mutation.mutate(SMART_DEFAULTS);
  };

  const handleComplete = () => {
    mutation.mutate({
      battery_capacity_ah: batteryCapacity,
      num_solar_panels: panelCount,
      latitude: location ? parseFloat(location.split(',')[0]) : SMART_DEFAULTS.latitude,
      longitude: location ? parseFloat(location.split(',')[1]) : SMART_DEFAULTS.longitude,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 p-4" ref={formRef}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-300/30 dark:bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-amber-300/20 dark:bg-amber-500/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-100 dark:border-slate-700"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 shadow-lg mb-4">
            <Sun className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white speak-on-hover">{t('welcome', lang)}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 speak-on-hover">{t('welcomeMessage', lang)}</p>
        </div>

        <div className="flex justify-center mb-6 gap-2">
          {[1, 2, 3].map(s => (
            <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= s ? 'bg-orange-500 text-white' : 'bg-gray-200 dark:bg-slate-700'}`} aria-label={`Step ${s}`}>
              {step > s ? <Check size={16} /> : s}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="text-center space-y-2">
                <Battery className="w-12 h-12 text-orange-500 mx-auto" />
                <h2 className="text-lg font-semibold speak-on-hover">{t('onboardingStep1', lang)}</h2>
              </div>

              <div className="space-y-4">
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="10"
                  value={batteryCapacity}
                  onChange={(e) => setBatteryCapacity(parseInt(e.target.value))}
                  className="w-full h-12 appearance-none bg-gray-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  aria-label={t('batteryAh', lang)}
                />
                <div className="text-center">
                  <span className="text-3xl font-bold text-orange-600 dark:text-orange-400">{batteryCapacity}Ah</span>
                </div>
                <p className="text-sm text-center text-gray-500 dark:text-slate-400 speak-on-hover">{t('smartDefaults', lang)}</p>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="text-center space-y-2">
                <Zap className="w-12 h-12 text-orange-500 mx-auto" />
                <h2 className="text-lg font-semibold speak-on-hover">{t('onboardingStep2', lang)}</h2>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 4, 6, 8].map(count => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setPanelCount(count)}
                    className={`py-4 rounded-xl font-medium transition min-h-[44px] ${panelCount === count
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                      }`}
                    aria-label={`${count} panels`}
                  >
                    {count}
                  </button>
                ))}
              </div>
              <p className="text-sm text-center text-gray-500 dark:text-slate-400 speak-on-hover">{t('smartDefaults', lang)}</p>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="text-center space-y-2">
                <MapPin className="w-12 h-12 text-orange-500 mx-auto" />
                <h2 className="text-lg font-semibold speak-on-hover">{t('onboardingStep3', lang)}</h2>
              </div>

              <div className="text-center space-y-4">
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={detecting}
                  className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 speak-on-hover"
                  aria-label={t('autoDetect', lang)}
                >
                  {detecting ? 'Detecting...' : t('autoDetect', lang)}
                </button>

                {location && (
                  <p className="text-sm text-gray-600 dark:text-slate-300 speak-on-hover">
                    {location === `${SMART_DEFAULTS.latitude},${SMART_DEFAULTS.longitude}`
                      ? lang === 'sw' ? 'Kutumia Nairobi (chaguo)' : 'Using Nairobi (default)'
                      : location}
                  </p>
                )}

                <p className="text-sm text-gray-500 dark:text-slate-400 speak-on-hover">{t('smartDefaults', lang)}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-between items-center mt-8">
          <button
            type="button"
            onClick={() => setStep(s => Math.max(1, s - 1))}
            disabled={step === 1}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-gray-600 dark:text-slate-300 disabled:opacity-50 speak-on-hover"
            aria-label={t('back', lang)}
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="px-4 py-2 rounded-lg border-2 border-orange-500 text-orange-600 dark:text-orange-400 font-medium hover:bg-orange-50 dark:hover:bg-orange-500/10 speak-on-hover"
            aria-label={t('skip', lang)}
          >
            {t('skip', lang)}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep(s => Math.min(3, s + 1))}
              className="px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600 speak-on-hover"
              aria-label={t('next', lang)}
            >
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleComplete}
              disabled={mutation.isPending}
              className="px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50 speak-on-hover"
              aria-label={t('done', lang)}
            >
              {mutation.isPending ? t('loading', lang) : t('done', lang)}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}