'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { BarChart3, TrendingUp, Users, CheckCircle2, AlertTriangle, Award } from 'lucide-react';

export default function BIDashboardPage() {
  const router = useRouter();
  const { currentRole, tasks, users } = useApp();

  // Guard: Restrict Employees
  useEffect(() => {
    if (currentRole === 'EMPLOYEE') {
      router.push('/');
    }
  }, [currentRole]);

  // BI Calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
  const delayedTasks = tasks.filter(t => t.status === 'DELAYED').length;
  const activeEmployeesCount = users.filter(u => u.role === 'EMPLOYEE').length;
  const overallProgress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Departmental breakdown
  const itTasks = tasks.filter(t => t.assignedTo?.departmentId === 'IT_DEPT');
  const itCompleted = itTasks.filter(t => t.status === 'COMPLETED').length;
  const itProgress = itTasks.length ? Math.round((itCompleted / itTasks.length) * 100) : 0;

  const hrTasks = tasks.filter(t => t.assignedTo?.departmentId === 'HR_DEPT');
  const hrCompleted = hrTasks.filter(t => t.status === 'COMPLETED').length;
  const hrProgress = hrTasks.length ? Math.round((hrCompleted / hrTasks.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">مؤشرات الأداء ذكاء الأعمال (BI)</h2>
          <p className="text-xs text-gov-text-secondary mt-1">تحليل إحصائي فوري لمستويات الإنتاجية ومعدلات إنجاز القطاعات</p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-gov-text-secondary text-xs font-bold">
            <span>معدل إنجاز الوزارة العام</span>
            <TrendingUp size={16} className="text-gov-purple-primary" />
          </div>
          <div className="text-2xl font-extrabold text-gov-text-primary mt-3">% {overallProgress}</div>
          <p className="text-[10px] text-gov-text-secondary mt-1">المعدل التراكمي لكافة الإدارات</p>
        </div>

        <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-gov-text-secondary text-xs font-bold">
            <span>المهام المكتملة</span>
            <CheckCircle2 size={16} className="text-gov-green-primary" />
          </div>
          <div className="text-2xl font-extrabold text-gov-text-primary mt-3">{completedTasks} مهمة</div>
          <p className="text-[10px] text-gov-text-secondary mt-1">من أصل {totalTasks} مهمة كلية</p>
        </div>

        <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-gov-text-secondary text-xs font-bold">
            <span>المهام المتأخرة</span>
            <AlertTriangle size={16} className="text-gov-coral-primary" />
          </div>
          <div className="text-2xl font-extrabold text-gov-text-primary mt-3">{delayedTasks} مهمة</div>
          <p className="text-[10px] text-gov-coral-primary font-bold mt-1">تتطلب تسريع إسناد الموارد</p>
        </div>

        <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-gov-text-secondary text-xs font-bold">
            <span>إجمالي الكادر النشط</span>
            <Users size={16} className="text-gov-amber-primary" />
          </div>
          <div className="text-2xl font-extrabold text-gov-text-primary mt-3">{activeEmployeesCount} موظفاً</div>
          <p className="text-[10px] text-gov-text-secondary mt-1">تحت المتابعة والتقييم حالياً</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Department Comparison Chart Card */}
        <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
          <h3 className="font-bold text-sm text-gov-text-primary pb-3 border-b border-gov-border mb-4">
            مقارنة الإنجاز بين الإدارات والقطاعات
          </h3>
          
          <div className="flex flex-col gap-6 py-4">
            {/* IT Dept Bar */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs font-bold text-gov-text-primary">
                <span>إدارة تقنية المعلومات والخدمات الرقمية</span>
                <span className="text-gov-purple-primary font-extrabold">% {itProgress}</span>
              </div>
              <div className="w-full bg-gov-border h-4 rounded-full overflow-hidden">
                <div 
                  className="bg-gov-purple-primary h-full transition-all duration-500"
                  style={{ width: `${itProgress}%` }}
                ></div>
              </div>
              <span className="text-[10px] text-gov-text-secondary">إجمالي مهام الإدارة: {itTasks.length} • متأخرة: {itTasks.filter(t => t.status === 'DELAYED').length}</span>
            </div>

            {/* HR Dept Bar */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs font-bold text-gov-text-primary">
                <span>إدارة التطوير الإداري والموارد البشرية</span>
                <span className="text-gov-green-primary font-extrabold">% {hrProgress}</span>
              </div>
              <div className="w-full bg-gov-border h-4 rounded-full overflow-hidden">
                <div 
                  className="bg-gov-green-primary h-full transition-all duration-500"
                  style={{ width: `${hrProgress}%` }}
                ></div>
              </div>
              <span className="text-[10px] text-gov-text-secondary">إجمالي مهام الإدارة: {hrTasks.length} • متأخرة: {hrTasks.filter(t => t.status === 'DELAYED').length}</span>
            </div>
          </div>
        </div>

        {/* Top Performers listing */}
        <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
          <h3 className="font-bold text-sm text-gov-text-primary pb-3 border-b border-gov-border mb-4 flex items-center gap-1.5">
            <Award size={18} className="text-gov-amber-primary" />
            الموظفون الأكثر تميزاً وإنتاجية
          </h3>

          <div className="flex flex-col gap-4">
            <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-gov-border">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gov-text-primary">عمر الفاروق البشير</h4>
                  <p className="text-[10px] text-gov-text-secondary">مطور أول نظم الويب</p>
                </div>
              </div>
              <div className="text-left">
                <div className="text-[10px] text-gov-green-primary font-bold">تقييم الأداء الأخير</div>
                <div className="text-sm font-extrabold text-gov-text-primary mt-0.5">% 91.3</div>
              </div>
            </div>

            <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-gov-border">
                  <img src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=80" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gov-text-primary">زينب الحسيني الجعفري</h4>
                  <p className="text-[10px] text-gov-text-secondary">مهندسة أمن معلومات</p>
                </div>
              </div>
              <div className="text-left">
                <div className="text-[10px] text-gov-green-primary font-bold">تقييم الأداء الأخير</div>
                <div className="text-sm font-extrabold text-gov-text-primary mt-0.5">% 87.5</div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
