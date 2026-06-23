import React from 'react';
import { t, getRiskColor, getRiskBg } from '@/lib/i18n';
import { Battery, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BatteryCard({ readings = [], lang = 'en', onAddReading }) {
  const latest = readings[0];
  if (!latest) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-border/60"
        aria-label={t('battery', lang)}
      >
        <div className="flex items-center gap-2 mb-4">
          <Battery className="text-orange-500" size={24} />
          <h2 className="font-semibold text-lg speak-on-hover">{t('battery', lang)}</h2>
        </div>
        <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-slate-400">
          <Battery size={48} className="mb-3 text-gray-300 dark:text-slate-600" />
          <p className="speak-on-hover mb-4">No readings yet</p>
          {onAddReading && (
            <button
              onClick={onAddReading}
              className="w-full bg-orange-500 dark:bg-orange-600 text-white py-3 rounded-xl hover:bg-orange-600 min-h-[44px] speak-on-hover"
              aria-label="Add reading"
            >
              {t('addReading', lang)}
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  const charge = latest.charge_level;
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (charge / 100) * circumference;
  const strokeColor = charge > 60 ? '#10b981' : charge > 30 ? '#f59e0b' : '#ef4444';
  const estimatedHours = ((charge / 100) * 24).toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-border/60"
      aria-label={t('battery', lang)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Battery className="text-orange-500" size={24} />
          <h2 className="font-semibold text-lg speak-on-hover">{t('battery', lang)}</h2>
        </div>
        <span className={`px-2 py-1 text-xs rounded-full ${getRiskBg(latest.risk_level)} ${getRiskColor(latest.risk_level)}`}>
          {latest.risk_level} risk
        </span>
      </div>

      <div className="flex items-center justify-center mb-6">
        <div className="relative">
          <svg width="120" height="120" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" stroke="#e5e7eb" strokeWidth="8" fill="none" />
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke={strokeColor}
              strokeWidth="8"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
              style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
            />
            <text x="50" y="55" fontSize="24" textAnchor="middle" fontWeight="bold" fill="currentColor" className="text-gray-800 dark:text-gray-100">
              {charge}%
            </text>
          </svg>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-slate-400">{t('voltage', lang)}:</span>
          <span className="font-medium">{latest.voltage?.toFixed(2) || '--'}V</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-slate-400">Current:</span>
          <span className="font-medium">{latest.current_draw?.toFixed(2) || '--'}A</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-slate-400">{t('temperature', lang)}:</span>
          <span className="font-medium">{latest.temperature?.toFixed(1) || '--'}°C</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-slate-400">{t('health', lang)}:</span>
          <span className={`font-medium ${getRiskColor(latest.health_status)}`}>{latest.health_status}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-slate-400">{t('risk', lang)}:</span>
          <span className={`px-2 py-1 text-xs rounded ${getRiskBg(latest.risk_level)} ${getRiskColor(latest.risk_level)}`}>
            {latest.risk_level}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-700">
        <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-slate-400">
          <Zap size={14} className="text-orange-500" />
          <span>{t('hoursUntilDepletion', lang)}:</span>
        </div>
        <span className="font-medium text-lg">{estimatedHours} {t('hours', lang) || 'h'}</span>
      </div>

      {onAddReading && (
        <button
          onClick={onAddReading}
          className="w-full mt-4 bg-orange-500 dark:bg-orange-600 text-white py-3 rounded-xl hover:bg-orange-600 min-h-[44px] speak-on-hover"
          aria-label="Add reading"
        >
          {t('addReading', lang)}
        </button>
      )}
    </motion.div>
  );
}