'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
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
    tasks, 
    leaves, 
    announcements, 
    attendance, 
    refreshData 
  } = useApp();

  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Stats calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const delayedTasks = tasks.filter(t => t.status === 'DELAYED').length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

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
        alert(err.error || 'حدث خطأ أثناء تسجيل الحضور');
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
          rejectionReason: status === 'REJECTED' ? 'تم الرفض لمتطلبات مصلحة العمل' : null,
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
              لوحة التحكم الرئيسية
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gov-text-primary mt-3">
              نظام إدارة المهام والموارد البشرية الوزاري
            </h1>
            <p className="text-sm text-gov-text-secondary mt-1.5">
              4 وحدات رئيسية • 12 صفحة تفاعلية • 3 أدوار وظيفية
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl px-5 py-3 text-center min-w-[100px]">
              <div className="text-xs text-gov-text-secondary font-medium">مرحلة الأنظمة</div>
              <div className="text-lg font-bold text-gov-purple-primary mt-0.5">مكتمل MVP</div>
            </div>
            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl px-5 py-3 text-center min-w-[100px]">
              <div className="text-xs text-gov-text-secondary font-medium">الوحدات الأساسية</div>
              <div className="text-lg font-bold text-gov-green-primary mt-0.5">4 موديولات</div>
            </div>
            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl px-5 py-3 text-center min-w-[100px]">
              <div className="text-xs text-gov-text-secondary font-medium">الأدوار المتاحة</div>
              <div className="text-lg font-bold text-gov-amber-primary mt-0.5">3 أدوار</div>
            </div>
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
                <span className="text-xs font-bold text-gov-text-secondary">معدل الإنجاز العام</span>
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
                <span className="text-xs font-bold text-gov-text-secondary">المهام المنجزة</span>
                <CheckCircle2 size={18} className="text-gov-green-primary" />
              </div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">{completedTasks}</div>
              <div className="text-[10px] text-gov-text-secondary mt-1">مهمة مكتملة بنجاح</div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gov-text-secondary">المهام المتأخرة</span>
                <AlertTriangle size={18} className="text-gov-coral-primary" />
              </div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">{delayedTasks}</div>
              <div className="text-[10px] text-gov-coral-primary font-bold mt-1">تتطلب تدخل فوري</div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gov-text-secondary">مؤشر كفاءة الأداء الوزاري</span>
                <Award size={18} className="text-gov-amber-primary" />
              </div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">91.8 %</div>
              <div className="text-[10px] text-gov-text-secondary mt-1">تقييم مبني على مؤشرات الأداء (KPIs)</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Department Performance List */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between pb-4 border-b border-gov-border mb-4">
                <h3 className="font-bold text-base text-gov-text-primary">مؤشرات أداء قطاعات الوزارة</h3>
                <Link href="/reports/bi" className="text-xs text-gov-purple-primary font-bold hover:underline flex items-center gap-1">
                  <span>تفاصيل التحليلات</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="flex flex-col gap-4">
                {/* IT Dept */}
                <div className="p-4 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gov-purple-light flex items-center justify-center text-gov-purple-primary font-bold">
                      <Building size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gov-text-primary">إدارة تقنية المعلومات والخدمات الرقمية</h4>
                      <p className="text-xs text-gov-text-secondary">المشرف: خالد المنصوري • 2 موظفين</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-gov-text-secondary">نسبة الإنجاز</div>
                      <div className="text-sm font-bold text-gov-text-primary">% 75</div>
                    </div>
                    <div className="w-24 bg-gov-border h-2 rounded-full overflow-hidden">
                      <div className="bg-gov-purple-primary h-full" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                </div>

                {/* HR Dept */}
                <div className="p-4 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gov-green-light flex items-center justify-center text-gov-green-primary font-bold">
                      <Building size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gov-text-primary">إدارة التطوير الإداري والموارد البشرية</h4>
                      <p className="text-xs text-gov-text-secondary">المشرف: فاطمة الهاشمي • 2 موظفين</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-gov-text-secondary">نسبة الإنجاز</div>
                      <div className="text-sm font-bold text-gov-text-primary">% 50</div>
                    </div>
                    <div className="w-24 bg-gov-border h-2 rounded-full overflow-hidden">
                      <div className="bg-gov-green-primary h-full" style={{ width: '50%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Overdue/Delayed Tasks Widget */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-gov-border mb-4">
                <h3 className="font-bold text-base text-gov-text-primary flex items-center gap-2">
                  <AlertTriangle size={18} className="text-gov-coral-primary" />
                  مهام حرجة متأخرة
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
                      <span>المكلف: {task.assignedTo?.name || 'غير محدد'}</span>
                      <span className="text-gov-coral-primary font-bold">متأخرة منذ {new Date(task.dueDate).toLocaleDateString('ar-SA')}</span>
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
              <div className="text-xs font-bold text-gov-text-secondary">معدل إنجاز الفريق</div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">% {completionRate}</div>
              <div className="w-full bg-gov-border h-2 rounded-full mt-3 overflow-hidden">
                <div className="bg-gov-purple-primary h-full" style={{ width: `${completionRate}%` }}></div>
              </div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="text-xs font-bold text-gov-text-secondary">مهام قيد التنفيذ حالياً</div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">{inProgressTasks}</div>
              <div className="text-[10px] text-gov-text-secondary mt-1">مكلف بها أعضاء الفريق</div>
            </div>

            <div className="bg-gov-card border border-gov-border rounded-2xl p-5 shadow-sm">
              <div className="text-xs font-bold text-gov-text-secondary">طلبات الإجازة المعلقة</div>
              <div className="text-3xl font-extrabold text-gov-text-primary mt-3">
                {leaves.filter(l => l.status === 'PENDING').length}
              </div>
              <div className="text-[10px] text-gov-purple-primary font-bold mt-1">تنتظر مراجعتك واعتمادك</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Leaves Pending Approval Widget */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm lg:col-span-2">
              <h3 className="font-bold text-base text-gov-text-primary pb-4 border-b border-gov-border mb-4">
                طلبات إجازة تتطلب موافقة عاجلة
              </h3>

              <div className="flex flex-col gap-4">
                {leaves.filter(l => l.status === 'PENDING').length === 0 ? (
                  <div className="text-center py-8 text-xs text-gov-text-secondary">
                    لا توجد طلبات إجازة معلقة حالياً.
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
                          نوع الإجازة: <span className="font-bold">{leave.leaveType}</span> • التاريخ: {new Date(leave.startDate).toLocaleDateString('ar-SA')} إلى {new Date(leave.endDate).toLocaleDateString('ar-SA')}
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
                          اعتماد وقبول
                        </button>
                        <button
                          onClick={() => handleLeaveApproval(leave.id, 'REJECTED')}
                          className="bg-gov-coral-primary text-white text-xs font-bold px-3 py-2 rounded-xl hover:opacity-90 cursor-pointer"
                        >
                          رفض الطلب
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
                حالة الحضور اليومي للفريق
              </h3>
              <div className="flex flex-col gap-4">
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gov-border">
                      <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-gov-text-primary">عمر الفاروق البشير</h4>
                      <p className="text-[10px] text-gov-text-secondary">مطور نظم الويب</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-gov-green-light text-gov-green-primary px-2.5 py-1 rounded-full font-bold">
                    حاضر (08:00 ص)
                  </span>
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
                  <span className="text-[10px] bg-gov-amber-light text-gov-amber-primary px-2.5 py-1 rounded-full font-bold">
                    متأخرة (12 دقيقة)
                  </span>
                </div>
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
                سجل الدوام والتحضير الإلكتروني اليوم
              </h3>

              <div className="p-5 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="text-xs text-gov-text-secondary">تاريخ اليوم: {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  <div className="text-sm font-semibold text-gov-text-primary mt-2 flex items-center gap-2">
                    <span>حالة اليوم الإدارية:</span>
                    {userTodayAttendance?.checkIn ? (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        userTodayAttendance.status === 'LATE' 
                          ? 'bg-gov-amber-light text-gov-amber-primary border border-gov-amber-primary/20' 
                          : 'bg-gov-green-light text-gov-green-primary border border-gov-green-primary/20'
                      }`}>
                        {userTodayAttendance.status === 'LATE' ? `حاضر متأخر (${userTodayAttendance.lateMinutes} دقيقة)` : 'حاضر في الموعد'}
                      </span>
                    ) : (
                      <span className="bg-gov-coral-light text-gov-coral-primary border border-gov-coral-primary/20 px-2.5 py-0.5 rounded-full text-xs font-bold">
                        لم يتم تسجيل حضورك بعد
                      </span>
                    )}
                  </div>
                  
                  {userTodayAttendance?.checkIn && (
                    <div className="text-xs text-gov-text-secondary mt-2">
                      تسجيل الحضور: {new Date(userTodayAttendance.checkIn).toLocaleTimeString('ar-SA')}
                      {userTodayAttendance.checkOut && ` | تسجيل الانصراف: ${new Date(userTodayAttendance.checkOut).toLocaleTimeString('ar-SA')}`}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    disabled={!!userTodayAttendance?.checkIn || attendanceLoading}
                    onClick={() => handleAttendanceAction('CHECK_IN')}
                    className="bg-gov-green-primary text-white text-xs font-bold px-4 py-3 rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                  >
                    <span>تسجيل حضور صباحي</span>
                  </button>
                  <button
                    disabled={!userTodayAttendance?.checkIn || !!userTodayAttendance?.checkOut || attendanceLoading}
                    onClick={() => handleAttendanceAction('CHECK_OUT')}
                    className="bg-gov-coral-primary text-white text-xs font-bold px-4 py-3 rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                  >
                    <span>تسجيل انصراف مغادرة</span>
                  </button>
                </div>
              </div>
            </div>

            {/* My Tasks List */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-gov-border mb-4">
                <h3 className="font-bold text-base text-gov-text-primary">جدول مهامي الشخصية المكلف بها</h3>
                <Link href="/tasks/list" className="text-xs text-gov-purple-primary font-bold hover:underline flex items-center gap-1">
                  <span>جدول كل المهام</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="flex flex-col gap-4">
                {tasks.length === 0 ? (
                  <div className="text-center py-8 text-xs text-gov-text-secondary">
                    لا توجد مهام مكلف بها حالياً.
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
                            {task.priority === 'URGENT' ? 'عاجل جداً' : task.priority === 'HIGH' ? 'أولوية مرتفعة' : 'أولوية عادية'}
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
                            {task.status === 'COMPLETED' ? 'مكتملة' :
                             task.status === 'DELAYED' ? 'متأخرة' :
                             task.status === 'IN_PROGRESS' ? 'قيد التنفيذ' : 'لم تبدأ'}
                          </span>
                        </div>
                        <Link 
                          href={`/tasks/${task.id}`}
                          className="bg-gov-bg border border-gov-border hover:bg-gov-border/30 text-gov-text-primary text-xs font-bold px-3.5 py-2 rounded-xl transition-all duration-200"
                        >
                          عرض وتحديث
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
                أرصدة إجازاتي السنوية
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl">
                  <div className="text-[10px] text-gov-text-secondary">سنوية</div>
                  <div className="text-lg font-bold text-gov-purple-primary mt-1">24</div>
                </div>
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl">
                  <div className="text-[10px] text-gov-text-secondary">مرضية</div>
                  <div className="text-lg font-bold text-gov-green-primary mt-1">12</div>
                </div>
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl">
                  <div className="text-[10px] text-gov-text-secondary">استثنائي</div>
                  <div className="text-lg font-bold text-gov-amber-primary mt-1">5</div>
                </div>
              </div>
              <Link 
                href="/hr/leaves"
                className="w-full mt-4 bg-gov-purple-primary hover:opacity-95 text-white text-center font-bold text-xs py-3 rounded-xl block cursor-pointer"
              >
                تقديم طلب إجازة طارئة
              </Link>
            </div>

            {/* My Announcements widget */}
            <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-base text-gov-text-primary pb-4 border-b border-gov-border mb-4 flex items-center gap-2">
                <Megaphone size={18} className="text-gov-amber-primary" />
                آخر التعميمات الداخلية
              </h3>
              <div className="flex flex-col gap-4">
                {announcements.slice(0, 2).map((ann) => (
                  <div key={ann.id} className="pb-3 border-b border-gov-border last:border-b-0 last:pb-0">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      ann.type === 'OFFICIAL_DECISION' ? 'bg-gov-purple-light text-gov-purple-primary' :
                      ann.type === 'URGENT_ALERT' ? 'bg-gov-coral-light text-gov-coral-primary' :
                      'bg-gov-amber-light text-gov-amber-primary'
                    }`}>
                      {ann.type === 'OFFICIAL_DECISION' ? 'قرار رسمي' : ann.type === 'URGENT_ALERT' ? 'تنبيه عاجل' : 'خبر هام'}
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
