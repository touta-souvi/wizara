'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import {
  Shield,
  Globe,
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
  const { isAuthenticated, theme, toggleTheme, language, toggleLanguage } = useApp();
  const { t } = useTranslation();

  // État de la section interactive des modules
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);

  const modules = [
    {
      id: 'm1',
      title: t('landing.mod1.title'),
      description: t('landing.mod1.desc'),
      icon: <CheckSquare size={16} />,
      metrics: t('landing.mod1.metrics'),
      features: [t('landing.mod1.f1'), t('landing.mod1.f2'), t('landing.mod1.f3'), t('landing.mod1.f4')],
      accent: 'border-gov-purple-primary text-gov-purple-primary'
    },
    {
      id: 'm2',
      title: t('landing.mod2.title'),
      description: t('landing.mod2.desc'),
      icon: <Users size={16} />,
      metrics: t('landing.mod2.metrics'),
      features: [t('landing.mod2.f1'), t('landing.mod2.f2'), t('landing.mod2.f3'), t('landing.mod2.f4')],
      accent: 'border-gov-green-primary text-gov-green-primary'
    },
    {
      id: 'm3',
      title: t('landing.mod3.title'),
      description: t('landing.mod3.desc'),
      icon: <Megaphone size={16} />,
      metrics: t('landing.mod3.metrics'),
      features: [t('landing.mod3.f1'), t('landing.mod3.f2'), t('landing.mod3.f3'), t('landing.mod3.f4')],
      accent: 'border-gov-amber-primary text-gov-amber-primary'
    },
    {
      id: 'm4',
      title: t('landing.mod4.title'),
      description: t('landing.mod4.desc'),
      icon: <Lock size={16} />,
      metrics: t('landing.mod4.metrics'),
      features: [t('landing.mod4.f1'), t('landing.mod4.f2'), t('landing.mod4.f3'), t('landing.mod4.f4')],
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
              <span className="text-[8px] font-bold text-gov-purple-primary tracking-wider uppercase block -mb-0.5">{t('landing.brandKicker')}</span>
              <h1 className="text-xs font-black text-gov-text-primary">{t('ministry.full')}</h1>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-[11px] font-semibold text-gov-text-secondary">
            <a href="#why" className="hover:text-gov-purple-primary transition-colors">{t('landing.nav.why')}</a>
            <a href="#modules" className="hover:text-gov-purple-primary transition-colors">{t('landing.nav.modules')}</a>
            <a href="#features" className="hover:text-gov-purple-primary transition-colors">{t('landing.nav.features')}</a>
          </nav>

          <div className="flex items-center gap-3">
            {/* Language Switcher FR <-> AR */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gov-border bg-white dark:bg-gov-card hover:bg-gov-border/30 transition-colors text-gov-text-primary cursor-pointer text-[11px] font-bold"
              title={t('lang.switchTo')}
            >
              <Globe size={14} className="text-gov-purple-primary" />
              <span>{language === 'ar' ? 'Français' : 'العربية'}</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-gov-border bg-white dark:bg-gov-card hover:bg-gov-border/30 transition-colors text-gov-text-primary cursor-pointer"
              title={theme === 'light' ? t('sidebar.darkMode') : t('sidebar.lightMode')}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            </button>

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="bg-gov-purple-primary hover:bg-gov-purple-primary/90 text-white text-[10px] font-bold px-3.5 py-2 rounded-lg transition-all shadow-md shadow-gov-purple-primary/20 flex items-center gap-1.5"
              >
                <Grid size={12} />
                <span>{t('landing.dashboardBtn')}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="bg-gov-purple-primary hover:bg-gov-purple-primary/90 text-white text-[10px] font-bold px-3.5 py-2 rounded-lg transition-all shadow-md shadow-gov-purple-primary/20 flex items-center gap-1"
              >
                <span>{t('landing.enterSystem')}</span>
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
                  <span>{t('landing.hero.badge')}</span>
                </span>
                
                <h2 className="hero-title text-2xl sm:text-3xl md:text-4xl font-black text-gov-text-primary leading-tight">
                  {t('landing.hero.title1')} <br className="hidden sm:inline" />
                  <span className="text-gov-purple-primary">{t('landing.hero.title2')}</span>
                </h2>
              </div>
              
              <p className="text-gov-text-secondary text-[11px] leading-relaxed max-w-xl mx-auto lg:mx-0">
                {t('landing.hero.desc')}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mt-2">
                {isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    className="bg-gov-purple-primary hover:bg-gov-purple-primary/95 text-white text-[10px] font-bold px-6 py-3 rounded-xl shadow-md shadow-gov-purple-primary/20 transition-all text-center"
                  >
                    {t('landing.hero.ctaAuth')}
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="bg-gov-purple-primary hover:bg-gov-purple-primary/95 text-white text-[10px] font-bold px-6 py-3 rounded-xl shadow-md shadow-gov-purple-primary/20 transition-all text-center flex items-center justify-center gap-1"
                    >
                      <span>{t('landing.hero.ctaStart')}</span>
                      <ChevronLeft size={14} />
                    </Link>
                    <a
                      href="#modules"
                      className="bg-white dark:bg-gov-card border border-gov-border hover:bg-gov-border/30 text-gov-text-primary text-[10px] font-bold px-6 py-3 rounded-xl transition-all text-center"
                    >
                      {t('landing.hero.ctaExplain')}
                    </a>
                  </>
                )}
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
                    <div className="text-[7px] text-gov-text-secondary uppercase">{t('landing.hero.netSecurity')}</div>
                    <div className="text-[9px] font-bold text-gov-purple-primary mt-0.5">{t('landing.hero.secure100')}</div>
                  </div>

                  <div className="absolute bottom-2 right-2 bg-gov-card border border-gov-border rounded-lg p-2 shadow-sm animate-float-delayed max-w-[100px]">
                    <div className="text-[7px] text-gov-text-secondary uppercase">{t('landing.hero.sysIntegration')}</div>
                    <div className="text-[9px] font-bold text-gov-green-primary mt-0.5">{t('landing.hero.fullyProcessed')}</div>
                  </div>
                </div>

                {/* Sub-label under operations illustration */}
                <div className="mt-4 pt-4 border-t border-gov-border w-full flex items-center justify-between text-[10px]">
                  <span className="text-gov-text-secondary">{t('landing.hero.complianceStatus')}</span>
                  <span className="font-bold text-gov-green-primary flex items-center gap-1">
                    <CheckCircle2 size={12} />
                    {t('landing.hero.govActive')}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Section: Why This Platform? (مزايا حوكمة الأداء الحكومي) */}
        <section id="why" className="py-12 max-w-6xl mx-auto px-4 border-b border-gov-border">
          <div className="text-center max-w-2xl mx-auto mb-8 flex flex-col gap-2">
            <span className="text-[9px] font-bold text-gov-purple-primary tracking-widest uppercase">{t('landing.why.kicker')}</span>
            <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">{t('landing.why.title')}</h3>
            <p className="text-gov-text-secondary text-[11px] leading-relaxed">
              {t('landing.why.desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-5 hover:shadow-md transition-all flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gov-purple-light dark:bg-gov-purple-light/20 flex items-center justify-center text-gov-purple-primary font-bold shrink-0">
                <Clock size={18} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold text-gov-text-primary">{t('landing.why.card1Title')}</h4>
                <p className="text-gov-text-secondary text-[10px] leading-relaxed">
                  {t('landing.why.card1Desc')}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-5 hover:shadow-md transition-all flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gov-green-light dark:bg-gov-green-light/20 flex items-center justify-center text-gov-green-primary font-bold shrink-0">
                <ShieldCheck size={18} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold text-gov-text-primary">{t('landing.why.card2Title')}</h4>
                <p className="text-gov-text-secondary text-[10px] leading-relaxed">
                  {t('landing.why.card2Desc')}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-gov-card border border-gov-border rounded-2xl p-5 hover:shadow-md transition-all flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gov-amber-light dark:bg-gov-amber-light/20 flex items-center justify-center text-gov-amber-primary font-bold shrink-0">
                <BarChart3 size={18} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-bold text-gov-text-primary">{t('landing.why.card3Title')}</h4>
                <p className="text-gov-text-secondary text-[10px] leading-relaxed">
                  {t('landing.why.card3Desc')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Module Timeline & Hover Showcase (وحدات المنظومة ومخطط التشغيل) */}
        <section id="modules" className="py-12 bg-white dark:bg-gov-card border-b border-gov-border">
          <div className="max-w-6xl mx-auto px-4">
            
            <div className="text-center max-w-2xl mx-auto mb-8 flex flex-col gap-2">
              <span className="text-[9px] font-bold text-gov-purple-primary tracking-widest uppercase">{t('landing.modules.kicker')}</span>
              <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">{t('landing.modules.title')}</h3>
              <p className="text-gov-text-secondary text-[11px] leading-relaxed">
                {t('landing.modules.desc')}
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
                    <span className="text-[9px] font-bold text-gov-purple-primary uppercase">{t('landing.modules.activeTitle')}</span>
                    <span className="text-[9px] text-gov-text-secondary font-bold">{t('landing.modules.techPreview')}</span>
                  </div>

                  <div>
                    <h4 className="text-sm font-black text-gov-text-primary">{modules[activeModuleIndex].title}</h4>
                    <p className="text-gov-text-secondary text-[10px] mt-2 leading-relaxed">
                      {modules[activeModuleIndex].description}
                    </p>
                  </div>

                  <div className="mt-2">
                    <h5 className="font-bold text-[9px] text-gov-text-primary mb-2">{t('landing.modules.featuresLabel')}</h5>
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
                  <span>{t('landing.modules.testStatus')}</span>
                  <span className="text-gov-green-primary font-bold">{t('landing.modules.testDone')}</span>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* Section: Platform Features Grid (المواصفات التقنية والأمنية) */}
        <section id="features" className="py-12 bg-white dark:bg-gov-card border-b border-gov-border">
          <div className="max-w-6xl mx-auto px-4">
            
            <div className="text-center max-w-2xl mx-auto mb-8 flex flex-col gap-2">
              <span className="text-[9px] font-bold text-gov-purple-primary tracking-widest uppercase">{t('landing.features.kicker')}</span>
              <h3 className="text-xl md:text-2xl font-black text-gov-text-primary">{t('landing.features.title')}</h3>
              <p className="text-gov-text-secondary text-[11px] leading-relaxed">
                {t('landing.features.desc')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              
              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-purple-light dark:bg-gov-purple-light/20 flex items-center justify-center text-gov-purple-primary font-bold">
                  <CheckSquare size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">{t('landing.features.f1Title')}</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  {t('landing.features.f1Desc')}
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-green-light dark:bg-gov-green-light/20 flex items-center justify-center text-gov-green-primary font-bold">
                  <Users size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">{t('landing.features.f2Title')}</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  {t('landing.features.f2Desc')}
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-amber-light dark:bg-gov-amber-light/20 flex items-center justify-center text-gov-amber-primary font-bold">
                  <Megaphone size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">{t('landing.features.f3Title')}</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  {t('landing.features.f3Desc')}
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-coral-light dark:bg-gov-coral-light/20 flex items-center justify-center text-gov-coral-primary font-bold">
                  <BarChart3 size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">{t('landing.features.f4Title')}</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  {t('landing.features.f4Desc')}
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-purple-light dark:bg-gov-purple-light/20 flex items-center justify-center text-gov-purple-primary font-bold">
                  <ShieldCheck size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">{t('landing.features.f5Title')}</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  {t('landing.features.f5Desc')}
                </p>
              </div>

              <div className="p-4 bg-gov-bg/30 border border-gov-border rounded-2xl flex flex-col gap-2">
                <div className="w-8 h-8 rounded-xl bg-gov-green-light dark:bg-gov-green-light/20 flex items-center justify-center text-gov-green-primary font-bold">
                  <Lock size={14} />
                </div>
                <h4 className="font-bold text-[10px] text-gov-text-primary">{t('landing.features.f6Title')}</h4>
                <p className="text-gov-text-secondary text-[9px] leading-relaxed">
                  {t('landing.features.f6Desc')}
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
            <span className="text-[10px] font-bold text-gov-text-primary">{t('landing.footer.copyright')}</span>
          </div>

          <div className="flex gap-4 text-[9px] font-bold text-gov-text-secondary">
            <span>{t('landing.footer.rights')}</span>
            <span>•</span>
            <a href="#modules" className="hover:underline">{t('landing.footer.previewSystems')}</a>
            <span>•</span>
            <a href="#why" className="hover:underline">{t('landing.footer.security')}</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
