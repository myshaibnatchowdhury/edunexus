'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/appContext';
import { schoolService } from '@/lib/data/schoolService';
import { Student, Teacher, Invoice } from '@/lib/database/types';
import { Search, User, GraduationCap, DollarSign, ArrowRight, X } from 'lucide-react';
import Link from 'next/link';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const { searchQuery, setSearchQuery } = useApp();
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      Promise.all([
        schoolService.getStudents(),
        schoolService.getTeachers(),
        schoolService.getInvoices(),
      ]).then(([s, t, inv]) => {
        setStudents(s);
        setTeachers(t);
        setInvoices(inv);
        setLoading(false);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const query = searchQuery.toLowerCase().trim();

  const filteredStudents = query
    ? students.filter(
        (s) =>
          s.first_name.toLowerCase().includes(query) ||
          s.last_name.toLowerCase().includes(query) ||
          s.student_id_code.toLowerCase().includes(query)
      ).slice(0, 4)
    : [];

  const filteredTeachers = query
    ? teachers.filter(
        (t) =>
          t.full_name.toLowerCase().includes(query) ||
          t.employee_id.toLowerCase().includes(query) ||
          t.designation.toLowerCase().includes(query)
      ).slice(0, 4)
    : [];

  const filteredInvoices = query
    ? invoices.filter(
        (inv) =>
          inv.invoice_number.toLowerCase().includes(query) ||
          inv.student_name?.toLowerCase().includes(query)
      ).slice(0, 4)
    : [];

  const hasResults = filteredStudents.length > 0 || filteredTeachers.length > 0 || filteredInvoices.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-xl w-full overflow-hidden flex flex-col">
        {/* Input */}
        <div className="p-4 border-b border-gray-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type to search students, teachers, invoices..."
            autoFocus
            className="flex-1 text-sm bg-transparent outline-none placeholder:text-gray-400 text-gray-900"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-2 py-1 rounded-md transition"
          >
            ESC
          </button>
        </div>

        {/* Results Area */}
        <div className="p-4 max-h-96 overflow-y-auto space-y-4">
          {loading ? (
            <div className="py-8 text-center text-xs text-gray-400">Loading directory...</div>
          ) : !query ? (
            <div className="py-8 text-center text-xs text-gray-400 space-y-1">
              <p>Type at least 1 character to search across EduNexus database.</p>
              <p className="text-[11px] text-gray-300">Try searching &quot;Abrar&quot;, &quot;Rafiqul&quot;, or &quot;INV&quot;</p>
            </div>
          ) : !hasResults ? (
            <div className="py-8 text-center text-xs text-gray-400">
              No matching records found for &quot;{searchQuery}&quot;.
            </div>
          ) : (
            <>
              {/* Students */}
              {filteredStudents.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#087443]" /> Students
                  </h4>
                  <div className="space-y-1">
                    {filteredStudents.map((s) => (
                      <Link
                        key={s.id}
                        href="/people"
                        onClick={onClose}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50/50 transition group border border-transparent hover:border-emerald-100"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#087443] flex items-center justify-center font-bold text-xs">
                            {s.first_name[0]}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-900 group-hover:text-[#087443]">
                              {s.first_name} {s.last_name}
                            </p>
                            <p className="text-[11px] text-gray-500 font-mono">{s.student_id_code} • Roll {s.roll_number}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#087443] transition-transform group-hover:translate-x-1" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Teachers */}
              {filteredTeachers.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#D9A441]" /> Teachers & Faculty
                  </h4>
                  <div className="space-y-1">
                    {filteredTeachers.map((t) => (
                      <Link
                        key={t.id}
                        href="/people"
                        onClick={onClose}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-amber-50/50 transition group border border-transparent hover:border-amber-100"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-amber-100 text-[#D9A441] flex items-center justify-center font-bold text-xs">
                            {t.full_name[0]}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-900 group-hover:text-[#087443]">
                              {t.full_name}
                            </p>
                            <p className="text-[11px] text-gray-500">{t.designation} • {t.employee_id}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#087443] transition-transform group-hover:translate-x-1" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Invoices */}
              {filteredInvoices.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-blue-500" /> Invoices & Fees
                  </h4>
                  <div className="space-y-1">
                    {filteredInvoices.map((inv) => (
                      <Link
                        key={inv.id}
                        href="/finance"
                        onClick={onClose}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50/50 transition group border border-transparent hover:border-blue-100"
                      >
                        <div>
                          <p className="text-xs font-semibold text-gray-900">
                            {inv.invoice_number} — {inv.student_name}
                          </p>
                          <p className="text-[11px] text-gray-500">৳ {inv.total_amount.toLocaleString()} • Status: {inv.status}</p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-blue-600 transition-transform group-hover:translate-x-1" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
