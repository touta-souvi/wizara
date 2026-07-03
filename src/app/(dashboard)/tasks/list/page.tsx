'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/i18n';
import { Search, Filter, Plus, Calendar, AlertCircle, Play, CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function TaskListPage() {
  const { tasks, currentRole, currentUser, users, language, refreshData } = useApp();
  const { t } = useTranslation();
  const locale = language === 'ar' ? 'ar-SA' : 'fr-FR';
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  
  // Create task modal/form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState('NORMAL');
  const [newAssignedId, setNewAssignedId] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter users that this supervisor can assign to
  const assignableUsers = users.filter(user => {
    if (currentRole === 'MINISTER') return user.role !== 'MINISTER';
    if (currentRole === 'SUPERVISOR') return user.supervisorId === currentUser?.id;
    return false;
  });

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDueDate || !currentUser) return;
    
    try {
      setIsSubmitting(true);
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          priority: newPriority,
          assignedId: newAssignedId || null,
          supervisorId: currentRole === 'SUPERVISOR' ? currentUser.id : (users.find(u => u.id === newAssignedId)?.supervisorId || currentUser.id),
          dueDate: newDueDate,
          requesterId: currentUser.id,
        }),
      });

      if (res.ok) {
        setNewTitle('');
        setNewDesc('');
        setNewPriority('NORMAL');
        setNewAssignedId('');
        setNewDueDate('');
        setShowCreateModal(false);
        await refreshData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusColor: Record<string, string> = {
    COMPLETED: 'bg-gov-green-light text-gov-green-primary',
    DELAYED: 'bg-gov-coral-light text-gov-coral-primary',
    IN_PROGRESS: 'bg-gov-purple-light text-gov-purple-primary',
    NOT_STARTED: 'bg-gov-border text-gov-text-secondary',
  };
  const getStatusBadge = (status: string) => (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusColor[status] || statusColor.NOT_STARTED}`}>
      {t('status.' + status)}
    </span>
  );

  const priorityColor: Record<string, string> = {
    URGENT: 'bg-gov-coral-light text-gov-coral-primary',
    HIGH: 'bg-gov-amber-light text-gov-amber-primary',
    LOW: 'bg-gov-bg text-gov-text-secondary border border-gov-border',
    NORMAL: 'bg-gov-purple-light text-gov-purple-primary',
  };
  const getPriorityBadge = (priority: string) => (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${priorityColor[priority] || priorityColor.NORMAL}`}>
      {t('priority.' + priority)}
    </span>
  );

  return (
    <div className="flex flex-col gap-6">
      
      {/* Page Title & Actions */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">{t('tasks.pageTitle')}</h2>
          <p className="text-xs text-gov-text-secondary mt-1">{t('tasks.pageSubtitle')}</p>
        </div>

        {currentRole !== 'EMPLOYEE' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gov-purple-primary hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
          >
            <Plus size={16} />
            <span>{t('tasks.createBtn')}</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full md:w-96 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2">
          <Search size={18} className="text-gov-text-secondary" />
          <input
            type="text"
            placeholder={t('tasks.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs text-gov-text-primary outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          {/* Status filter */}
          <div className="flex items-center gap-2 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2">
            <Filter size={14} className="text-gov-text-secondary" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-semibold text-gov-text-primary outline-none"
            >
              <option value="ALL">{t('tasks.allStatuses')}</option>
              <option value="NOT_STARTED">{t('status.NOT_STARTED')}</option>
              <option value="IN_PROGRESS">{t('status.IN_PROGRESS')}</option>
              <option value="COMPLETED">{t('status.COMPLETED')}</option>
              <option value="DELAYED">{t('status.DELAYED')}</option>
            </select>
          </div>

          {/* Priority filter */}
          <div className="flex items-center gap-2 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2">
            <Filter size={14} className="text-gov-text-secondary" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs font-semibold text-gov-text-primary outline-none"
            >
              <option value="ALL">{t('tasks.allPriorities')}</option>
              <option value="URGENT">{t('priority.URGENT')}</option>
              <option value="HIGH">{t('priority.HIGH')}</option>
              <option value="NORMAL">{t('priority.NORMAL')}</option>
              <option value="LOW">{t('priority.LOW')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Grid/List */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-16 text-xs text-gov-text-secondary flex flex-col items-center gap-3">
            <FileText size={40} className="text-gov-text-secondary/40" />
            <span>{t('tasks.noMatch')}</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-gov-border text-xs font-bold text-gov-text-secondary">
                  <th className="pb-3 w-1/3">{t('tasks.colTask')}</th>
                  <th className="pb-3">{t('tasks.colAssignee')}</th>
                  <th className="pb-3">{t('tasks.colStatus')}</th>
                  <th className="pb-3">{t('tasks.colPriority')}</th>
                  <th className="pb-3">{t('tasks.colDueDate')}</th>
                  <th className="pb-3">{t('tasks.colProgress')}</th>
                  <th className="pb-3 text-center">{t('tasks.colAction')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gov-border">
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-white/40 dark:hover:bg-gov-card/30 transition-all duration-150">
                    <td className="py-4 pl-4">
                      <div className="text-xs font-bold text-gov-text-primary">{task.title}</div>
                      <div className="text-[10px] text-gov-text-secondary truncate max-w-sm mt-1">{task.description}</div>
                    </td>
                    <td className="py-4 text-xs font-medium text-gov-text-primary">
                      {task.assignedTo ? (
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-gov-purple-light text-gov-purple-primary text-[10px] font-extrabold flex items-center justify-center flex-shrink-0">{task.assignedTo.name.charAt(0)}</span>
                          <span>{task.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-gov-text-secondary italic">{t('tasks.unassigned')}</span>
                      )}
                    </td>
                    <td className="py-4">{getStatusBadge(task.status)}</td>
                    <td className="py-4">{getPriorityBadge(task.priority)}</td>
                    <td className="py-4 text-xs text-gov-text-secondary font-medium">
                      {new Date(task.dueDate).toLocaleDateString(locale)}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gov-border h-1.5 rounded-full overflow-hidden">
                          <div className="bg-gov-purple-primary h-full" style={{ width: `${task.progress}%` }}></div>
                        </div>
                        <span className="text-[10px] text-gov-text-primary font-bold">% {task.progress}</span>
                      </div>
                    </td>
                    <td className="py-4 text-center">
                      <Link
                        href={`/tasks/${task.id}`}
                        className="text-xs text-gov-purple-primary font-bold hover:underline flex items-center justify-center gap-1"
                      >
                        <span>{t('tasks.details')}</span>
                        <ArrowRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE TASK MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gov-card border border-gov-border rounded-3xl p-6 w-[500px] shadow-2xl max-w-full mx-4">
            <h3 className="font-bold text-base text-gov-text-primary mb-4 pb-2 border-b border-gov-border">{t('tasks.createModalTitle')}</h3>
            
            <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-secondary">{t('tasks.fieldTitle')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('tasks.titlePlaceholder')}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-secondary">{t('tasks.fieldDesc')}</label>
                <textarea
                  rows={3}
                  placeholder={t('tasks.descPlaceholder')}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-secondary">{t('tasks.fieldPriority')}</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary font-semibold"
                  >
                    <option value="NORMAL">{t('priority.NORMAL')}</option>
                    <option value="LOW">{t('priority.LOW')}</option>
                    <option value="HIGH">{t('priority.HIGH')}</option>
                    <option value="URGENT">{t('priority.URGENT')}</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-secondary">{t('tasks.fieldDueDate')}</label>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-secondary">{t('tasks.fieldAssign')}</label>
                <select
                  required
                  value={newAssignedId}
                  onChange={(e) => setNewAssignedId(e.target.value)}
                  className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary font-semibold"
                >
                  <option value="">{t('tasks.chooseEmployee')}</option>
                  {assignableUsers.map(user => (
                    <option key={user.id} value={user.id}>{user.name} ({user.position})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gov-border">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="bg-gov-bg border border-gov-border text-gov-text-primary text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-gov-border/30 cursor-pointer"
                >
                  {t('tasks.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gov-purple-primary text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? t('tasks.saving') : t('tasks.saveAssign')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
