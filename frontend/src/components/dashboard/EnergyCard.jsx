import React from 'react';
import { BarChart3, Zap } from 'lucide-react';
import { t } from '@/lib/i18n';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export default function EnergyCard({ energyData = [], lang = 'en', onAddEntry }) {
  const latest = energyData[0];
  const chartData = energyData?.slice(0, 7).map(e => ({
    date: e.date,
    consumption: e.consumption_kwh,
    generation: e.solar_generation_kwh,
  })) || [];

  const netBalance = latest ? (latest.solar_generation_kwh - latest.consumption_kwh).toFixed(2) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-border/60"
      aria-label={t('energy', lang)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="text-orange-500" size={24} />
          <h2 className="font-semibold text-lg speak-on-hover">{t('energy', lang)}</h2>
        </div>
        {latest && (
          <span className={`px-2 py-1 text-xs rounded-full ${netBalance >= 0 ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'}`}>
            {netBalance >= 0 ? 'Surplus' : 'Deficit'}
          </span>
        )}
      </div>

      {latest ? (
        <>
          <div className="space-y-3 mb-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-500 dark:text-slate-400">{t('consumption', lang)}:</span>
              <span className="font-bold text-xl text-orange-600">{latest.consumption_kwh.toFixed(1)} kWh</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 dark:text-slate-400">{t('generation', lang)}:</span>
              <span className="font-bold text-xl text-green-600">{latest.solar_generation_kwh.toFixed(1)} kWh</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 dark:text-slate-400">Net:</span>
              <span className={`font-medium ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {netBalance} kWh
              </span>
            </div>
          </div>

          <div className="h-32 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="consumptionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="generationGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="consumption" stroke="#f97316" fill="url(#consumptionGrad)" />
                <Area type="monotone" dataKey="generation" stroke="#22c55e" fill="url(#generationGrad)" />
                <XAxis dataKey="date" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <button
            onClick={onAddEntry}
            className="w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 min-h-[44px] speak-on-hover"
            aria-label="Add entry"
          >
            {t('addEntry', lang)}
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-slate-400">
          <BarChart3 size={48} className="mb-3 text-gray-300 dark:text-slate-600" />
          <p className="speak-on-hover mb-4">No data yet</p>
          {onAddEntry && (
            <button
              onClick={onAddEntry}
              className="w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 min-h-[44px] speak-on-hover"
              aria-label="Add entry"
            >
              {t('addEntry', lang)}
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}