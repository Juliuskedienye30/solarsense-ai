import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { t } from '@/lib/i18n';
import { FileText, Download, Printer, RefreshCw, AlertCircle, Inbox } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Reports({ lang = 'en' }) {
  const queryClient = useQueryClient();
  const [range, setRange] = useState('last30');

  const { data: energy = [], isLoading, isError, refetch, error } = useQuery({
    queryKey: ['energy'],
    queryFn: () => api.getEnergy(),
  });

  const filteredEnergy = useMemo(() => {
    const now = new Date();
    return energy.filter(e => {
      const entryDate = new Date(e.date);
      const daysDiff = (now - entryDate) / (1000 * 60 * 60 * 24);
      if (range === 'last7') return daysDiff <= 7;
      if (range === 'last90') return daysDiff <= 90;
      return daysDiff <= 30;
    });
  }, [energy, range]);

  const stats = useMemo(() => {
    if (filteredEnergy.length === 0) {
      return { totalConsumption: 0, totalGeneration: 0, netBalance: 0, peakDay: null };
    }
    const totalConsumption = filteredEnergy.reduce((sum, e) => sum + (e.consumption_kwh || 0), 0);
    const totalGeneration = filteredEnergy.reduce((sum, e) => sum + (e.solar_generation_kwh || 0), 0);
    const peakDay = filteredEnergy.reduce((max, e) =>
      (e.solar_generation_kwh || 0) > (max.solar_generation_kwh || 0) ? e : max,
      filteredEnergy[0]
    );
    return { totalConsumption, totalGeneration, netBalance: totalGeneration - totalConsumption, peakDay };
  }, [filteredEnergy]);

  const chartData = useMemo(() => filteredEnergy.map(e => ({
    date: e.date,
    consumption: e.consumption_kwh || 0,
    generation: e.solar_generation_kwh || 0,
    net: (e.solar_generation_kwh || 0) - (e.consumption_kwh || 0),
    lighting: e.lighting || 0,
    refrigerator: e.refrigerator || 0,
    phone_charging: e.phone_charging || 0,
    tv: e.tv || 0,
    water_pump: e.water_pump || 0,
    other: e.other || 0,
  })), [filteredEnergy]);

  const applianceData = useMemo(() => [
    { name: t('lighting', lang), value: chartData.reduce((s, e) => s + e.lighting, 0) },
    { name: t('fridge', lang), value: chartData.reduce((s, e) => s + e.refrigerator, 0) },
    { name: t('phoneCharging', lang), value: chartData.reduce((s, e) => s + e.phone_charging, 0) },
    { name: t('tv', lang), value: chartData.reduce((s, e) => s + e.tv, 0) },
    { name: t('waterPump', lang), value: chartData.reduce((s, e) => s + e.water_pump, 0) },
    { name: t('other', lang), value: chartData.reduce((s, e) => s + e.other, 0) },
  ], [chartData, lang]);

  const escapeCSV = (val) => {
    const str = (val ?? '').toString();
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const downloadCSV = (data, filename) => {
    if (data.length === 0) return;
    const keys = Object.keys(data[0]).filter(k => !['id'].includes(k));
    const csvContent = [
      keys.join(','),
      ...data.map(row => keys.map(k => escapeCSV(row[k])).join(',')),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6" aria-label={t('reports', lang)}>
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse" />
          <div className="h-9 w-64 bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-gray-200 dark:bg-slate-700 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-gray-200 dark:bg-slate-700 rounded-2xl animate-pulse" />
        <div className="h-80 bg-gray-200 dark:bg-slate-700 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-6xl mx-auto" aria-label={t('reports', lang)}>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{lang === 'sw' ? 'Hitilafu' : 'Something went wrong'}</h2>
          <p className="text-sm text-gray-500 mb-6">{error?.message || (lang === 'sw' ? 'Imeshindwa kupakia ripoti' : 'Failed to load reports')}</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
          >
            <RefreshCw size={16} />
            {lang === 'sw' ? 'Jaribu tena' : 'Retry'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div aria-label={t('reports', lang)} className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display speak-on-hover">{t('reports', lang)}</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {lang === 'sw'
              ? `Ripoti ya kipindi: ${range === 'last7' ? 'Siku 7' : range === 'last90' ? 'Siku 90' : 'Siku 30'}`
              : `Report period: ${range === 'last7' ? 'Last 7 days' : range === 'last90' ? 'Last 90 days' : 'Last 30 days'}`}
          </p>
        </div>
        <div className="flex gap-2">
          {[
            { key: 'last7', label: lang === 'sw' ? 'Siku 7' : 'Last 7 days' },
            { key: 'last30', label: lang === 'sw' ? 'Siku 30' : 'Last 30 days' },
            { key: 'last90', label: lang === 'sw' ? 'Siku 90' : 'Last 90 days' },
          ].map(opt => (
            <button
              key={opt.key}
              onClick={() => setRange(opt.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                range === opt.key
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
              aria-pressed={range === opt.key}
            >
              {opt.label}
            </button>
          ))}
          <button
            onClick={() => refetch()}
            className="px-3 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            aria-label={lang === 'sw' ? 'Sasisha' : 'Refresh'}
            title={lang === 'sw' ? 'Sasisha data' : 'Refresh data'}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {filteredEnergy.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 shadow-sm p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <Inbox className="w-12 h-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{lang === 'sw' ? 'Hakuna data' : 'No data available'}</h3>
            <p className="text-sm text-gray-500">
              {lang === 'sw'
                ? 'Hakuna rekodi za nishati kwa kipindi kote ulichochagua.'
                : 'No energy records found for the selected time range.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label={lang === 'sw' ? 'Jumla Iliyotumika' : t('totalConsumed', lang) || 'Total Consumed'}
            value={`${stats.totalConsumption.toFixed(1)} kWh`}
            color="from-orange-400 to-red-500"
            lang={lang}
          />
          <StatCard
            label={t('solar_generation', lang)}
            value={`${stats.totalGeneration.toFixed(1)} kWh`}
            color="from-green-400 to-emerald-600"
            lang={lang}
          />
          <StatCard
            label={lang === 'sw' ? 'Salio la Jumla' : 'Net Balance'}
            value={`${stats.netBalance >= 0 ? '+' : ''}${stats.netBalance.toFixed(1)} kWh`}
              sub={stats.netBalance >= 0 ? (lang === 'sw' ? 'Ziada' : 'Surplus') : (lang === 'sw' ? 'Ukosa' : 'Deficit')}
            color={stats.netBalance >= 0 ? 'from-teal-400 to-cyan-500' : 'from-red-400 to-rose-500'}
            lang={lang}
          />
          {stats.peakDay && (
            <StatCard
              label={lang === 'sw' ? 'Siku ya Kilele' : 'Peak Day'}
              value={stats.peakDay.solar_generation_kwh?.toFixed(1) || '—'}
              sub={stats.peakDay.date}
              color="from-amber-400 to-yellow-500"
              lang={lang}
            />
          )}
        </div>
      )}

      {filteredEnergy.length > 0 && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900 speak-on-hover">
                {t('consumption', lang)} vs {t('generation', lang)}
              </h3>
              <button
                onClick={() => downloadCSV(chartData, `solarsense-energy-${range}.csv`)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 border border-gray-200 transition-colors speak-on-hover"
                aria-label={t('export_csv', lang)}
              >
                <Download className="w-3 h-3" />
                {t('export_csv', lang)}
              </button>
            </div>
            <div className="p-4">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="consGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="genGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="consumption" stroke="#f97316" fill="url(#consGrad)" />
                  <Area type="monotone" dataKey="generation" stroke="#22c55e" fill="url(#genGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900 speak-on-hover">
                {lang === 'sw' ? 'Mgawanyo wa Vifaa' : 'Appliance Breakdown'}
              </h3>
            </div>
            <div className="p-4">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={applianceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      )}

      {filteredEnergy.length > 0 && (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center gap-2 speak-on-hover min-h-[44px]"
            aria-label={t('print', lang)}
          >
            <Printer size={16} />
            {t('print', lang)}
          </button>
          <button
            onClick={() => downloadCSV(chartData, `solarsense-report-${range}.csv`)}
            className="px-4 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2 speak-on-hover min-h-[44px]"
            aria-label={lang === 'sw' ? 'Pakua ripoti' : 'Download report'}
          >
            <Download size={16} />
            {lang === 'sw' ? 'Pakua CSV' : 'Download CSV'}
          </button>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, color, lang }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 shadow-sm">
      <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 speak-on-hover">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      <div className={`h-1 w-10 rounded-full bg-gradient-to-r ${color} mt-3`} />
    </div>
  );
}
