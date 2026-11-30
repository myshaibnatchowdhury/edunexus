-- ==========================================================
-- EduNexus: Production Seed Data
-- ==========================================================

-- 1. Default School
INSERT INTO schools (
    id, name, code, established_year, address, city, phone, email, website, 
    principal_name, logo_url, primary_color, secondary_color, accent_color, currency, currency_symbol
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'EduNexus Model Academy',
    'EDUNEXUS-01',
    2012,
    'House 42, Road 11, Banani',
    'Dhaka',
    '+880 1712-345678',
    'info@edunexus.edu.bd',
    'https://edunexus.edu.bd',
    'Dr. Kazi Mahbubur Rahman',
    '/logo.png',
    '#087443',
    '#064E3B',
    '#D9A441',
    'BDT',
    '৳'
) ON CONFLICT (id) DO NOTHING;

-- 2. Roles
INSERT INTO roles (id, name, display_name, description, is_system) VALUES
('11111111-0000-0000-0000-000000000001', 'super_admin', 'Super Admin / Owner', 'Full control over school settings and system', true),
('11111111-0000-0000-0000-000000000002', 'school_admin', 'School Administrator', 'Manages academic, staff and administrative duties', true),
('11111111-0000-0000-0000-000000000003', 'principal', 'Principal', 'Oversees faculty, results and school strategy', true),
('11111111-0000-0000-0000-000000000004', 'teacher', 'Teacher', 'Takes attendance, enters marks, manages assignments', true),
('11111111-0000-0000-0000-000000000005', 'accountant', 'Accountant', 'Fee collection, invoice management, expense tracking', true),
('11111111-0000-0000-0000-000000000006', 'student', 'Student', 'Views results, attendance, timetable, fee status', true),
('11111111-0000-0000-0000-000000000007', 'parent', 'Parent / Guardian', 'Tracks student progress, attendance, dues and fees', true),
('11111111-0000-0000-0000-000000000008', 'librarian', 'Librarian', 'Book catalog, lending and return operations', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Academic Years
INSERT INTO academic_years (id, school_id, name, start_date, end_date, is_current) VALUES
('22222222-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-2027', '2026-01-01', '2026-12-31', true),
('22222222-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '2025-2026', '2025-01-01', '2025-12-31', false)
ON CONFLICT (id) DO NOTHING;

-- 4. Classes
INSERT INTO classes (id, school_id, name, numeric_value, capacity) VALUES
('33333333-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Class 6', 6, 80),
('33333333-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Class 7', 7, 80),
('33333333-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'Class 8', 8, 80),
('33333333-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000001', 'Class 9', 9, 90),
('33333333-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', 'Class 10', 10, 90)
ON CONFLICT (id) DO NOTHING;

-- 5. Sections
INSERT INTO sections (id, school_id, class_id, name, capacity, room_no) VALUES
('44444444-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000010', 'Section A (Morning)', 45, 'Room 301'),
('44444444-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000010', 'Section B (Day)', 45, 'Room 302'),
('44444444-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000009', 'Section A (Science)', 45, 'Room 201'),
('44444444-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000009', 'Section B (Commerce)', 45, 'Room 202'),
('44444444-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000008', 'Section A', 40, 'Room 101')
ON CONFLICT (id) DO NOTHING;

-- 6. Subjects
INSERT INTO subjects (id, school_id, name, code, subject_type, total_marks, pass_marks) VALUES
('55555555-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'English 1st Paper', 'ENG-101', 'Core', 100, 40),
('55555555-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Mathematics', 'MATH-102', 'Core', 100, 40),
('55555555-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Bangla Sahitya', 'BAN-103', 'Core', 100, 40),
('55555555-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'General Science', 'SCI-104', 'Core', 100, 40),
('55555555-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Physics', 'PHY-201', 'Core', 100, 40),
('55555555-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Chemistry', 'CHE-202', 'Core', 100, 40),
('55555555-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Information & Communication Tech (ICT)', 'ICT-203', 'Elective', 100, 40)
ON CONFLICT (id) DO NOTHING;

-- 7. Teachers
INSERT INTO teachers (
    id, school_id, employee_id, full_name, bangla_name, gender, email, phone, 
    designation, qualification, joining_date, salary, status
) VALUES
('66666666-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'TCH-2015-01', 'Dr. Rafiqul Islam', 'ড. রফিকুল ইসলাম', 'Male', 'rafiqul@edunexus.edu.bd', '+880 1819-112233', 'Senior Mathematics Specialist', 'Ph.D in Applied Mathematics (DU)', '2015-02-01', 65000, 'Active'),
('66666666-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'TCH-2017-04', 'Nusrat Jahan Chowdhury', 'নুসরাত জাহান চৌধুরী', 'Female', 'nusrat@edunexus.edu.bd', '+880 1711-223344', 'Head of English Dept.', 'M.A. in English Literature (CU)', '2017-06-15', 58000, 'Active'),
('66666666-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'TCH-2019-12', 'Tanvir Ahmed', 'তানভীর আহমেদ', 'Male', 'tanvir@edunexus.edu.bd', '+880 1912-334455', 'Lecturer in Physics', 'M.Sc in Physics (BUET)', '2019-01-10', 52000, 'Active'),
('66666666-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'TCH-2020-08', 'Farhana Yasmin', 'ফারহানা ইয়াসমিন', 'Female', 'farhana@edunexus.edu.bd', '+880 1613-445566', 'Senior ICT Instructor', 'B.Sc in CSE (NSU)', '2020-03-01', 50000, 'Active'),
('66666666-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'TCH-2021-02', 'Golam Mostafa', 'গোলাম মোস্তফা', 'Male', 'mostafa@edunexus.edu.bd', '+880 1515-556677', 'Lecturer in Chemistry', 'M.Sc in Chemistry (RU)', '2021-08-20', 48000, 'Active')
ON CONFLICT (id) DO NOTHING;

-- Link Class Teachers to Sections
UPDATE sections SET class_teacher_id = '66666666-0000-0000-0000-000000000001' WHERE id = '44444444-0000-0000-0000-000000000001';
UPDATE sections SET class_teacher_id = '66666666-0000-0000-0000-000000000002' WHERE id = '44444444-0000-0000-0000-000000000002';
UPDATE sections SET class_teacher_id = '66666666-0000-0000-0000-000000000003' WHERE id = '44444444-0000-0000-0000-000000000003';

-- 8. Students
INSERT INTO students (
    id, school_id, student_id_code, first_name, last_name, bangla_name, gender, 
    date_of_birth, blood_group, academic_year_id, class_id, section_id, roll_number, 
    admission_date, email, phone, status
) VALUES
('77777777-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'STU-2026-1001', 'Abrar', 'Hasan', 'আবরার হাসান', 'Male', '2010-04-12', 'B+', '22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000010', '44444444-0000-0000-0000-000000000001', 1, '2022-01-15', 'abrar@student.edunexus.edu.bd', '+880 1711-001122', 'Active'),
('77777777-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'STU-2026-1002', 'Samira', 'Anjum', 'সামিরা আঞ্জুম', 'Female', '2010-09-24', 'O+', '22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000010', '44444444-0000-0000-0000-000000000001', 2, '2022-01-16', 'samira@student.edunexus.edu.bd', '+880 1711-002233', 'Active'),
('77777777-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'STU-2026-1003', 'Mahir', 'Shahriar', 'মাহির শাহরিয়ার', 'Male', '2010-11-05', 'A+', '22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000010', '44444444-0000-0000-0000-000000000001', 3, '2022-01-18', 'mahir@student.edunexus.edu.bd', '+880 1711-003344', 'Active'),
('77777777-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'STU-2026-1004', 'Zahra', 'Tasnim', 'জাহরা তাসনিম', 'Female', '2010-02-19', 'AB+', '22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000010', '44444444-0000-0000-0000-000000000001', 4, '2022-01-20', 'zahra@student.edunexus.edu.bd', '+880 1711-004455', 'Active'),
('77777777-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'STU-2026-1005', 'Rayhan', 'Kabir', 'রায়হান কবির', 'Male', '2011-06-14', 'O-', '22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000009', '44444444-0000-0000-0000-000000000003', 1, '2023-01-10', 'rayhan@student.edunexus.edu.bd', '+880 1711-005566', 'Active'),
('77777777-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'STU-2026-1006', 'Sadia', 'Afrin', 'সাদিয়া আফরিন', 'Female', '2011-08-30', 'A-', '22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000009', '44444444-0000-0000-0000-000000000003', 2, '2023-01-11', 'sadia@student.edunexus.edu.bd', '+880 1711-006677', 'Active')
ON CONFLICT (id) DO NOTHING;

-- 9. Guardians
INSERT INTO guardians (id, school_id, name, relation, occupation, phone, email) VALUES
('88888888-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Md. Anwarul Hasan', 'Father', 'Senior Civil Engineer', '+880 1715-998877', 'anwarul@gmail.com'),
('88888888-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Farida Sultana', 'Mother', 'Associate Professor', '+880 1716-887766', 'farida.s@gmail.com')
ON CONFLICT (id) DO NOTHING;

INSERT INTO student_guardians (student_id, guardian_id, is_primary) VALUES
('77777777-0000-0000-0000-000000000001', '88888888-0000-0000-0000-000000000001', true),
('77777777-0000-0000-0000-000000000002', '88888888-0000-0000-0000-000000000002', true)
ON CONFLICT (student_id, guardian_id) DO NOTHING;

-- 10. Grading Scales (National Standard)
INSERT INTO grading_scales (id, school_id, grade_name, grade_point, min_percentage, max_percentage, remarks) VALUES
('99999999-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'A+', 5.00, 80.00, 100.00, 'Outstanding'),
('99999999-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'A', 4.00, 70.00, 79.99, 'Excellent'),
('99999999-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'A-', 3.50, 60.00, 69.99, 'Very Good'),
('99999999-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'B', 3.00, 50.00, 59.99, 'Good'),
('99999999-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'C', 2.00, 40.00, 49.99, 'Satisfactory'),
('99999999-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'D', 1.00, 33.00, 39.99, 'Pass'),
('99999999-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'F', 0.00, 0.00, 32.99, 'Fail')
ON CONFLICT (id) DO NOTHING;

-- 11. Fee Categories
INSERT INTO fee_categories (id, school_id, name, frequency, amount, description) VALUES
('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Monthly Tuition Fee', 'Monthly', 3500.00, 'Regular academic monthly tuition fee'),
('aaaaaaaa-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Admission & Registration', 'One-time', 15000.00, 'New admission and documentation fee'),
('aaaaaaaa-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Term Examination Fee', 'Term', 2000.00, 'Examination materials and seat fee'),
('aaaaaaaa-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'ICT & Smart Lab Charges', 'Yearly', 4500.00, 'High-speed internet and lab access fee'),
('aaaaaaaa-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Transport Service (Zone A)', 'Monthly', 2500.00, 'School bus pick-and-drop service')
ON CONFLICT (id) DO NOTHING;

-- 12. Invoices & Payments
INSERT INTO invoices (
    id, school_id, invoice_number, student_id, academic_year_id, title, 
    issue_date, due_date, subtotal, discount, total_amount, paid_amount, status
) VALUES
('bbbbbbbb-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'INV-2026-0001', '77777777-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'November 2026 Tuition & Lab Fee', '2026-11-01', '2026-11-15', 5500.00, 0, 5500.00, 5500.00, 'Paid'),
('bbbbbbbb-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'INV-2026-0002', '77777777-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001', 'November 2026 Tuition Fee', '2026-11-01', '2026-11-15', 3500.00, 500.00, 3000.00, 3000.00, 'Paid'),
('bbbbbbbb-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'INV-2026-0003', '77777777-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000001', 'November 2026 Tuition Fee', '2026-11-01', '2026-11-15', 3500.00, 0, 3500.00, 1500.00, 'Partially Paid'),
('bbbbbbbb-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'INV-2026-0004', '77777777-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000001', 'November 2026 Tuition Fee', '2026-11-01', '2026-11-15', 3500.00, 0, 3500.00, 0.00, 'Unpaid')
ON CONFLICT (id) DO NOTHING;

INSERT INTO payments (
    id, school_id, payment_number, invoice_id, student_id, amount, payment_date, 
    payment_method, transaction_reference, status
) VALUES
('cccccccc-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'PAY-2026-101', 'bbbbbbbb-0000-0000-0000-000000000001', '77777777-0000-0000-0000-000000000001', 5500.00, '2026-11-05', 'bKash', 'BK-TRX-998811', 'Completed'),
('cccccccc-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'PAY-2026-102', 'bbbbbbbb-0000-0000-0000-000000000002', '77777777-0000-0000-0000-000000000002', 3000.00, '2026-11-08', 'Cash', 'RCP-00234', 'Completed'),
('cccccccc-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'PAY-2026-103', 'bbbbbbbb-0000-0000-0000-000000000003', '77777777-0000-0000-0000-000000000003', 1500.00, '2026-11-10', 'Nagad', 'NG-8877123', 'Completed')
ON CONFLICT (id) DO NOTHING;

-- 13. Expense Categories & Expenses
INSERT INTO expense_categories (id, school_id, name, description) VALUES
('dddddddd-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Faculty & Staff Salaries', 'Monthly teacher and staff payroll'),
('dddddddd-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Campus Utilities & Electricity', 'Electricity, water, gas, generator diesel'),
('dddddddd-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Science & ICT Lab Supplies', 'Chemicals, apparatus, network switches, cables'),
('dddddddd-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Facility Maintenance', 'Painting, desk repairs, cleaning supplies')
ON CONFLICT (id) DO NOTHING;

INSERT INTO expenses (
    id, school_id, category_id, title, amount, expense_date, payment_method, reference_number, status
) VALUES
('eeeeeeee-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'October Faculty Remuneration', 273000.00, '2026-11-01', 'Bank', 'SAL-2026-10', 'Approved'),
('eeeeeeee-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000002', 'DESCO Electricity Bill - October', 42500.00, '2026-11-05', 'Bank', 'DESCO-99881', 'Approved'),
('eeeeeeee-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000003', 'Physics Lab Microscope Maintenance', 18400.00, '2026-11-12', 'Cash', 'VOUCH-782', 'Approved')
ON CONFLICT (id) DO NOTHING;

-- 14. Notices
INSERT INTO notices (
    id, school_id, title, bangla_title, content, category, target_audience, publish_date, is_published
) VALUES
('ffffffff-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 
 'Annual Examination 2026 Routine Published', 
 'বার্ষিক পরীক্ষা ২০২৬ এর সময়সূচি প্রকাশিত হয়েছে',
 'The schedule for the Annual Examination 2026 has been finalized. All students are advised to collect their admit cards by December 5, 2026.',
 'Exam', 'All', '2026-11-20', true),
('ffffffff-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001',
 'Victory Day Holiday Notice',
 'মহান বিজয় দিবস উপলক্ষে ছুটির বিজ্ঞপ্তি',
 'The school will remain closed on December 16, 2026 in observance of the Glorious Victory Day. Regular classes will resume on the next working day.',
 'Holiday', 'All', '2026-11-25', true),
('ffffffff-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001',
 'Parent-Teacher Meeting for Class 9 & 10',
 'নবম ও দশম শ্রেণীর অভিভাবক সমাবেশ',
 'Parent-teacher meeting regarding final examination preparations and student progress will be held this Saturday, December 2 at 10:00 AM.',
 'Academic', 'Parents', '2026-11-28', true)
ON CONFLICT (id) DO NOTHING;

-- 15. Activity Logs
INSERT INTO activity_logs (
    id, school_id, user_name, user_role, action, module, details
) VALUES
('10101010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Principal Mahbubur', 'Principal', 'publish.notice', 'administration', '{"notice": "Annual Examination 2026 Routine Published"}'::jsonb),
('10101010-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Accountant Zahid', 'Accountant', 'payment.record', 'finance', '{"payment_no": "PAY-2026-101", "amount": 5500}'::jsonb),
('10101010-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Dr. Rafiqul Islam', 'Teacher', 'attendance.take', 'academics', '{"class": "Class 10", "section": "Section A", "present": 42}'::jsonb)
ON CONFLICT (id) DO NOTHING;
