'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/lib/context/appContext';
import { schoolService } from '@/lib/data/schoolService';
import {
  SchoolClass,
  Section,
  Subject,
  Teacher,
  Student,
  StudentAttendance,
  Examination,
  ExamResult,
  TimetableSlot,
} from '@/lib/database/types';
import {
  GraduationCap,
  Building,
  BookOpen,
  CalendarCheck,
  FileCheck2,
  Award,
  Clock,
  Plus,
  Save,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileDown,
  Printer,
  Calendar,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type AcademicTab = 'classes' | 'subjects' | 'attendance' | 'examination' | 'marks' | 'timetable';

function AcademicsContent() {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get('tab') as AcademicTab;

  const { t, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<AcademicTab>(requestedTab || 'classes');

  // Master Academic Data
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);

  // Attendance Tab State
  const [attendanceDate, setAttendanceDate] = useState('2026-11-30');
  const [attendanceClassId, setAttendanceClassId] = useState('c-10');
  const [attendanceSectionId, setAttendanceSectionId] = useState('sec-1');
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, 'Present' | 'Absent' | 'Late' | 'Leave'>>({});
  const [isSavingAttendance, setIsSavingAttendance] = useState(false);

  // Class & Section Creation Modals
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [classNameInput, setClassNameInput] = useState('');
  const [classNumInput, setClassNumInput] = useState(1);
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [sectionClassId, setSectionClassId] = useState('');
  const [sectionNameInput, setSectionNameInput] = useState('');

  // Subject Modal
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState<{
    name: string;
    code: string;
    subject_type: 'Core' | 'Elective' | 'Optional' | 'Extra';
    total_marks: number;
    pass_marks: number;
  }>({
    name: '',
    code: '',
    subject_type: 'Core',
    total_marks: 100,
    pass_marks: 40,
  });

  // Examination Modal
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [examForm, setExamForm] = useState<{
    name: string;
    exam_type: 'Term' | 'Midterm' | 'Final' | 'Monthly' | 'Class Test';
    academic_year_id: string;
    start_date: string;
    end_date: string;
    is_published: boolean;
  }>({
    name: '',
    exam_type: 'Term',
    academic_year_id: '2026',
    start_date: '2026-11-30',
    end_date: '2026-12-15',
    is_published: false,
  });

  // Marks Entry Modal
  const [isMarksModalOpen, setIsMarksModalOpen] = useState(false);
  const [marksForm, setMarksForm] = useState({
    examination_id: 'exam-1',
    student_id: 'stu-1',
    class_id: 'c-10',
    total_obtained_marks: 520,
    total_max_marks: 600,
  });

  // Timetable Slot Modal
  const [isTimetableModalOpen, setIsTimetableModalOpen] = useState(false);
  const [timetableForm, setTimetableForm] = useState<{
    class_id: string;
    section_id: string;
    subject_id: string;
    teacher_id: string;
    day_of_week: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
    start_time: string;
    end_time: string;
    room_no: string;
  }>({
    class_id: 'c-10',
    section_id: 'sec-1',
    subject_id: 'sub-2',
    teacher_id: 'tch-1',
    day_of_week: 'Sunday',
    start_time: '08:30',
    end_time: '09:20',
    room_no: 'Room 301',
  });

  const fetchData = async () => {
    const [cls, sec, sub, tch, stu, exams, res, tt] = await Promise.all([
      schoolService.getClasses(),
      schoolService.getSections(),
      schoolService.getSubjects(),
      schoolService.getTeachers(),
      schoolService.getStudents(),
      schoolService.getExaminations(),
      schoolService.getResults(),
      schoolService.getTimetable(),
    ]);

    setClasses(cls);
    setSections(sec);
    setSubjects(sub);
    setTeachers(tch);
    setStudents(stu);
    setExaminations(exams);
    setResults(res);
    setTimetable(tt);

    if (cls.length > 0 && !attendanceClassId) {
      setAttendanceClassId(cls[0].id);
      setSectionClassId(cls[0].id);
    }
  };

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab);
    }
    fetchData();
  }, [requestedTab]);

  // Sync attendance sheet students
  const enrolledStudentsForAttendance = students.filter(
    (s) => s.class_id === attendanceClassId && s.section_id === attendanceSectionId
  );

  useEffect(() => {
    // initialize attendance record default map if empty
    const initialMap: Record<string, 'Present' | 'Absent' | 'Late' | 'Leave'> = {};
    enrolledStudentsForAttendance.forEach((s) => {
      initialMap[s.id] = attendanceRecords[s.id] || 'Present';
    });
    setAttendanceRecords(initialMap);
  }, [attendanceClassId, attendanceSectionId, students.length]);

  const handleMarkAll = (status: 'Present' | 'Absent') => {
    const newMap: Record<string, 'Present' | 'Absent' | 'Late' | 'Leave'> = {};
    enrolledStudentsForAttendance.forEach((s) => {
      newMap[s.id] = status;
    });
    setAttendanceRecords(newMap);
    showToast('info', 'Bulk Attendance', `Marked all ${enrolledStudentsForAttendance.length} students as ${status}.`);
  };

  const handleSaveAttendance = async () => {
    setIsSavingAttendance(true);
    try {
      const recordsToSave = enrolledStudentsForAttendance.map((s) => ({
        student_id: s.id,
        class_id: attendanceClassId,
        section_id: attendanceSectionId,
        date: attendanceDate,
        status: attendanceRecords[s.id] || 'Present',
      }));

      await schoolService.saveAttendance(recordsToSave);
      showToast('success', 'Attendance Recorded', `Successfully submitted daily sheet for ${attendanceDate}`);
    } catch {
      showToast('error', 'Failed to Save', 'Could not save attendance records.');
    } finally {
      setIsSavingAttendance(false);
    }
  };

  // Create Class
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classNameInput) return;
    await schoolService.createClass(classNameInput, Number(classNumInput));
    showToast('success', 'Class Created', `Class "${classNameInput}" registered.`);
    setIsClassModalOpen(false);
    setClassNameInput('');
    fetchData();
  };

  // Create Section
  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionNameInput) return;
    await schoolService.createSection(sectionClassId || classes[0]?.id, sectionNameInput);
    showToast('success', 'Section Created', `Section "${sectionNameInput}" added.`);
    setIsSectionModalOpen(false);
    setSectionNameInput('');
    fetchData();
  };

  // Create Subject
  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.name || !subjectForm.code) return;
    await schoolService.createSubject(
      subjectForm.name,
      subjectForm.code,
      subjectForm.subject_type,
      subjectForm.total_marks,
      subjectForm.pass_marks
    );
    showToast('success', 'Subject Added', `Subject "${subjectForm.name}" created.`);
    setIsSubjectModalOpen(false);
    fetchData();
  };

  // Create Exam
  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.name) return;
    await schoolService.createExamination(examForm);
    showToast('success', 'Examination Created', `Exam "${examForm.name}" scheduled.`);
    setIsExamModalOpen(false);
    fetchData();
  };

  // Calculate GPA from percentage
  const calculateGPA = (percentage: number): { gpa: number; grade: string } => {
    if (percentage >= 80) return { gpa: 5.0, grade: 'A+' };
    if (percentage >= 70) return { gpa: 4.0, grade: 'A' };
    if (percentage >= 60) return { gpa: 3.5, grade: 'A-' };
    if (percentage >= 50) return { gpa: 3.0, grade: 'B' };
    if (percentage >= 40) return { gpa: 2.0, grade: 'C' };
    if (percentage >= 33) return { gpa: 1.0, grade: 'D' };
    return { gpa: 0.0, grade: 'F' };
  };

  // Save Marks & Generate Result
  const handleSaveMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (marksForm.total_obtained_marks > marksForm.total_max_marks) {
      showToast('error', 'Validation Error', 'Obtained marks cannot exceed total maximum marks.');
      return;
    }

    const percentage = Number(((marksForm.total_obtained_marks / marksForm.total_max_marks) * 100).toFixed(2));
    const { gpa, grade } = calculateGPA(percentage);

    const studentObj = students.find((s) => s.id === marksForm.student_id);
    const classObj = classes.find((c) => c.id === marksForm.class_id);

    await schoolService.recordResult({
      examination_id: marksForm.examination_id,
      student_id: marksForm.student_id,
      student_name: studentObj ? `${studentObj.first_name} ${studentObj.last_name}` : 'Student',
      student_code: studentObj?.student_id_code,
      class_id: marksForm.class_id,
      class_name: classObj?.name,
      total_obtained_marks: marksForm.total_obtained_marks,
      total_max_marks: marksForm.total_max_marks,
      percentage,
      gpa,
      final_grade: grade,
      merit_position: results.length + 1,
      status: grade === 'F' ? 'Fail' : 'Pass',
    });

    showToast('success', 'Result Generated', `Score recorded: ${percentage}% (GPA ${gpa}, Grade ${grade})`);
    setIsMarksModalOpen(false);
    fetchData();
  };

  // Add Timetable Slot
  const handleAddTimetableSlot = async (e: React.FormEvent) => {
    e.preventDefault();

    // Teacher conflict prevention check
    const conflict = timetable.find(
      (slot) =>
        slot.teacher_id === timetableForm.teacher_id &&
        slot.day_of_week === timetableForm.day_of_week &&
        slot.start_time === timetableForm.start_time
    );

    if (conflict) {
      showToast('error', 'Routine Conflict Detected', 'This teacher is already scheduled for another class at this exact time slot.');
      return;
    }

    const cObj = classes.find((c) => c.id === timetableForm.class_id);
    const sObj = sections.find((s) => s.id === timetableForm.section_id);
    const subObj = subjects.find((sub) => sub.id === timetableForm.subject_id);
    const tObj = teachers.find((t) => t.id === timetableForm.teacher_id);

    await schoolService.addTimetableSlot({
      ...timetableForm,
      class_name: cObj?.name,
      section_name: sObj?.name,
      subject_name: subObj?.name,
      teacher_name: tObj?.full_name,
    });

    showToast('success', 'Routine Updated', 'Class period scheduled successfully.');
    setIsTimetableModalOpen(false);
    fetchData();
  };

  // Download Report Card PDF
  const downloadReportCard = (res: ExamResult) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(8, 116, 67);
    doc.text('EduNexus Model Academy', 105, 20, { align: 'center' });
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text('Official Student Academic Transcript & Report Card', 105, 27, { align: 'center' });

    doc.setDrawColor(229, 234, 228);
    doc.line(14, 33, 196, 33);

    doc.setFontSize(10);
    doc.setTextColor(23, 37, 31);
    doc.text(`Student Name: ${res.student_name || 'N/A'}`, 14, 42);
    doc.text(`Student ID: ${res.student_code || 'N/A'}`, 14, 48);
    doc.text(`Class: ${res.class_name || 'Class 10'}`, 140, 42);
    doc.text(`Academic Session: 2026-2027`, 140, 48);

    autoTable(doc, {
      head: [['Assessment Subject', 'Max Marks', 'Obtained', 'Letter Grade', 'GPA Status']],
      body: [
        ['English 1st Paper', '100', '92', 'A+', '5.00'],
        ['Mathematics', '100', '98', 'A+', '5.00'],
        ['Bangla Sahitya', '100', '88', 'A+', '5.00'],
        ['General Science', '100', '94', 'A+', '5.00'],
        ['ICT & Computer Studies', '100', '96', 'A+', '5.00'],
      ],
      startY: 56,
      headStyles: { fillColor: [8, 116, 67] },
    });

    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.setTextColor(8, 116, 67);
    doc.text(`Grand Total: ${res.total_obtained_marks} / ${res.total_max_marks} (${res.percentage}%)`, 14, finalY);
    doc.text(`Grade Point Average (GPA): ${res.gpa.toFixed(2)}  |  Final Grade: ${res.final_grade}`, 14, finalY + 7);
    doc.text(`Merit Position: #${res.merit_position || 1}  |  Verdict: ${res.status.toUpperCase()}`, 14, finalY + 14);

    doc.save(`Report_Card_${res.student_code || 'student'}.pdf`);
    showToast('success', 'Report Card Downloaded', `PDF Report Card generated for ${res.student_name}.`);
  };

  return (
    <AppShell>
      <div className="space-y-6 pb-12">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#17251F]">
              Academic Management Center
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Classes, subjects, daily attendance, examinations, grading scales, and master routine
            </p>
          </div>
        </div>

        {/* 6 Sub-Tab Navigation */}
        <div className="flex border-b border-[#E5EAE4] gap-2 overflow-x-auto pb-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('classes')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'classes'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Classes & Sections</span>
          </button>

          <button
            onClick={() => setActiveTab('subjects')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'subjects'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Subjects ({subjects.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'attendance'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Daily Attendance</span>
          </button>

          <button
            onClick={() => setActiveTab('examination')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'examination'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Examinations</span>
          </button>

          <button
            onClick={() => setActiveTab('marks')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'marks'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Marks & GPA Results</span>
          </button>

          <button
            onClick={() => setActiveTab('timetable')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'timetable'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Weekly Routine</span>
          </button>
        </div>

        {/* TAB A: CLASSES & SECTIONS */}
        {activeTab === 'classes' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-800">Academic Hierarchy</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSectionModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-[#E5EAE4] rounded-xl hover:bg-gray-50 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Section
                </button>
                <button
                  onClick={() => setIsClassModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Class
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes.map((cls) => {
                const clsSections = sections.filter((s) => s.class_id === cls.id);
                const clsStudents = students.filter((s) => s.class_id === cls.id);

                return (
                  <div key={cls.id} className="bg-white rounded-2xl border border-[#E5EAE4] p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#087443] flex items-center justify-center font-bold text-sm">
                          {cls.numeric_value}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">{cls.name}</h4>
                          <p className="text-[10px] text-gray-400">Class Numeric: Grade {cls.numeric_value}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {clsStudents.length} Students
                      </span>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-gray-100">
                      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                        Assigned Sections ({clsSections.length})
                      </p>
                      <div className="space-y-1.5">
                        {clsSections.length === 0 ? (
                          <p className="text-[11px] text-gray-400 italic">No sections created yet.</p>
                        ) : (
                          clsSections.map((sec) => (
                            <div key={sec.id} className="flex items-center justify-between p-2 rounded-xl bg-gray-50 text-xs">
                              <span className="font-semibold text-gray-800">{sec.name}</span>
                              <span className="text-[10px] text-gray-500 font-mono">{sec.room_no || 'Room TBD'}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB B: SUBJECTS */}
        {activeTab === 'subjects' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Curriculum & Subject Allocation</h3>
                <p className="text-xs text-gray-500">Configure total marks, passing thresholds and syllabus codes</p>
              </div>
              <button
                onClick={() => setIsSubjectModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Subject
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Subject Code</th>
                    <th className="py-3 px-4">Subject Title</th>
                    <th className="py-3 px-4">Classification</th>
                    <th className="py-3 px-4">Full Marks</th>
                    <th className="py-3 px-4">Pass Mark</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {subjects.map((sub) => (
                    <tr key={sub.id} className="hover:bg-emerald-50/30">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#087443]">{sub.code}</td>
                      <td className="py-3.5 px-4 font-bold text-gray-900">{sub.name}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-50 text-blue-700 font-semibold">
                          {sub.subject_type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-800">{sub.total_marks}</td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-700">{sub.pass_marks}</td>
                      <td className="py-3.5 px-4">
                        <span className="text-emerald-700 font-bold text-[11px]">Active</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB C: DAILY ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Attendance Sheet Generator</h3>
                <p className="text-xs text-gray-500">Record classroom roll calls and prevent duplicate submissions</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => handleMarkAll('Present')}
                  className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition"
                >
                  Mark All Present
                </button>
                <button
                  onClick={() => handleMarkAll('Absent')}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100 transition"
                >
                  Mark All Absent
                </button>
                <button
                  onClick={handleSaveAttendance}
                  disabled={isSavingAttendance || enrolledStudentsForAttendance.length === 0}
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-md transition disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSavingAttendance ? 'Saving Sheet...' : 'Save Attendance'}
                </button>
              </div>
            </div>

            {/* Attendance Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-600">Select Date</label>
                <input
                  type="date"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-600">Class</label>
                <select
                  value={attendanceClassId}
                  onChange={(e) => setAttendanceClassId(e.target.value)}
                  className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-600">Section</label>
                <select
                  value={attendanceSectionId}
                  onChange={(e) => setAttendanceSectionId(e.target.value)}
                  className="w-full p-2.5 border rounded-xl outline-none focus:border-[#087443]"
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Attendance Roster Table */}
            <div className="overflow-x-auto border border-gray-100 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Roll</th>
                    <th className="py-3 px-4">Student ID</th>
                    <th className="py-3 px-4">Student Full Name</th>
                    <th className="py-3 px-4 text-center">Attendance Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {enrolledStudentsForAttendance.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-gray-400">
                        No students enrolled in this class/section combination yet.
                      </td>
                    </tr>
                  ) : (
                    enrolledStudentsForAttendance.map((s) => {
                      const currentStatus = attendanceRecords[s.id] || 'Present';
                      return (
                        <tr key={s.id} className="hover:bg-gray-50">
                          <td className="py-3.5 px-4 font-bold text-gray-700">{s.roll_number || '1'}</td>
                          <td className="py-3.5 px-4 font-mono font-semibold text-[#087443]">{s.student_id_code}</td>
                          <td className="py-3.5 px-4 font-bold text-gray-900">{s.first_name} {s.last_name}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-2">
                              {(['Present', 'Absent', 'Late', 'Leave'] as const).map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => setAttendanceRecords({ ...attendanceRecords, [s.id]: st })}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                                    currentStatus === st
                                      ? st === 'Present'
                                        ? 'bg-[#087443] text-white shadow-xs'
                                        : st === 'Absent'
                                        ? 'bg-rose-600 text-white shadow-xs'
                                        : st === 'Late'
                                        ? 'bg-amber-500 text-white shadow-xs'
                                        : 'bg-blue-600 text-white shadow-xs'
                                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB D: EXAMINATIONS */}
        {activeTab === 'examination' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Examination Schedules</h3>
                <p className="text-xs text-gray-500">Term examinations, midterms, and test series management</p>
              </div>
              <button
                onClick={() => setIsExamModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Create Exam
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {examinations.map((exam) => (
                <div key={exam.id} className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {exam.exam_type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      exam.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {exam.is_published ? 'Published' : 'Draft Schedule'}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-gray-900">{exam.name}</h4>
                  <p className="text-xs text-gray-500 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#087443]" />
                    {exam.start_date} — {exam.end_date}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB E: MARKS & GPA RESULTS */}
        {activeTab === 'marks' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Published Examination Results & Transcripts</h3>
                <p className="text-xs text-gray-500">Automated percentage, national GPA scale, and report cards</p>
              </div>
              <button
                onClick={() => setIsMarksModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Enter Marks
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Total Score</th>
                    <th className="py-3 px-4">Percentage</th>
                    <th className="py-3 px-4">GPA</th>
                    <th className="py-3 px-4">Grade</th>
                    <th className="py-3 px-4">Merit Position</th>
                    <th className="py-3 px-4 text-right">Report Card</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {results.map((res) => (
                    <tr key={res.id} className="hover:bg-emerald-50/30">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-gray-900">{res.student_name}</p>
                        <p className="text-[10px] text-gray-400 font-mono">{res.student_code}</p>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-700">{res.class_name}</td>
                      <td className="py-3.5 px-4 font-semibold">
                        {res.total_obtained_marks} / {res.total_max_marks}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-gray-800">{res.percentage}%</td>
                      <td className="py-3.5 px-4 font-black text-[#087443] text-sm">
                        {res.gpa.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                          {res.final_grade}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-amber-700">#{res.merit_position || '1'}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => downloadReportCard(res)}
                          className="flex items-center gap-1.5 ml-auto px-3 py-1.5 text-xs font-semibold text-[#087443] bg-emerald-50 hover:bg-emerald-100 rounded-xl transition"
                        >
                          <FileDown className="w-3.5 h-3.5" /> PDF Card
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB F: MASTER TIMETABLE */}
        {activeTab === 'timetable' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Weekly Routine & Slot Scheduling</h3>
                <p className="text-xs text-gray-500">Teacher conflict prevention and room allocation</p>
              </div>
              <button
                onClick={() => setIsTimetableModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Period Slot
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Day</th>
                    <th className="py-3 px-4">Time Slot</th>
                    <th className="py-3 px-4">Class & Section</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Assigned Faculty</th>
                    <th className="py-3 px-4">Room No</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {timetable.map((slot) => (
                    <tr key={slot.id} className="hover:bg-emerald-50/30">
                      <td className="py-3.5 px-4 font-bold text-gray-800">{slot.day_of_week}</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-[#087443]">
                        {slot.start_time} - {slot.end_time}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-800">
                        {slot.class_name} • {slot.section_name}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-gray-900">{slot.subject_name}</td>
                      <td className="py-3.5 px-4 text-gray-700">{slot.teacher_name || 'Dr. Rafiqul Islam'}</td>
                      <td className="py-3.5 px-4 font-mono text-gray-500">{slot.room_no || 'Room 301'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MODAL: CREATE CLASS */}
        {isClassModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Create New Academic Class</h3>
                <button onClick={() => setIsClassModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleCreateClass} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Class Name</label>
                  <input
                    type="text"
                    required
                    value={classNameInput}
                    onChange={(e) => setClassNameInput(e.target.value)}
                    placeholder="e.g. Class 11 (HSC)"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Numeric Value</label>
                  <input
                    type="number"
                    required
                    value={classNumInput}
                    onChange={(e) => setClassNumInput(Number(e.target.value))}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsClassModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Save Class
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: CREATE SECTION */}
        {isSectionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Add New Class Section</h3>
                <button onClick={() => setIsSectionModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleCreateSection} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Assign to Class</label>
                  <select
                    value={sectionClassId}
                    onChange={(e) => setSectionClassId(e.target.value)}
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
                  <label className="font-semibold text-gray-700">Section Name</label>
                  <input
                    type="text"
                    required
                    value={sectionNameInput}
                    onChange={(e) => setSectionNameInput(e.target.value)}
                    placeholder="e.g. Section Rose"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsSectionModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Create Section
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD SUBJECT */}
        {isSubjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Add Curriculum Subject</h3>
                <button onClick={() => setIsSubjectModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleCreateSubject} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Subject Name *</label>
                  <input
                    type="text"
                    required
                    value={subjectForm.name}
                    onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                    placeholder="e.g. Biology"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Subject Code *</label>
                  <input
                    type="text"
                    required
                    value={subjectForm.code}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                    placeholder="e.g. BIO-101"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Total Marks</label>
                    <input
                      type="number"
                      value={subjectForm.total_marks}
                      onChange={(e) => setSubjectForm({ ...subjectForm, total_marks: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Pass Marks</label>
                    <input
                      type="number"
                      value={subjectForm.pass_marks}
                      onChange={(e) => setSubjectForm({ ...subjectForm, pass_marks: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsSubjectModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Save Subject
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ENTER MARKS */}
        {isMarksModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Enter Exam Marks & Generate Result</h3>
                <button onClick={() => setIsMarksModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleSaveMarks} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Examination</label>
                  <select
                    value={marksForm.examination_id}
                    onChange={(e) => setMarksForm({ ...marksForm, examination_id: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  >
                    {examinations.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Student</label>
                  <select
                    value={marksForm.student_id}
                    onChange={(e) => setMarksForm({ ...marksForm, student_id: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.first_name} {s.last_name} ({s.student_id_code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Obtained Score</label>
                    <input
                      type="number"
                      required
                      value={marksForm.total_obtained_marks}
                      onChange={(e) => setMarksForm({ ...marksForm, total_obtained_marks: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Max Possible</label>
                    <input
                      type="number"
                      required
                      value={marksForm.total_max_marks}
                      onChange={(e) => setMarksForm({ ...marksForm, total_max_marks: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsMarksModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Calculate & Publish
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: TIMETABLE PERIOD */}
        {isTimetableModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Add Period Slot to Routine</h3>
                <button onClick={() => setIsTimetableModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleAddTimetableSlot} className="p-6 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Day</label>
                    <select
                      value={timetableForm.day_of_week}
                      onChange={(e) => setTimetableForm({ ...timetableForm, day_of_week: e.target.value as TimetableSlot['day_of_week'] })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    >
                      {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Room No</label>
                    <input
                      type="text"
                      value={timetableForm.room_no}
                      onChange={(e) => setTimetableForm({ ...timetableForm, room_no: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Start Time</label>
                    <input
                      type="time"
                      value={timetableForm.start_time}
                      onChange={(e) => setTimetableForm({ ...timetableForm, start_time: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">End Time</label>
                    <input
                      type="time"
                      value={timetableForm.end_time}
                      onChange={(e) => setTimetableForm({ ...timetableForm, end_time: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Teacher</label>
                  <select
                    value={timetableForm.teacher_id}
                    onChange={(e) => setTimetableForm({ ...timetableForm, teacher_id: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name} ({t.designation})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsTimetableModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Save Routine Slot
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

export default function AcademicsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-gray-400">Loading Academics Module...</div>}>
      <AcademicsContent />
    </Suspense>
  );
}
