'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Search, Filter, Plus, Calendar, AlertCircle, Play, CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function TaskListPage() {
  const { tasks, currentRole, currentUser, users, refreshData } = useApp();
  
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-green-light text-gov-green-primary">مكتملة</span>;
      case 'DELAYED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-coral-light text-gov-coral-primary">متأخرة</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-purple-light text-gov-purple-primary">قيد التنفيذ</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-border text-gov-text-secondary">لم تبدأ</span>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-coral-light text-gov-coral-primary">عاجل جداً</span>;
      case 'HIGH':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-amber-light text-gov-amber-primary">مرتفعة</span>;
      case 'LOW':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-bg text-gov-text-secondary border border-gov-border">منخفضة</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gov-purple-light text-gov-purple-primary">عادية</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Page Title & Actions */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div>
          <h2 className="text-xl font-bold text-gov-text-primary">جدول مهام القطاع والوظائف</h2>
          <p className="text-xs text-gov-text-secondary mt-1">تتبع وإسناد ومراقبة نسب الإنجاز الفردية للقسم</p>
        </div>

        {currentRole !== 'EMPLOYEE' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gov-purple-primary hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
          >
            <Plus size={16} />
            <span>إنشاء وتكليف مهمة جديدة</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-gov-card border border-gov-border rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full md:w-96 bg-white dark:bg-gov-card border border-gov-border rounded-xl px-3 py-2">
          <Search size={18} className="text-gov-text-secondary" />
          <input
            type="text"
            placeholder="البحث في عنوان المهمة أو تفاصيلها..."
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
              <option value="ALL">كل الحالات</option>
              <option value="NOT_STARTED">لم تبدأ</option>
              <option value="IN_PROGRESS">قيد التنفيذ</option>
              <option value="COMPLETED">مكتملة</option>
              <option value="DELAYED">متأخرة</option>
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
              <option value="ALL">كل الأولويات</option>
              <option value="URGENT">عاجل جداً</option>
              <option value="HIGH">مرتفعة</option>
              <option value="NORMAL">عادية</option>
              <option value="LOW">منخفضة</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Grid/List */}
      <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-16 text-xs text-gov-text-secondary flex flex-col items-center gap-3">
            <FileText size={40} className="text-gov-text-secondary/40" />
            <span>لا توجد مهام مطابقة لمعايير البحث الحالية.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-gov-border text-xs font-bold text-gov-text-secondary">
                  <th className="pb-3 w-1/3">المهمة</th>
                  <th className="pb-3">المكلف بها</th>
                  <th className="pb-3">الحالة</th>
                  <th className="pb-3">الأولوية</th>
                  <th className="pb-3">تاريخ الاستحقاق</th>
                  <th className="pb-3">التقدم</th>
                  <th className="pb-3 text-center">الإجراء</th>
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
                          <img src={task.assignedTo.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80'} className="w-6 h-6 rounded-full object-cover" />
                          <span>{task.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-gov-text-secondary italic">غير مكلف</span>
                      )}
                    </td>
                    <td className="py-4">{getStatusBadge(task.status)}</td>
                    <td className="py-4">{getPriorityBadge(task.priority)}</td>
                    <td className="py-4 text-xs text-gov-text-secondary font-medium">
                      {new Date(task.dueDate).toLocaleDateString('ar-SA')}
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
                        <span>التفاصيل</span>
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
            <h3 className="font-bold text-base text-gov-text-primary mb-4 pb-2 border-b border-gov-border">تكليف بمهمة جديدة</h3>
            
            <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-secondary">عنوان المهمة</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: إعداد التقارير الإدارية السنوية..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-secondary">وصف تفصيلي</label>
                <textarea
                  rows={3}
                  placeholder="وصف تفصيلي للأهداف وطريقة التنفيذ المرجوة..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-secondary">الأولوية</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary font-semibold"
                  >
                    <option value="NORMAL">عادية</option>
                    <option value="LOW">منخفضة</option>
                    <option value="HIGH">مرتفعة</option>
                    <option value="URGENT">عاجل جداً</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-secondary">تاريخ الاستحقاق</label>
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
                <label className="text-xs font-bold text-gov-text-secondary">إسناد الموظف</label>
                <select
                  required
                  value={newAssignedId}
                  onChange={(e) => setNewAssignedId(e.target.value)}
                  className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary font-semibold"
                >
                  <option value="">اختر موظف من الفريق...</option>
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
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gov-purple-primary text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'جاري الحفظ...' : 'حفظ وإسناد'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
