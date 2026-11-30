// EduNexus Master Database Types

export type UserRole =
  | 'super_admin'
  | 'school_admin'
  | 'principal'
  | 'teacher'
  | 'accountant'
  | 'student'
  | 'parent'
  | 'librarian';

export interface School {
  id: string;
  name: string;
  code: string;
  established_year?: number;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  website?: string;
  principal_name?: string;
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  currency: string;
  currency_symbol: string;
  is_active: boolean;
  created_at?: string;
}

export interface Profile {
  id: string;
  school_id: string;
  email: string;
  full_name: string;
  bangla_name?: string;
  avatar_url?: string;
  phone?: string;
  gender?: 'Male' | 'Female' | 'Other';
  address?: string;
  role?: UserRole;
  status: 'active' | 'inactive' | 'suspended';
  created_at?: string;
}

export interface AcademicYear {
  id: string;
  school_id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}

export interface SchoolClass {
  id: string;
  school_id: string;
  name: string;
  numeric_value: number;
  capacity: number;
  created_at?: string;
}

export interface Section {
  id: string;
  school_id: string;
  class_id: string;
  name: string;
  capacity: number;
  room_no?: string;
  class_teacher_id?: string;
  created_at?: string;
}

export interface Subject {
  id: string;
  school_id: string;
  name: string;
  code: string;
  subject_type: 'Core' | 'Elective' | 'Optional' | 'Extra';
  total_marks: number;
  pass_marks: number;
}

export interface Teacher {
  id: string;
  profile_id?: string;
  school_id: string;
  employee_id: string;
  full_name: string;
  bangla_name?: string;
  gender: 'Male' | 'Female' | 'Other';
  email: string;
  phone: string;
  designation: string;
  qualification: string;
  joining_date: string;
  salary: number;
  photo_url?: string;
  address?: string;
  status: 'Active' | 'On Leave' | 'Resigned' | 'Retired';
  created_at?: string;
}

export interface Student {
  id: string;
  profile_id?: string;
  school_id: string;
  student_id_code: string;
  first_name: string;
  last_name: string;
  bangla_name?: string;
  gender: 'Male' | 'Female' | 'Other';
  date_of_birth: string;
  blood_group?: string;
  religion?: string;
  academic_year_id?: string;
  class_id: string;
  section_id: string;
  roll_number?: number;
  admission_date: string;
  photo_url?: string;
  email?: string;
  phone?: string;
  present_address?: string;
  permanent_address?: string;
  previous_school?: string;
  status: 'Active' | 'Graduated' | 'Transferred' | 'Suspended';
  guardian_name?: string;
  guardian_phone?: string;
  guardian_relation?: string;
  created_at?: string;
}

export interface StudentAttendance {
  id: string;
  school_id: string;
  student_id: string;
  class_id: string;
  section_id: string;
  date: string;
  status: 'Present' | 'Absent' | 'Late' | 'Leave';
  remarks?: string;
  recorded_by?: string;
  student?: Student;
}

export interface Examination {
  id: string;
  school_id: string;
  academic_year_id: string;
  name: string;
  exam_type: 'Term' | 'Midterm' | 'Final' | 'Monthly' | 'Class Test';
  start_date: string;
  end_date: string;
  is_published: boolean;
  created_at?: string;
}

export interface ExamSubject {
  id: string;
  examination_id: string;
  class_id: string;
  subject_id: string;
  exam_date?: string;
  start_time?: string;
  end_time?: string;
  room_no?: string;
  total_marks: number;
  pass_marks: number;
}

export interface GradingScale {
  id: string;
  school_id: string;
  grade_name: string;
  grade_point: number;
  min_percentage: number;
  max_percentage: number;
  remarks?: string;
}

export interface Mark {
  id: string;
  school_id: string;
  examination_id: string;
  student_id: string;
  subject_id: string;
  class_id: string;
  theory_marks: number;
  practical_marks: number;
  total_marks: number;
  grade?: string;
  grade_point?: number;
  is_absent: boolean;
  remarks?: string;
  entered_by?: string;
}

export interface ExamResult {
  id: string;
  school_id: string;
  examination_id: string;
  student_id: string;
  student_name?: string;
  student_code?: string;
  class_id: string;
  class_name?: string;
  total_obtained_marks: number;
  total_max_marks: number;
  percentage: number;
  gpa: number;
  final_grade: string;
  merit_position?: number;
  status: 'Pass' | 'Fail' | 'Incomplete';
}

export interface FeeCategory {
  id: string;
  school_id: string;
  name: string;
  frequency: 'Monthly' | 'Term' | 'Yearly' | 'One-time';
  amount: number;
  description?: string;
  is_active: boolean;
}

export interface Invoice {
  id: string;
  school_id: string;
  invoice_number: string;
  student_id: string;
  student_name?: string;
  class_name?: string;
  title: string;
  issue_date: string;
  due_date: string;
  subtotal: number;
  discount: number;
  total_amount: number;
  paid_amount: number;
  status: 'Unpaid' | 'Partially Paid' | 'Paid' | 'Overdue' | 'Cancelled';
  created_at?: string;
}

export interface Payment {
  id: string;
  school_id: string;
  payment_number: string;
  invoice_id?: string;
  student_id: string;
  student_name?: string;
  amount: number;
  payment_date: string;
  payment_method: 'Cash' | 'Bank' | 'bKash' | 'Nagad' | 'Rocket' | 'Cheque' | 'Other';
  transaction_reference?: string;
  status: 'Completed' | 'Pending' | 'Failed' | 'Refunded';
  notes?: string;
  created_at?: string;
}

export interface ExpenseCategory {
  id: string;
  school_id: string;
  name: string;
  description?: string;
}

export interface Expense {
  id: string;
  school_id: string;
  category_id: string;
  category_name?: string;
  title: string;
  amount: number;
  expense_date: string;
  payment_method: string;
  reference_number?: string;
  description?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  created_at?: string;
}

export interface TimetableSlot {
  id: string;
  school_id: string;
  class_id: string;
  class_name?: string;
  section_id: string;
  section_name?: string;
  subject_id: string;
  subject_name?: string;
  teacher_id?: string;
  teacher_name?: string;
  day_of_week: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  start_time: string;
  end_time: string;
  room_no?: string;
}

export interface Notice {
  id: string;
  school_id: string;
  title: string;
  bangla_title?: string;
  content: string;
  category: 'General' | 'Academic' | 'Exam' | 'Holiday' | 'Financial' | 'Emergency';
  target_audience: 'All' | 'Students' | 'Teachers' | 'Parents' | 'Staff';
  publish_date: string;
  expiry_date?: string;
  is_published: boolean;
  created_at?: string;
}

export interface ActivityLog {
  id: string;
  school_id: string;
  user_name: string;
  user_role: string;
  action: string;
  module: string;
  details?: Record<string, unknown> | string;
  created_at: string;
}
