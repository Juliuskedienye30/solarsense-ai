import React, { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { t, getRiskColor, getRiskBg } from '@/lib/i18n';
import { X } from 'lucide-react';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

export default function BatteryReadingForm({ open, onClose, onSuccess, lang = 'en' }) {
  const [chargeLevel, setChargeLevel] = useState(50);
  const [systemType, setSystemType] = useState('lead-acid');
  const [estimates, setEstimates] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const queryClient = useQueryClient();
  const formRef = useRef(null);

  const mutation = useMutation({
    mutationFn: (data) => api.addBattery(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['battery']);
      onSuccess?.();
      setEstimates(null);
    },
  });

  useEffect(() => {
    if (open) {
      setEstimates(null);
      setChargeLevel(50);
      setSystemType('lead-acid');
      setShowAdvanced(false);
    }
  }, [open]);

  const getAIEstimates = async (level, system) => {
    setEstimating(true);
    try {
      const apiKey = import.meta.env.VITE_GROQ_KEY;
      if (!apiKey) throw new Error('Groq API key missing');

      const response = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: 'You are a solar battery expert. Given a battery charge level and system type, provide realistic estimates for voltage (V), temperature (C), health status (good/fair/poor), and risk level (low/medium/high). Return ONLY JSON with keys: voltage, temperature, health_status, risk_level. No explanation.',
            },
            {
              role: 'user',
              content: `Charge level: ${level}%, System type: ${system}. Provide realistic estimates.`,
            },
          ],
        }),
      });

      if (!response.ok) throw new Error('API error');
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || '{}';
      const parsed = JSON.parse(reply);
      setEstimates(parsed);
    } catch {
      setEstimates({ voltage: null, temperature: null, health_status: 'unknown', risk_level: 'medium' });
    } finally {
      setEstimating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({
      charge_level: parseFloat(chargeLevel),
      voltage: estimates?.voltage,
      temperature: estimates?.temperature,
      health_status: estimates?.health_status,
      risk_level: estimates?.risk_level,
    });
  };

  useEffect(() => {
    if (chargeLevel && !estimates) {
      const timer = setTimeout(() => getAIEstimates(chargeLevel, systemType), 500);
      return () => clearTimeout(timer);
    }
  }, [chargeLevel, systemType, estimates]);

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

  const chargeInt = Math.round(chargeLevel);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" role="dialog" aria-label={t('addReading', lang)}>
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-md" ref={formRef}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold speak-on-hover">{t('addReading', lang)}</h2>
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
            <label className="block text-sm font-medium mb-2 speak-on-hover">{t('batteryPercent', lang)}</label>
            <div className="relative">
              <input
                type="range"
                min="0"
                max="100"
                value={chargeLevel}
                onChange={(e) => setChargeLevel(parseFloat(e.target.value))}
                className="w-full h-12 appearance-none bg-gray-200 dark:bg-slate-700 rounded-lg cursor-pointer slider-track"
                aria-label={t('batteryPercent', lang)}
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-orange-600 dark:text-orange-400">{chargeInt}%</span>
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-orange-600 dark:text-orange-400 underline speak-on-hover"
            aria-label={showAdvanced ? t('hideMore', lang) : t('showMore', lang)}
          >
            {showAdvanced ? t('hideMore', lang) : t('showMore', lang)}
          </button>

          {showAdvanced && (
            <div className="space-y-3 animate-fadeIn">
              <div>
                <label className="block text-sm mb-1 speak-on-hover">{t('batteryType', lang)}</label>
                <select
                  value={systemType}
                  onChange={(e) => { setSystemType(e.target.value); setEstimates(null); }}
                  className="w-full border dark:border-slate-600 rounded px-3 py-2 speak-on-hover bg-white dark:bg-slate-800"
                  aria-label={t('batteryType', lang)}
                >
                  <option value="lead-acid">{lang === 'sw' ? 'Betri ya Lead-Acid' : 'Lead-Acid Battery'}</option>
                  <option value="lithium">{lang === 'sw' ? 'Betri ya Lithium' : 'Lithium Battery'}</option>
                  <option value="agm">{lang === 'sw' ? 'Betri ya AGM' : 'AGM Battery'}</option>
                </select>
              </div>
            </div>
          )}

          {estimates && (
            <div className="bg-blue-50 dark:bg-blue-900/40 p-3 rounded border dark:border-slate-600" aria-live="polite">
              <p className="text-xs font-semibold text-blue-800 mb-1 speak-on-hover">{t('aiEstimates', lang)}</p>
              <p className="text-xs speak-on-hover">{t('voltage', lang)}: {estimates.voltage ? `${estimates.voltage}V` : '-'}</p>
              <p className="text-xs speak-on-hover">{t('temperature', lang)}: {estimates.temperature ? `${estimates.temperature}C` : '-'}</p>
              <p className="text-xs speak-on-hover">{t('health', lang)}: <span className={getRiskColor(estimates.health_status)}>{estimates.health_status}</span></p>
              <p className="text-xs speak-on-hover">{t('risk', lang)}: <span className={`${getRiskBg(estimates.risk_level)} ${getRiskColor(estimates.risk_level)} px-1 rounded`}>{estimates.risk_level}</span></p>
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
              disabled={mutation.isPending || estimating}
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