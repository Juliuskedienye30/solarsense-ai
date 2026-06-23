import React, { useMemo } from 'react';
import { Brain, Zap, Cloud } from 'lucide-react';
import { t } from '@/lib/i18n';
import { motion } from 'framer-motion';

export default function AIPredictionCard({ predictions = [], lang = 'en', weather }) {
  const latest = predictions[0];

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600 bg-green-100 dark:bg-green-900/40 dark:text-green-300';
    if (confidence >= 60) return 'text-amber-600 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300';
    return 'text-red-600 bg-red-100 dark:bg-red-900/40 dark:text-red-300';
  };

  const weatherBadge = useMemo(() => {
    if (!weather) return null;
    const clouds = weather.clouds?.all ?? 50;
    const rain = weather.rain?.['1h'] ?? weather.rain?.['3h'] ?? 0;
    let label = 'Sunny';
    let color = 'text-emerald-700 bg-emerald-50 dark:bg-emerald-900/30';
    if (rain > 0.5) { label = 'Rainy'; color = 'text-blue-700 bg-blue-50 dark:bg-blue-900/30'; }
    else if (clouds < 30) { label = 'Sunny'; color = 'text-emerald-700 bg-emerald-50 dark:bg-emerald-900/30'; }
    else if (clouds < 70) { label = 'Partly Cloudy'; color = 'text-amber-700 bg-amber-50 dark:bg-amber-900/30'; }
    else { label = 'Cloudy'; color = 'text-gray-700 bg-gray-100 dark:bg-gray-700/60'; }
    return { label, color };
  }, [weather]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-border/60"
      aria-label={t('prediction', lang)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="text-orange-500" size={24} />
          <h2 className="font-semibold text-lg speak-on-hover">{t('prediction', lang)}</h2>
        </div>
        <div className="flex items-center gap-2">
          {weatherBadge && (
            <span className={`px-2 py-1 text-[11px] rounded-full font-medium flex items-center gap-1 ${weatherBadge.color}`}>
              <Cloud size={10} />
              {weatherBadge.label}
            </span>
          )}
          {latest && (
            <span className={`px-2 py-1 text-xs rounded-full ${getConfidenceColor(latest.confidence)}`}>
              {latest.confidence}% {t('confidence', lang)}
            </span>
          )}
        </div>
      </div>

      {latest ? (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-500 dark:text-slate-400">{t('hoursUntilDepletion', lang)}:</span>
            <span className="font-bold text-2xl text-orange-600">{latest.depletion_hours?.toFixed(1) || '--'} <span className="text-sm font-normal">hrs</span></span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-500 dark:text-slate-400">{t('forecast', lang)}:</span>
            <span className="font-medium">{latest.generation_forecast_kwh?.toFixed(1) || '--'} kWh</span>
          </div>

          <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-xl">
            <p className="text-sm font-medium speak-on-hover">{latest.recommendation || 'No recommendation available'}</p>
          </div>

          {latest.input_weather && (
            <p className="text-[10px] text-gray-400 dark:text-slate-500">
              {lang === 'sw' ? 'Ungeno wa hewa: ' : 'Weather input: '}{latest.input_weather}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-slate-400">
          <Brain size={48} className="mb-3 text-gray-300 dark:text-slate-600" />
          <p className="speak-on-hover text-center">Run AI prediction to see insights</p>
        </div>
      )}
    </motion.div>
  );
}
