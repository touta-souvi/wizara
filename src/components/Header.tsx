'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { Bell, Shield, CheckSquare, Megaphone, FileText, AlertTriangle, Check, UserPlus, Globe } from 'lucide-react';

export default function Header() {
  const {
    currentUser,
    currentRole,
    notifications,
    markNotificationsAsRead,
    language,
    toggleLanguage
  } = useApp();
  const { t } = useTranslation();

  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'task':
        return <CheckSquare size={16} className="text-gov-purple-primary" />;
      case 'leave':
        return <FileText size={16} className="text-gov-green-primary" />;
      case 'announcement':
        return <Megaphone size={16} className="text-gov-amber-primary" />;
      case 'security':
        return <Shield size={16} className="text-gov-coral-primary" />;
      default:
        return <AlertTriangle size={16} className="text-gov-coral-primary" />;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'MINISTER': return t('role.MINISTER');
      case 'SUPERVISOR': return t('role.SUPERVISOR');
      case 'EMPLOYEE': return t('role.EMPLOYEE');
      default: return role;
    }
  };

  const getRoleBg = (role: string) => {
    switch (role) {
      case 'MINISTER': return 'bg-gov-coral-light text-gov-coral-primary border border-gov-coral-primary/20';
      case 'SUPERVISOR': return 'bg-gov-purple-light text-gov-purple-primary border border-gov-purple-primary/20';
      case 'EMPLOYEE': return 'bg-gov-green-light text-gov-green-primary border border-gov-green-primary/20';
      default: return 'bg-gov-card text-gov-text-secondary';
    }
  };

  return (
    <header className="h-20 border-b border-gov-border flex items-center justify-between px-8 bg-white/50 dark:bg-gov-card/10 backdrop-blur-md sticky top-0 z-40 no-print">
      {/* Search Bar / Title */}
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-bold text-gov-text-primary">
          {t('ministry.full')}
        </h2>
        <span className="text-xs text-gov-text-secondary border-s border-gov-border ps-4">
          {t('header.subtitle')}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4 relative">

        {/* Language Switcher FR <-> AR */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all duration-200 bg-gov-card hover:bg-gov-border/40 border border-gov-border text-gov-text-primary"
          title={t('lang.switchTo')}
        >
          <Globe size={14} className="text-gov-purple-primary" />
          <span>{language === 'ar' ? 'FR' : 'ع'}</span>
        </button>

        {/* Utilisateur connecté (lecture seule) */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold ${getRoleBg(currentRole)}`}>
          <UserPlus size={14} />
          <span>{currentUser?.name} ({getRoleLabel(currentRole)})</span>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen(!notifOpen);
            }}
            className="w-10 h-10 rounded-xl bg-gov-card hover:bg-gov-border/40 border border-gov-border flex items-center justify-center text-gov-text-primary relative transition-all duration-200 cursor-pointer"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 w-5 h-5 bg-gov-coral-primary rounded-full text-white font-bold text-[10px] flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute end-0 mt-2 w-96 bg-white dark:bg-gov-card border border-gov-border rounded-2xl shadow-xl p-3 flex flex-col z-50">
              <div className="flex items-center justify-between pb-2 border-b border-gov-border mb-2">
                <span className="text-xs font-bold text-gov-text-primary">{t('header.notifications')}</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markNotificationsAsRead}
                    className="text-[10px] text-gov-purple-primary font-semibold hover:underline flex items-center gap-1"
                  >
                    <Check size={12} />
                    <span>{t('header.markRead')}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-gov-text-secondary">
                    {t('header.noNotifications')}
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-xl border transition-all duration-200 flex gap-3 ${
                        n.read 
                          ? 'bg-transparent border-transparent' 
                          : 'bg-gov-purple-light/20 border-gov-purple-primary/10'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-gov-card border border-gov-border flex items-center justify-center flex-shrink-0 mt-0.5">
                        {getNotificationIcon(n.type)}
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-bold text-gov-text-primary flex justify-between items-center">
                          <span>{n.title}</span>
                          <span className="text-[9px] text-gov-text-secondary font-normal">{n.time}</span>
                        </div>
                        <p className="text-[10px] text-gov-text-secondary mt-1 leading-normal">
                          {n.message}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
