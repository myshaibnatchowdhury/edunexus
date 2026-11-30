'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/lib/context/appContext';
import { schoolService } from '@/lib/data/schoolService';
import { School, Notice, ActivityLog, UserRole } from '@/lib/database/types';
import {
  Shield,
  Building,
  Users,
  Sliders,
  BellRing,
  Palette,
  Activity,
  Database,
  Save,
  Plus,
  Trash2,
  Download,
  CheckCircle,
  Eye,
  Key,
  Lock,
  Calendar,
  Globe,
  Sparkles,
  FileSpreadsheet,
  ShieldAlert,
} from 'lucide-react';

type AdminTab = 'profile' | 'users' | 'academic_settings' | 'notices' | 'branding' | 'logs' | 'data';

function AdministrationContent() {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get('tab') as AdminTab;

  const { t, showToast, setIsBackendModalOpen, isSupabaseLive, language, setLanguage, role } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>(requestedTab || 'profile');

  // Master Administration Data
  const [school, setSchool] = useState<School | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // School Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: 'EduNexus Model Academy',
    code: 'EDUNEXUS-01',
    established_year: 2012,
    address: 'House 42, Road 11, Banani',
    city: 'Dhaka',
    phone: '+880 1712-345678',
    email: 'info@edunexus.edu.bd',
    website: 'https://edunexus.edu.bd',
    principal_name: 'Dr. Kazi Mahbubur Rahman',
    primary_color: '#087443',
    accent_color: '#D9A441',
  });

  // Notice Form Modal
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [noticeForm, setNoticeForm] = useState<{
    title: string;
    bangla_title: string;
    content: string;
    category: Notice['category'];
    target_audience: Notice['target_audience'];
    publish_date: string;
    is_published: boolean;
  }>({
    title: '',
    bangla_title: '',
    content: '',
    category: 'General',
    target_audience: 'All',
    publish_date: '2026-11-30',
    is_published: true,
  });

  // User Management State
  const [usersList, setUsersList] = useState([
    { id: 'usr-1', name: 'Dr. Kazi Mahbubur', email: 'principal@edunexus.edu.bd', role: 'principal' as UserRole, status: 'Active' },
    { id: 'usr-2', name: 'Super Admin', email: 'admin@edunexus.edu.bd', role: 'super_admin' as UserRole, status: 'Active' },
    { id: 'usr-3', name: 'Dr. Rafiqul Islam', email: 'rafiqul@edunexus.edu.bd', role: 'teacher' as UserRole, status: 'Active' },
    { id: 'usr-4', name: 'Md. Zahidul Islam', email: 'accounts@edunexus.edu.bd', role: 'accountant' as UserRole, status: 'Active' },
    { id: 'usr-5', name: 'Farhana Yasmin', email: 'ict@edunexus.edu.bd', role: 'teacher' as UserRole, status: 'Active' },
  ]);

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    role: 'teacher' as UserRole,
  });

  const fetchData = async () => {
    const [sInfo, nots, logs] = await Promise.all([
      schoolService.getSchoolInfo(),
      schoolService.getNotices(),
      schoolService.getActivityLogs(),
    ]);

    setSchool(sInfo);
    setNotices(nots);
    setActivityLogs(logs);

    setProfileForm({
      name: sInfo.name,
      code: sInfo.code,
      established_year: sInfo.established_year || 2012,
      address: sInfo.address || '',
      city: sInfo.city || 'Dhaka',
      phone: sInfo.phone || '',
      email: sInfo.email || '',
      website: sInfo.website || '',
      principal_name: sInfo.principal_name || '',
      primary_color: sInfo.primary_color || '#087443',
      accent_color: sInfo.accent_color || '#D9A441',
    });
  };

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab);
    }
    fetchData();
  }, [requestedTab]);

  // Save School Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await schoolService.updateSchoolInfo(profileForm);
    showToast('success', 'Profile Updated', 'School institutional details saved successfully.');
    fetchData();
  };

  // Create Notice
  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title || !noticeForm.content) return;
    await schoolService.createNotice(noticeForm);
    showToast('success', 'Notice Published', `Circular "${noticeForm.title}" broadcast to ${noticeForm.target_audience}.`);
    setIsNoticeModalOpen(false);
    setNoticeForm({
      title: '',
      bangla_title: '',
      content: '',
      category: 'General',
      target_audience: 'All',
      publish_date: new Date().toISOString().split('T')[0],
      is_published: true,
    });
    fetchData();
  };

  // Delete Notice
  const handleDeleteNotice = async (id: string) => {
    if (confirm('Are you sure you want to remove this notice?')) {
      await schoolService.deleteNotice(id);
      showToast('info', 'Notice Deleted', 'Circular removed from board.');
      fetchData();
    }
  };

  // Add User
  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name || !userForm.email) return;
    const newUser = {
      id: `usr-${Date.now()}`,
      name: userForm.name,
      email: userForm.email,
      role: userForm.role,
      status: 'Active',
    };
    setUsersList([...usersList, newUser]);
    schoolService.logActivity('user.create', 'Administration', `Provisioned user account for ${userForm.name} (${userForm.role})`);
    showToast('success', 'User Created', `Account credentials sent to ${userForm.email}.`);
    setIsAddUserModalOpen(false);
    setUserForm({ name: '', email: '', role: 'teacher' });
  };

  // Export Data helper
  const handleDataExport = (type: string) => {
    showToast('success', 'Export Initiated', `Generated system snapshot archive for ${type}.`);
  };

  if (role === 'student') {
    return (
      <AppShell>
        <div className="bg-white rounded-3xl border border-rose-100 p-8 text-center max-w-xl mx-auto my-12 shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Restricted to Administrators</h2>
          <p className="text-xs text-gray-500 leading-relaxed">
            You are currently accessing EduNexus via a Student account. Institutional configuration, user provisioning, and audit logs are strictly restricted to authorized administrators.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className="inline-block px-5 py-2.5 bg-[#087443] hover:bg-[#064E3B] text-white text-xs font-bold rounded-xl transition shadow-sm"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6 pb-12">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#17251F]">
              School Administration & Settings
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Institutional profile, RBAC user permissions, notice broadcasts, brand styling, and audit trails
            </p>
          </div>

          <button
            onClick={() => setIsBackendModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Supabase PostgreSQL Config</span>
          </button>
        </div>

        {/* 7 Sub-Tabs Navigation */}
        <div className="flex border-b border-[#E5EAE4] gap-2 overflow-x-auto pb-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'profile'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>School Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'users'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>User Management ({usersList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('notices')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'notices'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>Notice Board ({notices.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('academic_settings')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'academic_settings'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Academic Rules</span>
          </button>

          <button
            onClick={() => setActiveTab('branding')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'branding'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>School Branding</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'logs'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Activity Logs ({activityLogs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('data')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'data'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Data & Backups</span>
          </button>
        </div>

        {/* TAB A: SCHOOL PROFILE */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Institutional Identity & Verification</h3>
                <p className="text-xs text-gray-500">Official name, school recognition code, address, and contacts</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Official School Name *</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">School Identification Code *</label>
                  <input
                    type="text"
                    required
                    value={profileForm.code}
                    onChange={(e) => setProfileForm({ ...profileForm, code: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Principal / Headmaster Name</label>
                  <input
                    type="text"
                    value={profileForm.principal_name}
                    onChange={(e) => setProfileForm({ ...profileForm, principal_name: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Established Year</label>
                  <input
                    type="number"
                    value={profileForm.established_year}
                    onChange={(e) => setProfileForm({ ...profileForm, established_year: Number(e.target.value) })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">City / District</label>
                  <input
                    type="text"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Official Contact Phone</label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Official Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">School Website URL</label>
                  <input
                    type="text"
                    value={profileForm.website}
                    onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700">Physical Campus Address</label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full p-2.5 border rounded-xl outline-none"
                />
              </div>

              <div className="flex justify-end pt-4 border-t">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-[#087443] hover:bg-[#064E3B] text-white font-bold rounded-xl shadow-md transition"
                >
                  <Save className="w-4 h-4" />
                  Save School Profile
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB B: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">User Access Control & RBAC</h3>
                <p className="text-xs text-gray-500">Assign role credentials across 8 system tiers</p>
              </div>
              <button
                onClick={() => setIsAddUserModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Provision User
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Assigned Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Security Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-emerald-50/20">
                      <td className="py-3.5 px-4 font-bold text-gray-900">{u.name}</td>
                      <td className="py-3.5 px-4 text-gray-600 font-mono text-[11px]">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 capitalize">
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => showToast('info', 'Password Reset Sent', `Reset link dispatched to ${u.email}`)}
                          className="px-2.5 py-1 text-xs text-gray-600 hover:text-emerald-700 bg-gray-50 border rounded-lg transition"
                        >
                          Reset Password
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB D: NOTICE BOARD */}
        {activeTab === 'notices' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Institutional Notice Broadcasts</h3>
                <p className="text-xs text-gray-500">Publish urgent notices to students, faculty, or parents</p>
              </div>
              <button
                onClick={() => setIsNoticeModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Publish New Notice
              </button>
            </div>

            <div className="space-y-3">
              {notices.map((n) => (
                <div key={n.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 flex items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-[#087443]">
                        {n.category}
                      </span>
                      <span className="text-[11px] font-semibold text-gray-500">
                        Audience: {n.target_audience}
                      </span>
                      <span className="text-[11px] text-gray-400">• {n.publish_date}</span>
                    </div>
                    <h4 className="font-bold text-sm text-gray-900">{n.title}</h4>
                    {n.bangla_title && (
                      <p className="text-xs text-[#087443] font-medium">{n.bangla_title}</p>
                    )}
                    <p className="text-xs text-gray-600 leading-relaxed pt-1">{n.content}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteNotice(n.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                    title="Delete Notice"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB C: ACADEMIC SETTINGS */}
        {activeTab === 'academic_settings' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-6">
            <h3 className="text-sm font-bold text-gray-900">Academic & Session Rules</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-gray-50 border space-y-2">
                <span className="font-bold text-gray-800">Current Academic Session</span>
                <p className="text-sm font-extrabold text-[#087443]">2026 - 2027</p>
                <p className="text-[11px] text-gray-500">Begins: Jan 1, 2026 • Ends: Dec 31, 2026</p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border space-y-2">
                <span className="font-bold text-gray-800">Working Days Schedule</span>
                <p className="text-xs font-semibold text-gray-800">Sunday — Thursday (5 Days/Week)</p>
                <p className="text-[11px] text-gray-500">Weekend: Friday & Saturday</p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border space-y-2">
                <span className="font-bold text-gray-800">Attendance Late Grace Window</span>
                <p className="text-sm font-extrabold text-[#D9A441]">15 Minutes</p>
                <p className="text-[11px] text-gray-500">Roll calls past 08:45 AM recorded as Late</p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border space-y-2">
                <span className="font-bold text-gray-800">Default Institutional Language</span>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => setLanguage('en')}
                    className={`px-3 py-1 rounded-lg font-bold ${
                      language === 'en' ? 'bg-[#087443] text-white' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    English (EN)
                  </button>
                  <button
                    onClick={() => setLanguage('bn')}
                    className={`px-3 py-1 rounded-lg font-bold ${
                      language === 'bn' ? 'bg-[#087443] text-white' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    বাংলা (BN)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB E: SCHOOL BRANDING */}
        {activeTab === 'branding' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-6">
            <h3 className="text-sm font-bold text-gray-900">Brand Identity Palette & Assets</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-[#087443] mx-auto shadow-md" />
                <div>
                  <h4 className="font-bold text-xs text-gray-900">Primary Deep Emerald</h4>
                  <p className="text-xs font-mono text-gray-500">#087443</p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-[#064E3B] mx-auto shadow-md" />
                <div>
                  <h4 className="font-bold text-xs text-gray-900">Secondary Forest Green</h4>
                  <p className="text-xs font-mono text-gray-500">#064E3B</p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-[#D9A441] mx-auto shadow-md" />
                <div>
                  <h4 className="font-bold text-xs text-gray-900">Accent Warm Gold</h4>
                  <p className="text-xs font-mono text-gray-500">#D9A441</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB F: ACTIVITY LOGS */}
        {activeTab === 'logs' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Tamper-Proof Audit Trail</h3>
                <p className="text-xs text-gray-500">Immutable logging of attendance, admission, payments, and admin actions</p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                Protected by RLS
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Operator</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Module</th>
                    <th className="py-3 px-4">Action Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-mono text-[11px]">
                  {activityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-500">{log.created_at}</td>
                      <td className="py-3 px-4 font-bold text-gray-900 font-sans">{log.user_name}</td>
                      <td className="py-3 px-4 text-emerald-700">{log.user_role}</td>
                      <td className="py-3 px-4 font-semibold text-gray-700">{log.module}</td>
                      <td className="py-3 px-4 text-gray-800 font-sans">{typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB G: DATA MANAGEMENT */}
        {activeTab === 'data' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-6">
            <h3 className="text-sm font-bold text-gray-900">Institutional Backups & CSV Data Archives</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-2">
                <span className="font-bold text-gray-900">Student Directory Backup</span>
                <p className="text-[11px] text-gray-500">Download full enrollment dataset with guardian contacts.</p>
                <button
                  onClick={() => handleDataExport('Students')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#087443] bg-white border rounded-lg hover:bg-emerald-50 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Export Students CSV
                </button>
              </div>

              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-2">
                <span className="font-bold text-gray-900">Faculty Roster Archive</span>
                <p className="text-[11px] text-gray-500">Download teacher contracts, subjects, and salaries.</p>
                <button
                  onClick={() => handleDataExport('Teachers')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#087443] bg-white border rounded-lg hover:bg-emerald-50 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Export Teachers CSV
                </button>
              </div>

              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-2">
                <span className="font-bold text-gray-900">Attendance Cumulative Sheet</span>
                <p className="text-[11px] text-gray-500">Comprehensive daily roll calls for all academic classes.</p>
                <button
                  onClick={() => handleDataExport('Attendance')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#087443] bg-white border rounded-lg hover:bg-emerald-50 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Export Attendance CSV
                </button>
              </div>

              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-2">
                <span className="font-bold text-gray-900">Financial Ledger Export</span>
                <p className="text-[11px] text-gray-500">Invoices, payments, and expenses for tax & accounting audit.</p>
                <button
                  onClick={() => handleDataExport('Financials')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#087443] bg-white border rounded-lg hover:bg-emerald-50 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Export Financials CSV
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: PUBLISH NOTICE */}
        {isNoticeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Publish New Notice</h3>
                <button onClick={() => setIsNoticeModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleCreateNotice} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Notice Title (English) *</label>
                  <input
                    type="text"
                    required
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                    placeholder="e.g. Winter Vacation Schedule"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Notice Title (Bangla)</label>
                  <input
                    type="text"
                    value={noticeForm.bangla_title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, bangla_title: e.target.value })}
                    placeholder="বাংলায় নোটিশের শিরোনাম"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Category</label>
                    <select
                      value={noticeForm.category}
                      onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value as Notice['category'] })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    >
                      <option value="General">General</option>
                      <option value="Academic">Academic</option>
                      <option value="Exam">Exam</option>
                      <option value="Holiday">Holiday</option>
                      <option value="Financial">Financial</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Audience</label>
                    <select
                      value={noticeForm.target_audience}
                      onChange={(e) => setNoticeForm({ ...noticeForm, target_audience: e.target.value as Notice['target_audience'] })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    >
                      <option value="All">All School</option>
                      <option value="Students">Students Only</option>
                      <option value="Teachers">Teachers Only</option>
                      <option value="Parents">Parents Only</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Notice Body / Description *</label>
                  <textarea
                    rows={4}
                    required
                    value={noticeForm.content}
                    onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                    placeholder="Write notice details here..."
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsNoticeModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Publish Circular
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: PROVISION USER */}
        {isAddUserModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Provision System User Account</h3>
                <button onClick={() => setIsAddUserModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleAddUser} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={userForm.name}
                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                    placeholder="e.g. Mahbubul Alam"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    placeholder="user@edunexus.edu.bd"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Role</label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value as UserRole })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  >
                    <option value="school_admin">School Admin</option>
                    <option value="principal">Principal</option>
                    <option value="teacher">Teacher</option>
                    <option value="accountant">Accountant</option>
                    <option value="librarian">Librarian</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsAddUserModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Provision Account
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function AdministrationPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-gray-400">Loading Administration Module...</div>}>
      <AdministrationContent />
    </Suspense>
  );
}
