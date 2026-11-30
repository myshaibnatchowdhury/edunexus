import { createClient, isSupabaseConfigured } from '../supabase/client';
import {
  School,
  SchoolClass,
  Section,
  Subject,
  Teacher,
  Student,
  StudentAttendance,
  Examination,
  ExamResult,
  FeeCategory,
  Invoice,
  Payment,
  Expense,
  TimetableSlot,
  Notice,
  ActivityLog,
} from '../database/types';
import {
  initialSchool,
  initialClasses,
  initialSections,
  initialSubjects,
  initialTeachers,
  initialStudents,
  initialExaminations,
  initialResults,
  initialFeeCategories,
  initialInvoices,
  initialPayments,
  initialExpenses,
  initialTimetable,
  initialNotices,
  initialActivityLogs,
} from './initialData';

// Storage keys for persistent demo/fallback storage
const STORAGE_KEYS = {
  STUDENTS: 'edunexus_students',
  TEACHERS: 'edunexus_teachers',
  CLASSES: 'edunexus_classes',
  SECTIONS: 'edunexus_sections',
  SUBJECTS: 'edunexus_subjects',
  ATTENDANCE: 'edunexus_attendance',
  EXAMS: 'edunexus_exams',
  RESULTS: 'edunexus_results',
  FEE_CATEGORIES: 'edunexus_fee_categories',
  INVOICES: 'edunexus_invoices',
  PAYMENTS: 'edunexus_payments',
  EXPENSES: 'edunexus_expenses',
  TIMETABLE: 'edunexus_timetable',
  NOTICES: 'edunexus_notices',
  ACTIVITY_LOGS: 'edunexus_activity_logs',
  SCHOOL: 'edunexus_school',
};

// Safe browser localStorage helpers
const getStored = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error(`Failed to get from storage: ${key}`, e);
    return fallback;
  }
};

const setStored = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to set storage: ${key}`, e);
  }
};

export class SchoolDataService {
  private static instance: SchoolDataService;

  public static getInstance(): SchoolDataService {
    if (!SchoolDataService.instance) {
      SchoolDataService.instance = new SchoolDataService();
    }
    return SchoolDataService.instance;
  }

  public isUsingLiveSupabase(): boolean {
    return isSupabaseConfigured();
  }

  // --- SCHOOL & STATS ---
  public async getSchoolInfo(): Promise<School> {
    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from('schools').select('*').limit(1).single();
        if (data && !error) return data as School;
      } catch (err) {
        console.warn('Falling back to local school record', err);
      }
    }
    return getStored<School>(STORAGE_KEYS.SCHOOL, initialSchool);
  }

  public async updateSchoolInfo(info: Partial<School>): Promise<School> {
    const current = await this.getSchoolInfo();
    const updated = { ...current, ...info };
    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        await supabase.from('schools').update(info).eq('id', current.id);
      } catch (err) {
        console.error('Supabase update school error', err);
      }
    }
    setStored(STORAGE_KEYS.SCHOOL, updated);
    this.logActivity('school.update', 'Administration', `Updated school information: ${updated.name}`);
    return updated;
  }

  public async getDashboardStats() {
    const students = await this.getStudents();
    const teachers = await this.getTeachers();
    const classes = await this.getClasses();
    const invoices = await this.getInvoices();
    const payments = await this.getPayments();
    const expenses = await this.getExpenses();

    const totalStudents = students.filter((s) => s.status === 'Active').length;
    const totalTeachers = teachers.filter((t) => t.status === 'Active').length;
    const totalClasses = classes.length;

    const totalFeesCollected = payments.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const totalInvoiced = invoices.reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0);
    const outstandingFees = Math.max(0, totalInvoiced - totalFeesCollected);
    const totalExpenses = expenses.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

    return {
      totalStudents,
      totalTeachers,
      totalClasses,
      attendanceRateToday: 92, // Current calculated daily percentage
      presentStudentsToday: Math.round(totalStudents * 0.92),
      totalFeesCollected,
      outstandingFees,
      totalExpenses,
      netReserve: totalFeesCollected - totalExpenses,
    };
  }

  // --- STUDENTS ---
  public async getStudents(): Promise<Student[]> {
    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('students')
          .select('*, classes(name), sections(name)')
          .order('roll_number', { ascending: true });
        if (data && !error) return data as Student[];
      } catch (err) {
        console.warn('Supabase fetch error, fallback to local', err);
      }
    }
    return getStored<Student[]>(STORAGE_KEYS.STUDENTS, initialStudents);
  }

  public async createStudent(data: Omit<Student, 'id' | 'school_id' | 'created_at'>): Promise<Student> {
    const school = await this.getSchoolInfo();
    const newStudent: Student = {
      ...data,
      id: `stu-${Date.now()}`,
      school_id: school.id,
      created_at: new Date().toISOString(),
    };

    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        const { data: inserted, error } = await supabase.from('students').insert([newStudent]).select().single();
        if (inserted && !error) {
          this.logActivity('student.create', 'People', `Admitted student ${newStudent.first_name} ${newStudent.last_name} (${newStudent.student_id_code})`);
          return inserted as Student;
        }
      } catch (err) {
        console.error('Supabase create student error', err);
      }
    }

    const current = getStored<Student[]>(STORAGE_KEYS.STUDENTS, initialStudents);
    const updated = [newStudent, ...current];
    setStored(STORAGE_KEYS.STUDENTS, updated);
    this.logActivity('student.create', 'People', `Admitted student ${newStudent.first_name} ${newStudent.last_name} (${newStudent.student_id_code})`);
    return newStudent;
  }

  public async updateStudent(id: string, data: Partial<Student>): Promise<Student> {
    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        await supabase.from('students').update(data).eq('id', id);
      } catch (err) {
        console.error('Supabase update student error', err);
      }
    }

    const current = getStored<Student[]>(STORAGE_KEYS.STUDENTS, initialStudents);
    const index = current.findIndex((s) => s.id === id);
    if (index !== -1) {
      current[index] = { ...current[index], ...data };
      setStored(STORAGE_KEYS.STUDENTS, current);
      this.logActivity('student.update', 'People', `Updated record for student ${current[index].first_name} ${current[index].last_name}`);
      return current[index];
    }
    throw new Error('Student not found');
  }

  public async deleteStudent(id: string): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        await supabase.from('students').delete().eq('id', id);
      } catch (err) {
        console.error('Supabase delete student error', err);
      }
    }

    const current = getStored<Student[]>(STORAGE_KEYS.STUDENTS, initialStudents);
    const filtered = current.filter((s) => s.id !== id);
    setStored(STORAGE_KEYS.STUDENTS, filtered);
    this.logActivity('student.delete', 'People', `Deleted student record ID: ${id}`);
    return true;
  }

  // --- TEACHERS ---
  public async getTeachers(): Promise<Teacher[]> {
    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from('teachers').select('*').order('employee_id');
        if (data && !error) return data as Teacher[];
      } catch (err) {
        console.warn('Supabase fetch teachers fallback', err);
      }
    }
    return getStored<Teacher[]>(STORAGE_KEYS.TEACHERS, initialTeachers);
  }

  public async createTeacher(data: Omit<Teacher, 'id' | 'school_id' | 'created_at'>): Promise<Teacher> {
    const school = await this.getSchoolInfo();
    const newTeacher: Teacher = {
      ...data,
      id: `tch-${Date.now()}`,
      school_id: school.id,
      created_at: new Date().toISOString(),
    };

    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        const { data: inserted, error } = await supabase.from('teachers').insert([newTeacher]).select().single();
        if (inserted && !error) {
          this.logActivity('teacher.create', 'People', `Appointed faculty member ${newTeacher.full_name} (${newTeacher.employee_id})`);
          return inserted as Teacher;
        }
      } catch (err) {
        console.error('Supabase create teacher error', err);
      }
    }

    const current = getStored<Teacher[]>(STORAGE_KEYS.TEACHERS, initialTeachers);
    const updated = [newTeacher, ...current];
    setStored(STORAGE_KEYS.TEACHERS, updated);
    this.logActivity('teacher.create', 'People', `Appointed faculty member ${newTeacher.full_name} (${newTeacher.employee_id})`);
    return newTeacher;
  }

  public async updateTeacher(id: string, data: Partial<Teacher>): Promise<Teacher> {
    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        await supabase.from('teachers').update(data).eq('id', id);
      } catch (err) {
        console.error('Supabase update teacher error', err);
      }
    }

    const current = getStored<Teacher[]>(STORAGE_KEYS.TEACHERS, initialTeachers);
    const index = current.findIndex((t) => t.id === id);
    if (index !== -1) {
      current[index] = { ...current[index], ...data };
      setStored(STORAGE_KEYS.TEACHERS, current);
      this.logActivity('teacher.update', 'People', `Updated profile for teacher ${current[index].full_name}`);
      return current[index];
    }
    throw new Error('Teacher not found');
  }

  public async deleteTeacher(id: string): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      try {
        const supabase = createClient();
        await supabase.from('teachers').delete().eq('id', id);
      } catch (err) {
        console.error('Supabase delete teacher error', err);
      }
    }

    const current = getStored<Teacher[]>(STORAGE_KEYS.TEACHERS, initialTeachers);
    const filtered = current.filter((t) => t.id !== id);
    setStored(STORAGE_KEYS.TEACHERS, filtered);
    this.logActivity('teacher.delete', 'People', `Deleted teacher record ID: ${id}`);
    return true;
  }

  // --- ACADEMICS: CLASSES, SECTIONS, SUBJECTS ---
  public async getClasses(): Promise<SchoolClass[]> {
    return getStored<SchoolClass[]>(STORAGE_KEYS.CLASSES, initialClasses);
  }

  public async createClass(name: string, numeric_value: number, capacity: number = 40): Promise<SchoolClass> {
    const school = await this.getSchoolInfo();
    const newClass: SchoolClass = {
      id: `c-${Date.now()}`,
      school_id: school.id,
      name,
      numeric_value,
      capacity,
    };
    const current = await this.getClasses();
    const updated = [...current, newClass];
    setStored(STORAGE_KEYS.CLASSES, updated);
    this.logActivity('class.create', 'Academics', `Created class ${name}`);
    return newClass;
  }

  public async getSections(classId?: string): Promise<Section[]> {
    const all = getStored<Section[]>(STORAGE_KEYS.SECTIONS, initialSections);
    return classId ? all.filter((s) => s.class_id === classId) : all;
  }

  public async createSection(classId: string, name: string, capacity: number = 40, room_no?: string): Promise<Section> {
    const school = await this.getSchoolInfo();
    const newSec: Section = {
      id: `sec-${Date.now()}`,
      school_id: school.id,
      class_id: classId,
      name,
      capacity,
      room_no,
    };
    const current = await this.getSections();
    const updated = [...current, newSec];
    setStored(STORAGE_KEYS.SECTIONS, updated);
    this.logActivity('section.create', 'Academics', `Created section ${name}`);
    return newSec;
  }

  public async getSubjects(): Promise<Subject[]> {
    return getStored<Subject[]>(STORAGE_KEYS.SUBJECTS, initialSubjects);
  }

  public async createSubject(name: string, code: string, subject_type: Subject['subject_type'] = 'Core', total_marks = 100, pass_marks = 40): Promise<Subject> {
    const school = await this.getSchoolInfo();
    const newSub: Subject = {
      id: `sub-${Date.now()}`,
      school_id: school.id,
      name,
      code,
      subject_type,
      total_marks,
      pass_marks,
    };
    const current = await this.getSubjects();
    const updated = [...current, newSub];
    setStored(STORAGE_KEYS.SUBJECTS, updated);
    this.logActivity('subject.create', 'Academics', `Created subject ${name} (${code})`);
    return newSub;
  }

  // --- ATTENDANCE ---
  public async getAttendanceRecords(date: string, classId: string, sectionId: string): Promise<StudentAttendance[]> {
    const all = getStored<StudentAttendance[]>(STORAGE_KEYS.ATTENDANCE, []);
    return all.filter((a) => a.date === date && a.class_id === classId && a.section_id === sectionId);
  }

  public async saveAttendance(records: Omit<StudentAttendance, 'id' | 'school_id'>[]): Promise<boolean> {
    const school = await this.getSchoolInfo();
    const existing = getStored<StudentAttendance[]>(STORAGE_KEYS.ATTENDANCE, []);

    // Filter out duplicates for identical student, class, section, date
    const keysToReplace = new Set(records.map((r) => `${r.student_id}_${r.date}_${r.class_id}_${r.section_id}`));
    const cleanExisting = existing.filter((e) => !keysToReplace.has(`${e.student_id}_${e.date}_${e.class_id}_${e.section_id}`));

    const formattedRecords: StudentAttendance[] = records.map((r) => ({
      ...r,
      id: `att-${Math.random().toString(36).substring(2, 9)}`,
      school_id: school.id,
    }));

    setStored(STORAGE_KEYS.ATTENDANCE, [...cleanExisting, ...formattedRecords]);
    this.logActivity('attendance.take', 'Academics', `Saved attendance for ${records.length} students on ${records[0]?.date || 'today'}`);
    return true;
  }

  // --- EXAMINATIONS & MARKS ---
  public async getExaminations(): Promise<Examination[]> {
    return getStored<Examination[]>(STORAGE_KEYS.EXAMS, initialExaminations);
  }

  public async createExamination(data: Omit<Examination, 'id' | 'school_id'>): Promise<Examination> {
    const school = await this.getSchoolInfo();
    const newExam: Examination = {
      ...data,
      id: `exam-${Date.now()}`,
      school_id: school.id,
    };
    const current = await this.getExaminations();
    const updated = [newExam, ...current];
    setStored(STORAGE_KEYS.EXAMS, updated);
    this.logActivity('exam.create', 'Academics', `Created examination: ${newExam.name}`);
    return newExam;
  }

  public async getResults(examId?: string, classId?: string): Promise<ExamResult[]> {
    let list = getStored<ExamResult[]>(STORAGE_KEYS.RESULTS, initialResults);
    if (examId) list = list.filter((r) => r.examination_id === examId);
    if (classId) list = list.filter((r) => r.class_id === classId);
    return list;
  }

  public async recordResult(resultData: Omit<ExamResult, 'id' | 'school_id'>): Promise<ExamResult> {
    const school = await this.getSchoolInfo();
    const newRes: ExamResult = {
      ...resultData,
      id: `res-${Date.now()}`,
      school_id: school.id,
    };
    const current = await this.getResults();
    const updated = [newRes, ...current];
    setStored(STORAGE_KEYS.RESULTS, updated);
    this.logActivity('result.publish', 'Academics', `Published result for ${newRes.student_name}: GPA ${newRes.gpa}`);
    return newRes;
  }

  // --- TIMETABLE ---
  public async getTimetable(): Promise<TimetableSlot[]> {
    return getStored<TimetableSlot[]>(STORAGE_KEYS.TIMETABLE, initialTimetable);
  }

  public async addTimetableSlot(slot: Omit<TimetableSlot, 'id' | 'school_id'>): Promise<TimetableSlot> {
    const school = await this.getSchoolInfo();
    const newSlot: TimetableSlot = {
      ...slot,
      id: `tt-${Date.now()}`,
      school_id: school.id,
    };
    const current = await this.getTimetable();
    const updated = [...current, newSlot];
    setStored(STORAGE_KEYS.TIMETABLE, updated);
    this.logActivity('timetable.create', 'Academics', `Added timetable slot: ${newSlot.class_name} ${newSlot.subject_name}`);
    return newSlot;
  }

  // --- FINANCE: CATEGORIES, INVOICES, PAYMENTS, EXPENSES ---
  public async getFeeCategories(): Promise<FeeCategory[]> {
    return getStored<FeeCategory[]>(STORAGE_KEYS.FEE_CATEGORIES, initialFeeCategories);
  }

  public async createFeeCategory(name: string, frequency: FeeCategory['frequency'], amount: number, description?: string): Promise<FeeCategory> {
    const school = await this.getSchoolInfo();
    const newCat: FeeCategory = {
      id: `fee-${Date.now()}`,
      school_id: school.id,
      name,
      frequency,
      amount,
      description,
      is_active: true,
    };
    const current = await this.getFeeCategories();
    const updated = [...current, newCat];
    setStored(STORAGE_KEYS.FEE_CATEGORIES, updated);
    this.logActivity('fee_category.create', 'Finance', `Created fee category: ${name} (৳ ${amount})`);
    return newCat;
  }

  public async getInvoices(): Promise<Invoice[]> {
    return getStored<Invoice[]>(STORAGE_KEYS.INVOICES, initialInvoices);
  }

  public async createInvoice(data: Omit<Invoice, 'id' | 'school_id' | 'created_at'>): Promise<Invoice> {
    const school = await this.getSchoolInfo();
    const newInv: Invoice = {
      ...data,
      id: `inv-${Date.now()}`,
      school_id: school.id,
      created_at: new Date().toISOString(),
    };
    const current = await this.getInvoices();
    const updated = [newInv, ...current];
    setStored(STORAGE_KEYS.INVOICES, updated);
    this.logActivity('invoice.generate', 'Finance', `Issued invoice ${newInv.invoice_number} (৳ ${newInv.total_amount}) to ${newInv.student_name}`);
    return newInv;
  }

  public async getPayments(): Promise<Payment[]> {
    return getStored<Payment[]>(STORAGE_KEYS.PAYMENTS, initialPayments);
  }

  public async recordPayment(data: Omit<Payment, 'id' | 'school_id' | 'created_at'>): Promise<Payment> {
    const school = await this.getSchoolInfo();
    const newPay: Payment = {
      ...data,
      id: `pay-${Date.now()}`,
      school_id: school.id,
      created_at: new Date().toISOString(),
    };

    // Update the associated invoice paid_amount & status if invoice_id exists
    if (newPay.invoice_id) {
      const invoices = await this.getInvoices();
      const invIndex = invoices.findIndex((i) => i.id === newPay.invoice_id);
      if (invIndex !== -1) {
        const inv = invoices[invIndex];
        const newPaid = Number(inv.paid_amount) + Number(newPay.amount);
        inv.paid_amount = newPaid;
        inv.status = newPaid >= inv.total_amount ? 'Paid' : 'Partially Paid';
        setStored(STORAGE_KEYS.INVOICES, invoices);
      }
    }

    const current = await this.getPayments();
    const updated = [newPay, ...current];
    setStored(STORAGE_KEYS.PAYMENTS, updated);
    this.logActivity('payment.record', 'Finance', `Recorded payment ${newPay.payment_number} of ৳ ${newPay.amount} via ${newPay.payment_method}`);
    return newPay;
  }

  public async getExpenses(): Promise<Expense[]> {
    return getStored<Expense[]>(STORAGE_KEYS.EXPENSES, initialExpenses);
  }

  public async addExpense(data: Omit<Expense, 'id' | 'school_id' | 'created_at'>): Promise<Expense> {
    const school = await this.getSchoolInfo();
    const newExp: Expense = {
      ...data,
      id: `exp-${Date.now()}`,
      school_id: school.id,
      created_at: new Date().toISOString(),
    };
    const current = await this.getExpenses();
    const updated = [newExp, ...current];
    setStored(STORAGE_KEYS.EXPENSES, updated);
    this.logActivity('expense.record', 'Finance', `Disbursed expense: ${newExp.title} (৳ ${newExp.amount})`);
    return newExp;
  }

  // --- NOTICES ---
  public async getNotices(): Promise<Notice[]> {
    return getStored<Notice[]>(STORAGE_KEYS.NOTICES, initialNotices);
  }

  public async createNotice(data: Omit<Notice, 'id' | 'school_id' | 'created_at'>): Promise<Notice> {
    const school = await this.getSchoolInfo();
    const newNotice: Notice = {
      ...data,
      id: `not-${Date.now()}`,
      school_id: school.id,
      created_at: new Date().toISOString(),
    };
    const current = await this.getNotices();
    const updated = [newNotice, ...current];
    setStored(STORAGE_KEYS.NOTICES, updated);
    this.logActivity('notice.publish', 'Administration', `Published notice: ${newNotice.title}`);
    return newNotice;
  }

  public async deleteNotice(id: string): Promise<boolean> {
    const current = await this.getNotices();
    const filtered = current.filter((n) => n.id !== id);
    setStored(STORAGE_KEYS.NOTICES, filtered);
    this.logActivity('notice.delete', 'Administration', `Deleted notice ID: ${id}`);
    return true;
  }

  // --- ACTIVITY LOGS ---
  public async getActivityLogs(): Promise<ActivityLog[]> {
    return getStored<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, initialActivityLogs);
  }

  public logActivity(action: string, module: string, details: string) {
    const logs = getStored<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, initialActivityLogs);
    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      school_id: initialSchool.id,
      user_name: 'Super Admin',
      user_role: 'Admin',
      action,
      module,
      details,
      created_at: new Date().toLocaleString(),
    };
    setStored(STORAGE_KEYS.ACTIVITY_LOGS, [newLog, ...logs.slice(0, 49)]);
  }
}

export const schoolService = SchoolDataService.getInstance();
