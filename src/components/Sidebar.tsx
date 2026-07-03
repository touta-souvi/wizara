'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  Calendar,
  FileText,
  UserCheck,
  UserCog,
  TrendingUp,
  Megaphone,
  PlusCircle,
  BarChart3,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Moon,
  Sun,
  LogOut
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentRole, theme, toggleTheme, currentUser, logout } = useApp();
  const { t } = useTranslation();
  
  // Accordion open states
  const [modulesOpen, setModulesOpen] = useState({
    tasks: true,
    hr: true,
    announcements: true,
    reports: true,
  });

  const toggleModule = (module: keyof typeof modulesOpen) => {
    setModulesOpen((prev) => ({ ...prev, [module]: !prev[module] }));
  };

  const isActive = (path: string) => pathname === path;

  const linkClass = (path: string, activeColor: string) => `
    flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
    ${isActive(path) 
      ? `${activeColor} text-gov-text-primary shadow-sm font-semibold` 
      : 'text-gov-text-secondary hover:bg-gov-card hover:text-gov-text-primary'
    }
  `;

  // Filter routes based on role
  const isEmployee = currentRole === 'EMPLOYEE';
  const isSupervisor = currentRole === 'SUPERVISOR';
  const isMinister = currentRole === 'MINISTER';

  return (
    <aside className="w-80 h-screen bg-gov-card/50 border-e border-gov-border flex flex-col justify-between p-5 sticky top-0 overflow-y-auto no-print">
      <div>
        {/* Ministry Header */}
        <div className="flex flex-col gap-1.5 pb-6 border-b border-gov-border mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gov-purple-primary flex items-center justify-center text-white font-bold text-lg shadow-sm">
              و
            </div>
            <div>
              <h1 className="font-bold text-base text-gov-text-primary leading-tight">
                {t('ministry.line1')}
              </h1>
              <p className="text-xs text-gov-text-secondary leading-none">
                {t('ministry.line2')}
              </p>
            </div>
          </div>
          <div className="mt-3 bg-gov-card border border-gov-border rounded-lg p-2 text-center text-xs font-semibold text-gov-purple-primary">
            {t('sidebar.unifiedSystem')}
          </div>
        </div>

        {/* Navigation List */}
        <div className="flex flex-col gap-4">
          
          {/* Main Dashboard Link */}
          <Link href="/dashboard" className={linkClass('/dashboard', 'bg-white dark:bg-gov-card border border-gov-border')}>
            <LayoutDashboard size={18} className="text-gov-purple-primary" />
            <span>{t('nav.dashboard')}</span>
          </Link>

          {/* Module 1: Task Management */}
          <div className="flex flex-col gap-1">
            <button
              onClick={() => toggleModule('tasks')}
              className="flex items-center justify-between w-full px-3 py-1.5 text-xs font-bold text-gov-text-secondary tracking-wider uppercase"
            >
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-purple-primary"></span>
                {t('nav.tasksModule')}
              </span>
              {modulesOpen.tasks ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            
            {modulesOpen.tasks && (
              <div className="flex flex-col gap-1 mt-1 pe-1 border-s-2 border-gov-purple-primary/20 ms-2 ps-2">
                <Link href="/tasks/list" className={linkClass('/tasks/list', 'bg-gov-purple-light')}>
                  <CheckSquare size={18} className="text-gov-purple-primary" />
                  <span>{t('nav.tasksList')}</span>
                </Link>
                
                {!isEmployee && (
                  <Link href="/tasks/org-chart" className={linkClass('/tasks/org-chart', 'bg-gov-purple-light')}>
                    <Users size={18} className="text-gov-purple-primary" />
                    <span>{t('nav.orgChart')}</span>
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Module 2: Human Resources */}
          <div className="flex flex-col gap-1">
            <button
              onClick={() => toggleModule('hr')}
              className="flex items-center justify-between w-full px-3 py-1.5 text-xs font-bold text-gov-text-secondary tracking-wider uppercase"
            >
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-green-primary"></span>
                {t('nav.hrModule')}
              </span>
              {modulesOpen.hr ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {modulesOpen.hr && (
              <div className="flex flex-col gap-1 mt-1 pe-1 border-s-2 border-gov-green-primary/20 ms-2 ps-2">
                {isMinister && (
                  <Link href="/users" className={linkClass('/users', 'bg-gov-green-light')}>
                    <UserCog size={18} className="text-gov-green-primary" />
                    <span>{t('nav.employees')}</span>
                  </Link>
                )}
                <Link href="/hr/attendance" className={linkClass('/hr/attendance', 'bg-gov-green-light')}>
                  <Calendar size={18} className="text-gov-green-primary" />
                  <span>{t('nav.attendance')}</span>
                </Link>

                <Link href="/hr/leaves" className={linkClass('/hr/leaves', 'bg-gov-green-light')}>
                  <FileText size={18} className="text-gov-green-primary" />
                  <span>{t('nav.leaves')}</span>
                </Link>

                <Link href="/hr/profile" className={linkClass('/hr/profile', 'bg-gov-green-light')}>
                  <UserCheck size={18} className="text-gov-green-primary" />
                  <span>{t('nav.profile')}</span>
                </Link>

                <Link href="/hr/evaluation" className={linkClass('/hr/evaluation', 'bg-gov-green-light')}>
                  <TrendingUp size={18} className="text-gov-green-primary" />
                  <span>{t('nav.evaluation')}</span>
                </Link>
              </div>
            )}
          </div>

          {/* Module 3: Internal Announcements */}
          <div className="flex flex-col gap-1">
            <button
              onClick={() => toggleModule('announcements')}
              className="flex items-center justify-between w-full px-3 py-1.5 text-xs font-bold text-gov-text-secondary tracking-wider uppercase"
            >
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-amber-primary"></span>
                {t('nav.announcementsModule')}
              </span>
              {modulesOpen.announcements ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {modulesOpen.announcements && (
              <div className="flex flex-col gap-1 mt-1 pe-1 border-s-2 border-gov-amber-primary/20 ms-2 ps-2">
                <Link href="/announcements" className={linkClass('/announcements', 'bg-gov-amber-light')}>
                  <Megaphone size={18} className="text-gov-amber-primary" />
                  <span>{t('nav.announcementsBoard')}</span>
                </Link>

                {!isEmployee && (
                  <Link href="/announcements/create" className={linkClass('/announcements/create', 'bg-gov-amber-light')}>
                    <PlusCircle size={18} className="text-gov-amber-primary" />
                    <span>{t('nav.createAnnouncement')}</span>
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Module 4: Reports & Security */}
          <div className="flex flex-col gap-1">
            <button
              onClick={() => toggleModule('reports')}
              className="flex items-center justify-between w-full px-3 py-1.5 text-xs font-bold text-gov-text-secondary tracking-wider uppercase"
            >
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-coral-primary"></span>
                {t('nav.reportsModule')}
              </span>
              {modulesOpen.reports ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {modulesOpen.reports && (
              <div className="flex flex-col gap-1 mt-1 pe-1 border-s-2 border-gov-coral-primary/20 ms-2 ps-2">
                {!isEmployee && (
                  <Link href="/reports/bi" className={linkClass('/reports/bi', 'bg-gov-coral-light')}>
                    <BarChart3 size={18} className="text-gov-coral-primary" />
                    <span>{t('nav.bi')}</span>
                  </Link>
                )}

                {!isEmployee && (
                  <Link href="/reports/periodic" className={linkClass('/reports/periodic', 'bg-gov-coral-light')}>
                    <FileText size={18} className="text-gov-coral-primary" />
                    <span>{t('nav.periodic')}</span>
                  </Link>
                )}

                {isMinister && (
                  <Link href="/security/audit" className={linkClass('/security/audit', 'bg-gov-coral-light')}>
                    <ShieldAlert size={18} className="text-gov-coral-primary" />
                    <span>{t('nav.audit')}</span>
                  </Link>
                )}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Footer Settings & Theme Switch */}
      <div className="mt-8 pt-4 border-t border-gov-border flex flex-col gap-3">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gov-text-secondary hover:bg-gov-card hover:text-gov-text-primary transition-all duration-200"
        >
          {theme === 'light' ? (
            <>
              <Moon size={18} className="text-gov-purple-primary" />
              <span>{t('sidebar.darkMode')}</span>
            </>
          ) : (
            <>
              <Sun size={18} className="text-gov-amber-primary" />
              <span>{t('sidebar.lightMode')}</span>
            </>
          )}
        </button>

        {/* Logged in Info & Logout */}
        {currentUser && (
          <div className="flex flex-col gap-2">
            <div className="bg-gov-card border border-gov-border rounded-xl p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gov-purple-light border border-gov-purple-primary/30 flex-shrink-0 flex items-center justify-center">
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-extrabold text-gov-purple-primary">{currentUser.name.charAt(0)}</span>
                )}
              </div>
              <div className="overflow-hidden flex-1">
                <h4 className="text-xs font-bold text-gov-text-primary truncate">
                  {currentUser.name}
                </h4>
                <p className="text-[10px] text-gov-text-secondary truncate mt-0.5">
                  {currentUser.position}
                </p>
              </div>
            </div>
            
            <button
              onClick={async () => {
                await logout();
                router.push('/login');
              }}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-gov-coral-primary/20 bg-gov-coral-light/20 text-gov-coral-primary hover:bg-gov-coral-light/40 text-xs font-bold transition-all duration-200 cursor-pointer"
            >
              <LogOut size={14} />
              <span>{t('sidebar.logout')}</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
