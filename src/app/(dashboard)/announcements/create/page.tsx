'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Megaphone, Send, ArrowLeft, Bookmark } from 'lucide-react';
import Link from 'next/link';

export default function CreateAnnouncementPage() {
  const router = useRouter();
  const { currentUser, currentRole, refreshData } = useApp();

  // Guard: Employees cannot access this page
  useEffect(() => {
    if (currentRole === 'EMPLOYEE') {
      router.push('/announcements');
    }
  }, [currentRole]);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('GENERAL_INFO');
  const [targetAudience, setTargetAudience] = useState('ALL');
  const [departmentId, setDepartmentId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content || !currentUser) return;

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          type,
          authorId: currentUser.id,
          targetAudience,
          departmentId: departmentId || null,
        }),
      });

      if (res.ok) {
        setTitle('');
        setContent('');
        await refreshData();
        router.push('/announcements');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div className="flex items-center gap-3">
          <Link href="/announcements" className="w-10 h-10 rounded-xl bg-gov-card border border-gov-border hover:bg-gov-border/30 flex items-center justify-center text-gov-text-primary transition-all duration-200">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h2 className="text-lg font-bold text-gov-text-primary">إنشاء وتعميم منشور جديد</h2>
            <p className="text-xs text-gov-text-secondary mt-0.5">صياغة ونشر القرارات الرسمية والتعليمات الداخلية لكافة القطاعات</p>
          </div>
        </div>
      </div>

      {/* Composer Form */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm max-w-3xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gov-text-secondary">عنوان التعميم / المنشور</label>
            <input
              type="text"
              required
              placeholder="اكتب عنوان التعميم الرئيسي بوضوح..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">تصنيف التعميم</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary font-semibold outline-none"
              >
                <option value="GENERAL_INFO">معلومات عامة</option>
                <option value="OFFICIAL_DECISION">قرار رسمي</option>
                <option value="URGENT_ALERT">تنبيه عاجل</option>
                <option value="INSTITUTIONAL_NEWS">أخبار المؤسسة</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">الجمهور المستهدف</label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary font-semibold outline-none"
              >
                <option value="ALL">جميع موظفي الوزارة</option>
                <option value="SUPERVISORS">المشرفون ورؤساء الأقسام فقط</option>
                <option value="DEPARTMENT">أعضاء قسم محدد</option>
              </select>
            </div>
          </div>

          {targetAudience === 'DEPARTMENT' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">القسم المستهدف</label>
              <select
                required
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary font-semibold outline-none"
              >
                <option value="">اختر القسم المستهدف...</option>
                <option value="IT_DEPT">إدارة تقنية المعلومات والخدمات الرقمية</option>
                <option value="HR_DEPT">إدارة التطوير الإداري والموارد البشرية</option>
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gov-text-secondary">نص ومضمون المنشور</label>
            <textarea
              rows={6}
              required
              placeholder="اكتب مضمون التعميم بالتفصيل..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-gov-border mt-2">
            <Link
              href="/announcements"
              className="bg-gov-bg border border-gov-border text-gov-text-primary text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-gov-border/30 cursor-pointer"
            >
              إلغاء
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-gov-purple-primary text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:opacity-95 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Send size={14} />
              <span>{isSubmitting ? 'جاري النشر...' : 'نشر وتعميم المنشور'}</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
