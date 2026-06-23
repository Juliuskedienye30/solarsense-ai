import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigate, Link } from 'react-router-dom';
import { Shield, Users, Battery, Zap, Bell, Trash2, AlertTriangle } from 'lucide-react';
import { api } from '@/api/client';
import { t } from '@/lib/i18n';
import { useAuth } from '@/App';
import { motion, AnimatePresence } from 'framer-motion';

export default function Admin({ lang = 'en' }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('users');
  const [deleteTarget, setDeleteTarget] = useState(null);

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  const { data: users, isLoading: usersLoading, refetch: refetchUsers } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.getUsers(),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: () => api.getAdminStats(),
  });

  const { data: alerts, isLoading: alertsLoading, refetch: refetchAlerts } = useQuery({
    queryKey: ['adminAlerts'],
    queryFn: () => api.getAllAlerts(),
    enabled: activeTab === 'alerts',
  });

  const toggleRoleMutation = useMutation({
    mutationFn: (id) => api.toggleRole(id),
    onSuccess: () => queryClient.invalidateQueries(['users']),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      queryClient.invalidateQueries(['adminStats']);
      setDeleteTarget(null);
    },
  });

  const tabs = [
    { id: 'users', label: lang === 'sw' ? 'Watumiaji' : 'Users', icon: Users },
    { id: 'alerts', label: lang === 'sw' ? 'Tahadhari Zote' : 'All Alerts', icon: Bell },
  ];

  return (
    <div aria-label={t('admin', lang)} className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2 speak-on-hover">
        <Shield className="text-orange-500" size={24} />
        {t('admin', lang)}
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Users} label={t('users', lang) || 'Users'} value={stats?.total_users || 0} accent="amber" />
        <StatCard icon={Battery} label={t('readings', lang) || 'Readings'} value={stats?.total_battery_readings || 0} accent="teal" />
        <StatCard icon={Zap} label={t('predictions', lang)} value={stats?.total_predictions || 0} accent="blue" />
        <StatCard icon={Bell} label={t('alerts', lang)} value={stats?.total_alerts || 0} accent="red" />
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-slate-700 pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all rounded-t-lg ${
              activeTab === id
                ? 'bg-orange-500 text-white shadow-md'
                : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {usersLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <div key={i} className="h-14 bg-gray-200 dark:bg-slate-700 rounded-xl animate-pulse" />)}
            </div>
          ) : (
            <div className="overflow-x-auto bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
              <table className="min-w-full" aria-label={t('users', lang)}>
                <thead>
                  <tr className="border-b dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50">
                    <th className="text-left p-4 font-medium text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider">Name</th>
                    <th className="text-left p-4 font-medium text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider">{t('email', lang)}</th>
                    <th className="text-left p-4 font-medium text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider">{t('role', lang)}</th>
                    <th className="text-left p-4 font-medium text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider">Joined</th>
                    <th className="text-left p-4 font-medium text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider">{t('actions', lang)}</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {users?.map((u) => (
                      <motion.tr
                        key={u.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="border-b dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
                      >
                        <td className="p-4 font-medium">{u.full_name || '—'}</td>
                        <td className="p-4 text-gray-600 dark:text-slate-300">{u.email}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                            u.role === 'admin'
                              ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300'
                              : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-gray-500 dark:text-slate-400">{new Date(u.created_date).toLocaleDateString()}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {u.id !== user?.id && (
                              <>
                                <button
                                  onClick={() => toggleRoleMutation.mutate(u.id)}
                                  disabled={toggleRoleMutation.isPending}
                                  className="text-xs px-3 py-1.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors"
                                  aria-label={u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                                >
                                  {u.role === 'admin' ? 'Demote' : 'Promote'}
                                </button>
                                <button
                                  onClick={() => setDeleteTarget(u)}
                                  className="text-xs px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                  aria-label="Delete user"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                            {u.id === user?.id && (
                              <span className="text-xs text-gray-400 dark:text-slate-500 italic">Current user</span>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}

      {activeTab === 'alerts' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {alertsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-200 dark:bg-slate-700 rounded-xl animate-pulse" />)}
            </div>
          ) : alerts && alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.map((a) => (
                <div key={a.id} className="flex items-start gap-4 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm">
                  <div className={`mt-0.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                    a.priority === 'critical' ? 'bg-red-500' :
                    a.priority === 'high' ? 'bg-orange-500' :
                    a.priority === 'medium' ? 'bg-amber-500' : 'bg-gray-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-gray-500 dark:text-slate-400">User ID: {a.user_id}</span>
                      <span className={`px-2 py-0.5 text-[10px] rounded-full font-medium ${
                        a.priority === 'critical' ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300' :
                        a.priority === 'high' ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300' :
                        a.priority === 'medium' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' :
                        'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300'
                      }`}>
                        {a.priority}
                      </span>
                      {a.is_read ? (
                        <span className="px-2 py-0.5 text-[10px] rounded-full bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400">Read</span>
                      ) : (
                        <span className="px-2 py-0.5 text-[10px] rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">Unread</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-800 dark:text-gray-200">{a.message}</p>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">
                      {new Date(a.created_date).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400 dark:text-slate-500">
              <Bell size={32} className="mx-auto mb-3 opacity-50" />
              <p>{lang === 'sw' ? 'Hakuna tahadhari' : 'No alerts found'}</p>
            </div>
          )}
        </motion.div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setDeleteTarget(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl max-w-md w-full mx-4 border border-gray-100 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <AlertTriangle className="text-red-600 dark:text-red-400" size={20} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Delete User</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-300 mb-6">
              {lang === 'sw'
                ? `Una uhakika unataka kufuta "${deleteTarget.full_name || deleteTarget.email}"? Hakikisha hii ni kitendo cha mwisho.`
                : `Are you sure you want to delete "${deleteTarget.full_name || deleteTarget.email}"? This action cannot be undone.`}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                {lang === 'sw' ? 'Ghairi' : 'Cancel'}
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                <Trash2 size={16} />
                {deleteMutation.isPending ? (lang === 'sw' ? 'Inafuta...' : 'Deleting...') : (lang === 'sw' ? 'Futa' : 'Delete')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }) {
  const accentColors = {
    amber: 'text-amber-600 dark:text-amber-400',
    teal: 'text-teal-600 dark:text-teal-400',
    blue: 'text-blue-500 dark:text-blue-400',
    red: 'text-red-500 dark:text-red-400',
  };
  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${accentColors[accent] || 'text-gray-500'}`} />
        <p className="text-[10px] text-gray-500 dark:text-slate-400 uppercase tracking-wider font-medium">{label}</p>
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
    </div>
  );
}
