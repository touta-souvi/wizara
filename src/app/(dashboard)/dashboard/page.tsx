'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import {
  CheckSquare, 
  Clock, 
  Calendar, 
  Megaphone, 
  Users, 
  TrendingUp, 
  Award,
  AlertTriangle, 
  CheckCircle2, 
  ArrowUpRight, 
  Building,
  UserCheck,
  FileSpreadsheet
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const {
    currentRole,
    currentUser,
    users,
    tasks,
    leaves,
    announcements,
    attendance,
    language,
    refreshData
  } = useApp();
  const { t } = useTranslation();
  const locale = language === 'ar' ? 'ar-SA' : 'fr-FR';

  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Stats calculations (toutes calculées à partir de données RÉELLES)
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const delayedTasks = tasks.filter(t => t.status === 'DELAYED').length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Indice de performance global = moyenne d'avancement des tâches réelles
  const avgProgress = totalTasks
    ? Math.round(tasks.reduce((s, t) => s + (t.progress || 0), 0) / totalTasks)
    : 0;

  // Départements calculés à partir des utilisateurs et tâches réels (vide tant qu'il n'y a pas de données)
  const departments = React.useMemo(() => {
    const map: Record<string, { name: string; employees: number; supervisor: string | null; progressSum: number; progressCount: number }> = {};
    users.forEach((u) => {
      const dep = u.departmentName;
      if (!dep) return;
      if (!map[dep]) map[dep] = { name: dep, employees: 0, supervisor: null, progressSum: 0, progressCount: 0 };
      if (u.role === 'EMPLOYEE') map[dep].employees++;
      if (u.role === 'SUPERVISOR') map[dep].supervisor = u.name;
    });
    tasks.forEach((t) => {
      const dep = t.assignedTo?.departmentName;
      if (dep && map[dep]) { map[dep].progressSum += (t.progress || 0); map[dep].progressCount++; }
    });
    return Object.values(map).map((d) => ({
      name: d.name,
      employees: d.employees,
      supervisor: d.supervisor,
      progress: d.progressCount ? Math.round(d.progressSum / d.progressCount) : 0,
    }));
  }, [users, tasks]);

  // Nombre de demandes de congé de l'utilisateur par type (données réelles, 0 au départ)
  const leaveCounts = {
    ANNUAL: leaves.filter((l) => l.leaveType === 'ANNUAL').length,
    MEDICAL: leaves.filter((l) => l.leaveType === 'MEDICAL').length,
    EXCEPTIONAL: leaves.filter((l) => l.leaveType === 'EXCEPTIONAL').length,
  };

  // Présences du jour de l'équipe (pour le superviseur)
  const teamAttendanceToday = attendance.filter((a) => a.date === new Date().toISOString().split('T')[0]);

  // Find today's attendance for current user
  const todayStr = new Date().toISOString().split('T')[0];
  const userTodayAttendance = attendance.find(
    a => a.employeeId === currentUser?.id && a.date === todayStr
  );

  const handleAttendanceAction = async (type: 'CHECK_IN' | 'CHECK_OUT') => {
    if (!currentUser) return;
    try {
      setAttendanceLoading(true);
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: currentUser.id,
          type,
        }),
      });
      if (res.ok) {
        await refreshData();
      } else {
        const err = await res.json();
        alert(err.error || t('dash.attendanceError'));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleLeaveApproval = async (leaveId: string, status: 'APPROVED' | 'REJECTED') => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/leaves', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leaveId,
          status,
          rejectionReason: status === 'REJECTED' ? t('dash.rejectionDefault') : null,
          supervisorId: currentUser.id,
        }),
      });
      if (res.ok) {
        await refreshData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Top Hero Section */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-gov-purple-primary/5 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-gov-green-primary/5 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-gov-purple-primary tracking-wider uppercase bg-gov-purple-light px-3 py-1 rounded-full">
              {t('dash.heroBadge')}
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gov-text-primary mt-3">
              {t('dash.heroTitle')}
            </h1>
            <p className="text-sm text-gov-text-secondary mt-1.5">
              {t('dash.heroSubtitle')}
            </p>
          </div>

        </div>
      </div>

      {/* RENDER DASHBOARDS */}
      
      {/* 1. MINISTER DASHBOARD */}
      {currentRole === 'MINISTER' && (
        <div className="flex flex-col gap-8">
          {/* Minister Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gov-text-secondary">{t('dash.completionRate')}</span>
                <TrendingUp size={18} className="text-gov-purple-primary" />
              </div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">% {completionRate}</div>
              <div className="w-full bg-gov-border h-2 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-gov-purple-primary h-full transition-all duration-500" 
                  style={{ width: `${completionRate}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gov-text-secondary">{t('dash.completedTasks')}</span>
                <CheckCircle2 size={18} className="text-gov-green-primary" />
              </div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">{completedTasks}</div>
              <div className="text-[10px] text-gov-text-secondary mt-1">{t('dash.completedTasksSub')}</div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gov-text-secondary">{t('dash.delayedTasks')}</span>
                <AlertTriangle size={18} className="text-gov-coral-primary" />
              </div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">{delayedTasks}</div>
              <div className="text-[10px] text-gov-coral-primary font-bold mt-1">{t('dash.delayedSub')}</div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gov-text-secondary">{t('dash.kpi')}</span>
                <Award size={18} className="text-gov-amber-primary" />
              </div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">% {avgProgress}</div>
              <div className="text-[10px] text-gov-text-secondary mt-1">{t('dash.kpiSub')}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Department Performance List */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between pb-4 border-b border-gov-border mb-4">
                <h3 className="font-bold text-base text-gov-text-primary">{t('dash.deptPerf')}</h3>
                <Link href="/reports/bi" className="text-xs text-gov-purple-primary font-bold hover:underline flex items-center gap-1">
                  <span>{t('dash.analyticsDetails')}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="flex flex-col gap-4">
                {departments.length === 0 ? (
                  <div className="text-center py-8 text-xs text-gov-text-secondary">
                    {t('common.empty')}
                  </div>
                ) : (
                  departments.map((dept) => (
                    <div key={dept.name} className="p-4 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gov-purple-light flex items-center justify-center text-gov-purple-primary font-bold">
                          <Building size={18} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gov-text-primary">{dept.name}</h4>
                          <p className="text-xs text-gov-text-secondary">
                            {dept.supervisor ? `${t('dash.supervisorPrefix')} ${dept.supervisor} • ` : ''}{dept.employees} {t('dash.employeesCount')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-xs text-gov-text-secondary">{t('dash.completionPct')}</div>
                          <div className="text-sm font-bold text-gov-text-primary">% {dept.progress}</div>
                        </div>
                        <div className="w-24 bg-gov-border h-2 rounded-full overflow-hidden">
                          <div className="bg-gov-purple-primary h-full" style={{ width: `${dept.progress}%` }}></div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Overdue/Delayed Tasks Widget */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-gov-border mb-4">
                <h3 className="font-bold text-base text-gov-text-primary flex items-center gap-2">
                  <AlertTriangle size={18} className="text-gov-coral-primary" />
                  {t('dash.criticalDelayed')}
                </h3>
              </div>
              <div className="flex flex-col gap-3">
                {tasks.filter(t => t.status === 'DELAYED').map(task => (
                  <Link 
                    key={task.id}
                    href={`/tasks/${task.id}`}
                    className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border hover:border-gov-coral-primary/30 rounded-2xl flex flex-col gap-2 transition-all duration-200"
                  >
                    <div className="text-xs font-bold text-gov-text-primary truncate">{task.title}</div>
                    <div className="flex items-center justify-between text-[10px] text-gov-text-secondary">
                      <span>{t('dash.assigneePrefix')} {task.assignedTo?.name || t('common.notSpecified')}</span>
                      <span className="text-gov-coral-primary font-bold">{t('dash.delayedSince')} {new Date(task.dueDate).toLocaleDateString(locale)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SUPERVISOR DASHBOARD */}
      {currentRole === 'SUPERVISOR' && (
        <div className="flex flex-col gap-8">
          {/* Supervisor Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="text-xs font-bold text-gov-text-secondary">{t('dash.teamCompletion')}</div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">% {completionRate}</div>
              <div className="w-full bg-gov-border h-2 rounded-full mt-3 overflow-hidden">
                <div className="bg-gov-purple-primary h-full" style={{ width: `${completionRate}%` }}></div>
              </div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="text-xs font-bold text-gov-text-secondary">{t('dash.inProgressNow')}</div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">{inProgressTasks}</div>
              <div className="text-[10px] text-gov-text-secondary mt-1">{t('dash.inProgressSub')}</div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="text-xs font-bold text-gov-text-secondary">{t('dash.pendingLeaves')}</div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">
                {leaves.filter(l => l.status === 'PENDING').length}
              </div>
              <div className="text-[10px] text-gov-purple-primary font-bold mt-1">{t('dash.pendingLeavesSub')}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Leaves Pending Approval Widget */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm lg:col-span-2">
              <h3 className="font-bold text-base text-gov-text-primary pb-4 border-b border-gov-border mb-4">
                {t('dash.leavesNeedApproval')}
              </h3>

              <div className="flex flex-col gap-4">
                {leaves.filter(l => l.status === 'PENDING').length === 0 ? (
                  <div className="text-center py-8 text-xs text-gov-text-secondary">
                    {t('dash.noPendingLeaves')}
                  </div>
                ) : (
                  leaves.filter(l => l.status === 'PENDING').map((leave) => (
                    <div 
                      key={leave.id}
                      className="p-4 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="text-sm font-bold text-gov-text-primary">{leave.employee.name}</div>
                        <div className="text-xs text-gov-text-secondary mt-1">
                          {t('dash.leaveTypeLabel')} <span className="font-bold">{t('leaveType.' + leave.leaveType)}</span> • {t('dash.dateLabel')} {new Date(leave.startDate).toLocaleDateString(locale)} {t('common.to')} {new Date(leave.endDate).toLocaleDateString(locale)}
                        </div>
                        <p className="text-xs text-gov-text-secondary mt-2 bg-gov-bg p-2 rounded-lg italic">
                          "{leave.reason}"
                        </p>
                      </div>

                      <div className="flex gap-2 self-end md:self-center">
                        <button
                          onClick={() => handleLeaveApproval(leave.id, 'APPROVED')}
                          className="bg-gov-green-primary text-white text-xs font-bold px-3 py-2 rounded-xl hover:opacity-90 cursor-pointer"
                        >
                          {t('dash.approve')}
                        </button>
                        <button
                          onClick={() => handleLeaveApproval(leave.id, 'REJECTED')}
                          className="bg-gov-coral-primary text-white text-xs font-bold px-3 py-2 rounded-xl hover:opacity-90 cursor-pointer"
                        >
                          {t('dash.reject')}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Team Attendance Widget */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-base text-gov-text-primary pb-4 border-b border-gov-border mb-4">
                {t('dash.teamAttendance')}
              </h3>
              <div className="flex flex-col gap-4">
                {teamAttendanceToday.length === 0 ? (
                  <div className="text-center py-8 text-xs text-gov-text-secondary">
                    {t('dash.noAttendanceToday')}
                  </div>
                ) : (
                  teamAttendanceToday.map((att) => (
                    <div key={att.id} className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gov-border flex items-center justify-center text-gov-text-secondary text-xs font-bold">
                          {att.employee?.name?.charAt(0) || '؟'}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-gov-text-primary">{att.employee?.name || ''}</h4>
                          <p className="text-[10px] text-gov-text-secondary">{att.employee?.position || ''}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${
                        att.status === 'LATE' ? 'bg-gov-amber-light text-gov-amber-primary' :
                        att.status === 'ABSENT' ? 'bg-gov-coral-light text-gov-coral-primary' :
                        'bg-gov-green-light text-gov-green-primary'
                      }`}>
                        {att.status === 'LATE' ? `${t('att.LATE')} (${att.lateMinutes} ${t('common.minutes')})` : t('att.' + att.status)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. EMPLOYEE DASHBOARD */}
      {currentRole === 'EMPLOYEE' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Column */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            
            {/* Attendance Console widget */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-base text-gov-text-primary mb-4 flex items-center gap-2">
                <UserCheck size={18} className="text-gov-purple-primary" />
                {t('dash.attendanceLog')}
              </h3>

              <div className="p-5 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="text-xs text-gov-text-secondary">{t('dash.todayLabel')} {new Date().toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  <div className="text-sm font-semibold text-gov-text-primary mt-2 flex items-center gap-2">
                    <span>{t('dash.adminStatus')}</span>
                    {userTodayAttendance?.checkIn ? (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        userTodayAttendance.status === 'LATE' 
                          ? 'bg-gov-amber-light text-gov-amber-primary border border-gov-amber-primary/20' 
                          : 'bg-gov-green-light text-gov-green-primary border border-gov-green-primary/20'
                      }`}>
                        {userTodayAttendance.status === 'LATE' ? `${t('dash.latePresent')} (${userTodayAttendance.lateMinutes} ${t('common.minutes')})` : t('dash.presentOnTime')}
                      </span>
                    ) : (
                      <span className="bg-gov-coral-light text-gov-coral-primary border border-gov-coral-primary/20 px-2.5 py-0.5 rounded-full text-xs font-bold">
                        {t('dash.notCheckedIn')}
                      </span>
                    )}
                  </div>
                  
                  {userTodayAttendance?.checkIn && (
                    <div className="text-xs text-gov-text-secondary mt-2">
                      {t('dash.checkInLabel')} {new Date(userTodayAttendance.checkIn).toLocaleTimeString(locale)}
                      {userTodayAttendance.checkOut && ` | ${t('dash.checkOutLabel')} ${new Date(userTodayAttendance.checkOut).toLocaleTimeString(locale)}`}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    disabled={!!userTodayAttendance?.checkIn || attendanceLoading}
                    onClick={() => handleAttendanceAction('CHECK_IN')}
                    className="bg-gov-green-primary text-white text-xs font-bold px-4 py-3 rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                  >
                    <span>{t('dash.checkInBtn')}</span>
                  </button>
                  <button
                    disabled={!userTodayAttendance?.checkIn || !!userTodayAttendance?.checkOut || attendanceLoading}
                    onClick={() => handleAttendanceAction('CHECK_OUT')}
                    className="bg-gov-coral-primary text-white text-xs font-bold px-4 py-3 rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                  >
                    <span>{t('dash.checkOutBtn')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* My Tasks List */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-gov-border mb-4">
                <h3 className="font-bold text-base text-gov-text-primary">{t('dash.myTasks')}</h3>
                <Link href="/tasks/list" className="text-xs text-gov-purple-primary font-bold hover:underline flex items-center gap-1">
                  <span>{t('dash.allTasks')}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="flex flex-col gap-4">
                {tasks.length === 0 ? (
                  <div className="text-center py-8 text-xs text-gov-text-secondary">
                    {t('dash.noMyTasks')}
                  </div>
                ) : (
                  tasks.map((task) => (
                    <div 
                      key={task.id}
                      className="p-4 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="text-sm font-bold text-gov-text-primary flex items-center gap-2">
                          <span>{task.title}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            task.priority === 'URGENT' ? 'bg-gov-coral-light text-gov-coral-primary border border-gov-coral-primary/20' :
                            task.priority === 'HIGH' ? 'bg-gov-amber-light text-gov-amber-primary border border-gov-amber-primary/20' :
                            'bg-gov-purple-light text-gov-purple-primary border border-gov-purple-primary/20'
                          }`}>
                            {t('priority.' + task.priority)}
                          </span>
                        </div>
                        <p className="text-xs text-gov-text-secondary mt-1 max-w-lg truncate">{task.description}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                            task.status === 'COMPLETED' ? 'bg-gov-green-light text-gov-green-primary' :
                            task.status === 'DELAYED' ? 'bg-gov-coral-light text-gov-coral-primary' :
                            task.status === 'IN_PROGRESS' ? 'bg-gov-purple-light text-gov-purple-primary' :
                            'bg-gov-border text-gov-text-secondary'
                          }`}>
                            {t('status.' + task.status)}
                          </span>
                        </div>
                        <Link 
                          href={`/tasks/${task.id}`}
                          className="bg-gov-bg border border-gov-border hover:bg-gov-border/30 text-gov-text-primary text-xs font-bold px-3.5 py-2 rounded-xl transition-all duration-200"
                        >
                          {t('dash.viewUpdate')}
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="flex flex-col gap-8">
            {/* Leave Balances */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-base text-gov-text-primary pb-4 border-b border-gov-border mb-4">
                {t('dash.myLeaveBalances')}
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl">
                  <div className="text-[10px] text-gov-text-secondary">{t('leaveType.ANNUAL')}</div>
                  <div className="text-lg font-bold text-gov-purple-primary mt-1">{leaveCounts.ANNUAL}</div>
                </div>
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl">
                  <div className="text-[10px] text-gov-text-secondary">{t('leaveType.MEDICAL')}</div>
                  <div className="text-lg font-bold text-gov-green-primary mt-1">{leaveCounts.MEDICAL}</div>
                </div>
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl">
                  <div className="text-[10px] text-gov-text-secondary">{t('leaveType.EXCEPTIONAL')}</div>
                  <div className="text-lg font-bold text-gov-amber-primary mt-1">{leaveCounts.EXCEPTIONAL}</div>
                </div>
              </div>
              <Link 
                href="/hr/leaves"
                className="w-full mt-4 bg-gov-purple-primary hover:opacity-95 text-white text-center font-bold text-xs py-3 rounded-xl block cursor-pointer"
              >
                {t('dash.requestUrgentLeave')}
              </Link>
            </div>

            {/* My Announcements widget */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-base text-gov-text-primary pb-4 border-b border-gov-border mb-4 flex items-center gap-2">
                <Megaphone size={18} className="text-gov-amber-primary" />
                {t('dash.latestAnnouncements')}
              </h3>
              <div className="flex flex-col gap-4">
                {announcements.slice(0, 2).map((ann) => (
                  <div key={ann.id} className="pb-3 border-b border-gov-border last:border-b-0 last:pb-0">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      ann.type === 'OFFICIAL_DECISION' ? 'bg-gov-purple-light text-gov-purple-primary' :
                      ann.type === 'URGENT_ALERT' ? 'bg-gov-coral-light text-gov-coral-primary' :
                      'bg-gov-amber-light text-gov-amber-primary'
                    }`}>
                      {t('annType.' + ann.type)}
                    </span>
                    <h4 className="text-xs font-bold text-gov-text-primary mt-2 leading-snug">{ann.title}</h4>
                    <p className="text-[10px] text-gov-text-secondary mt-1 leading-normal line-clamp-2">{ann.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
