import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User as UserIcon, Mail, Shield, Calendar, Pencil, X, Check } from 'lucide-react';
import { api } from '@/api/client';
import { t } from '@/lib/i18n';

export default function Profile({ lang = 'en' }) {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => api.me(),
  });

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const updateMutation = useMutation({
    mutationFn: (data) => api.updateProfile(data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries(['me']);
      setIsEditing(false);
      setError('');
      setSuccess(lang === 'sw' ? 'Wasifu umesasishwa!' : 'Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    },
    onError: (err) => {
      setError(err.message || (lang === 'sw' ? 'Imeshindwa kusasisha' : 'Failed to update profile'));
      setSuccess('');
    },
  });

  const handleEdit = () => {
    if (user) setFullName(user.full_name || '');
    setIsEditing(true);
    setError('');
    setSuccess('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError(lang === 'sw' ? 'Jina ni lazima' : 'Name is required');
      return;
    }
    updateMutation.mutate({ full_name: fullName.trim() });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <p className="text-red-500">{lang === 'sw' ? 'Imeshindwa kupakia wasifu' : 'Failed to load profile.'}</p>;
  }

  const createdDate = user.created_date
    ? new Date(user.created_date).toLocaleDateString(lang === 'sw' ? 'sw-KE' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  return (
    <div aria-label={t('profile', lang)}>
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <UserIcon className="text-orange-500" size={24} />
        {t('profile', lang)}
      </h1>

      <div className="max-w-2xl bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-black/20 p-8 border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b dark:border-slate-700">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            {user.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-2">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="text-xl font-semibold bg-transparent border-b-2 border-orange-500 focus:outline-none text-slate-800 dark:text-white"
                  placeholder={lang === 'sw' ? 'Jina lako' : 'Your name'}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button type="submit" className="p-1.5 rounded-lg bg-orange-500 text-white hover:bg-orange-600" aria-label={lang === 'sw' ? 'Hifadhi' : 'Save'}>
                    <Check size={16} />
                  </button>
                  <button type="button" onClick={handleCancel} className="p-1.5 rounded-lg bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-slate-200 hover:bg-gray-300 dark:hover:bg-slate-500" aria-label={lang === 'sw' ? 'Ghairi' : 'Cancel'}>
                    <X size={16} />
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">{user.full_name || '—'}</h2>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  user.role === 'admin'
                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300'
                    : 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300'
                }`}>
                  {user.role === 'admin' ? 'Admin' : 'User'}
                </span>
                <button onClick={handleEdit} className="ml-3 p-1.5 rounded-lg text-slate-400 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors" aria-label={lang === 'sw' ? 'Sasisha jina' : 'Edit name'}>
                  <Pencil size={14} />
                </button>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm">
            {success}
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{t('email', lang)}</p>
              <p className="text-sm font-medium text-slate-800 dark:text-white">{user.email}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                {lang === 'sw' ? 'Barua pepe haiwezi kubadilishwa' : 'Email cannot be changed'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{t('role', lang)}</p>
              <p className="text-sm font-medium text-slate-800 dark:text-white capitalize">{user.role || '—'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{t('memberSince', lang)}</p>
              <p className="text-sm font-medium text-slate-800 dark:text-white">{createdDate}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
