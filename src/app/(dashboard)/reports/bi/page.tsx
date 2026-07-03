'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { TrendingUp, Users, CheckCircle2, AlertTriangle, Award } from 'lucide-react';

export default function BIDashboardPage() {
  const router = useRouter();
  const { currentRole, tasks, users, evaluations } = useApp();
  const { t } = useTranslation();

  // Garde : les employés n'accèdent pas aux rapports BI
  useEffect(() => {
    if (currentRole === 'EMPLOYEE') {
      router.push('/');
    }
  }, [currentRole]);

  // Indicateurs BI (calculés à partir de données réelles)
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
  const delayedTasks = tasks.filter(t => t.status === 'DELAYED').length;
  const activeEmployeesCount = users.filter(u => u.role === 'EMPLOYEE').length;
  const overallProgress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Comparaison par département (dérivée des utilisateurs + tâches réels)
  const departments = React.useMemo(() => {
    const map: Record<string, { name: string; total: number; completed: number; delayed: number }> = {};
    users.forEach((u) => {
      const dep = u.departmentName;
      if (dep && !map[dep]) map[dep] = { name: dep, total: 0, completed: 0, delayed: 0 };
    });
    tasks.forEach((t) => {
      const dep = t.assignedTo?.departmentName;
      if (!dep) return;
      if (!map[dep]) map[dep] = { name: dep, total: 0, completed: 0, delayed: 0 };
      map[dep].total++;
      if (t.status === 'COMPLETED') map[dep].completed++;
      if (t.status === 'DELAYED') map[dep].delayed++;
    });
    return Object.values(map).map((d) => ({
      name: d.name,
      total: d.total,
      delayed: d.delayed,
      progress: d.total ? Math.round((d.completed / d.total) * 100) : 0,
    }));
  }, [users, tasks]);

  // Meilleurs éléments : dernière évaluation par employé, triée par score
  const topPerformers = React.useMemo(() => {
    const latest: Record<string, typeof evaluations[number]> = {};
    evaluations.forEach((ev) => {
      const cur = latest[ev.employeeId];
      if (!cur || new Date(ev.date) > new Date(cur.date)) latest[ev.employeeId] = ev;
    });
    return Object.values(latest)
      .map((ev) => ({
        id: ev.id,
        name: ev.employee?.name || '',
        position: ev.employee?.position || '',
        score: ev.score,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [evaluations]);

  const barColors = ['bg-gov-purple-primary', 'bg-gov-green-primary', 'bg-gov-amber-primary', 'bg-gov-coral-primary'];

  return (
    <div className="flex flex-col gap-6">

      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">{t('bi.title')}</h2>
          <p className="text-xs text-gov-text-secondary mt-1">{t('bi.subtitle')}</p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-gov-text-secondary text-xs font-bold">
            <span>{t('bi.kpiOverall')}</span>
            <TrendingUp size={16} className="text-gov-purple-primary" />
          </div>
          <div className="text-2xl font-extrabold text-gov-text-primary mt-3">% {overallProgress}</div>
          <p className="text-[10px] text-gov-text-secondary mt-1">{t('bi.kpiOverallSub')}</p>
        </div>

        <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-gov-text-secondary text-xs font-bold">
            <span>{t('bi.kpiCompleted')}</span>
            <CheckCircle2 size={16} className="text-gov-green-primary" />
          </div>
          <div className="text-2xl font-extrabold text-gov-text-primary mt-3">{completedTasks} {t('bi.taskUnit')}</div>
          <p className="text-[10px] text-gov-text-secondary mt-1">{t('bi.outOf')} {totalTasks} {t('bi.totalSuffix')}</p>
        </div>

        <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-gov-text-secondary text-xs font-bold">
            <span>{t('bi.kpiDelayed')}</span>
            <AlertTriangle size={16} className="text-gov-coral-primary" />
          </div>
          <div className="text-2xl font-extrabold text-gov-text-primary mt-3">{delayedTasks} {t('bi.taskUnit')}</div>
          <p className="text-[10px] text-gov-coral-primary font-bold mt-1">{t('bi.kpiDelayedSub')}</p>
        </div>

        <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-gov-text-secondary text-xs font-bold">
            <span>{t('bi.kpiStaff')}</span>
            <Users size={16} className="text-gov-amber-primary" />
          </div>
          <div className="text-2xl font-extrabold text-gov-text-primary mt-3">{activeEmployeesCount} {t('bi.staffUnit')}</div>
          <p className="text-[10px] text-gov-text-secondary mt-1">{t('bi.kpiStaffSub')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Department Comparison Chart Card */}
        <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
          <h3 className="font-bold text-sm text-gov-text-primary pb-3 border-b border-gov-border mb-4">
            {t('bi.deptCompare')}
          </h3>

          <div className="flex flex-col gap-6 py-4">
            {departments.length === 0 ? (
              <div className="text-center py-8 text-xs text-gov-text-secondary">{t('common.empty')}</div>
            ) : (
              departments.map((dept, i) => (
                <div key={dept.name} className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs font-bold text-gov-text-primary">
                    <span>{dept.name}</span>
                    <span className="text-gov-purple-primary font-extrabold">% {dept.progress}</span>
                  </div>
                  <div className="w-full bg-gov-border h-4 rounded-full overflow-hidden">
                    <div
                      className={`${barColors[i % barColors.length]} h-full transition-all duration-500`}
                      style={{ width: `${dept.progress}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] text-gov-text-secondary">{t('bi.deptTasksTotal')} {dept.total} • {t('bi.delayedLabel')} {dept.delayed}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Performers listing */}
        <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
          <h3 className="font-bold text-sm text-gov-text-primary pb-3 border-b border-gov-border mb-4 flex items-center gap-1.5">
            <Award size={18} className="text-gov-amber-primary" />
            {t('bi.topPerformers')}
          </h3>

          <div className="flex flex-col gap-4">
            {topPerformers.length === 0 ? (
              <div className="text-center py-8 text-xs text-gov-text-secondary">{t('bi.noEvals')}</div>
            ) : (
              topPerformers.map((emp) => (
                <div key={emp.id} className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gov-purple-light flex items-center justify-center text-gov-purple-primary text-xs font-bold">
                      {emp.name.charAt(0) || '؟'}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-gov-text-primary">{emp.name}</h4>
                      <p className="text-[10px] text-gov-text-secondary">{emp.position}</p>
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-[10px] text-gov-green-primary font-bold">{t('bi.lastEval')}</div>
                    <div className="text-sm font-extrabold text-gov-text-primary mt-0.5">% {emp.score}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
