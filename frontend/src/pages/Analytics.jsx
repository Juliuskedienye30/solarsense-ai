import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ReferenceLine, ComposedChart } from 'recharts';
import { t, getRiskColor, getRiskBg } from '@/lib/i18n';
import { Battery, Zap, Brain, TrendingUp, TrendingDown, Cloud, Sun } from 'lucide-react';
import { motion } from 'framer-motion';

function getInsightText(tab, data, lang) {
  if (!data || data.length === 0) return lang === 'sw' ? 'Hakuna data. Ongeza usomaji wa betri.' : 'No data yet. Add a battery reading.';

  if (tab === 'battery') {
    const charges = data.map(d => d.charge_level);
    const avg = (charges.reduce((a, b) => a + b, 0) / charges.length).toFixed(0);
    if (avg > 60) return t('insights.batteryGood', lang);
    if (avg > 30) return t('insights.batteryWarning', lang);
    return t('insights.batteryCritical', lang);
  }

  if (tab === 'energy') {
    const latest = data[0];
    const surplus = latest.solar_generation_kwh - latest.consumption_kwh;
    if (surplus > 0) return t('insights.energySurplus', lang);
    return t('insights.energyDeficit', lang);
  }

  if (tab === 'predictions') {
    const latest = data[0];
    if (latest) {
      return lang === 'sw'
        ? `AI inahesabu betri itaisha baada ya masaa ${latest.depletion_hours?.toFixed(1) || '--'}.`
        : `AI predicts your battery will last about ${latest.depletion_hours?.toFixed(1) || '--'} hours.`;
    }
    return lang === 'sw' ? 'Hakuna utabiri. Zindua moja.' : 'No predictions yet. Generate one.';
  }

  return '';
}

function estimateGenerationFromWeather(weather, basePanelWatt = 400, panelCount = 4) {
  if (!weather) return null;
  const clouds = weather.clouds?.all ?? 50;
  const peakKwh = (basePanelWatt * panelCount / 1000) * 0.65;
  let factor = 1;
  if (clouds < 30) factor = 0.9 + Math.random() * 0.1;
  else if (clouds < 70) factor = 0.5 + Math.random() * 0.2;
  else factor = 0.15 + Math.random() * 0.2;
  return Math.round(peakKwh * factor * 10) / 10;
}

export default function Analytics({ lang = 'en' }) {
  const [tab, setTab] = useState('battery');
  const queryClient = useQueryClient();

  const { data: battery, isLoading: batteryLoading } = useQuery({
    queryKey: ['battery'],
    queryFn: () => api.getBattery(),
  });

  const { data: energy, isLoading: energyLoading } = useQuery({
    queryKey: ['energy'],
    queryFn: () => api.getEnergy(),
  });

  const { data: predictions, isLoading: predictionsLoading } = useQuery({
    queryKey: ['predictions'],
    queryFn: () => api.getPredictions(),
  });

  const { data: weather, isLoading: weatherLoading } = useQuery({
    queryKey: ['weather'],
    queryFn: () => api.getWeather(),
    refetchInterval: 600000,
    staleTime: 300000,
  });

  const estimatedGeneration = useMemo(
    () => estimateGenerationFromWeather(weather),
    [weather]
  );

  const weatherLabel = useMemo(() => {
    if (!weather) return lang === 'sw' ? 'Hali ya hewa inapakia...' : 'Loading weather...';
    const cond = weather.weather?.[0]?.main || '--';
    const clouds = weather.clouds?.all ?? '--';
    return `${cond}, ${clouds}% clouds`;
  }, [weather, lang]);

  const predictionMutation = useMutation({
    mutationFn: (data) => api.addPrediction(data),
    onSuccess: () => queryClient.invalidateQueries(['predictions']),
  });

  const handleGeneratePrediction = () => {
    const latest = battery?.[0];
    let weatherCondition = 'sunny';
    if (weather) {
      const clouds = weather.clouds?.all ?? 50;
      const rain = weather.rain?.['1h'] ?? weather.rain?.['3h'] ?? 0;
      if (rain > 0.5) weatherCondition = 'rainy';
      else if (clouds < 30) weatherCondition = 'sunny';
      else if (clouds < 70) weatherCondition = 'partly cloudy';
      else weatherCondition = 'cloudy';
    }

    predictionMutation.mutate({
      prediction_type: 'depletion',
      input_battery_level: latest?.charge_level,
      input_weather: weatherCondition,
    });
  };

  if (batteryLoading || energyLoading || predictionsLoading || weatherLoading) {
    return (
      <div className="space-y-4" aria-label={t('analytics', lang)}>
        <div className="flex gap-2 mb-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-10 bg-gray-200 dark:bg-slate-700 rounded animate-pulse flex-1" />
          ))}
        </div>
        <div className="h-96 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div aria-label={t('analytics', lang)}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 speak-on-hover">
            <Battery className="text-orange-500" size={24} />
            {t('analytics', lang)}
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <Cloud size={12} />
            {weatherLabel}
            {estimatedGeneration !== null && (
              <span className="ml-2 text-emerald-600 dark:text-emerald-400 font-medium">
                · Est. {estimatedGeneration} kWh today
              </span>
            )}
          </p>
        </div>
        <button
          onClick={handleGeneratePrediction}
          disabled={predictionMutation.isPending}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 speak-on-hover flex items-center gap-2"
          aria-label="Generate new prediction"
        >
          <Brain size={16} />
          {predictionMutation.isPending ? 'Generating...' : 'Run AI Forecast'}
        </button>
      </div>

      <div className="flex gap-2 mb-6" role="tablist">
        {['battery', 'energy', 'predictions'].map(key => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg font-medium transition ${tab === key
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
              }`}
            role="tab"
            aria-selected={tab === key}
          >
            {t(key, lang) || key}
          </button>
        ))}
      </div>

      {tab === 'battery' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm"
          aria-label="Battery chart"
        >
          <h3 className="font-semibold mb-4 text-lg speak-on-hover">{t('battery', lang)} {t('analytics', lang)}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData.slice(0, 48)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" fontSize={12} />
              <YAxis domain={[0, 100]} fontSize={12} />
              <Tooltip />
              <ReferenceLine y={50} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Warning', position: 'right' }} />
              <ReferenceLine y={25} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Critical', position: 'right' }} />
              <Line type="monotone" dataKey="charge" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <p className="mt-4 text-sm text-gray-600 dark:text-slate-300 italic speak-on-hover">{getInsightText('battery', battery, lang)}</p>
        </motion.div>
      )}

      {tab === 'energy' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
          aria-label="Energy charts"
        >
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg speak-on-hover">{t('energy', lang)} {t('analytics', lang)}</h3>
              {estimatedGeneration !== null && (
                <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-medium">
                  <Sun size={12} />
                  {lang === 'sw' ? 'Uzalishaji wa kiasi: ' : 'Estimated generation: '}{estimatedGeneration} kWh
                </span>
              )}
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={energyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="consumption" fill="#f97316" name={t('consumption', lang)} />
                <Bar dataKey="generation" fill="#22c55e" name={t('generation', lang)} />
              </BarChart>
            </ResponsiveContainer>
            <p className="mt-4 text-sm text-gray-600 dark:text-slate-300 italic speak-on-hover">{getInsightText('energy', energy, lang)}</p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm">
            <h3 className="font-semibold mb-4 text-lg speak-on-hover">Net Balance</h3>
            <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={energyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="net" fill="#3b82f6" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {tab === 'predictions' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
          aria-label="AI predictions"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg speak-on-hover">{t('prediction', lang)} History</h3>
            <button
              onClick={handleGeneratePrediction}
              disabled={predictionMutation.isPending}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 speak-on-hover"
              aria-label="Generate new prediction"
            >
              {predictionMutation.isPending ? 'Generating...' : 'Generate New Prediction'}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm">
            <p className="text-sm text-gray-600 dark:text-slate-300 italic speak-on-hover mb-4">{getInsightText('predictions', predictions, lang)}</p>

            <div className="grid gap-3">
              {predictionCards.length > 0 ? (
                predictionCards.map((p, i) => (
                  <div key={p.id || i} className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg border border-gray-100 dark:border-slate-700">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="px-2 py-1 text-xs rounded bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300">{p.prediction_type}</span>
                      <span className={`px-2 py-1 text-xs rounded ${p.confidence >= 80 ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'}`}>
                        {p.confidence}% {t('confidence', lang)}
                      </span>
                      {p.input_weather && (
                        <span className="px-2 py-1 text-xs rounded bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 flex items-center gap-1">
                          <Cloud size={10} />
                          {p.input_weather}
                        </span>
                      )}
                    </div>
                    <p className="text-sm"><strong>{t('depletion_hours', lang)}:</strong> {p.depletion_hours} {t('hours', lang) || 'hours'}</p>
                    <p className="text-sm"><strong>{t('forecast', lang)}:</strong> {p.generation_forecast_kwh} kWh</p>
                    <p className="text-sm italic mt-1 text-gray-600 dark:text-slate-300">{p.recommendation}</p>
                  </div>
                ))
              ) : (
                <p className="text-center py-8 text-gray-500 dark:text-slate-400">No predictions yet. Generate one to see insights.</p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
