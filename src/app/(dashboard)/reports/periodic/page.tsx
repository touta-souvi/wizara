'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { FileText, Printer, FileSpreadsheet, ArrowDown, Calendar } from 'lucide-react';

export default function PeriodicReportsPage() {
  const { tasks, leaves, users } = useApp();
  const [reportType, setReportType] = useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');

  // Compute report numbers
  const totalCount = tasks.length;
  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;
  const delayedCount = tasks.filter(t => t.status === 'DELAYED').length;
  const inProgressCount = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const pendingLeavesCount = leaves.filter(l => l.status === 'PENDING').length;

  const triggerPrint = () => {
    window.print();
  };

  const exportCSV = () => {
    // Generate CSV contents
    const headers = ['Task Title', 'Status', 'Priority', 'Assigned To', 'Due Date', 'Progress %'];
    const rows = tasks.map(task => [
      `"${task.title}"`,
      task.status,
      task.priority,
      `"${task.assignedTo?.name || 'Unassigned'}"`,
      new Date(task.dueDate).toLocaleDateString(),
      task.progress
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `تقرير_وزاري_${reportType === 'WEEKLY' ? 'أسبوعي' : 'شهري'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title & Actions */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border no-print">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">إصدار التقارير الدورية الرسمية</h2>
          <p className="text-xs text-gov-text-secondary mt-1">توليد تقارير أداء الكادر والمهام بصيغ قابلة للتحميل والطباعة</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={triggerPrint}
            className="bg-white dark:bg-gov-card hover:bg-gov-border/30 text-gov-text-primary border border-gov-border text-xs font-bold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-2"
          >
            <Printer size={16} />
            <span>طباعة وتصدير PDF</span>
          </button>
          <button
            onClick={exportCSV}
            className="bg-gov-green-primary hover:opacity-95 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-2"
          >
            <FileSpreadsheet size={16} />
            <span>تصدير ملف Excel/CSV</span>
          </button>
        </div>
      </div>

      {/* Selector tab no-print */}
      <div className="bg-gov-card border border-gov-border rounded-2xl p-4 flex items-center justify-between no-print">
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-gov-text-secondary" />
          <span className="text-xs font-semibold text-gov-text-secondary">نوع التقرير الدوري:</span>
        </div>
        <div className="flex gap-2 bg-white dark:bg-gov-card/50 border border-gov-border p-1 rounded-xl">
          <button
            onClick={() => setReportType('WEEKLY')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all ${reportType === 'WEEKLY' ? 'bg-gov-purple-primary text-white' : 'text-gov-text-secondary hover:text-gov-text-primary'}`}
          >
            تقرير المتابعة الأسبوعي
          </button>
          <button
            onClick={() => setReportType('MONTHLY')}
            className={`text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all ${reportType === 'MONTHLY' ? 'bg-gov-purple-primary text-white' : 'text-gov-text-secondary hover:text-gov-text-primary'}`}
          >
            التقرير الإحصائي الشهري
          </button>
        </div>
      </div>

      {/* Main Report Container - Prints perfectly */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-8 shadow-sm print-card flex flex-col gap-6">
        
        {/* Report Header (Visible on print only) */}
        <div className="text-center pb-6 border-b border-gov-border flex flex-col items-center gap-2">
          <h1 className="text-xl font-extrabold text-gov-text-primary">وزارة التخطيط والتنمية البشرية</h1>
          <h2 className="text-sm font-bold text-gov-purple-primary">
            {reportType === 'WEEKLY' ? 'تقرير المتابعة الإداري الأسبوعي للأداء' : 'التقرير الإحصائي الشهري الشامل لقطاع التخطيط'}
          </h2>
          <span className="text-[10px] text-gov-text-secondary">
            تاريخ الإصدار: {new Date().toLocaleDateString('ar-SA')} | مصدر التقرير: النظام الإلكتروني الموحد
          </span>
        </div>

        {/* Report Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl p-4 text-center print-card">
            <div className="text-[10px] text-gov-text-secondary font-medium">مجموع التكليفات الجارية</div>
            <div className="text-2xl font-extrabold text-gov-text-primary mt-1">{totalCount} مهمة</div>
          </div>
          <div className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl p-4 text-center print-card">
            <div className="text-[10px] text-gov-text-secondary font-medium">المهام المكتملة بنجاح</div>
            <div className="text-2xl font-extrabold text-gov-green-primary mt-1">{completedCount} مهمة</div>
          </div>
          <div className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl p-4 text-center print-card">
            <div className="text-[10px] text-gov-text-secondary font-medium">مهام متأخرة الموعد</div>
            <div className="text-2xl font-extrabold text-gov-coral-primary mt-1">{delayedCount} مهمة</div>
          </div>
          <div className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl p-4 text-center print-card">
            <div className="text-[10px] text-gov-text-secondary font-medium">طلبات إجازة بالانتظار</div>
            <div className="text-2xl font-extrabold text-gov-purple-primary mt-1">{pendingLeavesCount} طلبات</div>
          </div>
        </div>

        {/* Detailed Section */}
        <div>
          <h3 className="font-bold text-xs text-gov-text-primary mb-3">تفاصيل حالة إنجاز المهام المكلف بها موظفو الإدارات:</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-[10px]">
              <thead>
                <tr className="border-b border-gov-border text-gov-text-secondary font-bold">
                  <th className="pb-2">المهمة التكليفية</th>
                  <th className="pb-2">الموظف المكلف</th>
                  <th className="pb-2">حالة المهمة</th>
                  <th className="pb-2">تاريخ الاستحقاق</th>
                  <th className="pb-2">نسبة التقدم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gov-border">
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td className="py-2.5 font-bold text-gov-text-primary">{task.title}</td>
                    <td className="py-2.5 text-gov-text-primary">{task.assignedTo?.name || 'غير مسند'}</td>
                    <td className="py-2.5">
                      <span className="font-semibold">
                        {task.status === 'COMPLETED' ? 'مكتملة' :
                         task.status === 'DELAYED' ? 'متأخرة الموعد' :
                         task.status === 'IN_PROGRESS' ? 'قيد التنفيذ' : 'لم تبدأ بعد'}
                      </span>
                    </td>
                    <td className="py-2.5 text-gov-text-secondary">{new Date(task.dueDate).toLocaleDateString('ar-SA')}</td>
                    <td className="py-2.5 text-gov-text-primary font-bold">% {task.progress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Report Footer */}
        <div className="mt-8 pt-6 border-t border-gov-border flex justify-between items-center text-[10px] text-gov-text-secondary">
          <span>جهة التحقق: الهيئة الوطنية للمعلومات الإدارية</span>
          <span className="font-semibold">توقيع واعتماد مكتب معالي الوزير 🖋️</span>
        </div>

      </div>

    </div>
  );
}
