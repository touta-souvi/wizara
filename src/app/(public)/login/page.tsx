'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Shield, Key, User, AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const { login, users } = useApp();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const success = await login(username, password);
      if (success) {
        router.push('/dashboard');
      } else {
        setError('اسم المستخدم أو كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.');
      }
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء الاتصال بالخادم. يرجى المحاولة لاحقاً.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to quickly fill-in credentials for demo convenience
  const quickFill = (userType: 'MINISTER' | 'SUPERVISOR' | 'EMPLOYEE') => {
    setError(null);
    if (userType === 'MINISTER') {
      setUsername('minister');
      setPassword('123456');
    } else if (userType === 'SUPERVISOR') {
      setUsername('supervisor_a');
      setPassword('123456');
    } else if (userType === 'EMPLOYEE') {
      setUsername('employee_1');
      setPassword('123456');
    }
  };

  return (
    <div className="min-h-screen bg-gov-bg flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      {/* Decorative Orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gov-purple-primary/5 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gov-green-primary/5 rounded-full blur-3xl -z-10"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center flex flex-col gap-4">
        {/* Header/Back Link */}
        <div className="self-start mb-2">
          <Link
            href="/"
            className="text-xs font-bold text-gov-purple-primary hover:underline flex items-center gap-1"
          >
            <span>← العودة للصفحة الرئيسية</span>
          </Link>
        </div>

        {/* Brand Logo */}
        <div className="mx-auto w-16 h-16 rounded-3xl bg-gov-purple-primary flex items-center justify-center shadow-lg shadow-gov-purple-primary/20">
          <Shield className="text-white" size={32} />
        </div>

        <div>
          <h2 className="text-2xl font-black text-gov-text-primary">وزارة التخطيط والتنمية البشرية</h2>
          <p className="mt-1.5 text-xs text-gov-text-secondary font-medium">نظام إدارة المهام والموارد البشرية - بوابة الدخول الموحدة</p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gov-card border border-gov-border py-8 px-6 shadow-xl rounded-3xl sm:px-10 flex flex-col gap-6">
          
          {error && (
            <div className="p-4 bg-gov-coral-light border border-gov-coral-primary/20 rounded-2xl flex gap-3 text-gov-coral-primary">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <div className="text-xs font-semibold leading-relaxed">{error}</div>
            </div>
          )}

          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            {/* Username Input */}
            <div className="flex flex-col gap-2">
              <label htmlFor="username" className="text-xs font-bold text-gov-text-primary">
                اسم المستخدم
              </label>
              <div className="relative rounded-2xl">
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gov-text-secondary">
                  <User size={16} />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  placeholder="أدخل اسم المستخدم (مثال: minister)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pr-11 pl-4 py-3.5 border border-gov-border rounded-2xl bg-gov-bg text-gov-text-primary text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gov-purple-primary/40 focus:border-gov-purple-primary transition-all placeholder:text-gov-text-secondary/50"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs font-bold text-gov-text-primary">
                  كلمة المرور
                </label>
              </div>
              <div className="relative rounded-2xl">
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gov-text-secondary">
                  <Key size={16} />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="أدخل كلمة المرور"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pr-11 pl-12 py-3.5 border border-gov-border rounded-2xl bg-gov-bg text-gov-text-primary text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gov-purple-primary/40 focus:border-gov-purple-primary transition-all placeholder:text-gov-text-secondary/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 left-0 pl-4 flex items-center text-gov-text-secondary hover:text-gov-text-primary transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-gov-purple-primary hover:bg-gov-purple-primary/95 text-white font-bold text-xs py-4 rounded-2xl shadow-lg shadow-gov-purple-primary/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>جاري التحقق من البيانات...</span>
                </>
              ) : (
                <span>الدخول للنظام</span>
              )}
            </button>
          </form>

          {/* Quick Login Section for demo */}
          <div className="mt-4 pt-6 border-t border-gov-border flex flex-col gap-4">
            <h4 className="text-[11px] font-bold text-gov-text-secondary text-center">
              بوابة الدخول السريع لأغراض التقييم والمعاينة
            </h4>
            
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => quickFill('MINISTER')}
                className="p-3 bg-gov-purple-light dark:bg-gov-purple-light/20 hover:opacity-90 rounded-2xl text-center border border-gov-purple-primary/10 transition-all cursor-pointer"
              >
                <div className="text-[10px] font-extrabold text-gov-purple-primary">حساب الوزير</div>
                <div className="text-[8px] text-gov-text-secondary mt-0.5">كامل الصلاحيات</div>
              </button>

              <button
                type="button"
                onClick={() => quickFill('SUPERVISOR')}
                className="p-3 bg-gov-green-light dark:bg-gov-green-light/20 hover:opacity-90 rounded-2xl text-center border border-gov-green-primary/10 transition-all cursor-pointer"
              >
                <div className="text-[10px] font-extrabold text-gov-green-primary">حساب المشرف</div>
                <div className="text-[8px] text-gov-text-secondary mt-0.5">إدارة فريق العمل</div>
              </button>

              <button
                type="button"
                onClick={() => quickFill('EMPLOYEE')}
                className="p-3 bg-gov-amber-light dark:bg-gov-amber-light/20 hover:opacity-90 rounded-2xl text-center border border-gov-amber-primary/10 transition-all cursor-pointer"
              >
                <div className="text-[10px] font-extrabold text-gov-amber-primary">حساب الموظف</div>
                <div className="text-[8px] text-gov-text-secondary mt-0.5">المهام والحضور</div>
              </button>
            </div>
            
            <p className="text-[10px] text-gov-text-secondary text-center italic">
              * كلمة المرور الموحدة للحسابات التجريبية هي: <strong className="font-bold text-gov-text-primary">123456</strong>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
