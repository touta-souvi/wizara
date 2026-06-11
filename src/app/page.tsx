'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { 
  Shield, 
  Activity, 
  Users, 
  CheckSquare, 
  Calendar, 
  TrendingUp, 
  Sun, 
  Moon, 
  ChevronLeft, 
  Award, 
  Lock, 
  Grid,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Megaphone,
  BarChart3,
  FileText,
  UserCheck,
  ShieldCheck,
  Check,
  Sparkles,
  Sliders
} from 'lucide-react';

export default function LandingPage() {
  const { isAuthenticated, theme, toggleTheme, addNotification } = useApp();

  // 1. Role previews state
  const [activePreview, setActivePreview] = useState<'MINISTER' | 'SUPERVISOR' | 'EMPLOYEE'>('MINISTER');

  // 2. Calculator state
  const [taskVolume, setTaskVolume] = useState<number>(150);
  const [punctualityRate, setPunctualityRate] = useState<number>(85);

  // 3. Module timeline state
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);

  // Calculate Productivity index & hours saved
  const hoursSaved = Math.round(taskVolume * 0.4 * (punctualityRate / 100) + 10);
  const productivityIndex = Math.min(100, Math.round(punctualityRate * 0.8 + (taskVolume / 500) * 20));

  const handleMockClick = (msg: string) => {
    addNotification('إجراء محاكاة', msg, 'task');
  };

  const modules = [
    {
      id: 'm1',
      title: 'إدارة العمليات والمهام الحكومية',
      description: 'تنظيم مهام الإدارات وتكليف الموظفين بمشاريع ومبادرات محددة مع تحديد الأولويات وتتبع نسب الإنجاز.',
      icon: <CheckSquare size={16} />,
      metrics: 'معدل إنجاز 94% • تتبع مستمر',
      features: ['توزيع المهام بذكاء', 'خطوط زمنية واضحة (Milestones)', 'نظام تعليقات ومرفقات لكل مهمة', 'تنبيهات تلقائية للمهام المتأخرة'],
      accent: 'border-gov-purple-primary text-gov-purple-primary'
    },
    {
      id: 'm2',
      title: 'الموارد البشرية والتقييم الدوري',
      description: 'تحضير ذكي لموظفي الإدارات، إدارة طلبات الإجازات السنوية والمرضية، وتقييم أداء بـ 4 معايير معتمدة.',
      icon: <Users size={16} />,
      metrics: 'تحديث فوري • حوكمة الإجازات',
      features: ['تسجيل الدوام الإلكتروني (حضور/انصراف)', 'معادلة الإجازات السنوية', 'تقييم أداء ربع سنوي تفاعلي', 'مخططات رادار لكفاءة الموظفين'],
      accent: 'border-gov-green-primary text-gov-green-primary'
    },
    {
      id: 'm3',
      title: 'مركز البث والتعميمات الوزارية',
      description: 'مركز موحد لنشر القرارات الوزارية، التنبيهات العاجلة، والأخبار المؤسسية لجميع الإدارات أو فئات محددة.',
      icon: <Megaphone size={16} />,
      metrics: 'إرسال فوري • استهداف دقيق للجمهور',
      features: ['أخبار رسمية وتنبيهات عاجلة', 'استهداف إدارات محددة أو الكل', 'إشعار الموظفين بالبريد والنظام', 'جدولة الإعلانات مسبقاً'],
      accent: 'border-gov-amber-primary text-gov-amber-primary'
    },
    {
      id: 'm4',
      title: 'الحوكمة وسجل التدقيق الأمني',
      description: 'امتثال تام للمعايير الأمنية الحكومية. تتبع دقيق لكافة حركات النظام وحوكمة صارمة للصلاحيات.',
      icon: <Lock size={16} />,
      metrics: 'تشفير MD5 • سجلات غير قابلة للتعديل',
      features: ['سجل تدقيق أمني مفصل للوزير', 'تسجيل الـ IP والوقت ونوع العملية', 'تأمين الحسابات بكلمات مرور مشفرة', 'فصل الصلاحيات طبقاً للهيكل الوظيفي'],
      accent: 'border-gov-coral-primary text-gov-coral-primary'
    }
  ];

  return (
    <div className="min-h-screen bg-gov-bg flex flex-col transition-colors duration-300 text-xs font-medium">
      
      {/* Sticky Compact Header */}
      <header className="border-b border-gov-border bg-white/80 dark:bg-gov-card/85 backdrop-blur-md sticky top-0 z-50 h-14">
        <div className="max-w-6xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gov-purple-primary flex items-center justify-center shadow-md shadow-gov-purple-primary/20">
              <Shield className="text-white" size={16} />
            </div>
            <div>
              <span className="text-[8px] font-bold text-gov-purple-primary tracking-wider uppercase block -mb-0.5">منظومة الحوكمة الرقمية</span>
              <h1 className="text-xs font-black text-gov-text-primary">وزارة التخطيط والتنمية البشرية</h1>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-[11px] font-semibold text-gov-text-secondary">
            <a href="#preview" className="hover:text-gov-purple-primary transition-colors">معاينة النظام</a>
            <a href="#why" className="hover:text-gov-purple-primary transition-colors">مزايا المنصة</a>
            <a href="#hierarchy" className="hover:text-gov-purple-primary transition-colors">الهيكل الإداري</a>
            <a href="#modules" className="hover:text-gov-purple-primary transition-colors">وحدات العمل</a>
            <a href="#features" className="hover:text-gov-purple-primary transition-colors">الخصائص التقنية</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-gov-border bg-white dark:bg-gov-card hover:bg-gov-border/30 transition-colors text-gov-text-primary cursor-pointer"
              title={theme === 'light' ? 'الوضع الداكن' : 'الوضع المضيء'}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            </button>

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="bg-gov-purple-primary hover:bg-gov-purple-primary/90 text-white text-[10px] font-bold px-3.5 py-2 rounded-lg transition-all shadow-md shadow-gov-purple-primary/20 flex items-center gap-1.5"
              >
                <Grid size={12} />
                <span>لوحة التحكم</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="bg-gov-purple-primary hover:bg-gov-purple-primary/90 text-white text-[10px] font-bold px-3.5 py-2 rounded-lg transition-all shadow-md shadow-gov-purple-primary/20 flex items-center gap-1"
              >
                <span>دخول النظام</span>
                <ChevronLeft size={12} />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1">
        
        {/* Compact Hero Section */}
        <section className="relative py-12 md:py-16 overflow-hidden flex items-center border-b border-gov-border">
          {/* Subtle Glowing Background Blurs */}
          <div className="absolute top-10 right-10 w-64 h-64 bg-gov-purple-primary/5 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
          <div className="absolute bottom-10 left-10 w-64 h-64 bg-gov-green-primary/5 rounded-full blur-3xl -z-10 animate-pulse-slow" style={{ animationDelay: '2.5s' }}></div>

          <div className="max-w-6xl mx-auto px-4 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Right Column: Hero Intro */}
            <div className="lg:col-span-7 flex flex-col gap-4 text-center lg:text-right">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gov-purple-light dark:bg-gov-purple-light/10 text-gov-purple-primary text-[9px] font-bold mb-3">
                  <Award size={12} />
                  <span>بوابة التحول الرقمي الحكومي المعتمدة • ٢٠٢٦</span>
                </span>
                
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gov-text-primary leading-tight">
                  المنظومة الوزارية الموحدة لإدارة <br className="hidden sm:inline" />
                  <span className="text-gov-purple-primary">المهام الكبرى والموارد البشرية</span>
                </h2>
              </div>
              
              <p className="text-gov-text-secondary text-[11px] leading-relaxed max-w-xl mx-auto lg:mx-0">
                منصة رقمية سيادية صُممت خصيصاً لتنظيم العمليات والمهام داخل الوزارات والمؤسسات الحكومية، مع ربط الهيكل الإداري بصلاحيات دقيقة للوزراء، المدراء والموظفين، ومتابعة فورية للأداء والحضور والامتثال الأمني.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mt-2">
                {isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    className="bg-gov-purple-primary hover:bg-gov-purple-primary/95 text-white text-[10px] font-bold px-6 py-3 rounded-xl shadow-md shadow-gov-purple-primary/20 transition-all text-center"
                  >
                    الدخول مباشرة إلى لوحة تحكمك
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="bg-gov-purple-primary hover:bg-gov-purple-primary/95 text-white text-[10px] font-bold px-6 py-3 rounded-xl shadow-md shadow-gov-purple-primary/20 transition-all text-center flex items-center justify-center gap-1"
                    >
                      <span>البدء بمحاكاة النظام</span>
                      <ChevronLeft size={14} />
                    </Link>
                    <a
                      href="#preview"
                      className="bg-white dark:bg-gov-card border border-gov-border hover:bg-gov-border/30 text-gov-text-primary text-[10px] font-bold px-6 py-3 rounded-xl transition-all text-center"
                    >
                      شرح المكونات والأدوار
                    </a>
                  </>
                )}
              </div>

              {/* Ministry Quick Stats Badges */}
              <div className="flex flex-wrap gap-3 mt-4 justify-center lg:justify-start">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-gov-card border border-gov-border rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-gov-green-primary"></span>
                  <span className="text-[10px] text-gov-text-secondary">معدل التحضير اليومي للوزارة: <strong className="text-gov-text-primary font-bold">98%</strong></span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-gov-card border border-gov-border rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-gov-purple-primary"></span>
                  <span className="text-[10px] text-gov-text-secondary">المهام المنجزة هذا الشهر: <strong className="text-gov-text-primary font-bold">142 مهمة</strong></span>
                </div>
              </div>
            </div>

            {/* Left Column: Interactive Government Operations Illustration */}
            <div className="lg:col-span-5 flex justify-center relative">
              <div className="w-full max-w-[340px] bg-white dark:bg-gov-card border border-gov-border rounded-3xl p-5 shadow-lg relative flex flex-col items-center">
                {/* SVG Operations Map */}
                <div className="relative w-full aspect-square max-h-[220px] flex items-center justify-center">
                  <svg viewBox="0 0 500 500" className="w-full h-full text-gov-text-primary" fill="none">
                    {/* Pulsing glow under hub */}
                    <circle cx="250" cy="250" r="140" stroke="currentColor" strokeWidth="0.5" strokeDasharray="6 6" className="opacity-15" />
                    <circle cx="250" cy="250" r="80" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" className="opacity-25 animate-pulse-slow" />
                    
                    {/* Radar sweep */}
                    <line x1="250" y1="250" x2="250" y2="110" stroke="var(--color-gov-purple-primary)" strokeWidth="2" strokeLinecap="round" className="animate-scan" />

                    {/* Dotted Connections to Department Sub-systems */}
                    <g className="opacity-60">
                      {/* Connection lines */}
                      <path d="M 250 250 L 140 140" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
                      <path d="M 250 250 L 360 140" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
                      <path d="M 250 250 L 250 380" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
                    </g>

                    {/* Nodes (Pulsing Centers) */}
                    <g>
                      {/* Center Hub - Minister office */}
                      <circle cx="250" cy="250" r="10" fill="var(--color-gov-purple-primary)" />
                      <circle cx="250" cy="250" r="22" stroke="var(--color-gov-purple-primary)" strokeWidth="1.5" className="animate-pulse opacity-40" />

                      {/* IT Division node */}
                      <circle cx="140" cy="140" r="7" fill="var(--color-gov-green-primary)" />
                      <circle cx="140" cy="140" r="14" stroke="var(--color-gov-green-primary)" strokeWidth="1" className="animate-pulse opacity-30" />
                      <circle cx="90" cy="90" r="4" fill="var(--color-gov-green-primary)" className="opacity-75" />
                      <circle cx="80" cy="160" r="4" fill="var(--color-gov-green-primary)" className="opacity-75" />

                      {/* HR Division node */}
                      <circle cx="360" cy="140" r="7" fill="var(--color-gov-amber-primary)" />
                      <circle cx="360" cy="140" r="14" stroke="var(--color-gov-amber-primary)" strokeWidth="1" className="animate-pulse opacity-30" />
                      <circle cx="410" cy="90" r="4" fill="var(--color-gov-amber-primary)" className="opacity-75" />
                      <circle cx="420" cy="160" r="4" fill="var(--color-gov-amber-primary)" className="opacity-75" />

                      {/* Compliance Division node */}
                      <circle cx="250" cy="380" r="7" fill="var(--color-gov-coral-primary)" />
                      <circle cx="250" cy="380" r="14" stroke="var(--color-gov-coral-primary)" strokeWidth="1" className="animate-pulse opacity-30" />
                    </g>
                  </svg>

                  {/* Absolute positioned floating information boxes */}
                  <div className="absolute top-2 left-2 bg-gov-card border border-gov-border rounded-lg p-2 shadow-sm animate-float max-w-[100px]">
                    <div className="text-[7px] text-gov-text-secondary uppercase">أمن الشبكة</div>
                    <div className="text-[9px] font-bold text-gov-purple-primary mt-0.5">آمن 100%</div>
                  </div>

                  <div className="absolute bottom-2 right-2 bg-gov-card border border-gov-border rounded-lg p-2 shadow-sm animate-float-delayed max-w-[100px]">
                    <div className="text-[7px] text-gov-text-secondary uppercase">تكامل الأنظمة</div>
                    <div className="text-[9px] font-bold text-gov-green-primary mt-0.5">معالج بالكامل</div>
                  </div>
                </div>

                {/* Sub-label under operations illustration */}
                <div className="mt-4 pt-4 border-t border-gov-border w-full flex items-center justify-between text-[10px]">
                  <span className="text-gov-text-secondary">حالة مراقبة الامتثال:</span>
                  <span className="font-bold text-gov-green-primary flex items-center gap-1">
                    <CheckCircle2 size={12} />
                    نظام الحوكمة نشط ومستقر
                  </span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Dynamic & Animated Statistics Grid */}
        <section className="py-8 bg-white dark:bg-gov-card border-b border-gov-border">
          <div className="max-w-6xl mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              
              <div className="border border-gov-border bg-gov-bg/30 rounded-2xl p-4 flex flex-col justify-between hover:border-gov-purple-primary/30 transition-all duration-300">
                <div className="flex justify-between items-center text-gov-text-secondary mb-1">
                  <span className="font-bold text-[10px]">إنجاز المهام العام</span>
                  <CheckCircle2 size={14} className="text-gov-purple-primary" />
                </div>
                <div className="text-xl font-extrabold text-gov-text-primary">% 94</div>
                <div className="w-full bg-gov-border h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-gov-purple-primary h-full rounded-full" style={{ width: '94%' }}></div>
                </div>
              </div>

              <div className="border border-gov-border bg-gov-bg/30 rounded-2xl p-4 flex flex-col justify-between hover:border-gov-green-primary/30 transition-all duration-300">
                <div className="flex justify-between items-center text-gov-text-secondary mb-1">
                  <span className="font-bold text-[10px]">الكفاءة الإدارية</span>
                  <TrendingUp size={14} className="text-gov-green-primary" />
                </div>
                <div className="text-xl font-extrabold text-gov-text-primary">+ 28 %</div>
                <div className="text-[9px] text-gov-text-secondary mt-1">توفير الوقت الإداري لكل وزارة</div>
              </div>

              <div className="border border-gov-border bg-gov-bg/30 rounded-2xl p-4 flex flex-col justify-between hover:border-gov-amber-primary/30 transition-all duration-300">
                <div className="flex justify-between items-center text-gov-text-secondary mb-1">
                  <span className="font-bold text-[10px]">المستندات والمعاملات</span>
                  <FileText size={14} className="text-gov-amber-primary" />
                </div>
                <div className="text-xl font-extrabold text-gov-text-primary">100 %</div>
                <div className="text-[9px] text-gov-text-secondary mt-1">أرشفة سحابية مشفرة بالكامل</div>
              </div>

              <div className="border border-gov-border bg-gov-bg/30 rounded-2xl p-4 flex flex-col justify-between hover:border-gov-coral-primary/30 transition-all duration-300">
                <div className="flex justify-between items-center text-gov-text-secondary mb-1">
                  <span className="font-bold text-[10px]">الحوكمة والتدقيق</span>
                  <ShieldCheck size={14} className="text-gov-coral-primary" />
                </div>
                <div className="text-xl font-extrabold text-gov-text-primary">صفر %</div>
                <div className="text-[9px] text-gov-text-secondary mt-1">نسبة الخطأ أو فقدان السجلات</div>
              </div>

            </div>
          </div>
        </section>

        {/* Section: Why This Platform? (مزايا حوكمة الأداء الحكومي) */}
        <section id="why" className="py-12 max-w-6xl mx-auto px-4 border-b border-gov-border">
          <div className="text-center max-w-2xl mx-auto mb-8 flex flex-col gap-2">
            <span className="text-[9px] font-bold text-gov-purple-primary tracking-widest uppercase">التميز المؤسسي والرقابة الفعالة</span>
            <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">لماذا يتم اعتماد المنصة في الهيئات الوزارية؟</h3>
            <p className="text-gov-text-secondary text-[11px] leading-relaxed">
              تعمل المنظومة على إحداث تحول حقيقي في طرق التنسيق وحوكمة المهام الرسمية وإدارة الكوادر، مما يضمن دقة التنفيذ وحفظ سرية المعلومات.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-5 hover:shadow-md transition-all flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gov-purple-light dark:bg-gov-purple-light/20 flex items-center justify-center text-gov-purple-primary font-bold shrink-0">
                <Clock size={18} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold text-gov-text-primary">أتمتة الموارد البشرية وتوفير الوقت</h4>
                <p className="text-gov-text-secondary text-[10px] leading-relaxed">
                  التحضير الذكي للدوام بضغطة زر، إرسال طلبات الإجازات ومراجعتها آلياً من قبل المشرفين، وتقليص المعاملات الورقية تماماً.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-5 hover:shadow-md transition-all flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gov-green-light dark:bg-gov-green-light/20 flex items-center justify-center text-gov-green-primary font-bold shrink-0">
                <ShieldCheck size={18} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold text-gov-text-primary">حوكمة اتخاذ القرار والشفافية</h4>
                <p className="text-gov-text-secondary text-[10px] leading-relaxed">
                  هيكل وظيفي صارم يمنع تداخل الصلاحيات. كل مستخدم يستعرض ويعالج فقط ما يقع تحت إدارته، مع سجلات أمنية غير قابلة للتعديل.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-5 hover:shadow-md transition-all flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gov-amber-light dark:bg-gov-amber-light/20 flex items-center justify-center text-gov-amber-primary font-bold shrink-0">
                <BarChart3 size={18} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold text-gov-text-primary">مراقبة الأداء ومؤشرات الكفاءة</h4>
                <p className="text-gov-text-secondary text-[10px] leading-relaxed">
                  لوحة تحليلات ذكاء أعمال (BI) متكاملة تتيح لمعالي الوزير متابعة مستويات كفاءة الإدارات المختلفة وحالة المهام وتصنيف المتأخرات فوراً.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Platform Dashboards Previews (معاينة حقيقية لصفحات النظام) */}
        <section id="preview" className="py-12 bg-white dark:bg-gov-card border-b border-gov-border">
          <div className="max-w-6xl mx-auto px-4">
            
            <div className="text-center max-w-2xl mx-auto mb-8 flex flex-col gap-2">
              <span className="text-[9px] font-bold text-gov-green-primary tracking-widest uppercase">تجربة مستخدم حية ونظيفة</span>
              <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">استعراض لوحات التحكم طبقاً للدرجة الوظيفية</h3>
              <p className="text-gov-text-secondary text-[11px] leading-relaxed">
                اضغط على أي من الأدوار الوظيفية المتاحة بالأسفل لتستعرض شاشة محاكاة دقيقة وتفاعلية لما تقدمه المنصة من تحليلات ومهام.
              </p>

              {/* Tab Selector Buttons */}
              <div className="flex justify-center gap-2 mt-4">
                <button
                  onClick={() => setActivePreview('MINISTER')}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                    activePreview === 'MINISTER'
                      ? 'bg-gov-purple-primary text-white shadow-md shadow-gov-purple-primary/20'
                      : 'bg-gov-bg border border-gov-border text-gov-text-secondary hover:text-gov-text-primary'
                  }`}
                >
                  لوحة معالي الوزير (MINISTER)
                </button>
                <button
                  onClick={() => setActivePreview('SUPERVISOR')}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                    activePreview === 'SUPERVISOR'
                      ? 'bg-gov-green-primary text-white shadow-md shadow-gov-green-primary/20'
                      : 'bg-gov-bg border border-gov-border text-gov-text-secondary hover:text-gov-text-primary'
                  }`}
                >
                  لوحة المشرف الإداري (SUPERVISOR)
                </button>
                <button
                  onClick={() => setActivePreview('EMPLOYEE')}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                    activePreview === 'EMPLOYEE'
                      ? 'bg-gov-amber-primary text-white shadow-md shadow-gov-amber-primary/20'
                      : 'bg-gov-bg border border-gov-border text-gov-text-secondary hover:text-gov-text-primary'
                  }`}
                >
                  بوابة الموظف الحكومي (EMPLOYEE)
                </button>
              </div>
            </div>

            {/* Dashboard Mock Screen Container (Compact: reduced by ~15-20%) */}
            <div className="max-w-4xl mx-auto bg-gov-bg border border-gov-border rounded-3xl p-5 shadow-inner transition-all duration-300">
              
              {/* 1. MINISTER SCREEN PREVIEW */}
              {activePreview === 'MINISTER' && (
                <div className="flex flex-col gap-4 animate-fade-in-up">
                  {/* Top Screen Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-gov-border">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-gov-coral-primary block animate-pulse"></span>
                      <span className="font-extrabold text-[11px] text-gov-text-primary">شاشة مراقبة الأداء الوزاري الموحدة</span>
                    </div>
                    <span className="text-[8px] bg-gov-coral-light text-gov-coral-primary px-2.5 py-0.5 rounded-full font-bold">معالي الوزير</span>
                  </div>

                  {/* Compact KPI Grid */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-3 text-center">
                      <div className="text-[8px] text-gov-text-secondary">الإنجاز العام للوزارة</div>
                      <div className="text-sm font-black text-gov-purple-primary mt-1">% 78</div>
                    </div>
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-3 text-center">
                      <div className="text-[8px] text-gov-text-secondary">المعاملات النشطة</div>
                      <div className="text-sm font-black text-gov-green-primary mt-1">118 معاملة</div>
                    </div>
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-3 text-center">
                      <div className="text-[8px] text-gov-text-secondary">المخالفات الأمنية المعالجة</div>
                      <div className="text-sm font-black text-gov-coral-primary mt-1">0</div>
                    </div>
                  </div>

                  {/* Charts and details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Dept progress */}
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col gap-3">
                      <h4 className="font-bold text-[10px] text-gov-text-primary pb-2 border-b border-gov-border">كفاءة القطاعات الوزارية</h4>
                      
                      <div className="flex flex-col gap-2.5">
                        <div>
                          <div className="flex justify-between text-[9px] mb-1 font-bold text-gov-text-secondary">
                            <span>قطاع التخطيط وتقنية المعلومات</span>
                            <span className="text-gov-green-primary">% 85</span>
                          </div>
                          <div className="w-full bg-gov-bg h-1 rounded-full overflow-hidden">
                            <div className="bg-gov-green-primary h-full" style={{ width: '85%' }}></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[9px] mb-1 font-bold text-gov-text-secondary">
                            <span>قطاع الموارد البشرية والتنمية الإدارية</span>
                            <span className="text-gov-purple-primary">% 70</span>
                          </div>
                          <div className="w-full bg-gov-bg h-1 rounded-full overflow-hidden">
                            <div className="bg-gov-purple-primary h-full" style={{ width: '70%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mini Audit table */}
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col gap-2">
                      <h4 className="font-bold text-[10px] text-gov-text-primary pb-2 border-b border-gov-border">الرقابة والتدقيق الأمني النشط</h4>
                      
                      <div className="flex flex-col gap-1.5 text-[8px] text-gov-text-secondary font-mono">
                        <div className="flex justify-between p-1 border-b border-gov-border">
                          <span className="text-gov-purple-primary font-bold">11:52:10</span>
                          <span>أحمد بن عبد الله (وزير)</span>
                          <span className="text-gov-green-primary font-bold">تسجيل دخول ناجح</span>
                        </div>
                        <div className="flex justify-between p-1 border-b border-gov-border">
                          <span className="text-gov-purple-primary font-bold">11:20:45</span>
                          <span>خالد المنصوري (مشرف)</span>
                          <span className="text-gov-green-primary font-bold">تحديث حالة إجازة</span>
                        </div>
                        <div className="flex justify-between p-1">
                          <span className="text-gov-purple-primary font-bold">10:45:00</span>
                          <span>عمر البشير (موظف)</span>
                          <span className="text-gov-green-primary font-bold">تسجيل حضور صباحي</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. SUPERVISOR SCREEN PREVIEW */}
              {activePreview === 'SUPERVISOR' && (
                <div className="flex flex-col gap-4 animate-fade-in-up">
                  <div className="flex items-center justify-between pb-3 border-b border-gov-border">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-gov-purple-primary block animate-pulse"></span>
                      <span className="font-extrabold text-[11px] text-gov-text-primary">لوحة إدارة ومتابعة الإدارات الفرعية</span>
                    </div>
                    <span className="text-[8px] bg-gov-purple-light text-gov-purple-primary px-2.5 py-0.5 rounded-full font-bold">مشرف إداري</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-3 text-center">
                      <div className="text-[8px] text-gov-text-secondary">نسبة إنجاز الفريق</div>
                      <div className="text-sm font-black text-gov-purple-primary mt-1">% 65</div>
                    </div>
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-3 text-center">
                      <div className="text-[8px] text-gov-text-secondary">طلبات إجازة معلقة</div>
                      <div className="text-sm font-black text-gov-coral-primary mt-1">1 معلق</div>
                    </div>
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-3 text-center">
                      <div className="text-[8px] text-gov-text-secondary">تحضير الفريق اليومي</div>
                      <div className="text-sm font-black text-gov-green-primary mt-1">92% حضور</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Action Leaves approval box */}
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col gap-2.5">
                      <h4 className="font-bold text-[10px] text-gov-text-primary pb-2 border-b border-gov-border">طلبات الإجازات تحت المراجعة</h4>
                      
                      <div className="p-3 bg-gov-bg border border-gov-border rounded-xl flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-[10px] text-gov-text-primary">عمر الفاروق البشير</div>
                          <div className="text-[8px] text-gov-text-secondary mt-0.5">إجازة سنوية • 4 أيام</div>
                        </div>
                        
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleMockClick('تم قبول إجازة الموظف عمر')}
                            className="bg-gov-green-primary text-white text-[8px] font-bold px-2.5 py-1.5 rounded-lg hover:opacity-90 cursor-pointer"
                          >
                            موافقة
                          </button>
                          <button
                            onClick={() => handleMockClick('تم رفض إجازة الموظف عمر')}
                            className="bg-gov-coral-primary text-white text-[8px] font-bold px-2.5 py-1.5 rounded-lg hover:opacity-90 cursor-pointer"
                          >
                            رفض
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Team Punctuality */}
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col gap-2">
                      <h4 className="font-bold text-[10px] text-gov-text-primary pb-2 border-b border-gov-border">سجل الحضور اليومي للقسم</h4>
                      
                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-center text-[9px]">
                          <span className="font-bold text-gov-text-primary">زينب الحسيني الجعفري</span>
                          <span className="text-[8px] bg-gov-green-light text-gov-green-primary px-2 py-0.5 rounded-full font-bold">حاضر (07:55 ص)</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] pt-1.5 border-t border-gov-border/50">
                          <span className="font-bold text-gov-text-primary">عمر البشير الفاروق</span>
                          <span className="text-[8px] bg-gov-amber-light text-gov-amber-primary px-2 py-0.5 rounded-full font-bold">متأخر (12 دقيقة)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. EMPLOYEE SCREEN PREVIEW */}
              {activePreview === 'EMPLOYEE' && (
                <div className="flex flex-col gap-4 animate-fade-in-up">
                  <div className="flex items-center justify-between pb-3 border-b border-gov-border">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-gov-amber-primary block animate-pulse"></span>
                      <span className="font-extrabold text-[11px] text-gov-text-primary">لوحة خدمات الموظف والتحضير الإلكتروني</span>
                    </div>
                    <span className="text-[8px] bg-gov-amber-light text-gov-amber-primary px-2.5 py-0.5 rounded-full font-bold">الموظف الحكومي</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Clock-in Console */}
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col justify-between md:col-span-2">
                      <div>
                        <h4 className="font-bold text-[10px] text-gov-text-primary">تسجيل الدوام الإلكتروني اليومي</h4>
                        <p className="text-[8px] text-gov-text-secondary mt-1">بث الرمز الجغرافي والمطابقة مع خوادم الوزارة</p>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => handleMockClick('تم تسجيل حضورك بنجاح')}
                          className="bg-gov-green-primary text-white text-[9px] font-bold px-3 py-2 rounded-xl hover:opacity-90 cursor-pointer flex-1"
                        >
                          تسجيل حضور صباحي
                        </button>
                        <button
                          onClick={() => handleMockClick('تم تسجيل انصرافك بنجاح')}
                          className="bg-gov-coral-primary text-white text-[9px] font-bold px-3 py-2 rounded-xl hover:opacity-90 cursor-pointer flex-1"
                        >
                          تسجيل انصراف مغادرة
                        </button>
                      </div>
                    </div>

                    {/* Personal balances */}
                    <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col justify-between">
                      <h4 className="font-bold text-[10px] text-gov-text-primary pb-1 border-b border-gov-border">أرصدة إجازاتي</h4>
                      
                      <div className="grid grid-cols-2 gap-2 text-center mt-2">
                        <div className="p-2 bg-gov-bg border border-gov-border rounded-xl">
                          <div className="text-[7px] text-gov-text-secondary">سنوية</div>
                          <div className="text-xs font-black text-gov-purple-primary mt-0.5">24 يوم</div>
                        </div>
                        <div className="p-2 bg-gov-bg border border-gov-border rounded-xl">
                          <div className="text-[7px] text-gov-text-secondary">مرضية</div>
                          <div className="text-xs font-black text-gov-green-primary mt-0.5">12 يوم</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        </section>

        {/* Section: Ministry Structure Hierarchy (الهيكل التنظيمي للوزارة) */}
        <section id="hierarchy" className="py-12 max-w-6xl mx-auto px-4 border-b border-gov-border">
          <div className="text-center max-w-2xl mx-auto mb-8 flex flex-col gap-2">
            <span className="text-[9px] font-bold text-gov-purple-primary tracking-widest uppercase">حوكمة خطوط السلطة الإدارية</span>
            <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">الهيكل الهرمي لتوزيع الصلاحيات بالمنصة</h3>
            <p className="text-gov-text-secondary text-[11px] leading-relaxed">
              تتبع المنظومة خطوط سلطة صارمة لربط اتخاذ القرار وسلسلة الاعتمادات بين معالي الوزير والمشرفين والموظفين المعنيين.
            </p>
          </div>

          {/* Org Chart Visualization (Compact) */}
          <div className="flex flex-col items-center">
            
            {/* Top Node: Minister */}
            <div className="bg-white dark:bg-gov-card border-2 border-gov-purple-primary rounded-2xl p-3 shadow-md text-center min-w-[160px]">
              <span className="text-[8px] bg-gov-coral-light text-gov-coral-primary px-2 py-0.5 rounded-full font-bold block w-fit mx-auto mb-1">الرتبة الأولى</span>
              <h4 className="font-extrabold text-[11px] text-gov-text-primary">أحمد بن عبد الله آل سعود</h4>
              <p className="text-[9px] text-gov-text-secondary mt-0.5">وزير التخطيط والتنمية البشرية</p>
            </div>

            {/* Connecting Vertical line 1 */}
            <div className="w-0.5 h-6 bg-gov-border"></div>

            {/* Middle Row: Supervisors (IT & HR) */}
            <div className="grid grid-cols-2 gap-16 md:gap-32 relative">
              {/* Connecting Horizontal line */}
              <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-gov-border"></div>
              
              {/* IT Supervisor Node */}
              <div className="flex flex-col items-center relative">
                {/* vertical connecting line */}
                <div className="w-0.5 h-4 bg-gov-border"></div>
                <div className="bg-white dark:bg-gov-card border border-gov-green-primary rounded-2xl p-3 shadow-md text-center min-w-[140px] z-10">
                  <span className="text-[8px] bg-gov-purple-light text-gov-purple-primary px-2 py-0.5 rounded-full font-bold block w-fit mx-auto mb-1">إشراف قطاعي</span>
                  <h4 className="font-extrabold text-[10px] text-gov-text-primary">خالد المنصوري</h4>
                  <p className="text-[8px] text-gov-text-secondary mt-0.5">مدير قطاع تقنية المعلومات</p>
                </div>

                {/* Connecting Vertical line to employees */}
                <div className="w-0.5 h-6 bg-gov-border"></div>

                {/* IT Employees Row */}
                <div className="flex gap-4">
                  <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-2.5 shadow-sm text-center min-w-[90px]">
                    <h5 className="font-extrabold text-[9px] text-gov-text-primary">عمر البشير</h5>
                    <p className="text-[7px] text-gov-text-secondary mt-0.5">مطور نظم ويب</p>
                  </div>
                  <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-2.5 shadow-sm text-center min-w-[90px]">
                    <h5 className="font-extrabold text-[9px] text-gov-text-primary">زينب الحسيني</h5>
                    <p className="text-[7px] text-gov-text-secondary mt-0.5">مهندسة أمن شبكات</p>
                  </div>
                </div>
              </div>

              {/* HR Supervisor Node */}
              <div className="flex flex-col items-center relative">
                {/* vertical connecting line */}
                <div className="w-0.5 h-4 bg-gov-border"></div>
                <div className="bg-white dark:bg-gov-card border border-gov-amber-primary rounded-2xl p-3 shadow-md text-center min-w-[140px] z-10">
                  <span className="text-[8px] bg-gov-purple-light text-gov-purple-primary px-2 py-0.5 rounded-full font-bold block w-fit mx-auto mb-1">إشراف قطاعي</span>
                  <h4 className="font-extrabold text-[10px] text-gov-text-primary">فاطمة الهاشمي</h4>
                  <p className="text-[8px] text-gov-text-secondary mt-0.5">مديرة إدارة التطوير الإداري</p>
                </div>

                {/* Connecting Vertical line to employees */}
                <div className="w-0.5 h-6 bg-gov-border"></div>

                {/* HR Employees Row */}
                <div className="flex gap-4">
                  <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-2.5 shadow-sm text-center min-w-[90px]">
                    <h5 className="font-extrabold text-[9px] text-gov-text-primary">يوسف الأنصاري</h5>
                    <p className="text-[7px] text-gov-text-secondary mt-0.5">أخصائي شؤون أجور</p>
                  </div>
                  <div className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-2.5 shadow-sm text-center min-w-[90px]">
                    <h5 className="font-extrabold text-[9px] text-gov-text-primary">سارة العتيبة</h5>
                    <p className="text-[7px] text-gov-text-secondary mt-0.5">أخصائية تدريب كفاءات</p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* Section: Module Timeline & Hover Showcase (وحدات المنظومة ومخطط التشغيل) */}
        <section id="modules" className="py-12 bg-white dark:bg-gov-card border-b border-gov-border">
          <div className="max-w-6xl mx-auto px-4">
            
            <div className="text-center max-w-2xl mx-auto mb-8 flex flex-col gap-2">
              <span className="text-[9px] font-bold text-gov-purple-primary tracking-widest uppercase">العمليات والخصائص الفنية</span>
              <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">مخطط وجدول الوحدات البرمجية المتكاملة</h3>
              <p className="text-gov-text-secondary text-[11px] leading-relaxed">
                قسّمنا المنصة إلى 4 موديولات إدارية ورقابية رئيسية لتبسيط معالجة المعاملات وحوكمة الأنظمة الداخلية للوزارة.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Vertical Timeline Steps */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                {modules.map((mod, index) => (
                  <div
                    key={mod.id}
                    onMouseEnter={() => setActiveModuleIndex(index)}
                    onClick={() => setActiveModuleIndex(index)}
                    className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center gap-4 ${
                      activeModuleIndex === index
                        ? 'bg-gov-bg border-gov-purple-primary shadow-sm font-semibold'
                        : 'bg-transparent border-gov-border hover:bg-gov-bg/30 text-gov-text-secondary'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                      activeModuleIndex === index ? 'bg-gov-purple-primary text-white' : 'bg-gov-card text-gov-text-secondary'
                    }`}>
                      {mod.icon}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gov-text-primary">{mod.title}</div>
                      <div className="text-[9px] text-gov-text-secondary mt-0.5">{mod.metrics}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Column: Dynamic Hover Preview Card (Compact) */}
              <div className="lg:col-span-7 bg-gov-bg border border-gov-border rounded-3xl p-5 shadow-sm min-h-[260px] flex flex-col justify-between transition-all duration-300">
                <div className="flex flex-col gap-3 animate-fade-in-up">
                  <div className="flex items-center justify-between pb-2 border-b border-gov-border">
                    <span className="text-[9px] font-bold text-gov-purple-primary uppercase">تفاصيل الوحدة البرمجية النشطة</span>
                    <span className="text-[9px] text-gov-text-secondary font-bold">معاينة فنية</span>
                  </div>

                  <div>
                    <h4 className="text-sm font-black text-gov-text-primary">{modules[activeModuleIndex].title}</h4>
                    <p className="text-gov-text-secondary text-[10px] mt-2 leading-relaxed">
                      {modules[activeModuleIndex].description}
                    </p>
                  </div>

                  <div className="mt-2">
                    <h5 className="font-bold text-[9px] text-gov-text-primary mb-2">مميزات وخصائص الوحدة:</h5>
                    <div className="grid grid-cols-2 gap-2">
                      {modules[activeModuleIndex].features.map((feat, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-[9px] text-gov-text-secondary">
                          <CheckCircle2 size={12} className="text-gov-purple-primary shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-gov-border/50 text-[9px] text-gov-text-secondary flex justify-between items-center">
                  <span>حالة اختبار الوحدة البرمجية:</span>
                  <span className="text-gov-green-primary font-bold">مكتملة ومدمجة بقاعدة البيانات</span>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* Section: Ministry Performance Calculator Widget (حاسبة الأثر التشغيلي والإنتاجية) */}
        <section className="py-12 max-w-6xl mx-auto px-4 border-b border-gov-border">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-6 flex flex-col gap-4 text-center lg:text-right">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gov-green-light dark:bg-gov-green-light/20 text-gov-green-primary text-[9px] font-bold mb-3">
                  <Sparkles size={12} />
                  <span>محاكاة العائد التشغيلي الفوري للمنصة</span>
                </span>
                <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">حاسبة تقدير وقت العمل الموفر إدارياً</h3>
              </div>
              <p className="text-gov-text-secondary text-[11px] leading-relaxed max-w-xl mx-auto lg:mx-0">
                عدّل مؤشرات وحجم العمليات وقيم الدقة بالأسفل لترى كيف يساهم التحضير والتعميم التلقائي والحوكمة في خفض الهدر الإداري ورفع مؤشر الإنتاجية الكلي لقطاع العمل في وزارتك.
              </p>

              {/* Interactive Sliders */}
              <div className="flex flex-col gap-4 bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-4 mt-2 max-w-lg mx-auto lg:mx-0">
                {/* Slider 1: Task volume */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-gov-text-primary">عدد المعاملات والمهام المسندة شهرياً</span>
                    <span className="text-gov-purple-primary font-black">{taskVolume} مهمة</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="500"
                    value={taskVolume}
                    onChange={(e) => setTaskVolume(Number(e.target.value))}
                    className="w-full h-1.5 bg-gov-bg rounded-lg appearance-none cursor-pointer accent-gov-purple-primary"
                  />
                </div>

                {/* Slider 2: Punctuality rate */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-gov-text-primary">معدل الانضباط والالتزام بالوقت للقسم</span>
                    <span className="text-gov-green-primary font-black">% {punctualityRate}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={punctualityRate}
                    onChange={(e) => setPunctualityRate(Number(e.target.value))}
                    className="w-full h-1.5 bg-gov-bg rounded-lg appearance-none cursor-pointer accent-gov-green-primary"
                  />
                </div>
              </div>
            </div>

            {/* Results visualization */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-[340px] bg-white dark:bg-gov-card border border-gov-border rounded-3xl p-5 shadow-lg flex flex-col gap-4 text-center items-center">
                <h4 className="text-[10px] font-bold text-gov-text-primary pb-2 border-b border-gov-border w-full">الأثر الفعلي المقدر للموظف الواحد</h4>
                
                {/* Result 1: Time Saved */}
                <div>
                  <span className="text-[8px] text-gov-text-secondary uppercase">الوقت الإداري الموفر شهرياً</span>
                  <div className="text-3xl font-black text-gov-purple-primary mt-1">{hoursSaved} ساعة</div>
                  <p className="text-[8px] text-gov-text-secondary mt-1">توفير تام لعمليات معالجة وحوكمة وتدقيق الطلبات</p>
                </div>

                {/* Result 2: Productivity indicator */}
                <div className="w-full pt-4 border-t border-gov-border flex flex-col items-center">
                  <span className="text-[8px] text-gov-text-secondary uppercase mb-2">مؤشر الإنتاجية المتوقع للقسم</span>
                  
                  {/* Gauge indicator */}
                  <div className="relative w-24 h-12 flex items-center justify-center overflow-hidden">
                    <div className="absolute top-0 w-24 h-24 rounded-full border-8 border-gov-border"></div>
                    <div 
                      className="absolute top-0 w-24 h-24 rounded-full border-8 border-transparent border-t-gov-green-primary border-r-gov-green-primary transition-all duration-300"
                      style={{ transform: `rotate(${(productivityIndex / 100) * 180 - 135}deg)` }}
                    ></div>
                    <span className="absolute bottom-1 text-sm font-black text-gov-text-primary">% {productivityIndex}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Section: Platform Features Grid (المواصفات التقنية والأمنية) */}
        <section id="features" className="py-12 bg-white dark:bg-gov-card border-b border-gov-border">
          <div className="max-w-6xl mx-auto px-4">
            
            <div className="text-center max-w-2xl mx-auto mb-8 flex flex-col gap-2">
              <span className="text-[9px] font-bold text-gov-purple-primary tracking-widest uppercase">خصائص الأنظمة السيادية</span>
              <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">قائمة الخصائص البرمجية والأمنية المتكاملة</h3>
              <p className="text-gov-text-secondary text-[11px] leading-relaxed">
                صممت البنية التحتية للمنصة بأعلى معايير الحماية والأمان المعلوماتي لتناسب متطلبات الأرشفة والتكليف الموثق.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              
              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-purple-light dark:bg-gov-purple-light/20 flex items-center justify-center text-gov-purple-primary font-bold">
                  <CheckSquare size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">إدارة دورة عمل المهام الكاملة</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  بدء، إسناد، مراجعة، وتصنيف المهام للموظفين مع تسجيل التحديثات، بالإضافة لنظام تعليقات متزامن للتواصل المباشر.
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-green-light dark:bg-gov-green-light/20 flex items-center justify-center text-gov-green-primary font-bold">
                  <Users size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">الملفات التعريفية وإدارة الوثائق</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  ملف موحد لكل موظف يستعرض بياناته وسجله الإداري مع إمكانية رفع وتحميل الوثائق الرسمية ومعاينتها.
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-amber-light dark:bg-gov-amber-light/20 flex items-center justify-center text-gov-amber-primary font-bold">
                  <Megaphone size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">بث القرارات والتنبيهات الموجهة</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  مركز تحكم متكامل لنشر وإيصال القرارات الإدارية والتنبيهات العاجلة للفئات المستهدفة مع إرسال إشعارات فورية.
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-coral-light dark:bg-gov-coral-light/20 flex items-center justify-center text-gov-coral-primary font-bold">
                  <BarChart3 size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">ذكاء الأعمال BI والتقارير الفورية</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  مخططات ذكية وأعمدة مقارنة تفاعلية لأداء الإدارات، مع خيارات توليد وتصدير التقارير بصيغة CSV و PDF للطباعة المباشرة.
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-purple-light dark:bg-gov-purple-light/20 flex items-center justify-center text-gov-purple-primary font-bold">
                  <ShieldCheck size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">حوكمة الصلاحيات والهيكل الإداري</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  نظام حوكمة محكم يوزع الصلاحيات بناءً على رتبة المستخدم في الهيكل الإداري، ويمنع أي وصول غير مصرح به.
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-green-light dark:bg-gov-green-light/20 flex items-center justify-center text-gov-green-primary font-bold">
                  <Lock size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">أمن السجلات الرقابية بالكامل</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  سجل أمن تفصيلي غير قابل للتعديل يوثق تاريخ واسم الموظف والـ IP والحالة لكل حركة إجرائية لحماية سلامة النظام.
                </p>
              </div>

            </div>

          </div>
        </section>

      </main>

      {/* Footer (التذييل الرسمي للوزارة) */}
      <footer className="border-t border-gov-border bg-gov-bg py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gov-purple-primary flex items-center justify-center">
              <Shield className="text-white" size={12} />
            </div>
            <span className="text-[10px] font-bold text-gov-text-primary">وزارة التخطيط والتنمية البشرية • الرؤية والتحول الرقمي المعتمد ٢٠٢٦</span>
          </div>

          <div className="flex gap-4 text-[9px] font-bold text-gov-text-secondary">
            <span>جميع الحقوق محفوظة للمؤسسة الوزارية</span>
            <span>•</span>
            <a href="#preview" className="hover:underline">معاينة الأنظمة</a>
            <span>•</span>
            <a href="#why" className="hover:underline">الأمن والامتثال</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
