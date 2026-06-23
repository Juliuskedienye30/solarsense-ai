import React, { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { t, getRiskColor, getRiskBg } from '@/lib/i18n';
import { X, Zap } from 'lucide-react';

export default function EnergyUsageForm({ open, onClose, onSuccess, lang = 'en' }) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [consumptionKwh, setConsumptionKwh] = useState('');
  const [solarGenerated, setSolarGenerated] = useState('');
  const [showApplianceBreakdown, setShowApplianceBreakdown] = useState(false);
  const [appliances, setAppliances] = useState({
    lighting: 0,
    fridge: 0,
    tv: 0,
    phoneCharging: 0,
    waterPump: 0,
  });
  const queryClient = useQueryClient();
  const formRef = useRef(null);

  const mutation = useMutation({
    mutationFn: (data) => api.addEnergy(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['energy']);
      onSuccess?.();
    },
  });

  useEffect(() => {
    if (open) {
      setConsumptionKwh('');
      setSolarGenerated('');
      setShowApplianceBreakdown(false);
      setAppliances({ lighting: 0, fridge: 0, tv: 0, phoneCharging: 0, waterPump: 0 });
    }
  }, [open]);

  useEffect(() => {
    if (consumptionKwh && !solarGenerated) {
      const consumption = parseFloat(consumptionKwh) || 0;
      const estimatedSolar = Math.min(consumption * 1.2, 10);
      setSolarGenerated(estimatedSolar.toFixed(1));
    }
  }, [consumptionKwh, solarGenerated]);

  useEffect(() => {
    const totalAppliance = Object.values(appliances).reduce((sum, v) => sum + (parseFloat(v) || 0), 0);
    if (consumptionKwh && showApplianceBreakdown) {
      setAppliances((prev) => ({
        ...prev,
        other: Math.max(0, (parseFloat(consumptionKwh) || 0) - totalAppliance),
      }));
    }
  }, [consumptionKwh]);

  const handleApplianceChange = (key) => (e) => {
    const value = parseFloat(e.target.value) || 0;
    setAppliances((prev) => {
      const newVals = { ...prev, [key]: value };
      const total = Object.entries(newVals)
        .filter(([k]) => k !== 'other')
        .reduce((sum, [, v]) => sum + (parseFloat(v) || 0), 0);
      if (consumptionKwh) {
        newVals.other = Math.max(0, (parseFloat(consumptionKwh) || 0) - total);
      }
      return newVals;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({
      date,
      consumption_kwh: parseFloat(consumptionKwh),
      solar_generation_kwh: parseFloat(solarGenerated),
    });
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

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" role="dialog" aria-label={t('addEntry', lang)}>
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" ref={formRef}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold speak-on-hover">{t('addEntry', lang)}</h2>
          <button
            onClick={onClose}
            aria-label={lang === 'sw' ? 'Funga' : 'Close'}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 speak-on-hover"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 speak-on-hover">{t('date', lang)}</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full border dark:border-slate-600 rounded px-3 py-2.5 speak-on-hover bg-white dark:bg-slate-800"
              aria-label={t('date', lang)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 speak-on-hover">{t('consumption', lang)} (kWh)</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={consumptionKwh}
              onChange={(e) => setConsumptionKwh(e.target.value)}
              required
              className="w-full border dark:border-slate-600 rounded px-3 py-2.5 speak-on-hover bg-white dark:bg-slate-800 text-lg font-semibold"
              aria-label={t('consumption', lang)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 speak-on-hover">{t('generation', lang)} (kWh)</label>
            <div className="relative">
              <input
                type="number"
                min="0"
                step="0.1"
                value={solarGenerated}
                onChange={(e) => setSolarGenerated(e.target.value)}
                className="w-full border dark:border-slate-600 rounded px-3 py-2.5 pr-10 speak-on-hover bg-white dark:bg-slate-800 text-lg font-semibold"
                aria-label={t('generation', lang)}
              />
              <Zap size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-orange-500" />
            </div>
            <p className="text-xs text-gray-400 mt-1">{t('autoCalculated', lang)} · AI estimation</p>
          </div>

          <button
            type="button"
            onClick={() => setShowApplianceBreakdown(!showApplianceBreakdown)}
            className="text-sm text-orange-600 dark:text-orange-400 underline speak-on-hover"
            aria-label={showApplianceBreakdown ? t('hideMore', lang) : t('applianceBreakdown', lang)}
          >
            {showApplianceBreakdown ? t('hideMore', lang) : t('applianceBreakdown', lang)}
          </button>

          {showApplianceBreakdown && (
            <div className="space-y-3 animate-fadeIn">
              <p className="text-xs text-gray-500 dark:text-slate-400">{t('autoCalculated', lang)}</p>

              {Object.entries(appliances).map(([key, value]) => key !== 'other' && (
                <div key={key}>
                  <label className="block text-xs mb-1 capitalize speak-on-hover">{t(key, lang)}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={value}
                    onChange={handleApplianceChange(key)}
                    className="w-full border dark:border-slate-600 rounded px-3 py-2 text-sm speak-on-hover bg-white dark:bg-slate-800"
                    aria-label={t(key, lang)}
                  />
                </div>
              ))}

              {appliances.other !== undefined && (
                <div>
                  <label className="block text-xs mb-1 speak-on-hover">{t('other', lang)}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={appliances.other}
                    readOnly
                    className="w-full border dark:border-slate-600 rounded px-3 py-2 text-sm bg-gray-50 dark:bg-slate-700"
                    aria-label={t('other', lang)}
                  />
                </div>
              )}
            </div>
          )}

          <p className="text-sm text-gray-500 dark:text-slate-400 speak-on-hover">{t('aiWillEstimate', lang)}</p>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 speak-on-hover min-w-[100px]"
              aria-label={t('cancel', lang)}
            >
              {t('cancel', lang)}
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-4 py-2 bg-orange-500 dark:bg-orange-600 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 speak-on-hover min-w-[100px]"
              aria-label={t('save', lang)}
            >
              {mutation.isPending ? t('loading', lang) : t('save', lang)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}