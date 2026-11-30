'use client';

import React, { useState, useEffect } from 'react';
import { useApp, Language } from '@/lib/context/appContext';
import { UserRole } from '@/lib/database/types';
import {
  Search,
  Bell,
  Globe,
  Calendar,
  ShieldCheck,
  ChevronDown,
  UserCheck,
  Database,
  GraduationCap,
} from 'lucide-react';
import { GlobalSearchModal } from '../shared/GlobalSearchModal';

export const Navbar: React.FC = () => {
  const {
    role,
    setRole,
    currentUser,
    openAuthModal,
    language,
    setLanguage,
    t,
    isSupabaseLive,
    setIsBackendModalOpen,
    showToast,
  } = useApp();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const rolesList: { id: UserRole; label: string; badge: string }[] = [
    { id: 'super_admin', label: 'Super Admin / Owner', badge: 'Full Access' },
    { id: 'school_admin', label: 'School Admin', badge: 'Admin Suite' },
    { id: 'principal', label: 'Principal', badge: 'Executive' },
    { id: 'teacher', label: 'Teacher / Faculty', badge: 'Academic' },
    { id: 'accountant', label: 'Accountant', badge: 'Finance' },
    { id: 'student', label: 'Student', badge: 'Portal' },
    { id: 'parent', label: 'Parent / Guardian', badge: 'Family' },
  ];

  const [currentDateFormatted, setCurrentDateFormatted] = useState('Mon, Nov 30, 2026');

  useEffect(() => {
    setCurrentDateFormatted(
      new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    );
  }, []);

  const toggleLanguage = () => {
    const nextLang: Language = language === 'en' ? 'bn' : 'en';
    setLanguage(nextLang);
    showToast('info', `Language Switched`, `Interface set to ${nextLang === 'en' ? 'English' : 'বাংলা'}`);
  };

  return (
    <>
      <header className="h-20 bg-white border-b border-[#E5EAE4] px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
        {/* Left: Global Search trigger */}
        <div className="flex items-center gap-4 flex-1 max-w-md">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#F8F8F1] border border-[#E5EAE4] text-xs text-gray-500 hover:border-emerald-300 hover:bg-emerald-50/30 transition shadow-xs"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-gray-400" />
              <span>{t('searchPlaceholder')}</span>
            </div>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] bg-white border border-gray-300 rounded text-gray-400 font-mono">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Academic Year & Date Pill */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#087443] border border-emerald-100 text-xs font-semibold">
            <Calendar className="w-3.5 h-3.5" />
            <span>2026-2027</span>
            <span className="text-emerald-300">•</span>
            <span className="text-gray-600 font-normal">{currentDateFormatted}</span>
          </div>

          {/* Database Connection Pill */}
          <button
            onClick={() => setIsBackendModalOpen(true)}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
              isSupabaseLive
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>{isSupabaseLive ? 'Supabase Live' : 'Demo Sandbox'}</span>
          </button>

          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8F8F1] border border-[#E5EAE4] hover:bg-gray-100 text-xs font-semibold text-gray-700 transition"
            title="Toggle English / বাংলা"
          >
            <Globe className="w-3.5 h-3.5 text-[#087443]" />
            <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              className="relative p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition"
              title="Notifications"
            >
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#D9A441] rounded-full ring-2 ring-white" />
            </button>

            {isNotificationOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Recent Notifications</h4>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">3 New</span>
                </div>
                <div className="py-2 divide-y divide-gray-50 text-xs space-y-2">
                  <div className="pt-2">
                    <p className="font-semibold text-gray-800">Fee payment received</p>
                    <p className="text-[11px] text-gray-500">Abrar Hasan paid ৳ 5,500 via bKash (2m ago)</p>
                  </div>
                  <div className="pt-2">
                    <p className="font-semibold text-gray-800">Attendance submitted</p>
                    <p className="text-[11px] text-gray-500">Class 10 - Section A attendance completed (15m ago)</p>
                  </div>
                  <div className="pt-2">
                    <p className="font-semibold text-gray-800">Notice Published</p>
                    <p className="text-[11px] text-gray-500">Annual Examination Routine published (1h ago)</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Role & User Profile Switcher */}
          <div className="relative">
            <button
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="flex items-center gap-2.5 p-1.5 pr-3 rounded-xl hover:bg-gray-100 transition border border-transparent hover:border-gray-200"
            >
              <div className={`w-9 h-9 rounded-xl text-white flex items-center justify-center font-bold text-sm shadow-sm ${
                role === 'student'
                  ? 'bg-gradient-to-tr from-[#D9A441] to-[#b37f26]'
                  : 'bg-gradient-to-tr from-[#087443] to-[#064E3B]'
              }`}>
                {role === 'student' ? 'ST' : 'AD'}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-gray-900 capitalize">
                    {role === 'student' ? (currentUser.studentIdCode || 'Student Portal') : 'Admin Portal'}
                  </span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </div>
                <span className={`text-[10px] font-semibold ${
                  role === 'student' ? 'text-[#D9A441]' : 'text-[#087443]'
                }`}>
                  {currentUser.name}
                </span>
              </div>
            </button>

            {isRoleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="p-2 border-b border-gray-100 mb-1">
                  <p className="text-xs font-bold text-gray-800">{currentUser.name}</p>
                  <p className="text-[11px] text-gray-500 font-mono">
                    {role === 'student' ? (currentUser.studentIdCode || 'Student ID: STU-2026-1001') : currentUser.email || 'admin@edunexus.edu.bd'}
                  </p>
                </div>

                <div className="p-1 space-y-1">
                  <button
                    onClick={() => {
                      setIsRoleDropdownOpen(false);
                      openAuthModal('admin');
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-xl text-xs text-gray-700 hover:bg-emerald-50 hover:text-[#087443] transition text-left font-semibold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#087443]" />
                    <span>Switch to Admin Login</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsRoleDropdownOpen(false);
                      openAuthModal('student');
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-xl text-xs text-gray-700 hover:bg-amber-50 hover:text-[#D9A441] transition text-left font-semibold"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-[#D9A441]" />
                    <span>Switch to Student Portal</span>
                  </button>
                </div>

                <div className="border-t border-gray-100 my-1 pt-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Role Simulation
                  </div>
                  {rolesList.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setRole(r.id);
                        setIsRoleDropdownOpen(false);
                        showToast('info', 'Switched Role', `Currently viewing as ${r.label}`);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition text-left ${
                        role === r.id
                          ? 'bg-emerald-50 text-[#087443] font-bold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {role === r.id && <UserCheck className="w-3.5 h-3.5 text-[#087443]" />}
                        {r.label}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">{r.badge}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Dialog Modal */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};
