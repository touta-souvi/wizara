'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  MessageSquare, 
  Paperclip, 
  Clock, 
  CheckCircle2, 
  Send,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

interface TaskDetail {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  startDate: string;
  dueDate: string;
  progress: number;
  assignedTo: { name: string; avatarUrl: string; position: string } | null;
  supervisor: { name: string; avatarUrl: string; position: string } | null;
  comments: Array<{
    id: string;
    content: string;
    createdAt: string;
    user: { name: string; avatarUrl: string; position: string };
  }>;
}

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { currentUser, currentRole, refreshData } = useApp();
  
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  
  // Progress & status edit states
  const [editProgress, setEditProgress] = useState(0);
  const [editStatus, setEditStatus] = useState('');
  const [savingProgress, setSavingProgress] = useState(false);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/tasks/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setTask(data);
        setEditProgress(data.progress);
        setEditStatus(data.status);
      } else {
        router.push('/tasks/list');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) {
      fetchTaskDetails();
    }
  }, [params.id]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser || !task) return;

    try {
      setCommentSubmitting(true);
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newComment,
          userId: currentUser.id,
        }),
      });

      if (res.ok) {
        setNewComment('');
        await fetchTaskDetails();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleUpdateProgress = async () => {
    if (!task || !currentUser) return;

    try {
      setSavingProgress(true);
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          progress: editProgress,
          requesterId: currentUser.id,
        }),
      });

      if (res.ok) {
        await fetchTaskDetails();
        await refreshData();
        alert('تم تحديث حالة المهمة بنجاح!');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingProgress(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-xs text-gov-text-secondary">
        جاري تحميل تفاصيل المهمة...
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-12 text-xs text-gov-text-secondary">
        لم يتم العثور على المهمة المطلوبة.
      </div>
    );
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'مكتملة';
      case 'DELAYED': return 'متأخرة';
      case 'IN_PROGRESS': return 'قيد التنفيذ';
      default: return 'لم تبدأ';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'عاجل جداً';
      case 'HIGH': return 'أولوية مرتفعة';
      case 'LOW': return 'أولوية منخفضة';
      default: return 'أولوية عادية';
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header & Back Link */}
      <div className="flex items-center justify-between pb-4 border-b border-gov-border">
        <div className="flex items-center gap-3">
          <Link href="/tasks/list" className="w-10 h-10 rounded-xl bg-gov-card border border-gov-border hover:bg-gov-border/30 flex items-center justify-center text-gov-text-primary transition-all duration-200">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h2 className="text-lg font-bold text-gov-text-primary">{task.title}</h2>
            <p className="text-xs text-gov-text-secondary mt-0.5">تفاصيل التكليف ومسار التقدم الزمني للمهمة</p>
          </div>
        </div>

        <span className={`text-xs px-3 py-1 rounded-full font-bold bg-gov-purple-light text-gov-purple-primary border border-gov-purple-primary/10`}>
          رمز المهمة: #{task.id.slice(0, 8)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left main columns - Info and Comments */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Main Description */}
          <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm text-gov-text-primary">مضمون التكليف والأهداف</h3>
            <p className="text-xs text-gov-text-primary leading-relaxed whitespace-pre-line bg-white dark:bg-gov-card/30 border border-gov-border p-4 rounded-2xl">
              {task.description || 'لا يوجد وصف تفصيلي متوفر لهذه المهمة.'}
            </p>

            {/* Attachments Section */}
            <div className="flex flex-col gap-2 mt-2">
              <h4 className="font-bold text-xs text-gov-text-secondary flex items-center gap-1.5">
                <Paperclip size={14} />
                الوثائق والمستندات المرفقة
              </h4>
              <div className="grid grid-cols-2 gap-3 mt-1">
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex items-center justify-between text-xs text-gov-text-primary">
                  <span className="font-semibold truncate">دليل_الأنظمة_والسياسات.pdf</span>
                  <span className="text-[10px] text-gov-text-secondary">4.2 MB</span>
                </div>
                <div className="p-3 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex items-center justify-between text-xs text-gov-text-primary">
                  <span className="font-semibold truncate">المواصفات_الفنية_للخوادم.xlsx</span>
                  <span className="text-[10px] text-gov-text-secondary">1.8 MB</span>
                </div>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm text-gov-text-primary flex items-center gap-2">
              <MessageSquare size={16} className="text-gov-purple-primary" />
              التعليقات والتحديثات اليومية ({task.comments.length})
            </h3>

            {/* Comments List */}
            <div className="flex flex-col gap-4">
              {task.comments.length === 0 ? (
                <div className="text-center py-8 text-xs text-gov-text-secondary">
                  لا توجد تعليقات بعد. اكتب أول تحديث للمهمة بالأسفل!
                </div>
              ) : (
                task.comments.map((comment) => (
                  <div key={comment.id} className="p-4 bg-white dark:bg-gov-card/30 border border-gov-border rounded-2xl flex gap-3">
                    <img
                      src={comment.user.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80'}
                      alt={comment.user.name}
                      className="w-8 h-8 rounded-full object-cover mt-0.5 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gov-text-primary">{comment.user.name}</span>
                        <span className="text-[9px] text-gov-text-secondary">
                          {new Date(comment.createdAt).toLocaleString('ar-SA')}
                        </span>
                      </div>
                      <p className="text-[11px] text-gov-text-secondary mt-0.5">{comment.user.position}</p>
                      <p className="text-xs text-gov-text-primary mt-2 leading-relaxed">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* New Comment Box */}
            <form onSubmit={handlePostComment} className="flex gap-3 pt-4 border-t border-gov-border mt-2">
              <input
                type="text"
                required
                placeholder="اكتب تعليقاً أو استفساراً أو سجل تحديثاً للمهمة..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1 bg-white dark:bg-gov-card/30 border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary outline-none focus:border-gov-purple-primary"
              />
              <button
                type="submit"
                disabled={commentSubmitting}
                className="bg-gov-purple-primary text-white p-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center cursor-pointer"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* Right Sidebar Column - Meta Info & Updates Form */}
        <div className="flex flex-col gap-8">
          
          {/* Action: Update progress (only for Assigned Employee or Supervisors) */}
          <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm text-gov-text-primary">لوحة تحديث حالة الإنجاز</h3>
            
            <div className="flex flex-col gap-4 bg-white dark:bg-gov-card/30 border border-gov-border p-4 rounded-2xl">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-secondary">الحالة الحالية</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="bg-gov-bg border border-gov-border rounded-xl px-3 py-2 text-xs text-gov-text-primary font-semibold outline-none"
                >
                  <option value="NOT_STARTED">لم تبدأ</option>
                  <option value="IN_PROGRESS">قيد التنفيذ</option>
                  <option value="COMPLETED">مكتملة</option>
                  <option value="DELAYED">متأخرة</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-gov-text-secondary">
                  <span>نسبة التقدم</span>
                  <span className="text-gov-purple-primary font-bold">% {editProgress}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={editProgress}
                  onChange={(e) => setEditProgress(parseInt(e.target.value))}
                  className="w-full accent-gov-purple-primary cursor-pointer"
                />
              </div>

              <button
                onClick={handleUpdateProgress}
                disabled={savingProgress}
                className="w-full bg-gov-purple-primary hover:opacity-95 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
              >
                {savingProgress ? 'جاري الحفظ...' : 'حفظ التحديثات'}
              </button>
            </div>
          </div>

          {/* Meta Details Widget */}
          <div className="bg-gov-card border border-gov-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm text-gov-text-primary">معلومات التكليف الأساسية</h3>
            
            <div className="flex flex-col gap-3.5 divide-y divide-gov-border">
              
              <div className="flex justify-between items-center text-xs py-1">
                <span className="font-semibold text-gov-text-secondary flex items-center gap-1.5">
                  <User size={14} />
                  الموظف المكلف
                </span>
                <span className="font-bold text-gov-text-primary">{task.assignedTo?.name || 'غير مسند'}</span>
              </div>

              <div className="flex justify-between items-center text-xs pt-3">
                <span className="font-semibold text-gov-text-secondary flex items-center gap-1.5">
                  <User size={14} />
                  المشرف المتابع
                </span>
                <span className="font-bold text-gov-text-primary">{task.supervisor?.name || 'الوزارة'}</span>
              </div>

              <div className="flex justify-between items-center text-xs pt-3">
                <span className="font-semibold text-gov-text-secondary flex items-center gap-1.5">
                  <Calendar size={14} />
                  تاريخ البدء
                </span>
                <span className="font-bold text-gov-text-primary">
                  {new Date(task.startDate).toLocaleDateString('ar-SA')}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs pt-3">
                <span className="font-semibold text-gov-text-secondary flex items-center gap-1.5">
                  <Calendar size={14} />
                  الموعد النهائي
                </span>
                <span className="font-bold text-gov-coral-primary">
                  {new Date(task.dueDate).toLocaleDateString('ar-SA')}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs pt-3">
                <span className="font-semibold text-gov-text-secondary flex items-center gap-1.5">
                  <Clock size={14} />
                  الأولوية
                </span>
                <span className="font-bold text-gov-text-primary bg-gov-purple-light/50 px-2 py-0.5 rounded-full">
                  {getPriorityLabel(task.priority)}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
