'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Calendar, Clock, AlertTriangle, CheckCircle2, UserCheck, Search, Filter } from 'lucide-react';

export default function AttendancePage() {
  const { attendance, currentRole, currentUser, refreshData } = useApp();
  
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Find today's record for logged-in user
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = attendance.find(
    a => a.employeeId === currentUser?.id && a.date === todayStr
  );

  const handleAttendance = async (type: 'CHECK_IN' | 'CHECK_OUT') => {
    if (!currentUser) return;
    try {
      setLoading(true);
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
        alert(err.error || 'حدث خطأ أثناء تسجيل حضورك');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Filter attendance records based on search query (by employee name)
  const filteredRecords = attendance.filter(record => {
    const empName = record.employee?.name || '';
    return empName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Calculate statistics
  const myRecords = attendance.filter(a => a.employeeId === currentUser?.id);
  const totalDays = myRecords.length;
  const lateDays = myRecords.filter(a => a.status === 'LATE').length;
  const absentDays = myRecords.filter(a => a.status === 'ABSENT').length;
  const presentDays = totalDays - absentDays;

  return (
    <div className="flex flex-col gap-6">
      
      {/* Page Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">سجل الدوام والحضور اليومي</h2>
          <p className="text-xs text-gov-text-secondary mt-1">إثبات الدوام اليومي والاطلاع على إحصائيات حضور القسم</p>
        </div>
      </div>

      {/* Clock in Console and Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Clock In / Out Panel */}
        <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-gov-text-primary mb-3 flex items-center gap-2">
              <Clock size={16} className="text-gov-green-primary" />
              جهاز تسجيل البصمة الرقمي
            </h3>
            <p className="text-[11px] text-gov-text-secondary leading-relaxed mb-4">
              الرجاء تسجيل الحضور الصباحي قبل الساعة 08:00 صباحاً لتجنب احتساب دقائق تأخير.
            </p>

            <div className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl p-4 text-center">
              <div className="text-xs text-gov-text-secondary">التوقيت المحلي الحالي</div>
              <div className="text-2xl font-extrabold text-gov-text-primary mt-1 select-none">
                {new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="text-[10px] text-gov-text-secondary mt-1">{new Date().toLocaleDateString('ar-SA')}</div>
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-6">
            <button
              disabled={!!todayRecord?.checkIn || loading}
              onClick={() => handleAttendance('CHECK_IN')}
              className="w-full bg-gov-green-primary hover:opacity-95 text-white font-bold text-xs py-3 rounded-xl disabled:opacity-50 transition-all cursor-pointer"
            >
              {todayRecord?.checkIn ? 'تم تسجيل حضور الصباح ✓' : 'تسجيل حضور صباحي'}
            </button>
            <button
              disabled={!todayRecord?.checkIn || !!todayRecord?.checkOut || loading}
              onClick={() => handleAttendance('CHECK_OUT')}
              className="w-full bg-gov-coral-primary hover:opacity-95 text-white font-bold text-xs py-3 rounded-xl disabled:opacity-50 transition-all cursor-pointer"
            >
              {todayRecord?.checkOut ? 'تم تسجيل الانصراف ✓' : 'تسجيل انصراف مغادرة'}
            </button>
          </div>
        </div>

        {/* Stats Column (For the employee themselves) */}
        <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm lg:col-span-2 flex flex-col gap-4">
          <h3 className="font-bold text-sm text-gov-text-primary">ملخص الحضور الشهري الخاص بي</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
            <div className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl p-4 flex flex-col justify-center">
              <div className="text-xs text-gov-text-secondary font-medium">أيام الحضور الفعلي</div>
              <div className="text-3xl font-extrabold text-gov-green-primary mt-2">{presentDays} أيام</div>
              <p className="text-[10px] text-gov-text-secondary mt-1.5">حضور ملتزم ومسجل بالبصمة</p>
            </div>

            <div className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl p-4 flex flex-col justify-center">
              <div className="text-xs text-gov-text-secondary font-medium">مرات التأخير الصباحي</div>
              <div className="text-3xl font-extrabold text-gov-amber-primary mt-2">{lateDays} تأخير</div>
              <p className="text-[10px] text-gov-text-secondary mt-1.5">تأخير مسجل بعد الثامنة صباحاً</p>
            </div>

            <div className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl p-4 flex flex-col justify-center">
              <div className="text-xs text-gov-text-secondary font-medium">أيام الغياب غير المبرر</div>
              <div className="text-3xl font-extrabold text-gov-coral-primary mt-2">{absentDays} أيام</div>
              <p className="text-[10px] text-gov-coral-primary font-bold mt-1.5">تنبيه: يتطلب مبرر رسمي</p>
            </div>
          </div>
        </div>

      </div>

      {/* Daily Attendance Logs */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gov-border mb-4 gap-4">
          <h3 className="font-bold text-base text-gov-text-primary">
            {currentRole === 'MINISTER' ? 'سجل حضور كافة موظفي الوزارة' : 
             currentRole === 'SUPERVISOR' ? 'سجل حضور موظفي القسم' : 'سجل البصمة الفردي الخاص بي'}
          </h3>

          {currentRole !== 'EMPLOYEE' && (
            <div className="w-full md:w-80 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-1.5 flex items-center gap-2">
              <Search size={14} className="text-gov-text-secondary" />
              <input
                type="text"
                placeholder="البحث باسم الموظف..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs text-gov-text-primary outline-none"
              />
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="border-b border-gov-border text-gov-text-secondary font-bold">
                <th className="pb-3">التاريخ</th>
                {currentRole !== 'EMPLOYEE' && <th className="pb-3">الموظف</th>}
                <th className="pb-3">تسجيل الحضور</th>
                <th className="pb-3">تسجيل الانصراف</th>
                <th className="pb-3">الحالة الإدارية</th>
                <th className="pb-3">دقائق التأخير</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gov-border">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gov-text-secondary">
                    لا توجد سجلات حضور مسجلة حالياً.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-white/40 dark:hover:bg-gov-card/30 transition-all">
                    <td className="py-3.5 text-gov-text-secondary font-medium">{record.date}</td>
                    {currentRole !== 'EMPLOYEE' && (
                      <td className="py-3.5 text-gov-text-primary font-bold">
                        {record.employee?.name || 'غير محدد'}
                      </td>
                    )}
                    <td className="py-3.5 text-gov-text-primary">
                      {record.checkIn ? new Date(record.checkIn).toLocaleTimeString('ar-SA') : '—'}
                    </td>
                    <td className="py-3.5 text-gov-text-primary">
                      {record.checkOut ? new Date(record.checkOut).toLocaleTimeString('ar-SA') : '—'}
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        record.status === 'PRESENT' ? 'bg-gov-green-light text-gov-green-primary' :
                        record.status === 'LATE' ? 'bg-gov-amber-light text-gov-amber-primary' :
                        'bg-gov-coral-light text-gov-coral-primary'
                      }`}>
                        {record.status === 'PRESENT' ? 'حاضر ملتزم' :
                         record.status === 'LATE' ? 'متأخر' : 'غائب'}
                      </span>
                    </td>
                    <td className="py-3.5 text-gov-text-secondary font-semibold">
                      {record.lateMinutes > 0 ? `${record.lateMinutes} دقيقة` : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
