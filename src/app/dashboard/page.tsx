'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/lib/context/appContext';
import { schoolService } from '@/lib/data/schoolService';
import { School, ActivityLog, Student } from '@/lib/database/types';
import {
  Users,
  GraduationCap,
  Building,
  CheckCircle2,
  DollarSign,
  AlertCircle,
  PlusCircle,
  CalendarCheck,
  FileSpreadsheet,
  CreditCard,
  BellRing,
  ArrowUpRight,
  TrendingUp,
  RefreshCw,
  Sparkles,
  Award,
  Clock,
} from 'lucide-react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

function DashboardContent() {
  const { t, showToast, currencySymbol, role, currentUser } = useApp();
  const [loading, setLoading] = useState(true);
  const [school, setSchool] = useState<School | null>(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    attendanceRateToday: 92,
    presentStudentsToday: 0,
    totalFeesCollected: 0,
    outstandingFees: 0,
    totalExpenses: 0,
    netReserve: 0,
  });
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  // Quick Action Modal state
  const [isQuickStudentModalOpen, setIsQuickStudentModalOpen] = useState(false);
  const [quickStudentForm, setQuickStudentForm] = useState<{
    first_name: string;
    last_name: string;
    gender: 'Male' | 'Female' | 'Other';
    date_of_birth: string;
    admission_date: string;
    class_id: string;
    section_id: string;
    student_id_code: string;
    status: 'Active' | 'Graduated' | 'Transferred' | 'Suspended';
    guardian_name: string;
    guardian_phone: string;
    phone: string;
    email: string;
  }>({
    first_name: '',
    last_name: '',
    gender: 'Male',
    date_of_birth: '2011-05-10',
    admission_date: '2026-11-30',
    class_id: 'c-10',
    section_id: 'sec-1',
    student_id_code: 'STU-2026-1099',
    status: 'Active',
    guardian_name: '',
    guardian_phone: '',
    phone: '',
    email: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [sInfo, dStats, actLogs, stuList] = await Promise.all([
        schoolService.getSchoolInfo(),
        schoolService.getDashboardStats(),
        schoolService.getActivityLogs(),
        schoolService.getStudents(),
      ]);
      setSchool(sInfo);
      setStats(dStats);
      setActivities(actLogs);
      setStudents(stuList);
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to load dashboard', 'Please verify your database connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQuickStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickStudentForm.first_name || !quickStudentForm.last_name) {
      showToast('error', 'Validation Error', 'First and Last name are required.');
      return;
    }
    try {
      await schoolService.createStudent(quickStudentForm);
      showToast('success', 'Student Enrolled', `${quickStudentForm.first_name} ${quickStudentForm.last_name} admitted successfully.`);
      setIsQuickStudentModalOpen(false);
      setQuickStudentForm({
        ...quickStudentForm,
        first_name: '',
        last_name: '',
        guardian_name: '',
        guardian_phone: '',
        student_id_code: `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      });
      loadData();
    } catch {
      showToast('error', 'Enrollment Error', 'Failed to save student record.');
    }
  };

  // Visualizations datasets
  const monthlyCollectionData = [
    { month: 'Jun', Collection: 320000, Expense: 210000 },
    { month: 'Jul', Collection: 380000, Expense: 240000 },
    { month: 'Aug', Collection: 410000, Expense: 250000 },
    { month: 'Sep', Collection: 395000, Expense: 230000 },
    { month: 'Oct', Collection: 440000, Expense: 270000 },
    { month: 'Nov', Collection: stats.totalFeesCollected || 450000, Expense: stats.totalExpenses || 333900 },
  ];

  const attendanceWeeklyTrend = [
    { day: 'Sun', rate: 94 },
    { day: 'Mon', rate: 91 },
    { day: 'Tue', rate: 95 },
    { day: 'Wed', rate: 93 },
    { day: 'Thu', rate: 92 },
  ];

  const genderDistribution = [
    { name: 'Male', value: students.filter((s) => s.gender === 'Male').length || 65, color: '#087443' },
    { name: 'Female', value: students.filter((s) => s.gender === 'Female').length || 45, color: '#D9A441' },
  ];

  const gradeDistribution = [
    { grade: 'A+', count: 48 },
    { grade: 'A', count: 62 },
    { grade: 'A-', count: 35 },
    { grade: 'B', count: 22 },
    { grade: 'C', count: 12 },
    { grade: 'F', count: 3 },
  ];

  return (
    <AppShell>
      <div className="space-y-6 pb-12">
        {/* Top Header / Welcome Banner */}
        <div className="bg-gradient-to-r from-[#087443] via-[#064E3B] to-[#087443] rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-semibold text-[#D9A441]">
              <Sparkles className="w-3.5 h-3.5" />
              {role === 'student' ? 'Student & Guardian Portal' : 'Academic Session 2026-2027'}
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {role === 'student' ? `Welcome Back, ${currentUser.name}!` : t('welcomeBack')}
            </h1>
            <p className="text-sm text-emerald-100 max-w-xl">
              {role === 'student'
                ? `Student ID: ${currentUser.studentIdCode || 'STU-2026-1001'} • Enrolled in Class 10`
                : `${school?.name || 'EduNexus Model Academy'} — ${t('dashboardSubtitle')}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 z-10">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 transition backdrop-blur-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {role !== 'student' && (
              <button
                onClick={() => setIsQuickStudentModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D9A441] hover:bg-[#c99534] text-xs font-bold text-gray-950 transition shadow-lg shadow-black/10 hover:scale-[1.02]"
              >
                <PlusCircle className="w-4 h-4" />
                Admit Student
              </button>
            )}
          </div>

          {/* Decorative backdrop shapes */}
          <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute right-40 -top-20 w-48 h-48 rounded-full bg-[#D9A441]/10 pointer-events-none" />
        </div>

        {/* 6 Core Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* 1. Total Students */}
          <div className="bg-white p-4 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2 hover:border-emerald-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                {t('totalStudents')}
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#087443] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-gray-900">{stats.totalStudents}</span>
              <span className="text-[11px] font-bold text-emerald-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" /> +12%
              </span>
            </div>
            <p className="text-[10px] text-gray-400">Enrolled across classes</p>
          </div>

          {/* 2. Total Teachers */}
          <div className="bg-white p-4 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2 hover:border-amber-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                {t('totalTeachers')}
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-[#D9A441] flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-gray-900">{stats.totalTeachers}</span>
              <span className="text-[11px] font-bold text-emerald-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" /> +5%
              </span>
            </div>
            <p className="text-[10px] text-gray-400">Certified academic faculty</p>
          </div>

          {/* 3. Total Classes */}
          <div className="bg-white p-4 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2 hover:border-blue-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                {t('totalClasses')}
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Building className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-gray-900">{stats.totalClasses}</span>
              <span className="text-[11px] font-bold text-emerald-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" /> +8%
              </span>
            </div>
            <p className="text-[10px] text-gray-400">Standard sections</p>
          </div>

          {/* 4. Total Attendance Today */}
          <div className="bg-white p-4 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2 hover:border-emerald-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                {t('totalAttendance')}
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#087443] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-[#087443]">92%</span>
              <span className="text-[11px] text-gray-500 font-medium">Present</span>
            </div>
            <p className="text-[10px] text-gray-400">{stats.presentStudentsToday} / {stats.totalStudents} today</p>
          </div>

          {/* 5. Total Fees Collected */}
          <div className="bg-white p-4 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2 hover:border-purple-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                {t('totalFeesCollected')}
              </span>
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-bold text-gray-500">{currencySymbol}</span>
              <span className="text-2xl font-black text-gray-900">
                {stats.totalFeesCollected.toLocaleString()}
              </span>
            </div>
            <p className="text-[10px] text-emerald-600 font-semibold">Verified Receipts</p>
          </div>

          {/* 6. Outstanding Fees */}
          <div className="bg-white p-4 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2 hover:border-rose-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                {t('outstandingFees')}
              </span>
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-bold text-gray-500">{currencySymbol}</span>
              <span className="text-2xl font-black text-rose-600">
                {stats.outstandingFees.toLocaleString()}
              </span>
            </div>
            <p className="text-[10px] text-rose-500 font-medium">Pending Invoices</p>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className="bg-white rounded-2xl border border-[#E5EAE4] p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              {t('quickActions')}
            </h3>
            <span className="text-[11px] text-[#087443] font-semibold">Instant Operations</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {role === 'student' ? (
              <>
                <Link
                  href="/academics?tab=marks"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-emerald-50/70 border border-gray-100 hover:border-emerald-200 transition text-left group"
                >
                  <Award className="w-4 h-4 text-[#087443] group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-[#087443]">
                    My Report Card
                  </span>
                </Link>

                <Link
                  href="/academics?tab=timetable"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-amber-50/70 border border-gray-100 hover:border-amber-200 transition text-left group"
                >
                  <Clock className="w-4 h-4 text-[#D9A441] group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-gray-900">
                    Weekly Routine
                  </span>
                </Link>

                <Link
                  href="/finance?tab=invoices"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-purple-50/70 border border-gray-100 hover:border-purple-200 transition text-left group"
                >
                  <CreditCard className="w-4 h-4 text-purple-600 group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-purple-900">
                    My Fee Invoices
                  </span>
                </Link>

                <Link
                  href="/academics?tab=attendance"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-blue-50/70 border border-gray-100 hover:border-blue-200 transition text-left group"
                >
                  <CalendarCheck className="w-4 h-4 text-blue-600 group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-blue-900">
                    My Attendance
                  </span>
                </Link>

                <Link
                  href="/people?tab=teachers"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-indigo-50/70 border border-gray-100 hover:border-indigo-200 transition text-left group"
                >
                  <GraduationCap className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-indigo-900">
                    Faculty Directory
                  </span>
                </Link>

                <Link
                  href="/administration?tab=notices"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-rose-50/70 border border-gray-100 hover:border-rose-200 transition text-left group"
                >
                  <BellRing className="w-4 h-4 text-rose-600 group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-rose-900">
                    School Notices
                  </span>
                </Link>
              </>
            ) : (
              <>
                <button
                  onClick={() => setIsQuickStudentModalOpen(true)}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-emerald-50/70 border border-gray-100 hover:border-emerald-200 transition text-left group"
                >
                  <PlusCircle className="w-4 h-4 text-[#087443] group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-[#087443]">
                    {t('addStudent')}
                  </span>
                </button>

                <Link
                  href="/people?tab=teachers"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-amber-50/70 border border-gray-100 hover:border-amber-200 transition text-left group"
                >
                  <GraduationCap className="w-4 h-4 text-[#D9A441] group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-gray-900">
                    {t('addTeacher')}
                  </span>
                </Link>

                <Link
                  href="/academics?tab=attendance"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-blue-50/70 border border-gray-100 hover:border-blue-200 transition text-left group"
                >
                  <CalendarCheck className="w-4 h-4 text-blue-600 group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-blue-900">
                    {t('takeAttendance')}
                  </span>
                </Link>

                <Link
                  href="/academics?tab=examination"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-indigo-50/70 border border-gray-100 hover:border-indigo-200 transition text-left group"
                >
                  <FileSpreadsheet className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-indigo-900">
                    {t('createExam')}
                  </span>
                </Link>

                <Link
                  href="/finance?tab=collection"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-emerald-50/70 border border-gray-100 hover:border-emerald-200 transition text-left group"
                >
                  <CreditCard className="w-4 h-4 text-[#087443] group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-[#087443]">
                    {t('recordPayment')}
                  </span>
                </Link>

                <Link
                  href="/administration?tab=notices"
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 hover:bg-rose-50/70 border border-gray-100 hover:border-rose-200 transition text-left group"
                >
                  <BellRing className="w-4 h-4 text-rose-600 group-hover:scale-110 transition shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 group-hover:text-rose-900">
                    {t('publishNotice')}
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Charts & Visualizations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Collection vs Expenses (Col 8) */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Financial Revenue & Expenditure</h3>
                <p className="text-xs text-gray-500">Monthly breakdown of fee receipts vs campus operational expenses</p>
              </div>
              <span className="text-xs text-[#087443] font-semibold flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg">
                <TrendingUp className="w-3.5 h-3.5" /> Positive Net Reserve
              </span>
            </div>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyCollectionData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `৳${val / 1000}k`}
                  />
                  <Tooltip
                    formatter={(value) => [`৳ ${Number(value).toLocaleString()}`, '']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E5EAE4', fontSize: '12px' }}
                  />
                  <Bar dataKey="Collection" fill="#087443" radius={[6, 6, 0, 0]} name="Fee Collection" />
                  <Bar dataKey="Expense" fill="#D9A441" radius={[6, 6, 0, 0]} name="Campus Expenses" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Attendance Weekly Rate (Col 4) */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">Weekly Attendance Rate</h3>
                <span className="text-xs font-bold text-[#087443] bg-emerald-50 px-2 py-0.5 rounded-md">
                  Avg 93%
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Daily trend across all 5 classes</p>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendanceWeeklyTrend}>
                  <defs>
                    <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#087443" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#087443" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                  <XAxis dataKey="day" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={[80, 100]} stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Attendance']} />
                  <Area type="monotone" dataKey="rate" stroke="#087443" strokeWidth={2.5} fillOpacity={1} fill="url(#attGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-950">Today&apos;s Present Rate</p>
                <p className="text-[11px] text-emerald-700">Highest in Class 10 (96%)</p>
              </div>
              <Link
                href="/academics?tab=attendance"
                className="text-xs font-bold text-[#087443] hover:underline flex items-center gap-1"
              >
                Take Sheet <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Secondary Visualizations: Gender & Academic Performance */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {/* Gender Ratio (Col 4) */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Student Gender Ratio</h3>
            <div className="h-48 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderDistribution}
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {genderDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-around text-xs pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#087443]" />
                <span className="text-gray-700 font-medium">Male ({genderDistribution[0].value})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#D9A441]" />
                <span className="text-gray-700 font-medium">Female ({genderDistribution[1].value})</span>
              </div>
            </div>
          </div>

          {/* Academic Performance Distribution (Col 4) */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">Academic Grading Spectrum</h3>
              <Award className="w-4 h-4 text-[#D9A441]" />
            </div>
            <p className="text-xs text-gray-500">Term 1 Results distribution across grades</p>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                  <XAxis dataKey="grade" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(val) => [`${val} Students`, '']} />
                  <Bar dataKey="count" fill="#064E3B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activities Feed (Col 4) */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">{t('recentActivities')}</h3>
              <Link href="/administration?tab=logs" className="text-xs text-[#087443] font-semibold hover:underline">
                View All →
              </Link>
            </div>

            <div className="divide-y divide-gray-100 flex-1 overflow-y-auto max-h-56 pr-1 space-y-2">
              {activities.length === 0 ? (
                <p className="text-xs text-gray-400 py-4 text-center">No recent logs recorded.</p>
              ) : (
                activities.slice(0, 5).map((act) => (
                  <div key={act.id} className="pt-2 flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-[#087443] shrink-0 mt-1.5" />
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold text-gray-800 leading-snug">
                        {typeof act.details === 'string' ? act.details : act.action}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {act.user_name} • {act.created_at}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 text-[11px] text-gray-400 flex items-center justify-between">
              <span>Audit Trail Enabled</span>
              <span className="font-mono text-emerald-700">Tamper-Proof</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Student Admission Modal Dialog */}
      {isQuickStudentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-lg w-full overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <PlusCircle className="w-5 h-5 text-[#D9A441]" />
                <h3 className="font-bold text-sm">Quick Student Enrollment</h3>
              </div>
              <button
                onClick={() => setIsQuickStudentModalOpen(false)}
                className="text-white/70 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuickStudentSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">First Name *</label>
                  <input
                    type="text"
                    required
                    value={quickStudentForm.first_name}
                    onChange={(e) => setQuickStudentForm({ ...quickStudentForm, first_name: e.target.value })}
                    placeholder="e.g. Tanvir"
                    className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={quickStudentForm.last_name}
                    onChange={(e) => setQuickStudentForm({ ...quickStudentForm, last_name: e.target.value })}
                    placeholder="e.g. Hasan"
                    className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Student ID Code</label>
                  <input
                    type="text"
                    value={quickStudentForm.student_id_code}
                    readOnly
                    className="w-full p-2.5 bg-gray-50 border rounded-xl font-mono text-gray-600 cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Gender</label>
                  <select
                    value={quickStudentForm.gender}
                    onChange={(e) => setQuickStudentForm({ ...quickStudentForm, gender: e.target.value as 'Male' | 'Female' })}
                    className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Class</label>
                  <select
                    value={quickStudentForm.class_id}
                    onChange={(e) => setQuickStudentForm({ ...quickStudentForm, class_id: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                  >
                    <option value="c-10">Class 10</option>
                    <option value="c-9">Class 9</option>
                    <option value="c-8">Class 8</option>
                    <option value="c-7">Class 7</option>
                    <option value="c-6">Class 6</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Section</label>
                  <select
                    value={quickStudentForm.section_id}
                    onChange={(e) => setQuickStudentForm({ ...quickStudentForm, section_id: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                  >
                    <option value="sec-1">Section A (Morning)</option>
                    <option value="sec-2">Section B (Day)</option>
                    <option value="sec-3">Section A (Science)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Guardian Name</label>
                  <input
                    type="text"
                    value={quickStudentForm.guardian_name}
                    onChange={(e) => setQuickStudentForm({ ...quickStudentForm, guardian_name: e.target.value })}
                    placeholder="Father/Mother name"
                    className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Guardian Phone</label>
                  <input
                    type="text"
                    value={quickStudentForm.guardian_phone}
                    onChange={(e) => setQuickStudentForm({ ...quickStudentForm, guardian_phone: e.target.value })}
                    placeholder="+880 1711-xxxxxx"
                    className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsQuickStudentModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#087443] hover:bg-[#064E3B] text-white font-semibold rounded-xl shadow-sm"
                >
                  Complete Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-gray-400">Loading Dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
