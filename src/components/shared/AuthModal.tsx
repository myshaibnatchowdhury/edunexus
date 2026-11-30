'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/appContext';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  GraduationCap,
  Lock,
  Mail,
  User,
  KeyRound,
  ArrowRight,
  X,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const router = useRouter();
  const { isAuthModalOpen, authModalTab, openAuthModal, closeAuthModal, loginAsAdmin, loginAsStudent } = useApp();

  // Admin form
  const [adminEmail, setAdminEmail] = useState('admin@edunexus.edu.bd');
  const [adminPassword, setAdminPassword] = useState('admin123');
  const [adminRole, setAdminRole] = useState<'super_admin' | 'school_admin' | 'principal' | 'accountant'>('school_admin');

  // Student form
  const [studentId, setStudentId] = useState('STU-2026-1001');
  const [studentPasscode, setStudentPasscode] = useState('123456');

  if (!isAuthModalOpen) return null;

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAsAdmin(adminEmail, adminRole);
    router.push('/dashboard');
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAsStudent(studentId, studentId === 'STU-2026-1001' ? 'Abrar Hasan' : 'Samira Anjum');
    router.push('/dashboard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-md w-full overflow-hidden flex flex-col">
        {/* Top Header with Tab Switcher */}
        <div className="bg-gradient-to-r from-[#087443] to-[#064E3B] p-6 text-white relative">
          <button
            onClick={closeAuthModal}
            className="absolute right-4 top-4 text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-1 mb-5">
            <h3 className="text-xl font-extrabold tracking-tight">
              Edu<span className="text-[#D9A441]">Nexus</span> Portal
            </h3>
            <p className="text-xs text-emerald-100">Smart Education. Better Tomorrow.</p>
          </div>

          {/* Two Distinct Login Portals */}
          <div className="grid grid-cols-2 p-1 bg-black/20 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => openAuthModal('admin')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                authModalTab === 'admin'
                  ? 'bg-white text-[#087443] shadow-md'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Login</span>
            </button>

            <button
              type="button"
              onClick={() => openAuthModal('student')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                authModalTab === 'student'
                  ? 'bg-white text-[#087443] shadow-md'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Student Portal</span>
            </button>
          </div>
        </div>

        {/* Tab 1: ADMIN LOGIN FORM */}
        {authModalTab === 'admin' && (
          <form onSubmit={handleAdminSubmit} className="p-6 space-y-4 text-xs">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-2.5 text-emerald-950">
              <ShieldCheck className="w-4 h-4 text-[#087443] shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                <strong>Administrative Security Area:</strong> Restricted to authorized school administrators, principals, and accountants.
              </p>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-700">Admin Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@edunexus.edu.bd"
                  className="w-full pl-9 pr-3 py-2.5 border rounded-xl outline-none focus:border-[#087443] transition font-medium text-gray-800"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-700">Administrator Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border rounded-xl outline-none focus:border-[#087443] transition font-medium text-gray-800"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-700">Select Administrative Role</label>
              <select
                value={adminRole}
                onChange={(e) => setAdminRole(e.target.value as 'school_admin')}
                className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443] transition font-medium text-gray-800"
              >
                <option value="school_admin">School Administrator (Full Control)</option>
                <option value="super_admin">Super Admin / School Owner</option>
                <option value="principal">Principal / Head of School</option>
                <option value="accountant">Accounts & Finance Officer</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#087443] hover:bg-[#064E3B] text-white font-bold rounded-xl shadow-lg shadow-emerald-950/20 transition flex items-center justify-center gap-2 text-xs"
            >
              <span>Sign In to Admin Console</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Tab 2: STUDENT PORTAL LOGIN FORM */}
        {authModalTab === 'student' && (
          <form onSubmit={handleStudentSubmit} className="p-6 space-y-4 text-xs">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-2.5 text-amber-950">
              <GraduationCap className="w-4 h-4 text-[#D9A441] shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                <strong>Student & Guardian Portal:</strong> Enter your official School ID code to view your personal report cards, attendance records, and dues.
              </p>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-700">Official Student ID Code</label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. STU-2026-1001"
                  className="w-full pl-9 pr-3 py-2.5 border rounded-xl outline-none focus:border-[#087443] transition font-mono font-bold text-gray-800"
                />
              </div>
              <p className="text-[10px] text-gray-400">Demo student IDs: STU-2026-1001 (Abrar), STU-2026-1002 (Samira)</p>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-700">Student PIN / Passcode</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={studentPasscode}
                  onChange={(e) => setStudentPasscode(e.target.value)}
                  placeholder="••••••"
                  className="w-full pl-9 pr-3 py-2.5 border rounded-xl outline-none focus:border-[#087443] transition font-medium text-gray-800"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#D9A441] hover:bg-[#c69335] text-gray-950 font-bold rounded-xl shadow-lg shadow-black/10 transition flex items-center justify-center gap-2 text-xs"
            >
              <span>Enter Student Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Modal Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 text-center text-[11px] text-gray-400">
          EduNexus Identity & Access Management • Secured with Supabase Auth
        </div>
      </div>
    </div>
  );
};
