'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole } from '../database/types';
import { isSupabaseConfigured } from '../supabase/client';

export type Language = 'en' | 'bn';

export interface UserSession {
  id: string;
  name: string;
  email?: string;
  studentIdCode?: string;
  role: UserRole;
  isAuthenticated: boolean;
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentUser: UserSession;
  loginAsAdmin: (email: string, role?: UserRole) => void;
  loginAsStudent: (studentIdCode: string, studentName?: string) => void;
  logout: () => void;
  isAuthModalOpen: boolean;
  authModalTab: 'admin' | 'student';
  openAuthModal: (tab?: 'admin' | 'student') => void;
  closeAuthModal: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: string;
  currencySymbol: string;
  isSupabaseLive: boolean;
  toasts: Toast[];
  showToast: (type: Toast['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isBackendModalOpen: boolean;
  setIsBackendModalOpen: (open: boolean) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    dashboard: 'Dashboard',
    people: 'Students & Teachers',
    academics: 'Academics',
    finance: 'Finance',
    administration: 'Administration',
    searchPlaceholder: 'Search students, teachers, classes, records...',
    welcomeBack: 'Welcome Back!',
    dashboardSubtitle: "Here is what's happening at your school today.",
    totalStudents: 'Total Students',
    totalTeachers: 'Total Teachers',
    totalClasses: 'Total Classes',
    totalAttendance: 'Attendance Today',
    totalFeesCollected: 'Total Fees Collected',
    outstandingFees: 'Outstanding Fees',
    quickActions: 'Quick Actions',
    addStudent: 'Add Student',
    addTeacher: 'Add Teacher',
    takeAttendance: 'Take Attendance',
    createExam: 'Create Examination',
    recordPayment: 'Record Payment',
    publishNotice: 'Publish Notice',
    recentActivities: 'Recent Activities',
    students: 'Students',
    teachers: 'Teachers',
    classesAndSections: 'Classes & Sections',
    subjects: 'Subjects',
    attendance: 'Attendance',
    examinations: 'Examinations',
    marksAndResults: 'Marks & Results',
    timetable: 'Timetable',
    feeManagement: 'Fee Management',
    feeCollection: 'Fee Collection',
    invoicesAndReceipts: 'Invoices & Receipts',
    expenses: 'Expenses',
    financialReports: 'Financial Reports',
    schoolProfile: 'School Profile',
    userManagement: 'User Management',
    academicSettings: 'Academic Settings',
    noticeBoard: 'Notice Board',
    schoolBranding: 'School Branding',
    activityLogs: 'Activity Logs',
    dataManagement: 'Data Management',
    exportCsv: 'Export CSV',
    exportPdf: 'Export PDF',
    save: 'Save Changes',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View Details',
    status: 'Status',
    actions: 'Actions',
  },
  bn: {
    dashboard: 'ড্যাশবোর্ড',
    people: 'শিক্ষার্থী ও শিক্ষক',
    academics: 'একাডেমিক কার্যক্রম',
    finance: 'আর্থিক ব্যবস্থাপনা',
    administration: 'প্রশাসন ও নিয়ন্ত্রণ',
    searchPlaceholder: 'শিক্ষার্থী, শিক্ষক, শ্রেণি বা যেকোনো তথ্য খুঁজুন...',
    welcomeBack: 'স্বাগতম!',
    dashboardSubtitle: 'আজকের স্কুলের সামগ্রিক কার্যক্রমের সংক্ষিপ্ত বিবরণ।',
    totalStudents: 'মোট শিক্ষার্থী',
    totalTeachers: 'মোট শিক্ষক',
    totalClasses: 'মোট শ্রেণি',
    totalAttendance: 'আজকের উপস্থিতি',
    totalFeesCollected: 'মোট ফি আদায়',
    outstandingFees: 'বকেয়া ফি',
    quickActions: 'দ্রুত কর্মসম্পাদন',
    addStudent: 'নতুন শিক্ষার্থী ভর্তি',
    addTeacher: 'নতুন শিক্ষক নিয়োগ',
    takeAttendance: 'উপস্থিতি গ্রহণ',
    createExam: 'পরীক্ষা তৈরি',
    recordPayment: 'ফি জমা গ্রহণ',
    publishNotice: 'নোটিশ প্রকাশ',
    recentActivities: 'সাম্প্রতিক কার্যক্রম',
    students: 'শিক্ষার্থীবৃন্দ',
    teachers: 'শিক্ষকমণ্ডলী',
    classesAndSections: 'শ্রেণি ও শাখা',
    subjects: 'বিষয়সমূহ',
    attendance: 'উপস্থিতি খাতা',
    examinations: 'পরীক্ষাসমূহ',
    marksAndResults: 'নম্বর ও ফলাফল',
    timetable: 'ক্লাস রুটিন',
    feeManagement: 'ফি কাঠামো',
    feeCollection: 'ফি কালেকশন',
    invoicesAndReceipts: 'ইনভয়েস ও রসিদ',
    expenses: 'ব্যয় ব্যবস্থাপনা',
    financialReports: 'আর্থিক প্রতিবেদন',
    schoolProfile: 'বিদ্যালয় পরিচিতি',
    userManagement: 'ব্যবহারকারী নিয়ন্ত্রণ',
    academicSettings: 'একাডেমিক সেটিংস',
    noticeBoard: 'নোটিশ বোর্ড',
    schoolBranding: 'ব্র্যান্ডিং ও লোগো',
    activityLogs: 'কার্যক্রম লগ',
    dataManagement: 'ডাটা ব্যাকআপ ও এক্সপোর্ট',
    exportCsv: 'সিএসভি ডাউনলোড',
    exportPdf: 'পিডিএফ ডাউনলোড',
    save: 'সংরক্ষণ করুন',
    cancel: 'বাতিল',
    delete: 'মুছুন',
    edit: 'সম্পাদনা',
    view: 'বিস্তারিত',
    status: 'অবস্থা',
    actions: 'অ্যাকশন',
  },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserSession>({
    id: 'usr-admin-1',
    name: 'Super Administrator',
    email: 'admin@edunexus.edu.bd',
    role: 'school_admin',
    isAuthenticated: true,
  });

  const [role, setRole] = useState<UserRole>('school_admin');
  const [language, setLanguage] = useState<Language>('en');
  const [currency] = useState('BDT');
  const [currencySymbol] = useState('৳');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isBackendModalOpen, setIsBackendModalOpen] = useState(false);
  const [isSupabaseLive, setIsSupabaseLive] = useState(false);

  // Authentication Modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'admin' | 'student'>('admin');

  useEffect(() => {
    setIsSupabaseLive(isSupabaseConfigured());
  }, []);

  const openAuthModal = (tab: 'admin' | 'student' = 'admin') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const loginAsAdmin = (email: string, userRole: UserRole = 'school_admin') => {
    const session: UserSession = {
      id: 'usr-admin-1',
      name: userRole === 'super_admin' ? 'Super Administrator' : 'School Administrator',
      email: email || 'admin@edunexus.edu.bd',
      role: userRole,
      isAuthenticated: true,
    };
    setCurrentUser(session);
    setRole(userRole);
    closeAuthModal();
    showToast('success', 'Admin Login Successful', `Authenticated as ${session.name}`);
  };

  const loginAsStudent = (studentIdCode: string, studentName?: string) => {
    const session: UserSession = {
      id: `usr-${studentIdCode}`,
      name: studentName || 'Abrar Hasan',
      studentIdCode: studentIdCode || 'STU-2026-1001',
      role: 'student',
      isAuthenticated: true,
    };
    setCurrentUser(session);
    setRole('student');
    closeAuthModal();
    showToast('success', 'Student Portal Connected', `Welcome back, ${session.name} (${session.studentIdCode})`);
  };

  const logout = () => {
    setCurrentUser({
      id: 'usr-guest',
      name: 'Guest User',
      role: 'student',
      isAuthenticated: false,
    });
    setRole('student');
    showToast('info', 'Logged Out', 'You have been signed out.');
  };

  const showToast = (type: Toast['type'], title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: Toast = { id, type, title, message };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      dismissToast(id);
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        currentUser,
        loginAsAdmin,
        loginAsStudent,
        logout,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        language,
        setLanguage,
        currency,
        currencySymbol,
        isSupabaseLive,
        toasts,
        showToast,
        dismissToast,
        searchQuery,
        setSearchQuery,
        isBackendModalOpen,
        setIsBackendModalOpen,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
