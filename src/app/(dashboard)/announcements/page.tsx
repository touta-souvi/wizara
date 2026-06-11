'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Megaphone, Plus, Search, Filter, Calendar, User, Info, AlertTriangle, Building, Bookmark } from 'lucide-react';
import Link from 'next/link';

export default function AnnouncementBoardPage() {
  const { announcements, currentRole, refreshData } = useApp();
  
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAnnouncements = announcements.filter(ann => {
    const matchesSearch = ann.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          ann.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'ALL' || ann.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const getTagColor = (type: string) => {
    switch (type) {
      case 'OFFICIAL_DECISION':
        return 'bg-gov-purple-light text-gov-purple-primary border-gov-purple-primary/10';
      case 'URGENT_ALERT':
        return 'bg-gov-coral-light text-gov-coral-primary border-gov-coral-primary/10';
      case 'INSTITUTIONAL_NEWS':
        return 'bg-gov-green-light text-gov-green-primary border-gov-green-primary/10';
      default:
        return 'bg-gov-amber-light text-gov-amber-primary border-gov-amber-primary/10';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'OFFICIAL_DECISION': return 'قرار رسمي';
      case 'URGENT_ALERT': return 'تنبيه عاجل';
      case 'INSTITUTIONAL_NEWS': return 'أخبار المؤسسة';
      default: return 'معلومات عامة';
    }
  };

  const getTargetLabel = (target: string) => {
    switch (target) {
      case 'ALL': return 'عام للجميع';
      case 'SUPERVISORS': return 'للمشرفين فقط';
      default: return 'للقسم المعني';
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">لوحة التعميمات والإعلانات الداخلية</h2>
          <p className="text-xs text-gov-text-secondary mt-1">تصفح القرارات الرسمية والتنبيهات الموجهة لقطاعات الوزارة</p>
        </div>

        {currentRole !== 'EMPLOYEE' && (
          <Link
            href="/announcements/create"
            className="bg-gov-purple-primary hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
          >
            <Plus size={16} />
            <span>نشر تعميم جديد</span>
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full md:w-96 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2">
          <Search size={18} className="text-gov-text-secondary" />
          <input
            type="text"
            placeholder="البحث في التعميمات المنشورة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs text-gov-text-primary outline-none"
          />
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2 w-full md:w-auto">
          <Filter size={14} className="text-gov-text-secondary" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs font-semibold text-gov-text-primary outline-none w-full md:w-auto"
          >
            <option value="ALL">كل التصنيفات</option>
            <option value="OFFICIAL_DECISION">قرار رسمي</option>
            <option value="URGENT_ALERT">تنبيه عاجل</option>
            <option value="INSTITUTIONAL_NEWS">أخبار المؤسسة</option>
            <option value="GENERAL_INFO">معلومات عامة</option>
          </select>
        </div>
      </div>

      {/* Announcements Stream */}
      <div className="flex flex-col gap-6">
        {filteredAnnouncements.length === 0 ? (
          <div className="bg-gov-card border border-gov-border rounded-3xl p-16 text-center text-xs text-gov-text-secondary flex flex-col items-center justify-center gap-3">
            <Megaphone size={40} className="text-gov-text-secondary/40 animate-bounce" />
            <span>لا توجد تعميمات منشورة مطابقة للبحث حالياً.</span>
          </div>
        ) : (
          filteredAnnouncements.map((ann) => (
            <div
              key={ann.id}
              className="bg-gov-card border border-gov-border hover:border-gov-purple-primary/30 rounded-3xl p-6 shadow-sm flex flex-col gap-4 transition-all duration-200"
            >
              {/* Meta row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-gov-border">
                <div className="flex items-center gap-2.5">
                  <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${getTagColor(ann.type)}`}>
                    {getTypeLabel(ann.type)}
                  </span>
                  <span className="text-[10px] font-bold bg-gov-bg border border-gov-border text-gov-text-secondary px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Bookmark size={10} />
                    <span>الجمهور المستهدف: {getTargetLabel(ann.targetAudience)}</span>
                  </span>
                </div>
                
                <div className="flex items-center gap-4 text-[10px] text-gov-text-secondary">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>تاريخ النشر: {new Date(ann.createdAt).toLocaleDateString('ar-SA')}</span>
                  </span>
                  <span className="flex items-center gap-1 font-bold">
                    <User size={12} className="text-gov-purple-primary" />
                    <span>الموقع الإداري: {ann.author.name} ({ann.author.position})</span>
                  </span>
                </div>
              </div>

              {/* Title & Content */}
              <div>
                <h3 className="font-extrabold text-base text-gov-text-primary leading-snug">{ann.title}</h3>
                <p className="text-xs text-gov-text-primary mt-2.5 leading-relaxed bg-white dark:bg-gov-card/30 border border-gov-border p-4 rounded-2xl whitespace-pre-line">
                  {ann.content}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
