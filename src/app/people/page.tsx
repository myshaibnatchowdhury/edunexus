'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/lib/context/appContext';
import { schoolService } from '@/lib/data/schoolService';
import { Student, Teacher, SchoolClass, Section } from '@/lib/database/types';
import {
  Users,
  GraduationCap,
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle,
  FileText,
  DollarSign,
  Award,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function PeopleContent() {
  const { t, showToast, currencySymbol } = useApp();
  const [activeTab, setActiveTab] = useState<'students' | 'teachers'>('students');
  const [loading, setLoading] = useState(true);

  // Data states
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<Section[]>([]);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  // Drawer / Modals
  const [selectedStudentForDrawer, setSelectedStudentForDrawer] = useState<Student | null>(null);
  const [selectedTeacherForDrawer, setSelectedTeacherForDrawer] = useState<Teacher | null>(null);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);

  // Student Form State
  const [studentForm, setStudentForm] = useState<{
    first_name: string;
    last_name: string;
    bangla_name: string;
    gender: 'Male' | 'Female' | 'Other';
    date_of_birth: string;
    blood_group: string;
    religion: string;
    class_id: string;
    section_id: string;
    roll_number: number;
    admission_date: string;
    student_id_code: string;
    status: 'Active' | 'Graduated' | 'Transferred' | 'Suspended';
    email: string;
    phone: string;
    guardian_name: string;
    guardian_phone: string;
    guardian_relation: string;
    present_address: string;
    permanent_address: string;
    previous_school: string;
  }>({
    first_name: '',
    last_name: '',
    bangla_name: '',
    gender: 'Male',
    date_of_birth: '2011-01-01',
    blood_group: 'B+',
    religion: 'Islam',
    class_id: 'c-10',
    section_id: 'sec-1',
    roll_number: 1,
    admission_date: '2026-11-30',
    student_id_code: 'STU-2026-1050',
    status: 'Active',
    email: '',
    phone: '',
    guardian_name: '',
    guardian_phone: '',
    guardian_relation: 'Father',
    present_address: '',
    permanent_address: '',
    previous_school: '',
  });

  // Teacher Form State
  const [teacherForm, setTeacherForm] = useState<{
    employee_id: string;
    full_name: string;
    bangla_name: string;
    gender: 'Male' | 'Female' | 'Other';
    email: string;
    phone: string;
    designation: string;
    qualification: string;
    joining_date: string;
    salary: number;
    status: 'Active' | 'On Leave' | 'Resigned' | 'Retired';
    address: string;
  }>({
    employee_id: 'TCH-2026-15',
    full_name: '',
    bangla_name: '',
    gender: 'Male',
    email: '',
    phone: '',
    designation: 'Assistant Teacher',
    qualification: 'M.Sc / B.Ed',
    joining_date: '2026-11-30',
    salary: 45000,
    status: 'Active',
    address: '',
  });

  const fetchData = async () => {
    setLoading(false);
    const [stu, tch, cls, sec] = await Promise.all([
      schoolService.getStudents(),
      schoolService.getTeachers(),
      schoolService.getClasses(),
      schoolService.getSections(),
    ]);
    setStudents(stu);
    setTeachers(tch);
    setClasses(cls);
    setSections(sec);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered Students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.student_id_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.guardian_name && s.guardian_name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesClass = selectedClassFilter === 'ALL' || s.class_id === selectedClassFilter;
    const matchesStatus = selectedStatusFilter === 'ALL' || s.status === selectedStatusFilter;

    return matchesSearch && matchesClass && matchesStatus;
  });

  // Filtered Teachers
  const filteredTeachers = teachers.filter((t) => {
    const matchesSearch =
      t.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.designation.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = selectedStatusFilter === 'ALL' || t.status === selectedStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Student Save (Create / Update)
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStudentId) {
        await schoolService.updateStudent(editingStudentId, studentForm);
        showToast('success', 'Student Updated', `${studentForm.first_name} ${studentForm.last_name} record saved.`);
      } else {
        await schoolService.createStudent(studentForm);
        showToast('success', 'Student Admitted', `${studentForm.first_name} ${studentForm.last_name} registered successfully.`);
      }
      setIsStudentModalOpen(false);
      setEditingStudentId(null);
      fetchData();
    } catch {
      showToast('error', 'Error Saving Record', 'Failed to save student.');
    }
  };

  // Teacher Save (Create / Update)
  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTeacherId) {
        await schoolService.updateTeacher(editingTeacherId, teacherForm);
        showToast('success', 'Teacher Updated', `${teacherForm.full_name} profile updated.`);
      } else {
        await schoolService.createTeacher(teacherForm);
        showToast('success', 'Teacher Appointed', `${teacherForm.full_name} added to faculty roster.`);
      }
      setIsTeacherModalOpen(false);
      setEditingTeacherId(null);
      fetchData();
    } catch {
      showToast('error', 'Error Saving Record', 'Failed to save teacher.');
    }
  };

  // Delete handlers
  const handleDeleteStudent = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove student "${name}"?`)) {
      await schoolService.deleteStudent(id);
      showToast('info', 'Student Removed', `${name} has been archived.`);
      fetchData();
    }
  };

  const handleDeleteTeacher = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove teacher "${name}"?`)) {
      await schoolService.deleteTeacher(id);
      showToast('info', 'Teacher Removed', `${name} removed from active roster.`);
      fetchData();
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (activeTab === 'students') {
      const headers = ['ID Code,First Name,Last Name,Gender,Class,Roll,Guardian,Phone,Status'];
      const rows = filteredStudents.map((s) =>
        `"${s.student_id_code}","${s.first_name}","${s.last_name}","${s.gender}","${s.class_id}","${s.roll_number || ''}","${s.guardian_name || ''}","${s.phone || ''}","${s.status}"`
      );
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `EduNexus_Students_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('success', 'CSV Exported', 'Student list downloaded.');
    } else {
      const headers = ['Employee ID,Name,Gender,Designation,Phone,Email,Joining Date,Status'];
      const rows = filteredTeachers.map((t) =>
        `"${t.employee_id}","${t.full_name}","${t.gender}","${t.designation}","${t.phone}","${t.email}","${t.joining_date}","${t.status}"`
      );
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `EduNexus_Teachers_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('success', 'CSV Exported', 'Faculty roster downloaded.');
    }
  };

  // Export PDF
  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(8, 116, 67);
    doc.text('EduNexus Model Academy', 14, 20);
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text(
      activeTab === 'students' ? 'Official Student Enrollment Directory' : 'Faculty & Academic Staff Roster',
      14,
      28
    );

    if (activeTab === 'students') {
      const body = filteredStudents.map((s) => [
        s.student_id_code,
        `${s.first_name} ${s.last_name}`,
        s.class_id,
        s.roll_number?.toString() || '—',
        s.guardian_name || '—',
        s.phone || '—',
        s.status,
      ]);
      autoTable(doc, {
        head: [['Student ID', 'Full Name', 'Class', 'Roll', 'Guardian', 'Phone', 'Status']],
        body: body,
        startY: 34,
        headStyles: { fillColor: [8, 116, 67] },
      });
      doc.save(`EduNexus_Students_${Date.now()}.pdf`);
    } else {
      const body = filteredTeachers.map((t) => [
        t.employee_id,
        t.full_name,
        t.designation,
        t.phone,
        t.email,
        t.joining_date,
        t.status,
      ]);
      autoTable(doc, {
        head: [['Employee ID', 'Full Name', 'Designation', 'Phone', 'Email', 'Joined', 'Status']],
        body: body,
        startY: 34,
        headStyles: { fillColor: [8, 116, 67] },
      });
      doc.save(`EduNexus_Teachers_${Date.now()}.pdf`);
    }
    showToast('success', 'PDF Exported', 'Document generated and downloaded.');
  };

  const getClassName = (cid: string) => {
    const c = classes.find((item) => item.id === cid);
    return c ? c.name : cid;
  };

  const getSectionName = (secId: string) => {
    const s = sections.find((item) => item.id === secId);
    return s ? s.name : secId;
  };

  return (
    <AppShell>
      <div className="space-y-6 pb-12">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#17251F]">
              People Management Center
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Complete student enrollment records, faculty profiles, and guardian directories
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-[#E5EAE4] rounded-xl hover:bg-gray-50 transition shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              {t('exportCsv')}
            </button>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-[#E5EAE4] rounded-xl hover:bg-gray-50 transition shadow-xs"
            >
              <FileText className="w-3.5 h-3.5" />
              {t('exportPdf')}
            </button>
            {activeTab === 'students' ? (
              <button
                onClick={() => {
                  setEditingStudentId(null);
                  setStudentForm({
                    ...studentForm,
                    first_name: '',
                    last_name: '',
                    guardian_name: '',
                    guardian_phone: '',
                    student_id_code: `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                  });
                  setIsStudentModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl transition shadow-md shadow-emerald-950/20"
              >
                <Plus className="w-4 h-4" />
                Add Student
              </button>
            ) : (
              <button
                onClick={() => {
                  setEditingTeacherId(null);
                  setTeacherForm({
                    ...teacherForm,
                    full_name: '',
                    email: '',
                    phone: '',
                    employee_id: `TCH-2026-${Math.floor(10 + Math.random() * 90)}`,
                  });
                  setIsTeacherModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl transition shadow-md shadow-emerald-950/20"
              >
                <Plus className="w-4 h-4" />
                Add Teacher
              </button>
            )}
          </div>
        </div>

        {/* Tab Toggle Navigation */}
        <div className="flex border-b border-[#E5EAE4] gap-6">
          <button
            onClick={() => setActiveTab('students')}
            className={`flex items-center gap-2 pb-3 text-sm font-bold border-b-2 transition ${
              activeTab === 'students'
                ? 'border-[#087443] text-[#087443]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Students Directory</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-50 text-[#087443]">
              {students.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('teachers')}
            className={`flex items-center gap-2 pb-3 text-sm font-bold border-b-2 transition ${
              activeTab === 'teachers'
                ? 'border-[#087443] text-[#087443]'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Teachers & Faculty</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-50 text-[#D9A441]">
              {teachers.length}
            </span>
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#E5EAE4] shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-[240px] max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  activeTab === 'students'
                    ? 'Search by student name, ID, guardian...'
                    : 'Search teacher name, employee ID, designation...'
                }
                className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#087443] focus:bg-white transition"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {activeTab === 'students' && (
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-gray-400" />
                <select
                  value={selectedClassFilter}
                  onChange={(e) => setSelectedClassFilter(e.target.value)}
                  className="p-2 bg-gray-50 border border-gray-200 rounded-xl outline-none text-gray-700"
                >
                  <option value="ALL">All Classes</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="p-2 bg-gray-50 border border-gray-200 rounded-xl outline-none text-gray-700"
              >
                <option value="ALL">All Status</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Graduated">Graduated</option>
                <option value="Transferred">Transferred</option>
              </select>
            </div>
          </div>
        </div>

        {/* TAB A: STUDENTS TABLE */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b border-[#E5EAE4] text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">Student ID</th>
                    <th className="py-3.5 px-4">Student Name</th>
                    <th className="py-3.5 px-4">Class & Section</th>
                    <th className="py-3.5 px-4">Guardian</th>
                    <th className="py-3.5 px-4">Phone</th>
                    <th className="py-3.5 px-4">Admission</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-gray-400">
                        No students match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s) => (
                      <tr key={s.id} className="hover:bg-emerald-50/40 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#087443]">
                          {s.student_id_code}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#087443] flex items-center justify-center font-bold text-xs shrink-0">
                              {s.first_name[0]}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">
                                {s.first_name} {s.last_name}
                              </p>
                              {s.bangla_name && (
                                <p className="text-[10px] text-gray-400">{s.bangla_name}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-gray-800">
                            {getClassName(s.class_id)}
                          </span>
                          <span className="text-gray-400 block text-[10px]">
                            {getSectionName(s.section_id)} • Roll {s.roll_number || '1'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-gray-800">{s.guardian_name || '—'}</p>
                          <p className="text-[10px] text-gray-400">{s.guardian_relation || 'Parent'}</p>
                        </td>
                        <td className="py-3.5 px-4 text-gray-600 font-mono text-[11px]">
                          {s.phone || s.guardian_phone || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-gray-500">
                          {s.admission_date}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            s.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedStudentForDrawer(s)}
                              title="View Full Profile Drawer"
                              className="p-1.5 text-gray-500 hover:text-[#087443] hover:bg-emerald-50 rounded-lg transition"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingStudentId(s.id);
                                setStudentForm({
                                  first_name: s.first_name,
                                  last_name: s.last_name,
                                  bangla_name: s.bangla_name || '',
                                  gender: s.gender,
                                  date_of_birth: s.date_of_birth,
                                  blood_group: s.blood_group || 'B+',
                                  religion: s.religion || 'Islam',
                                  class_id: s.class_id,
                                  section_id: s.section_id,
                                  roll_number: s.roll_number || 1,
                                  admission_date: s.admission_date,
                                  student_id_code: s.student_id_code,
                                  status: s.status,
                                  email: s.email || '',
                                  phone: s.phone || '',
                                  guardian_name: s.guardian_name || '',
                                  guardian_phone: s.guardian_phone || '',
                                  guardian_relation: s.guardian_relation || 'Father',
                                  present_address: s.present_address || '',
                                  permanent_address: s.permanent_address || '',
                                  previous_school: s.previous_school || '',
                                });
                                setIsStudentModalOpen(true);
                              }}
                              title="Edit Record"
                              className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(s.id, `${s.first_name} ${s.last_name}`)}
                              title="Delete Record"
                              className="p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB B: TEACHERS TABLE */}
        {activeTab === 'teachers' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b border-[#E5EAE4] text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">Employee ID</th>
                    <th className="py-3.5 px-4">Faculty Member</th>
                    <th className="py-3.5 px-4">Designation & Qualifications</th>
                    <th className="py-3.5 px-4">Contact</th>
                    <th className="py-3.5 px-4">Joining Date</th>
                    <th className="py-3.5 px-4">Remuneration</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTeachers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-gray-400">
                        No faculty members match the filter.
                      </td>
                    </tr>
                  ) : (
                    filteredTeachers.map((t) => (
                      <tr key={t.id} className="hover:bg-amber-50/40 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#D9A441]">
                          {t.employee_id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-amber-100 text-[#D9A441] flex items-center justify-center font-bold text-xs shrink-0">
                              {t.full_name[0]}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">{t.full_name}</p>
                              {t.bangla_name && (
                                <p className="text-[10px] text-gray-400">{t.bangla_name}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-gray-800">{t.designation}</span>
                          <span className="text-gray-400 block text-[10px]">{t.qualification}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-mono text-gray-800 text-[11px]">{t.phone}</p>
                          <p className="text-[10px] text-gray-400">{t.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-gray-500">{t.joining_date}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">
                          {currencySymbol} {t.salary.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedTeacherForDrawer(t)}
                              title="View Full Profile Drawer"
                              className="p-1.5 text-gray-500 hover:text-[#087443] hover:bg-emerald-50 rounded-lg transition"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingTeacherId(t.id);
                                setTeacherForm({
                                  employee_id: t.employee_id,
                                  full_name: t.full_name,
                                  bangla_name: t.bangla_name || '',
                                  gender: t.gender,
                                  email: t.email,
                                  phone: t.phone,
                                  designation: t.designation,
                                  qualification: t.qualification,
                                  joining_date: t.joining_date,
                                  salary: t.salary,
                                  status: t.status,
                                  address: t.address || '',
                                });
                                setIsTeacherModalOpen(true);
                              }}
                              title="Edit Record"
                              className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteTeacher(t.id, t.full_name)}
                              title="Delete Record"
                              className="p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* STUDENT PROFILE DRAWER */}
        {selectedStudentForDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
              {/* Drawer Header */}
              <div className="p-6 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-base border border-white/30">
                    {selectedStudentForDrawer.first_name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-base">
                      {selectedStudentForDrawer.first_name} {selectedStudentForDrawer.last_name}
                    </h3>
                    <p className="text-xs text-emerald-200 font-mono">
                      {selectedStudentForDrawer.student_id_code} • {getClassName(selectedStudentForDrawer.class_id)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStudentForDrawer(null)}
                  className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
                {/* Personal Information */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Personal Information
                  </h4>
                  <div className="grid grid-cols-2 gap-3 p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                    <div>
                      <span className="text-gray-400 block text-[10px]">Gender</span>
                      <span className="font-semibold text-gray-800">{selectedStudentForDrawer.gender}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Date of Birth</span>
                      <span className="font-semibold text-gray-800">{selectedStudentForDrawer.date_of_birth}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Blood Group</span>
                      <span className="font-semibold text-emerald-700">{selectedStudentForDrawer.blood_group || 'O+'}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Admission Date</span>
                      <span className="font-semibold text-gray-800">{selectedStudentForDrawer.admission_date}</span>
                    </div>
                  </div>
                </div>

                {/* Guardian & Contact */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Guardian & Contact
                  </h4>
                  <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 font-medium">Guardian Name:</span>
                      <span className="font-semibold text-gray-900">{selectedStudentForDrawer.guardian_name || 'Md. Anwarul Hasan'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 font-medium">Relation:</span>
                      <span className="font-semibold text-gray-900">{selectedStudentForDrawer.guardian_relation || 'Father'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 font-medium">Contact Phone:</span>
                      <span className="font-mono text-emerald-800 font-semibold">{selectedStudentForDrawer.phone || selectedStudentForDrawer.guardian_phone || '+880 1715-998877'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 font-medium">Address:</span>
                      <span className="text-gray-800 text-right">{selectedStudentForDrawer.present_address || 'Banani Block C, Dhaka'}</span>
                    </div>
                  </div>
                </div>

                {/* Academic & Attendance Summary */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Academic Performance & Attendance
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-100 text-center">
                      <Award className="w-5 h-5 text-[#087443] mx-auto mb-1" />
                      <span className="text-lg font-black text-[#087443]">GPA 5.00</span>
                      <p className="text-[10px] text-emerald-800">Term 1 Merit: 1st</p>
                    </div>
                    <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-100 text-center">
                      <Clock className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                      <span className="text-lg font-black text-blue-700">96.4%</span>
                      <p className="text-[10px] text-blue-800">Attendance Rate</p>
                    </div>
                  </div>
                </div>

                {/* Fee Status Summary */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Financial Ledger
                  </h4>
                  <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-800">November 2026 Tuition</p>
                      <p className="text-[10px] text-gray-400">Invoice: INV-2026-0001</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Paid (৳ 5,500)
                    </span>
                  </div>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => setSelectedStudentForDrawer(null)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-xl text-xs"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TEACHER PROFILE DRAWER */}
        {selectedTeacherForDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
              <div className="p-6 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-base border border-white/30">
                    {selectedTeacherForDrawer.full_name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-base">{selectedTeacherForDrawer.full_name}</h3>
                    <p className="text-xs text-amber-200 font-mono">
                      {selectedTeacherForDrawer.employee_id} • {selectedTeacherForDrawer.designation}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTeacherForDrawer(null)}
                  className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Faculty Details
                  </h4>
                  <div className="grid grid-cols-2 gap-3 p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                    <div>
                      <span className="text-gray-400 block text-[10px]">Academic Qualification</span>
                      <span className="font-semibold text-gray-800">{selectedTeacherForDrawer.qualification}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Joining Date</span>
                      <span className="font-semibold text-gray-800">{selectedTeacherForDrawer.joining_date}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Monthly Salary</span>
                      <span className="font-semibold text-emerald-800">
                        {currencySymbol} {selectedTeacherForDrawer.salary.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Employment Status</span>
                      <span className="font-semibold text-emerald-700">{selectedTeacherForDrawer.status}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Contact Details
                  </h4>
                  <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                    <p className="flex items-center gap-2 text-gray-700">
                      <Phone className="w-3.5 h-3.5 text-[#087443]" /> {selectedTeacherForDrawer.phone}
                    </p>
                    <p className="flex items-center gap-2 text-gray-700">
                      <Mail className="w-3.5 h-3.5 text-[#087443]" /> {selectedTeacherForDrawer.email}
                    </p>
                    <p className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-3.5 h-3.5 text-[#087443]" /> {selectedTeacherForDrawer.address || 'Dhaka, Bangladesh'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end">
                <button
                  onClick={() => setSelectedTeacherForDrawer(null)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-xl text-xs"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: ADD / EDIT STUDENT */}
        {isStudentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-5 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex items-center justify-between">
                <h3 className="font-bold text-sm">
                  {editingStudentId ? 'Edit Student Record' : 'Student Admission & Registration'}
                </h3>
                <button
                  onClick={() => setIsStudentModalOpen(false)}
                  className="text-white/70 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveStudent} className="p-6 overflow-y-auto space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">First Name *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.first_name}
                      onChange={(e) => setStudentForm({ ...studentForm, first_name: e.target.value })}
                      placeholder="e.g. Mahir"
                      className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Last Name *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.last_name}
                      onChange={(e) => setStudentForm({ ...studentForm, last_name: e.target.value })}
                      placeholder="e.g. Shahriar"
                      className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Bangla Name</label>
                    <input
                      type="text"
                      value={studentForm.bangla_name}
                      onChange={(e) => setStudentForm({ ...studentForm, bangla_name: e.target.value })}
                      placeholder="বাংলায় নাম"
                      className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Gender</label>
                    <select
                      value={studentForm.gender}
                      onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value as 'Male' | 'Female' })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Date of Birth</label>
                    <input
                      type="date"
                      value={studentForm.date_of_birth}
                      onChange={(e) => setStudentForm({ ...studentForm, date_of_birth: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Class</label>
                    <select
                      value={studentForm.class_id}
                      onChange={(e) => setStudentForm({ ...studentForm, class_id: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Section</label>
                    <select
                      value={studentForm.section_id}
                      onChange={(e) => setStudentForm({ ...studentForm, section_id: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    >
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Roll Number</label>
                    <input
                      type="number"
                      value={studentForm.roll_number}
                      onChange={(e) => setStudentForm({ ...studentForm, roll_number: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Guardian Name</label>
                    <input
                      type="text"
                      value={studentForm.guardian_name}
                      onChange={(e) => setStudentForm({ ...studentForm, guardian_name: e.target.value })}
                      placeholder="Father / Mother name"
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Guardian Phone</label>
                    <input
                      type="text"
                      value={studentForm.guardian_phone}
                      onChange={(e) => setStudentForm({ ...studentForm, guardian_phone: e.target.value })}
                      placeholder="+880 1711-xxxxxx"
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Email Address</label>
                    <input
                      type="email"
                      value={studentForm.email}
                      onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                      placeholder="student@edunexus.edu.bd"
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Present Address</label>
                    <input
                      type="text"
                      value={studentForm.present_address}
                      onChange={(e) => setStudentForm({ ...studentForm, present_address: e.target.value })}
                      placeholder="House, Road, City"
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setIsStudentModalOpen(false)}
                    className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#087443] hover:bg-[#064E3B] text-white font-semibold rounded-xl shadow-sm"
                  >
                    Save Student Record
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD / EDIT TEACHER */}
        {isTeacherModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-5 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex items-center justify-between">
                <h3 className="font-bold text-sm">
                  {editingTeacherId ? 'Edit Faculty Record' : 'Teacher Appointment & Registration'}
                </h3>
                <button
                  onClick={() => setIsTeacherModalOpen(false)}
                  className="text-white/70 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveTeacher} className="p-6 overflow-y-auto space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={teacherForm.full_name}
                      onChange={(e) => setTeacherForm({ ...teacherForm, full_name: e.target.value })}
                      placeholder="e.g. Dr. Rafiqul Islam"
                      className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Designation *</label>
                    <input
                      type="text"
                      required
                      value={teacherForm.designation}
                      onChange={(e) => setTeacherForm({ ...teacherForm, designation: e.target.value })}
                      placeholder="e.g. Senior Mathematics Specialist"
                      className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Phone *</label>
                    <input
                      type="text"
                      required
                      value={teacherForm.phone}
                      onChange={(e) => setTeacherForm({ ...teacherForm, phone: e.target.value })}
                      placeholder="+880 1819-xxxxxx"
                      className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={teacherForm.email}
                      onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                      placeholder="teacher@edunexus.edu.bd"
                      className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Qualifications</label>
                    <input
                      type="text"
                      value={teacherForm.qualification}
                      onChange={(e) => setTeacherForm({ ...teacherForm, qualification: e.target.value })}
                      placeholder="e.g. Ph.D / M.Sc in Mathematics"
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Monthly Remuneration (৳)</label>
                    <input
                      type="number"
                      value={teacherForm.salary}
                      onChange={(e) => setTeacherForm({ ...teacherForm, salary: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Joining Date</label>
                    <input
                      type="date"
                      value={teacherForm.joining_date}
                      onChange={(e) => setTeacherForm({ ...teacherForm, joining_date: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Status</label>
                    <select
                      value={teacherForm.status}
                      onChange={(e) => setTeacherForm({ ...teacherForm, status: e.target.value as 'Active' | 'On Leave' })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="On Leave">On Leave</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setIsTeacherModalOpen(false)}
                    className="px-4 py-2 border rounded-xl text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#087443] hover:bg-[#064E3B] text-white font-semibold rounded-xl shadow-sm"
                  >
                    Save Faculty Profile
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

export default function PeoplePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-gray-400">Loading People Directory...</div>}>
      <PeopleContent />
    </Suspense>
  );
}
