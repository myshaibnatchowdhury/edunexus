'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/context/appContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Landmark,
  Shield,
  ChevronLeft,
  ChevronRight,
  Database,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { t, isSupabaseLive, setIsBackendModalOpen, role } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    {
      name: t('dashboard'),
      href: '/dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      name: t('people'),
      href: '/people',
      icon: Users,
      badge: role === 'student' ? 'Directory' : 'Students & Faculty',
    },
    {
      name: t('academics'),
      href: '/academics',
      icon: GraduationCap,
      badge: role === 'student' ? 'My Results & Routine' : 'Exams & Routine',
    },
    {
      name: t('finance'),
      href: '/finance',
      icon: Landmark,
      badge: role === 'student' ? 'My Fee Invoices' : 'Fees & Accounts',
    },
    {
      name: t('administration'),
      href: '/administration',
      icon: Shield,
      badge: role === 'student' ? 'Admin Only' : 'Settings & Logs',
      adminOnly: true,
    },
  ];

  return (
    <aside
      className={`relative flex flex-col bg-[#087443] text-white border-r border-[#064E3B] transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center px-4 border-b border-emerald-700/60 justify-between">
        <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
          <div className="relative w-10 h-10 shrink-0 bg-white rounded-xl p-1 shadow-md flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="EduNexus Logo"
              width={36}
              height={36}
              className="object-contain"
            />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="font-extrabold text-lg tracking-tight leading-none text-white">
                Edu<span className="text-[#D9A441]">Nexus</span>
              </span>
              <span className="text-[10px] text-emerald-200 uppercase tracking-widest mt-1 font-semibold flex items-center gap-1">
                {role === 'student' ? '🎓 Student Portal' : '🛡️ Admin Console'}
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Collapse Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-24 w-6 h-6 bg-white text-[#087443] border border-emerald-200 rounded-full flex items-center justify-center shadow-md hover:scale-110 transition z-40"
        title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* 5 Core Navigation Items */}
      <div className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 mb-2">
          {!collapsed && (
            <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-300/80">
              Main Navigation
            </span>
          )}
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-150 group relative ${
                isActive
                  ? 'bg-white text-[#087443] font-semibold shadow-lg shadow-emerald-950/20'
                  : 'text-emerald-100 hover:bg-emerald-700/60 hover:text-white'
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${
                  isActive ? 'text-[#087443]' : 'text-emerald-200'
                }`}
              />
              {!collapsed && (
                <div className="flex-1 flex items-center justify-between truncate">
                  <span>{item.name}</span>
                  {item.badge && (
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-mono ${
                      item.adminOnly && role === 'student'
                        ? 'bg-rose-500/30 text-rose-200'
                        : isActive
                        ? 'bg-emerald-100 text-[#087443]'
                        : 'bg-emerald-800/80 text-emerald-200'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}

              {/* Active Pill Indicator */}
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-[#D9A441] rounded-r-full" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Database & System Status Card at bottom */}
      <div className="p-3 border-t border-emerald-700/60">
        <button
          onClick={() => setIsBackendModalOpen(true)}
          className={`w-full p-2.5 rounded-xl border transition-all text-left flex items-center gap-2.5 ${
            isSupabaseLive
              ? 'bg-emerald-800/70 border-emerald-600/60 hover:bg-emerald-800 text-emerald-100'
              : 'bg-emerald-900/80 border-amber-500/40 hover:bg-emerald-900 text-amber-200'
          }`}
          title="Click to manage Supabase Connection"
        >
          <Database className={`w-4 h-4 shrink-0 ${isSupabaseLive ? 'text-emerald-300' : 'text-[#D9A441]'}`} />
          {!collapsed && (
            <div className="flex-1 truncate">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <span>{isSupabaseLive ? 'Supabase Live' : 'Demo Sandbox'}</span>
                {isSupabaseLive ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                )}
              </div>
              <p className="text-[10px] text-emerald-200/80 truncate">
                {isSupabaseLive ? 'PostgreSQL Active' : 'Click to bind Supabase'}
              </p>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
