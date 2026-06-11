'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Bell, Shield, CheckSquare, Megaphone, FileText, AlertTriangle, Check, UserPlus } from 'lucide-react';

export default function Header() {
  const { 
    currentUser, 
    currentRole, 
    users, 
    switchUser, 
    notifications, 
    markNotificationsAsRead 
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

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
      case 'MINISTER': return 'معالي الوزير';
      case 'SUPERVISOR': return 'مشرف رئيسي';
      case 'EMPLOYEE': return 'موظف';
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
          وزارة التخطيط والتنمية البشرية
        </h2>
        <span className="text-xs text-gov-text-secondary border-r border-gov-border pr-4">
          النظام الإلكتروني الشامل
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4 relative">
        
        {/* Role Switcher Widget */}
        <div className="relative">
          <button
            onClick={() => {
              setRoleOpen(!roleOpen);
              setNotifOpen(false);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all duration-200 ${getRoleBg(currentRole)}`}
          >
            <UserPlus size={14} />
            <span>محاكاة المستخدم: {currentUser?.name} ({getRoleLabel(currentRole)})</span>
          </button>

          {roleOpen && (
            <div className="absolute left-0 mt-2 w-72 bg-white dark:bg-gov-card border border-gov-border rounded-2xl shadow-xl p-2 flex flex-col gap-1 z-50">
              <div className="px-3 py-1.5 border-b border-gov-border mb-1 text-[10px] font-bold text-gov-text-secondary uppercase">
                اختر حساب للمحاكاة (الدور الوظيفي)
              </div>
              <div className="max-h-60 overflow-y-auto flex flex-col gap-1">
                {users.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => {
                      switchUser(user.id);
                      setRoleOpen(false);
                    }}
                    className={`w-full text-right p-2.5 rounded-xl hover:bg-gov-card transition-all duration-200 flex items-center justify-between ${currentUser?.id === user.id ? 'bg-gov-bg font-semibold' : ''}`}
                  >
                    <div>
                      <div className="text-xs text-gov-text-primary font-bold">{user.name}</div>
                      <div className="text-[10px] text-gov-text-secondary mt-0.5">{user.position}</div>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${getRoleBg(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen(!notifOpen);
              setRoleOpen(false);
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
            <div className="absolute left-0 mt-2 w-96 bg-white dark:bg-gov-card border border-gov-border rounded-2xl shadow-xl p-3 flex flex-col z-50">
              <div className="flex items-center justify-between pb-2 border-b border-gov-border mb-2">
                <span className="text-xs font-bold text-gov-text-primary">التنبيهات والإشعارات</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markNotificationsAsRead}
                    className="text-[10px] text-gov-purple-primary font-semibold hover:underline flex items-center gap-1"
                  >
                    <Check size={12} />
                    <span>تحديد المقروء</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-gov-text-secondary">
                    لا توجد إشعارات جديدة حالياً.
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
