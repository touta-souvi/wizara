'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { Megaphone, Send, ArrowLeft, Bookmark } from 'lucide-react';
import Link from 'next/link';

export default function CreateAnnouncementPage() {
  const router = useRouter();
  const { currentUser, currentRole, users, refreshData } = useApp();
  const { t } = useTranslation();

  // Guard: Employees cannot access this page
  useEffect(() => {
    if (currentRole === 'EMPLOYEE') {
      router.push('/announcements');
    }
  }, [currentRole]);

  // Départements réels (déduits des utilisateurs) — plus de départements codés en dur
  const departments = Array.from(new Set(users.map((u) => u.departmentName).filter(Boolean))) as string[];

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
            <h2 className="text-lg font-bold text-gov-text-primary">{t('annNew.title')}</h2>
            <p className="text-xs text-gov-text-secondary mt-0.5">{t('annNew.subtitle')}</p>
          </div>
        </div>
      </div>

      {/* Composer Form */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm max-w-3xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gov-text-secondary">{t('annNew.fieldTitle')}</label>
            <input
              type="text"
              required
              placeholder={t('annNew.titlePlaceholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">{t('annNew.fieldType')}</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary font-semibold outline-none"
              >
                <option value="GENERAL_INFO">{t('annType.GENERAL_INFO')}</option>
                <option value="OFFICIAL_DECISION">{t('annType.OFFICIAL_DECISION')}</option>
                <option value="URGENT_ALERT">{t('annType.URGENT_ALERT')}</option>
                <option value="INSTITUTIONAL_NEWS">{t('annType.INSTITUTIONAL_NEWS')}</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">{t('annNew.fieldAudience')}</label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary font-semibold outline-none"
              >
                <option value="ALL">{t('annNew.audAll')}</option>
                <option value="SUPERVISORS">{t('annNew.audSupervisors')}</option>
                <option value="DEPARTMENT">{t('annNew.audDept')}</option>
              </select>
            </div>
          </div>

          {targetAudience === 'DEPARTMENT' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gov-text-secondary">{t('annNew.fieldDept')}</label>
              <select
                required
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2.5 text-xs text-gov-text-primary font-semibold outline-none"
              >
                <option value="">{t('annNew.chooseDept')}</option>
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gov-text-secondary">{t('annNew.fieldContent')}</label>
            <textarea
              rows={6}
              required
              placeholder={t('annNew.contentPlaceholder')}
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
              {t('annNew.cancel')}
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-gov-purple-primary text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:opacity-95 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Send size={14} />
              <span>{isSubmitting ? t('annNew.publishing') : t('annNew.publish')}</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
