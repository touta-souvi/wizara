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
  status?: string;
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
  language: 'ar' | 'fr';
  isLoading: boolean;

  // Actions
  login: (username: string, passwordString: string) => Promise<boolean>;
  logout: () => Promise<void>;
  addNotification: (title: string, message: string, type: NotificationItem['type']) => void;
  markNotificationsAsRead: () => void;
  toggleTheme: () => void;
  toggleLanguage: () => void;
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
  const [language, setLanguage] = useState<'ar' | 'fr'>('ar');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Notifications : vides au départ, alimentées par les actions réelles (addNotification)
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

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

  // Load saved language on first mount
  useEffect(() => {
    const stored = localStorage.getItem('gov_lang');
    if (stored === 'fr' || stored === 'ar') {
      setLanguage(stored);
    }
  }, []);

  // Apply language to the <html> element: direction (RTL/LTR) + lang attribute.
  // The lang attribute also drives the font switch (Montserrat for FR) in globals.css.
  useEffect(() => {
    const root = window.document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  // Toggle between Arabic and French
  const toggleLanguage = () => {
    const next = language === 'ar' ? 'fr' : 'ar';
    setLanguage(next);
    localStorage.setItem('gov_lang', next);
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

      // L'identité vient du cookie JWT côté serveur (plus de userId/role dans l'URL)
      const [tasksRes, leavesRes, annRes, attRes, evRes, usersRes] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/leaves'),
        fetch('/api/announcements'),
        fetch('/api/attendance'),
        fetch('/api/evaluations'),
        fetch('/api/users'),
      ]);
      if (tasksRes.ok) setTasks(await tasksRes.json());
      if (leavesRes.ok) setLeaves(await leavesRes.json());
      if (annRes.ok) setAnnouncements(await annRes.json());
      if (attRes.ok) setAttendance(await attRes.json());
      if (evRes.ok) setEvaluations(await evRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());

      // Journal d'audit : Ministre uniquement
      if (currentUser.role === 'MINISTER') {
        const auditRes = await fetch('/api/audit-logs');
        if (auditRes.ok) setAuditLogs(await auditRes.json());
      }
    } catch (err) {
      console.error('Error fetching data from API:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Au démarrage : restaure la session à partir du cookie JWT httpOnly
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const user = await res.json();
          setCurrentUser(user);
          setCurrentRole(user.role);
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.error('Error restoring session:', err);
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  // À chaque changement d'utilisateur connecté, recharge ses données
  useEffect(() => {
    if (currentUser) {
      refreshData();
    }
  }, [currentUser]);

  // Connexion : le serveur vérifie bcrypt et pose un cookie JWT httpOnly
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

  // Déconnexion : efface le cookie JWT côté serveur et vide l'état local
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    }
    setCurrentUser(null);
    setIsAuthenticated(false);
    setTasks([]);
    setLeaves([]);
    setAnnouncements([]);
    setAttendance([]);
    setEvaluations([]);
    setAuditLogs([]);
    setUsers([]);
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
        language,
        isLoading,
        login,
        logout,
        addNotification,
        markNotificationsAsRead,
        toggleTheme,
        toggleLanguage,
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

