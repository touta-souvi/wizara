'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  username: string;
  role: 'MINISTER' | 'SUPERVISOR' | 'EMPLOYEE';
  departmentId: string | null;
  departmentName: string | null;
  position: string | null;
  supervisorId: string | null;
  hiringDate: string;
  avatarUrl: string | null;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'DELAYED';
  priority: 'URGENT' | 'HIGH' | 'NORMAL' | 'LOW';
  assignedId: string | null;
  assignedTo: User | null;
  supervisorId: string | null;
  supervisor: User | null;
  startDate: string;
  dueDate: string;
  progress: number;
}

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  userId: string;
  user: User;
  createdAt: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employee: User;
  startDate: string;
  endDate: string;
  leaveType: 'ANNUAL' | 'MEDICAL' | 'EXCEPTIONAL';
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason: string | null;
  supervisorId: string | null;
  supervisor: User | null;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'OFFICIAL_DECISION' | 'INSTITUTIONAL_NEWS' | 'URGENT_ALERT' | 'GENERAL_INFO';
  authorId: string;
  author: User;
  departmentId: string | null;
  targetAudience: 'ALL' | 'SUPERVISORS' | 'DEPARTMENT';
  createdAt: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employee?: User;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
  lateMinutes: number;
}

export interface Evaluation {
  id: string;
  employeeId: string;
  employee: User;
  supervisorId: string;
  supervisor: User;
  date: string;
  punctuality: number;
  workQuality: number;
  productivity: number;
  teamwork: number;
  score: number;
  supervisorComments: string | null;
  employeeResponse: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string | null;
  username: string | null;
  role: string | null;
  action: string;
  module: string;
  ipAddress: string;
  status: 'Success' | 'Failed';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'task' | 'leave' | 'announcement' | 'security' | 'alert';
  time: string;
  read: boolean;
}

interface AppContextType {
  currentUser: User | null;
  currentRole: 'MINISTER' | 'SUPERVISOR' | 'EMPLOYEE';
  isAuthenticated: boolean;
  users: User[];
  tasks: Task[];
  leaves: LeaveRequest[];
  announcements: Announcement[];
  attendance: Attendance[];
  evaluations: Evaluation[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  theme: 'light' | 'dark';
  isLoading: boolean;
  
  // Actions
  login: (username: string, passwordString: string) => Promise<boolean>;
  logout: () => void;
  switchUser: (userId: string) => Promise<void>;
  addNotification: (title: string, message: string, type: NotificationItem['type']) => void;
  markNotificationsAsRead: () => void;
  toggleTheme: () => void;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentRole, setCurrentRole] = useState<'MINISTER' | 'SUPERVISOR' | 'EMPLOYEE'>('MINISTER');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Hardcoded initial realistic notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n1',
      title: 'مهمة عاجلة متأخرة',
      message: 'المهمة "تحديث خوادم الوزارة الرئيسية" تجاوزت تاريخ الاستحقاق المحدد.',
      type: 'alert',
      time: 'منذ ساعتين',
      read: false,
    },
    {
      id: 'n2',
      title: 'طلب إجازة جديد',
      message: 'قدمت زينب الحسيني طلب إجازة مرضية بانتظار المراجعة.',
      type: 'leave',
      time: 'منذ 3 ساعات',
      read: false,
    },
    {
      id: 'n3',
      title: 'قرار وزاري جديد',
      message: 'تم نشر قرار تعيين لجنة التحول الرقمي الجديدة بالوزارة.',
      type: 'announcement',
      time: 'منذ يوم واحد',
      read: true,
    },
    {
      id: 'n4',
      title: 'تنبيه أمني',
      message: 'محاولة تسجيل دخول فاشلة للمستخدم employee_2 من عنوان IP خارجي.',
      type: 'security',
      time: 'منذ يومين',
      read: true,
    }
  ]);

  // Handle Theme switching
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    const root = window.document.documentElement;
    if (nextTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  const addNotification = (title: string, message: string, type: NotificationItem['type']) => {
    const newNotif: NotificationItem = {
      id: Math.random().toString(),
      title,
      message,
      type,
      time: 'الآن',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Main fetch function that reads SQLite DB via APIs
  const refreshData = async () => {
    if (!currentUser) return;
    try {
      setIsLoading(true);
      const userParam = `userId=${currentUser.id}&role=${currentUser.role}`;

      // Fetch Tasks
      const tasksRes = await fetch(`/api/tasks?${userParam}`);
      if (tasksRes.ok) setTasks(await tasksRes.json());

      // Fetch Leaves
      const leavesRes = await fetch(`/api/leaves?${userParam}`);
      if (leavesRes.ok) setLeaves(await leavesRes.json());

      // Fetch Announcements
      const deptId = currentUser.departmentId ? `&departmentId=${currentUser.departmentId}` : '';
      const annRes = await fetch(`/api/announcements?role=${currentUser.role}${deptId}`);
      if (annRes.ok) setAnnouncements(await annRes.json());

      // Fetch Attendance
      const attRes = await fetch(`/api/attendance?${userParam}`);
      if (attRes.ok) setAttendance(await attRes.json());

      // Fetch Evaluations
      const evRes = await fetch(`/api/evaluations?${userParam}`);
      if (evRes.ok) setEvaluations(await evRes.json());

      // Fetch Audit Logs (Minister only)
      if (currentUser.role === 'MINISTER') {
        const auditRes = await fetch(`/api/audit-logs?role=MINISTER`);
        if (auditRes.ok) setAuditLogs(await auditRes.json());
      }
    } catch (err) {
      console.error('Error fetching data from API:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch all users on mount
  useEffect(() => {
    const initUsers = async () => {
      try {
        const res = await fetch('/api/users');
        if (res.ok) {
          const userList = await res.json();
          setUsers(userList);
          
          // Check local storage for session
          const storedUser = localStorage.getItem('gov_user_session');
          if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            // Verify the stored user still exists in the user list
            const foundUser = userList.find((u: any) => u.id === parsedUser.id);
            if (foundUser) {
              setCurrentUser(foundUser);
              setCurrentRole(foundUser.role);
              setIsAuthenticated(true);
            } else {
              localStorage.removeItem('gov_user_session');
            }
          }
        }
      } catch (err) {
        console.error('Error listing initial users:', err);
      } finally {
        setIsLoading(false);
      }
    };
    initUsers();
  }, []);

  // Whenever the active user changes, reload role-specific information
  useEffect(() => {
    if (currentUser) {
      refreshData();
    }
  }, [currentUser]);

  // Login action
  const login = async (username: string, passwordString: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: passwordString }),
      });
      if (res.ok) {
        const user = await res.json();
        setCurrentUser(user);
        setCurrentRole(user.role);
        setIsAuthenticated(true);
        localStorage.setItem('gov_user_session', JSON.stringify(user));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout action
  const logout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('gov_user_session');
  };

  // Switch role and update session
  const switchUser = async (userId: string) => {
    const selected = users.find((u) => u.id === userId);
    if (selected) {
      setCurrentUser(selected);
      setCurrentRole(selected.role);
      setIsAuthenticated(true);
      localStorage.setItem('gov_user_session', JSON.stringify(selected));

      // Insert audit log for changing role/logging in
      try {
        await fetch('/api/audit-logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: selected.id,
            username: selected.name,
            role: selected.role,
            action: 'SWITCH_USER_SESSION',
            module: 'Security',
            ipAddress: '127.0.0.1',
            status: 'Success',
          }),
        });
      } catch (error) {
        console.error('Failed to log switch session:', error);
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        isAuthenticated,
        users,
        tasks,
        leaves,
        announcements,
        attendance,
        evaluations,
        auditLogs,
        notifications,
        theme,
        isLoading,
        login,
        logout,
        switchUser,
        addNotification,
        markNotificationsAsRead,
        toggleTheme,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

