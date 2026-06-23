import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { t, getPriorityColor, getPriorityBg } from '@/lib/i18n';
import { Battery, AlertTriangle, Cloud, Activity, CheckCircle, XCircle, Zap, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const getAlertIcon = (type) => {
  if (type?.includes('battery')) return Battery;
  if (type?.includes('deterioration')) return Activity;
  if (type?.includes('forecast')) return Cloud;
  if (type?.includes('low')) return Zap;
  return AlertTriangle;
};

const formatTimeAgo = (date) => {
  const diff = Date.now() - new Date(date);
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor(diff / 60000);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ${hours % 24}h ago`;
  if (hours > 0) return `${hours}h ago`;
  return `${minutes}m ago`;
};

const getAlertPriority = (alert) => {
  if (alert.priority === 'critical' || alert.alert_type?.includes('critical') || alert.alert_type?.includes('low')) {
    return 'critical';
  }
  if (alert.priority === 'high' || alert.alert_type?.includes('warning')) {
    return 'high';
  }
  if (alert.priority === 'medium') {
    return 'medium';
  }
  return 'low';
};

export default function Alerts({ lang = 'en' }) {
  const queryClient = useQueryClient();
  const { data: alerts, isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => api.getAlerts(),
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => api.markAlertRead(id),
    onSuccess: () => queryClient.invalidateQueries(['alerts']),
  });

  const clearMutation = useMutation({
    mutationFn: () => api.clearAlerts(),
    onSuccess: () => queryClient.invalidateQueries(['alerts']),
  });

  const unreadCount = alerts?.filter(a => !a.is_read).length || 0;

  if (isLoading) {
    return (
      <div className="space-y-3" aria-label={t('alerts', lang)}>
        {[1, 2, 3].map(i => (
          <div key={i} className="p-4 rounded-2xl bg-gray-200 dark:bg-slate-700 h-20 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!alerts || alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12" aria-label={t('alerts', lang)}>
        <CheckCircle className="text-green-500 dark:text-green-400 mb-4" size={64} />
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2 speak-on-hover">
          {t('alerts', lang)} — {lang === 'sw' ? 'Hakuna tahadhari' : 'All Clear'}
        </h2>
        <p className="text-gray-600 dark:text-slate-400 speak-on-hover">
          {lang === 'sw' ? 'Mfumo ni mzima. Hakuna arifa zozote.' : 'The system is healthy. No alerts at this time.'}
        </p>
      </div>
    );
  }

  return (
    <div aria-label={t('alerts', lang)}>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold speak-on-hover">{t('alerts', lang)}</h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-sm px-3 py-1 rounded-full font-medium">
              {unreadCount} {unreadCount === 1 ? (lang === 'sw' ? 'Kisoma' : 'Unread') : (lang === 'sw' ? 'Kisoma' : 'Unread')}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => clearMutation.mutate()}
            className="px-4 py-2 text-sm border dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 speak-on-hover"
            aria-label={t('clearAll', lang)}
          >
            {t('clearAll', lang)}
          </button>
        </div>
      </div>

      <div className="space-y-3" aria-label={t('alerts', lang)}>
        {alerts.map((alert, index) => {
          const Icon = getAlertIcon(alert.alert_type);
          const priority = getAlertPriority(alert);
          const isUnread = !alert.is_read;

          const priorityStyles = {
            critical: 'border-l-4 border-red-500 bg-red-50/50 dark:bg-red-900/20',
            high: 'border-l-4 border-amber-500 bg-amber-50/50 dark:bg-amber-900/20',
            medium: 'border-l-4 border-blue-500 bg-blue-50/50 dark:bg-blue-900/20',
            low: 'border-l-4 border-teal-500 bg-teal-50/50 dark:bg-teal-900/20',
          };

          const iconStyles = {
            critical: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400',
            high: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400',
            medium: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
            low: 'bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400',
          };

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`p-4 rounded-xl flex gap-3 items-start ${priorityStyles[priority]} ${isUnread ? '' : 'opacity-60'}`}
              aria-label={`Alert: ${alert.message}`}
              role="article"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconStyles[priority]}`}>
                <Icon size={16} aria-hidden="true" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100 speak-on-hover text-sm">
                      {alert.title || alert.message}
                    </p>
                    {alert.description && (
                      <p className="text-xs text-gray-600 dark:text-slate-400 mt-1 speak-on-hover">{alert.description}</p>
                    )}
                  </div>
                  {isUnread && (
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400">NEW</span>
                  )}
                </div>

                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500 dark:text-slate-500">
                    {formatTimeAgo(alert.created_date)}
                  </span>
                  {isUnread && (
                    <button
                      onClick={() => markReadMutation.mutate(alert.id)}
                      className="text-xs px-2 py-1 border dark:border-slate-600 rounded-lg hover:bg-white dark:hover:bg-slate-700 speak-on-hover"
                      aria-label={t('markRead', lang)}
                    >
                      {t('markRead', lang)}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}