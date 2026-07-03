'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { GitCommit, Shield, Users, User, ArrowDown, ChevronRight, ChevronLeft } from 'lucide-react';

export default function OrgChartPage() {
  const router = useRouter();
  const { users, currentRole } = useApp();
  const { t } = useTranslation();

  // Garde : les employés n'accèdent pas à l'organigramme
  useEffect(() => {
    if (currentRole === 'EMPLOYEE') router.push('/');
  }, [currentRole]);

  const minister = users.find(u => u.role === 'MINISTER');
  const supervisors = users.filter(u => u.role === 'SUPERVISOR');

  const getEmployeesForSupervisor = (supervisorId: string) => {
    return users.filter(u => u.role === 'EMPLOYEE' && u.supervisorId === supervisorId);
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">{t('org.title')}</h2>
          <p className="text-xs text-gov-text-secondary mt-1">{t('org.subtitle')}</p>
        </div>
      </div>

      {/* Visual Tree Chart */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center overflow-x-auto min-w-[800px]">
        
        {/* 1. MINISTER NODE */}
        {minister && (
          <div className="flex flex-col items-center">
            <div className="bg-white dark:bg-gov-card border-2 border-gov-coral-primary rounded-2xl p-4 w-72 shadow-md flex items-center gap-3 relative transition-all duration-200 hover:scale-[1.02]">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-gov-coral-light border border-gov-coral-primary/30 flex-shrink-0 flex items-center justify-center">
                {minister.avatarUrl ? <img src={minister.avatarUrl} className="w-full h-full object-cover" /> : <span className="text-base font-extrabold text-gov-coral-primary">{minister.name.charAt(0)}</span>}
              </div>
              <div className="overflow-hidden">
                <span className="text-[9px] font-bold bg-gov-coral-light text-gov-coral-primary px-2 py-0.5 rounded-full uppercase border border-gov-coral-primary/20">
                  {t('org.topLeadership')}
                </span>
                <h4 className="text-xs font-bold text-gov-text-primary mt-1.5 truncate">{minister.name}</h4>
                <p className="text-[10px] text-gov-text-secondary truncate mt-0.5">{minister.position}</p>
              </div>
            </div>
            
            {/* Connector Down */}
            <div className="h-10 w-0.5 bg-gov-border relative">
              <ArrowDown size={14} className="absolute bottom-0 -left-[6px] text-gov-border" />
            </div>
          </div>
        )}

        {/* Horizontal Splitter line connecting supervisors */}
        <div className="w-full flex items-center justify-center">
          <div className="w-[480px] h-0.5 bg-gov-border relative"></div>
        </div>

        {/* Vertical connectors down to Supervisors */}
        <div className="w-[480px] flex justify-between">
          <div className="h-6 w-0.5 bg-gov-border"></div>
          <div className="h-6 w-0.5 bg-gov-border"></div>
        </div>

        {/* 2. SUPERVISORS ROW */}
        <div className="flex gap-16 justify-center items-start mt-2">
          {supervisors.map((supervisor) => {
            const employees = getEmployeesForSupervisor(supervisor.id);
            return (
              <div key={supervisor.id} className="flex flex-col items-center">
                {/* Supervisor Node Card */}
                <div className="bg-white dark:bg-gov-card border-2 border-gov-purple-primary rounded-2xl p-4 w-72 shadow-md flex items-center gap-3 relative transition-all duration-200 hover:scale-[1.02]">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gov-purple-light border border-gov-purple-primary/30 flex-shrink-0 flex items-center justify-center">
                    {supervisor.avatarUrl ? <img src={supervisor.avatarUrl} className="w-full h-full object-cover" /> : <span className="text-base font-extrabold text-gov-purple-primary">{supervisor.name.charAt(0)}</span>}
                  </div>
                  <div className="overflow-hidden">
                    <span className="text-[9px] font-bold bg-gov-purple-light text-gov-purple-primary px-2 py-0.5 rounded-full uppercase border border-gov-purple-primary/20">
                      {supervisor.departmentName}
                    </span>
                    <h4 className="text-xs font-bold text-gov-text-primary mt-1.5 truncate">{supervisor.name}</h4>
                    <p className="text-[10px] text-gov-text-secondary truncate mt-0.5">{supervisor.position}</p>
                  </div>
                </div>

                {/* Connector Down */}
                {employees.length > 0 && (
                  <div className="h-10 w-0.5 bg-gov-border relative">
                    <ArrowDown size={14} className="absolute bottom-0 -left-[6px] text-gov-border" />
                  </div>
                )}

                {/* Horizontal line for employees of this department */}
                {employees.length > 0 && (
                  <div className="w-[180px] flex items-center justify-center">
                    <div className="w-full h-0.5 bg-gov-border"></div>
                  </div>
                )}
                {employees.length > 0 && (
                  <div className="w-[180px] flex justify-between">
                    <div className="h-6 w-0.5 bg-gov-border"></div>
                    <div className="h-6 w-0.5 bg-gov-border"></div>
                  </div>
                )}

                {/* 3. EMPLOYEES ROW */}
                <div className="flex gap-4 mt-2">
                  {employees.map((emp) => (
                    <div key={emp.id} className="bg-white dark:bg-gov-card border border-gov-border rounded-xl p-3 w-40 shadow-sm flex flex-col items-center text-center transition-all duration-200 hover:scale-[1.03]">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-gov-green-light border border-gov-green-primary/20 flex items-center justify-center">
                        {emp.avatarUrl ? <img src={emp.avatarUrl} className="w-full h-full object-cover" /> : <span className="text-sm font-extrabold text-gov-green-primary">{emp.name.charAt(0)}</span>}
                      </div>
                      <h4 className="text-[10px] font-bold text-gov-text-primary mt-2 truncate w-full">{emp.name}</h4>
                      <p className="text-[8px] text-gov-text-secondary truncate w-full mt-0.5">{emp.position}</p>
                    </div>
                  ))}
                </div>

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
