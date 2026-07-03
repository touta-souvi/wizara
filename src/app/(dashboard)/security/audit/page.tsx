'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { ShieldAlert, Search, Filter, Calendar, ShieldCheck, AlertCircle } from 'lucide-react';

export default function AuditLogPage() {
  const router = useRouter();
  const { currentRole, auditLogs, language } = useApp();
  const { t } = useTranslation();
  const locale = language === 'ar' ? 'ar-SA' : 'fr-FR';

  // Guard: Minister only
  useEffect(() => {
    if (currentRole !== 'MINISTER') {
      router.push('/');
    }
  }, [currentRole]);

  const [userQuery, setUserQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [logsList, setLogsList] = useState(auditLogs);
  const [loading, setLoading] = useState(false);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const url = `/api/audit-logs?role=MINISTER&userQuery=${encodeURIComponent(userQuery)}&moduleQuery=${moduleFilter}`;
      const res = await fetch(url);
      if (res.ok) {
        setLogsList(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [userQuery, moduleFilter, auditLogs]);

  const getStatusBadge = (status: string) => {
    if (status === 'Success' || status === 'SUCCESS') {
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gov-green-light text-gov-green-primary">{t('audit.success')}</span>;
    }
    return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gov-coral-light text-gov-coral-primary animate-pulse">{t('audit.failed')}</span>;
  };

  const getModuleColor = (mod: string) => {
    switch (mod) {
      case 'Security': return 'text-gov-coral-primary';
      case 'Tasks': return 'text-gov-purple-primary';
      case 'HR': return 'text-gov-green-primary';
      default: return 'text-gov-amber-primary';
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary flex items-center gap-2">
            <ShieldAlert size={22} className="text-gov-coral-primary" />
            {t('audit.title')}
          </h2>
          <p className="text-xs text-gov-text-secondary mt-1">{t('audit.subtitle')}</p>
        </div>
      </div>

      {/* Security alert center (réel : nombre de tentatives de connexion échouées) */}
      {logsList.filter((l) => l.status === 'Failed').length > 0 && (
        <div className="bg-gov-coral-light/20 border border-gov-coral-primary/20 rounded-3xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-gov-coral-primary mt-0.5 flex-shrink-0" size={20} />
            <div>
              <h4 className="text-xs font-bold text-gov-coral-primary">{t('audit.alertsTitle')}</h4>
              <p className="text-[10px] text-gov-text-secondary mt-0.5">
                {t('audit.alertPrefix')} {logsList.filter((l) => l.status === 'Failed').length} {t('audit.alertSuffix')}
              </p>
            </div>
          </div>
          <span className="text-[10px] bg-gov-coral-primary text-white font-bold px-3 py-1.5 rounded-full">
            {t('audit.alertActive')}
          </span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full md:w-96 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2">
          <Search size={18} className="text-gov-text-secondary" />
          <input
            type="text"
            placeholder={t('audit.searchPlaceholder')}
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            className="w-full text-xs text-gov-text-primary outline-none"
          />
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2 w-full md:w-auto">
          <Filter size={14} className="text-gov-text-secondary" />
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="text-xs font-semibold text-gov-text-primary outline-none w-full md:w-auto"
          >
            <option value="ALL">{t('audit.allModules')}</option>
            <option value="Security">{t('audit.modSecurity')}</option>
            <option value="Tasks">{t('audit.modTasks')}</option>
            <option value="HR">{t('audit.modHR')}</option>
            <option value="Announcements">{t('audit.modAnnouncements')}</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="border-b border-gov-border text-gov-text-secondary font-bold">
                <th className="pb-3">{t('audit.colTime')}</th>
                <th className="pb-3">{t('audit.colUser')}</th>
                <th className="pb-3">{t('audit.colRole')}</th>
                <th className="pb-3">{t('audit.colAction')}</th>
                <th className="pb-3">{t('audit.colModule')}</th>
                <th className="pb-3">{t('audit.colIp')}</th>
                <th className="pb-3">{t('audit.colStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gov-border">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gov-text-secondary">
                    {t('audit.loading')}
                  </td>
                </tr>
              ) : logsList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gov-text-secondary">
                    {t('audit.noLogs')}
                  </td>
                </tr>
              ) : (
                logsList.map((log) => (
                  <tr key={log.id} className="hover:bg-white/40 dark:hover:bg-gov-card/30 transition-all">
                    <td className="py-3 text-gov-text-secondary font-medium">
                      {new Date(log.timestamp).toLocaleString(locale)}
                    </td>
                    <td className="py-3 text-gov-text-primary font-bold">{log.username || t('audit.unknownUser')}</td>
                    <td className="py-3 text-gov-text-secondary font-semibold">{log.role || '—'}</td>
                    <td className="py-3 text-gov-text-primary font-bold">{log.action}</td>
                    <td className="py-3">
                      <span className={`font-bold ${getModuleColor(log.module)}`}>{log.module}</span>
                    </td>
                    <td className="py-3 text-gov-text-secondary font-semibold font-mono">{log.ipAddress}</td>
                    <td className="py-3">{getStatusBadge(log.status)}</td>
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
