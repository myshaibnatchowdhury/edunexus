'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from '@/lib/context/appContext';
import { AuthModal } from '@/components/shared/AuthModal';
import { ToastContainer } from '@/components/shared/ToastContainer';
import {
  Sparkles,
  ArrowRight,
  Shield,
  Database,
  Smartphone,
  Languages,
  Users,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  CheckCircle,
  Clock,
  Award,
  Headphones,
  Zap,
  ShieldCheck,
} from 'lucide-react';

export default function LandingPage() {
  const { openAuthModal } = useApp();
  return (
    <div className="min-h-screen bg-[#F8F8F1] text-[#17251F] flex flex-col font-sans">
      {/* Top Header */}
      <header className="h-20 bg-white/90 backdrop-blur-md border-b border-[#E5EAE4] px-6 lg:px-12 flex items-center justify-between sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative w-11 h-11 bg-white rounded-xl p-1 shadow-sm flex items-center justify-center border border-emerald-100">
            <Image
              src="/logo.png"
              alt="EduNexus Logo"
              width={40}
              height={40}
              className="object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight leading-none text-[#087443]">
              Edu<span className="text-[#D9A441]">Nexus</span>
            </span>
            <span className="text-[10px] text-gray-500 font-semibold tracking-wider uppercase mt-1">
              Smart Education. Better Tomorrow.
            </span>
          </div>
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-600">
          <Link href="/dashboard" className="text-[#087443] hover:text-[#064E3B] transition">
            Home
          </Link>
          <Link href="/people" className="hover:text-[#087443] transition">
            People
          </Link>
          <Link href="/academics" className="hover:text-[#087443] transition">
            Academics
          </Link>
          <Link href="/finance" className="hover:text-[#087443] transition">
            Finance
          </Link>
          <Link href="/administration" className="hover:text-[#087443] transition">
            Administration
          </Link>
        </nav>

        {/* Action Buttons: Separate Admin vs Student */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => openAuthModal('student')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#D9A441] bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition shadow-xs"
          >
            <GraduationCap className="w-4 h-4 text-[#D9A441]" />
            <span>Student Portal</span>
          </button>

          <button
            onClick={() => openAuthModal('admin')}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#087443] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition shadow-xs"
          >
            <ShieldCheck className="w-4 h-4 text-[#087443]" />
            <span>Admin Login</span>
          </button>

          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#087443] to-[#064E3B] rounded-xl hover:shadow-lg hover:shadow-emerald-950/20 transition-all hover:scale-[1.02]"
          >
            <span>Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-6 lg:px-12 overflow-hidden bg-gradient-to-b from-[#F8F8F1] via-white to-[#F8F8F1]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200 text-[#087443] text-xs font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-[#D9A441]" />
                Next-Gen School Management System
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#17251F] leading-[1.12]">
                Smarter School Management with{' '}
                <span className="text-[#087443]">Edu</span>
                <span className="text-[#D9A441]">Nexus</span>
              </h1>

              <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl">
                A complete, AI-powered platform to manage students, teachers, academics, attendance, examinations, and finances — all connected securely to Supabase.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => openAuthModal('admin')}
                  className="flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-lg shadow-emerald-900/20 transition hover:scale-[1.02]"
                >
                  <ShieldCheck className="w-4 h-4 text-[#D9A441]" />
                  <span>Admin Console Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openAuthModal('student')}
                  className="flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-gray-800 bg-white border border-[#D9A441] hover:bg-amber-50 rounded-xl transition shadow-xs"
                >
                  <GraduationCap className="w-4 h-4 text-[#D9A441]" />
                  <span>Student Portal Login</span>
                </button>
              </div>

              {/* Trust markers */}
              <div className="pt-4 flex items-center gap-6 text-xs text-gray-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-[#087443]" /> Exactly 5 Unified Pages
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-[#087443]" /> Supabase Cloud + RLS
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-[#087443]" /> Bangla & English
                </span>
              </div>
            </div>

            {/* Right: Interactive Application Preview */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-emerald-900/10 bg-white group">
                <div className="p-3 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                    <span className="text-[11px] font-mono text-emerald-200 ml-2">edunexus.edu.bd/dashboard</span>
                  </div>
                  <span className="text-[11px] font-semibold bg-white/20 px-2 py-0.5 rounded text-white">Live System</span>
                </div>
                <div className="p-4 bg-gray-50 space-y-4">
                  {/* Top quick stats cards in preview */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-xs">
                      <p className="text-[10px] text-gray-400 uppercase font-bold">Students</p>
                      <p className="text-lg font-bold text-gray-900 mt-0.5">1,248</p>
                      <span className="text-[10px] text-emerald-600 font-semibold">↑ 12%</span>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-xs">
                      <p className="text-[10px] text-gray-400 uppercase font-bold">Teachers</p>
                      <p className="text-lg font-bold text-gray-900 mt-0.5">86</p>
                      <span className="text-[10px] text-emerald-600 font-semibold">↑ 5%</span>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-xs">
                      <p className="text-[10px] text-gray-400 uppercase font-bold">Classes</p>
                      <p className="text-lg font-bold text-gray-900 mt-0.5">32</p>
                      <span className="text-[10px] text-emerald-600 font-semibold">↑ 8%</span>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-xs">
                      <p className="text-[10px] text-gray-400 uppercase font-bold">Fees Collected</p>
                      <p className="text-lg font-bold text-[#087443] mt-0.5">৳ 4.5L</p>
                      <span className="text-[10px] text-emerald-600 font-semibold">↑ 15%</span>
                    </div>
                  </div>

                  {/* Attendance & Recent Activities banner */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-white rounded-xl border border-gray-100 shadow-xs flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-gray-800">Attendance Rate</p>
                        <p className="text-2xl font-black text-[#087443]">92%</p>
                        <p className="text-[10px] text-gray-400">1,148 / 1,248 Present</p>
                      </div>
                      <div className="w-16 h-16 rounded-full border-4 border-emerald-500 border-t-emerald-200 flex items-center justify-center text-xs font-bold text-[#087443]">
                        92%
                      </div>
                    </div>
                    <div className="p-3.5 bg-white rounded-xl border border-gray-100 shadow-xs space-y-1.5">
                      <p className="text-xs font-semibold text-gray-800">Recent Stream</p>
                      <p className="text-[11px] text-gray-600 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" /> New admission: STU-2026-1006
                      </p>
                      <p className="text-[11px] text-gray-600 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#D9A441]" /> Fee payment: ৳ 5,500 received
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Banner */}
      <section className="bg-white border-y border-[#E5EAE4] py-8 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#087443] flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900">20+ Modules</span>
            <span className="text-[10px] text-gray-500">Complete Solution</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D9A441] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900">AI Assistant</span>
            <span className="text-[10px] text-gray-500">Smart Insights</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900">Multi-User</span>
            <span className="text-[10px] text-gray-500">Admin, Teacher, Parent</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900">Enterprise Security</span>
            <span className="text-[10px] text-gray-500">Safe & Encrypted</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#087443] flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900">Supabase Cloud</span>
            <span className="text-[10px] text-gray-500">PostgreSQL Powered</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900">Responsive</span>
            <span className="text-[10px] text-gray-500">Mobile & Tablet</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Languages className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-gray-900">বাংলা & English</span>
            <span className="text-[10px] text-gray-500">Bilingual Support</span>
          </div>
        </div>
      </section>

      {/* The 5 Main Pages Section */}
      <section className="py-20 px-6 lg:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center space-y-3 mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-[#087443] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            Strict Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17251F]">
            5 Powerful Pages. Infinite Capabilities.
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
            No endless scattered menus or broken routes. All school operations are cleanly organized into five focused control centers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {/* 1. Dashboard */}
          <Link
            href="/dashboard"
            className="group p-6 bg-white rounded-2xl border border-[#E5EAE4] hover:border-[#087443] hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#087443] group-hover:bg-[#087443] group-hover:text-white transition flex items-center justify-center shadow-xs">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#D9A441] uppercase tracking-wider">Page 01</span>
                <h3 className="text-base font-bold text-gray-900 group-hover:text-[#087443] transition">
                  Dashboard
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Real-time KPI metrics, attendance gauges, enrollment charts, and instant action launchers.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-1.5 text-xs font-semibold text-[#087443]">
              <span>Open Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* 2. People */}
          <Link
            href="/people"
            className="group p-6 bg-white rounded-2xl border border-[#E5EAE4] hover:border-[#087443] hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition flex items-center justify-center shadow-xs">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#D9A441] uppercase tracking-wider">Page 02</span>
                <h3 className="text-base font-bold text-gray-900 group-hover:text-[#087443] transition">
                  Students & Teachers
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Full student enrollment, teacher appointment, detailed drawers, filters, CSV and PDF exports.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-1.5 text-xs font-semibold text-[#087443]">
              <span>Manage People</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* 3. Academics */}
          <Link
            href="/academics"
            className="group p-6 bg-white rounded-2xl border border-[#E5EAE4] hover:border-[#087443] hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-[#D9A441] group-hover:bg-[#D9A441] group-hover:text-white transition flex items-center justify-center shadow-xs">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#D9A441] uppercase tracking-wider">Page 03</span>
                <h3 className="text-base font-bold text-gray-900 group-hover:text-[#087443] transition">
                  Academics
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Classes, subjects, daily attendance sheets, examinations, GPA calculations, report cards & routines.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-1.5 text-xs font-semibold text-[#087443]">
              <span>Open Academics</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* 4. Finance */}
          <Link
            href="/finance"
            className="group p-6 bg-white rounded-2xl border border-[#E5EAE4] hover:border-[#087443] hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition flex items-center justify-center shadow-xs">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#D9A441] uppercase tracking-wider">Page 04</span>
                <h3 className="text-base font-bold text-gray-900 group-hover:text-[#087443] transition">
                  Finance
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Fee structures, invoice generation, payment receipts with bKash/Bank, expenses, and profit & loss.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-1.5 text-xs font-semibold text-[#087443]">
              <span>View Finance</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </Link>

          {/* 5. Administration */}
          <Link
            href="/administration"
            className="group p-6 bg-white rounded-2xl border border-[#E5EAE4] hover:border-[#087443] hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition flex items-center justify-center shadow-xs">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#D9A441] uppercase tracking-wider">Page 05</span>
                <h3 className="text-base font-bold text-gray-900 group-hover:text-[#087443] transition">
                  Administration
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  School profile, RBAC user permissions, academic settings, notice board, and audit activity logs.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-1.5 text-xs font-semibold text-[#087443]">
              <span>Admin Console</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </Link>
        </div>
      </section>

      {/* Footer Banner as in Concept */}
      <footer className="mt-auto bg-[#087443] text-white border-t border-[#064E3B] py-6 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-emerald-100">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 font-medium">
            <span className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#D9A441]" /> Trusted by 1000+ Schools
            </span>
            <span className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#D9A441]" /> 24/7 Support
            </span>
            <span className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#D9A441]" /> Easy to Use
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D9A441]" /> Built for the Future
            </span>
          </div>

          <div className="text-center md:text-right font-semibold">
            EduNexus — Complete School Management Ecosystem
          </div>
        </div>
      </footer>

      {/* Global Auth Modal & Notification Toasts */}
      <AuthModal />
      <ToastContainer />
    </div>
  );
}
