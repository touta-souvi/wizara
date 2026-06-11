'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { useApp } from '@/context/AppContext';
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  Calendar,
  FileText,
  UserCheck,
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
    <aside className="w-80 h-screen bg-gov-card/50 border-l border-gov-border flex flex-col justify-between p-5 sticky top-0 overflow-y-auto no-print">
      <div>
        {/* Ministry Header */}
        <div className="flex flex-col gap-1.5 pb-6 border-b border-gov-border mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gov-purple-primary flex items-center justify-center text-white font-bold text-lg shadow-sm">
              و
            </div>
            <div>
              <h1 className="font-bold text-base text-gov-text-primary leading-tight">
                وزارة التخطيط
              </h1>
              <p className="text-xs text-gov-text-secondary leading-none">
                والتنمية البشرية
              </p>
            </div>
          </div>
          <div className="mt-3 bg-gov-card border border-gov-border rounded-lg p-2 text-center text-xs font-semibold text-gov-purple-primary">
            النظام الإداري الموحد 🛡️
          </div>
        </div>

        {/* Navigation List */}
        <div className="flex flex-col gap-4">
          
          {/* Main Dashboard Link */}
          <Link href="/dashboard" className={linkClass('/dashboard', 'bg-white dark:bg-gov-card border border-gov-border')}>
            <LayoutDashboard size={18} className="text-gov-purple-primary" />
            <span>لوحة التحكم الرئيسية</span>
          </Link>

          {/* Module 1: Task Management */}
          <div className="flex flex-col gap-1">
            <button
              onClick={() => toggleModule('tasks')}
              className="flex items-center justify-between w-full px-3 py-1.5 text-xs font-bold text-gov-text-secondary tracking-wider uppercase"
            >
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-gov-purple-primary"></span>
                إدارة المهام والتكليفات
              </span>
              {modulesOpen.tasks ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            
            {modulesOpen.tasks && (
              <div className="flex flex-col gap-1 mt-1 pl-1 border-r-2 border-gov-purple-primary/20 mr-2 pr-2">
                <Link href="/tasks/list" className={linkClass('/tasks/list', 'bg-gov-purple-light')}>
                  <CheckSquare size={18} className="text-gov-purple-primary" />
                  <span>جدول المهام</span>
                </Link>
                
                <Link href="/tasks/org-chart" className={linkClass('/tasks/org-chart', 'bg-gov-purple-light')}>
                  <Users size={18} className="text-gov-purple-primary" />
                  <span>الهيكل التنظيمي</span>
                </Link>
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
                الموارد البشرية HR
              </span>
              {modulesOpen.hr ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {modulesOpen.hr && (
              <div className="flex flex-col gap-1 mt-1 pl-1 border-r-2 border-gov-green-primary/20 mr-2 pr-2">
                <Link href="/hr/attendance" className={linkClass('/hr/attendance', 'bg-gov-green-light')}>
                  <Calendar size={18} className="text-gov-green-primary" />
                  <span>حضور وانصراف الموظفين</span>
                </Link>

                <Link href="/hr/leaves" className={linkClass('/hr/leaves', 'bg-gov-green-light')}>
                  <FileText size={18} className="text-gov-green-primary" />
                  <span>طلبات الإجازات</span>
                </Link>

                <Link href="/hr/profile" className={linkClass('/hr/profile', 'bg-gov-green-light')}>
                  <UserCheck size={18} className="text-gov-green-primary" />
                  <span>الملف التعريفي</span>
                </Link>

                <Link href="/hr/evaluation" className={linkClass('/hr/evaluation', 'bg-gov-green-light')}>
                  <TrendingUp size={18} className="text-gov-green-primary" />
                  <span>تقييم الأداء الدوري</span>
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
                الإعلانات الداخلية
              </span>
              {modulesOpen.announcements ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {modulesOpen.announcements && (
              <div className="flex flex-col gap-1 mt-1 pl-1 border-r-2 border-gov-amber-primary/20 mr-2 pr-2">
                <Link href="/announcements" className={linkClass('/announcements', 'bg-gov-amber-light')}>
                  <Megaphone size={18} className="text-gov-amber-primary" />
                  <span>لوحة الإعلانات</span>
                </Link>

                {!isEmployee && (
                  <Link href="/announcements/create" className={linkClass('/announcements/create', 'bg-gov-amber-light')}>
                    <PlusCircle size={18} className="text-gov-amber-primary" />
                    <span>إنشاء إعلان جديد</span>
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
                التقارير الرقابية والأمن
              </span>
              {modulesOpen.reports ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {modulesOpen.reports && (
              <div className="flex flex-col gap-1 mt-1 pl-1 border-r-2 border-gov-coral-primary/20 mr-2 pr-2">
                {!isEmployee && (
                  <Link href="/reports/bi" className={linkClass('/reports/bi', 'bg-gov-coral-light')}>
                    <BarChart3 size={18} className="text-gov-coral-primary" />
                    <span>ذكاء الأعمال BI</span>
                  </Link>
                )}

                <Link href="/reports/periodic" className={linkClass('/reports/periodic', 'bg-gov-coral-light')}>
                  <FileText size={18} className="text-gov-coral-primary" />
                  <span>التقارير الدورية</span>
                </Link>

                {isMinister && (
                  <Link href="/security/audit" className={linkClass('/security/audit', 'bg-gov-coral-light')}>
                    <ShieldAlert size={18} className="text-gov-coral-primary" />
                    <span>سجل التدقيق الأمني</span>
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
              <span>الوضع الداكن (ليل)</span>
            </>
          ) : (
            <>
              <Sun size={18} className="text-gov-amber-primary" />
              <span>الوضع المضيء (نهار)</span>
            </>
          )}
        </button>

        {/* Logged in Info & Logout */}
        {currentUser && (
          <div className="flex flex-col gap-2">
            <div className="bg-gov-card border border-gov-border rounded-xl p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gov-border border border-gov-purple-primary/30 flex-shrink-0">
                <img
                  src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                />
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
              onClick={() => {
                logout();
                router.push('/login');
              }}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-gov-coral-primary/20 bg-gov-coral-light/20 text-gov-coral-primary hover:bg-gov-coral-light/40 text-xs font-bold transition-all duration-200 cursor-pointer"
            >
              <LogOut size={14} />
              <span>تسجيل الخروج من النظام</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
