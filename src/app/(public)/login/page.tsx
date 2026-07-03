'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { Shield, Key, User, AlertCircle, Eye, EyeOff, Loader2, Globe } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const { login, language, toggleLanguage } = useApp();
  const { t } = useTranslation();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const success = await login(username, password);
      if (success) {
        router.push('/dashboard');
      } else {
        setError(t('login.error'));
      }
    } catch (err) {
      console.error(err);
      setError(t('login.connError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gov-bg flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      {/* Decorative Orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gov-purple-primary/5 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gov-green-primary/5 rounded-full blur-3xl -z-10"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center flex flex-col gap-4">
        {/* Header/Back Link + Language Switcher */}
        <div className="w-full flex items-center justify-between mb-2">
          <Link
            href="/"
            className="text-xs font-bold text-gov-purple-primary hover:underline flex items-center gap-1"
          >
            <span>← {t('login.back')}</span>
          </Link>
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer bg-white dark:bg-gov-card border border-gov-border hover:bg-gov-border/30 text-gov-text-primary transition-all"
          >
            <Globe size={14} className="text-gov-purple-primary" />
            <span>{language === 'ar' ? 'Français' : 'العربية'}</span>
          </button>
        </div>

        {/* Brand Logo */}
        <div className="mx-auto w-16 h-16 rounded-3xl bg-gov-purple-primary flex items-center justify-center shadow-lg shadow-gov-purple-primary/20">
          <Shield className="text-white" size={32} />
        </div>

        <div>
          <h2 className="text-2xl font-black text-gov-text-primary">{t('ministry.full')}</h2>
          <p className="mt-1.5 text-xs text-gov-text-secondary font-medium">{t('login.subtitle')}</p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gov-card border border-gov-border py-8 px-6 shadow-xl rounded-3xl sm:px-10 flex flex-col gap-6">
          
          {error && (
            <div className="p-4 bg-gov-coral-light border border-gov-coral-primary/20 rounded-2xl flex gap-3 text-gov-coral-primary">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <div className="text-xs font-semibold leading-relaxed">{error}</div>
            </div>
          )}

          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            {/* Username Input */}
            <div className="flex flex-col gap-2">
              <label htmlFor="username" className="text-xs font-bold text-gov-text-primary">
                {t('login.username')}
              </label>
              <div className="relative rounded-2xl">
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gov-text-secondary">
                  <User size={16} />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  placeholder={t('login.usernamePlaceholder')}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pr-11 pl-4 py-3.5 border border-gov-border rounded-2xl bg-gov-bg text-gov-text-primary text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gov-purple-primary/40 focus:border-gov-purple-primary transition-all placeholder:text-gov-text-secondary/50"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs font-bold text-gov-text-primary">
                  {t('login.password')}
                </label>
              </div>
              <div className="relative rounded-2xl">
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gov-text-secondary">
                  <Key size={16} />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder={t('login.passwordPlaceholder')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pr-11 pl-12 py-3.5 border border-gov-border rounded-2xl bg-gov-bg text-gov-text-primary text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gov-purple-primary/40 focus:border-gov-purple-primary transition-all placeholder:text-gov-text-secondary/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 left-0 pl-4 flex items-center text-gov-text-secondary hover:text-gov-text-primary transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-gov-purple-primary hover:bg-gov-purple-primary/95 text-white font-bold text-xs py-4 rounded-2xl shadow-lg shadow-gov-purple-primary/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>{t('login.loading')}</span>
                </>
              ) : (
                <span>{t('login.submit')}</span>
              )}
            </button>
          </form>

          {/* Lien vers l'inscription */}
          <div className="mt-2 pt-6 border-t border-gov-border text-center">
            <span className="text-[11px] text-gov-text-secondary">{t('login.noAccount')} </span>
            <Link href="/register" className="text-[11px] font-bold text-gov-purple-primary hover:underline">
              {t('login.registerLink')}
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
