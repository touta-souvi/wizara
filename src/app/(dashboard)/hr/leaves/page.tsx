'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { FileText, Send, CheckCircle2, XCircle, AlertCircle, FileSpreadsheet, Plus } from 'lucide-react';

export default function LeavesPage() {
  const { leaves, currentRole, currentUser, refreshData } = useApp();
  
  // Submit leave form state
  const [showForm, setShowForm] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [leaveType, setLeaveType] = useState('ANNUAL');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !leaveType || !reason || !currentUser) return;

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: currentUser.id,
          startDate,
          endDate,
          leaveType,
          reason,
        }),
      });

      if (res.ok) {
        setStartDate('');
        setEndDate('');
        setLeaveType('ANNUAL');
        setReason('');
        setShowForm(false);
        await refreshData();
        alert('تم تقديم طلب الإجازة بنجاح وهو قيد المراجعة حالياً.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewRequest = async (leaveId: string, status: 'APPROVED' | 'REJECTED') => {
    if (!currentUser) return;
    const reasonPrompt = status === 'REJECTED' ? prompt('الرجاء إدخال سبب الرفض:') || 'تم الرفض لمتطلبات مصلحة العمل' : null;
    
    try {
      const res = await fetch('/api/leaves', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leaveId,
          status,
          rejectionReason: reasonPrompt,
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-green-light text-gov-green-primary">مقبول ✓</span>;
      case 'REJECTED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-coral-light text-gov-coral-primary">مرفوض ✗</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-purple-light text-gov-purple-primary animate-pulse">قيد الانتظار</span>;
    }
  };

  const getLeaveTypeLabel = (type: string) => {
    switch (type) {
      case 'ANNUAL': return 'سنوية اعتيادية';
      case 'MEDICAL': return 'مرضية علاجية';
      case 'EXCEPTIONAL': return 'استثنائية طارئة';
      default: return type;
    }
  };

  // Filter requests pending supervisor review
  const pendingReviews = leaves.filter(l => l.status === 'PENDING' && currentRole !== 'EMPLOYEE');

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">إدارة الإجازات والأعذار الرسمية</h2>
          <p className="text-xs text-gov-text-secondary mt-1">تقديم ومراجعة طلبات الإجازات السنوية والمرضية والاضطرارية</p>
        </div>

        {currentRole === 'EMPLOYEE' && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gov-purple-primary hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
          >
            <Plus size={16} />
            <span>طلب إجازة جديدة</span>
          </button>
        )}
      </div>

      {/* Balance Cards & Submission Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Balances */}
        <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="font-bold text-sm text-gov-text-primary">أرصدة إجازاتي القانونية المتبقية</h3>
          
          <div className="flex flex-col gap-3">
            <div className="bg-white dark:bg-gov-card/30 border border-gov-border p-3.5 rounded-2xl flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-gov-text-primary">إجازة اعتيادية سنوية</h4>
                <span className="text-[10px] text-gov-text-secondary">تستحق سنوياً براتب كامل</span>
              </div>
              <span className="text-lg font-bold text-gov-purple-primary">24 يوم</span>
            </div>

            <div className="bg-white dark:bg-gov-card/30 border border-gov-border p-3.5 rounded-2xl flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-gov-text-primary">إجازة مرضية علاجية</h4>
                <span className="text-[10px] text-gov-text-secondary">تتطلب كشفاً طبياً معتمداً</span>
              </div>
              <span className="text-lg font-bold text-gov-green-primary">12 يوم</span>
            </div>

            <div className="bg-white dark:bg-gov-card/30 border border-gov-border p-3.5 rounded-2xl flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-gov-text-primary">إجازة استثنائية طارئة</h4>
                <span className="text-[10px] text-gov-text-secondary">للظروف القاهرة والوفاة</span>
              </div>
              <span className="text-lg font-bold text-gov-amber-primary">5 أيام</span>
            </div>
          </div>
        </div>

        {/* Dynamic submission panel or Review Panel */}
        <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm lg:col-span-2">
          {currentRole !== 'EMPLOYEE' && pendingReviews.length > 0 ? (
            <div className="flex flex-col gap-4">
              <h3 className="font-bold text-sm text-gov-text-primary">طلبات معلقة بانتظار موافقتك</h3>
              <div className="flex flex-col gap-3.5 max-h-72 overflow-y-auto pr-1">
                {pendingReviews.map((leave) => (
                  <div key={leave.id} className="p-4 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-gov-text-primary">{leave.employee.name} ({leave.employee.position})</div>
                      <p className="text-[10px] text-gov-text-secondary mt-1">
                        نوع الإجازة: <span className="font-bold">{getLeaveTypeLabel(leave.leaveType)}</span> | المدة: {new Date(leave.startDate).toLocaleDateString('ar-SA')} إلى {new Date(leave.endDate).toLocaleDateString('ar-SA')}
                      </p>
                      <p className="text-xs text-gov-text-secondary italic bg-gov-bg p-2 rounded-lg mt-2 font-medium">
                        "{leave.reason}"
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReviewRequest(leave.id, 'APPROVED')}
                        className="bg-gov-green-primary text-white text-xs font-bold px-3 py-2 rounded-xl hover:opacity-95 cursor-pointer"
                      >
                        اعتماد وقبول
                      </button>
                      <button
                        onClick={() => handleReviewRequest(leave.id, 'REJECTED')}
                        className="bg-gov-coral-primary text-white text-xs font-bold px-3 py-2 rounded-xl hover:opacity-95 cursor-pointer"
                      >
                        رفض
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : showForm ? (
            <form onSubmit={handleSubmitRequest} className="flex flex-col gap-4">
              <h3 className="font-bold text-sm text-gov-text-primary">نموذج تقديم طلب إجازة إلكتروني</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-secondary">تاريخ البدء</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-secondary">تاريخ الانتهاء</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-secondary">نوع الإجازة</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary font-semibold outline-none"
                >
                  <option value="ANNUAL">إجازة سنوية اعتيادية</option>
                  <option value="MEDICAL">إجازة مرضية علاجية</option>
                  <option value="EXCEPTIONAL">إجازة استثنائية طارئة</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-secondary">السبب والتبرير بالتفصيل</label>
                <textarea
                  rows={2}
                  required
                  placeholder="الرجاء ذكر أسباب طلب الإجازة لدراستها والموافقة عليها..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-gov-bg border border-gov-border text-gov-text-primary text-xs font-bold px-4 py-2 rounded-xl hover:bg-gov-border/30 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gov-purple-primary text-white text-xs font-bold px-5 py-2 rounded-xl hover:opacity-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                >
                  <Send size={12} />
                  <span>{isSubmitting ? 'جاري الإرسال...' : 'إرسال الطلب للمشرف'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-16 text-xs text-gov-text-secondary flex flex-col items-center justify-center gap-3">
              <FileText size={40} className="text-gov-text-secondary/40" />
              <span>لا توجد طلبات إجازة معلقة للمراجعة حالياً.</span>
              {currentRole === 'EMPLOYEE' && (
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-2 bg-gov-purple-primary text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:opacity-95 cursor-pointer"
                >
                  تعبئة نموذج إجازة جديد
                </button>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Leave History List */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
        <h3 className="font-bold text-base text-gov-text-primary pb-4 border-b border-gov-border mb-4">
          سجل طلبات الإجازات التفصيلي
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="border-b border-gov-border text-gov-text-secondary font-bold">
                <th className="pb-3">الموظف</th>
                <th className="pb-3">نوع الإجازة</th>
                <th className="pb-3">من تاريخ</th>
                <th className="pb-3">إلى تاريخ</th>
                <th className="pb-3">السبب والتبرير</th>
                <th className="pb-3">الحالة الإدارية</th>
                <th className="pb-3">ملاحظات الرفض</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gov-border">
              {leaves.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gov-text-secondary">
                    لا توجد طلبات إجازة مسجلة في السجلات.
                  </td>
                </tr>
              ) : (
                leaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-white/40 dark:hover:bg-gov-card/30 transition-all">
                    <td className="py-3.5 text-gov-text-primary font-bold">{leave.employee.name}</td>
                    <td className="py-3.5 text-gov-text-primary font-medium">{getLeaveTypeLabel(leave.leaveType)}</td>
                    <td className="py-3.5 text-gov-text-secondary">{new Date(leave.startDate).toLocaleDateString('ar-SA')}</td>
                    <td className="py-3.5 text-gov-text-secondary">{new Date(leave.endDate).toLocaleDateString('ar-SA')}</td>
                    <td className="py-3.5 text-gov-text-secondary max-w-xs truncate">{leave.reason}</td>
                    <td className="py-3.5">{getStatusBadge(leave.status)}</td>
                    <td className="py-3.5 text-gov-coral-primary font-semibold">
                      {leave.status === 'REJECTED' ? leave.rejectionReason || '—' : '—'}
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
