import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sun, Battery, Zap, Cloud } from 'lucide-react';
import { api } from '@/api/client';
import { generateDemoData } from '@/lib/demoData';
import BatteryCard from '@/components/dashboard/BatteryCard';
import WeatherCard from '@/components/dashboard/WeatherCard';
import EnergyCard from '@/components/dashboard/EnergyCard';
import AIPredictionCard from '@/components/dashboard/AIPredictionCard';
import BatteryReadingForm from '@/components/forms/BatteryReadingForm';
import EnergyUsageForm from '@/components/forms/EnergyUsageForm';
import { t } from '@/lib/i18n';
import { motion } from 'framer-motion';

function StatCard({ label, value, sub, accent, icon: Icon }) {
  const accentColors = {
    amber: 'border-l-4 border-amber-500',
    teal: 'border-l-4 border-teal-500',
    blue: 'border-l-4 border-blue-500',
    red: 'border-l-4 border-red-500',
  };
  const valueColors = {
    amber: 'text-amber-600 dark:text-amber-400',
    teal: 'text-teal-600 dark:text-teal-400',
    blue: 'text-blue-500 dark:text-blue-400',
    red: 'text-red-500 dark:text-red-400',
    default: 'text-gray-800 dark:text-gray-100',
  };
  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl p-4 border border-border/50 ${accentColors[accent] || ''}`}>
      <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">{label}</p>
      <p className={`text-2xl font-bold ${valueColors[accent] || valueColors.default}`}>{value}</p>
      <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{sub}</p>
      {Icon && <Icon className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10" size={32} />}
    </div>
  );
}

function estimateSolarFromWeather(weather, baseKwh = 4.2) {
  if (!weather) return { generation: baseKwh, condition: '--', cloudCover: '--' };
  const clouds = weather.clouds?.all ?? 50;
  const rain = weather.rain?.['1h'] ?? weather.rain?.['3h'] ?? 0;
  let condition = 'Sunny';
  let factor = 1;
  if (rain > 0.5) { condition = 'Rainy'; factor = 0.2; }
  else if (clouds < 30) { condition = 'Sunny'; factor = 0.85 + Math.random() * 0.15; }
  else if (clouds < 70) { condition = 'Partly Cloudy'; factor = 0.45 + Math.random() * 0.2; }
  else { condition = 'Cloudy'; factor = 0.15 + Math.random() * 0.15; }
  return {
    generation: Math.round(baseKwh * factor * 10) / 10,
    condition,
    cloudCover: `${clouds}%`,
  };
}

export default function Dashboard({ lang = 'en' }) {
  const [showBatteryForm, setShowBatteryForm] = useState(false);
  const [showEnergyForm, setShowEnergyForm] = useState(false);

  const { data: battery, refetch: refetchBattery } = useQuery({
    queryKey: ['battery'],
    queryFn: () => api.getBattery(),
  });

  const { data: energy, refetch: refetchEnergy } = useQuery({
    queryKey: ['energy'],
    queryFn: () => api.getEnergy(),
  });

  const { data: predictions, refetch: refetchPredictions } = useQuery({
    queryKey: ['predictions'],
    queryFn: () => api.getPredictions(),
  });

  const { data: weather } = useQuery({
    queryKey: ['weather'],
    queryFn: () => api.getWeather(),
    refetchInterval: 600000,
    staleTime: 300000,
  });

  React.useEffect(() => {
    if (!battery || battery.length === 0) {
      if (localStorage.getItem('access_token')) {
        generateDemoData().then(() => {
          refetchBattery();
          refetchEnergy();
          refetchPredictions();
        });
      }
    }
  }, [battery, refetchBattery, refetchEnergy, refetchPredictions]);

  const latest = battery?.[0];
  const charge = latest?.charge_level || 73;

  const solarEstimate = useMemo(() => estimateSolarFromWeather(weather), [weather]);
  const weatherCondition = solarEstimate.condition;
  const solarGeneration = solarEstimate.generation;
  const cloudCover = solarEstimate.cloudCover;

  const consumption = useMemo(() => {
    if (!energy || energy.length === 0) return 2.8;
    const today = energy.find(e => e.date === new Date().toISOString().split('T')[0]);
    return today?.consumption_kwh || (energy[0]?.consumption_kwh || 2.8);
  }, [energy]);

  const depletionHrs = useMemo(() => {
    const base = ((charge / 100) * 24).toFixed(1);
    if (weatherCondition === 'Rainy' || weatherCondition === 'Cloudy') return Math.max(4, parseFloat(base) * 0.7).toFixed(1);
    if (weatherCondition === 'Partly Cloudy') return Math.max(6, parseFloat(base) * 0.85).toFixed(1);
    return base;
  }, [charge, weatherCondition]);

  const weatherSub = useMemo(() => {
    if (!weather) return lang === 'sw' ? 'Inapakia hali ya hewa...' : 'Loading weather...';
    const temp = Math.round(weather.main?.temp ?? 0);
    const feels = Math.round(weather.main?.feels_like ?? temp);
    const wind = Math.round(weather.wind?.speed ?? 0);
    return `${temp}°C · feels ${feels}°C · wind ${wind} km/h`;
  }, [weather, lang]);

  const weatherTip = useMemo(() => {
    if (weatherCondition === 'Rainy' || weatherCondition === 'Cloudy')
      return lang === 'sw' ? '⚡ Punguza matumizi ya vifaa vinavyotumia nguvu nyingi' : '⚡ Reduce high-drain appliance usage';
    if (weatherCondition === 'Partly Cloudy')
      return lang === 'sw' ? '☁️ Uzalishaji wa kati — tumia vifaa muhimu tu' : '☁️ Medium generation — use essential appliances only';
    if (weatherCondition === 'Sunny')
      return lang === 'sw' ? '☀️ Wakati bora wa jua — funga vifaa zote baada ya kujaza betri' : '☀️ Peak solar window — run all appliances now';
    return '';
  }, [weatherCondition, lang]);

  return (
    <div className="max-w-6xl mx-auto space-y-6" aria-label={t('dashboard', lang)}>
      <h1 className="col-span-full text-2xl font-bold flex items-center gap-2 speak-on-hover">
        <Sun className="text-orange-500" size={24} />
        {t('dashboard', lang)}
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label={lang === 'sw' ? 'Kiwango cha Betri' : 'Battery Level'}
          value={`${charge}%`}
          sub={lang === 'sw' ? '↑ 5% kutoka jana' : '↑ 5% from yesterday'}
          accent="amber"
          icon={Battery}
        />
        <StatCard
          label={lang === 'sw' ? 'Uzalishaji wa Jua' : 'Solar Generation'}
          value={`${solarGeneration} kWh`}
          sub={weatherCondition !== '--' ? `${weatherCondition} · ${cloudCover}` : lang === 'sw' ? 'Inapakia...' : 'Loading...'}
          accent="teal"
        />
        <StatCard
          label={lang === 'sw' ? 'Nishati Iliyotumika' : 'Energy Used'}
          value={`${consumption.toFixed(1)} kWh`}
          sub={lang === 'sw' ? '↓ 12% dhidi ya wastani' : '↓ 12% vs avg'}
          accent="blue"
        />
        <StatCard
          label={lang === 'sw' ? 'Kukwisha kwa Betri' : 'Est. Depletion'}
          value={`${depletionHrs} hrs`}
          sub={lang === 'sw' ? 'Kwa kiwango cha sasa' : 'At current usage rate'}
          accent="red"
          icon={Zap}
        />
      </div>

      {weatherTip && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl p-3.5 border border-amber-200/60 dark:border-amber-800/40 bg-amber-50/80 dark:bg-amber-900/20 flex items-center gap-3"
        >
          <Cloud className="text-amber-600 dark:text-amber-400 shrink-0" size={18} />
          <p className="text-sm text-amber-800 dark:text-amber-200 font-medium speak-on-hover">{weatherTip}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <BatteryCard readings={battery || []} lang={lang} onAddReading={() => setShowBatteryForm(true)} />
        <WeatherCard lang={lang} />
        <AIPredictionCard predictions={predictions || []} lang={lang} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <EnergyCard energyData={energy || []} lang={lang} onAddEntry={() => setShowEnergyForm(true)} />
      </div>

      <BatteryReadingForm
        open={showBatteryForm}
        onClose={() => setShowBatteryForm(false)}
        onSuccess={() => {
          setShowBatteryForm(false);
          refetchBattery();
        }}
        lang={lang}
      />
      <EnergyUsageForm
        open={showEnergyForm}
        onClose={() => setShowEnergyForm(false)}
        onSuccess={() => {
          setShowEnergyForm(false);
          refetchEnergy();
        }}
        lang={lang}
      />
    </div>
  );
}
