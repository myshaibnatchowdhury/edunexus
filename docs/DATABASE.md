# EduNexus — Database Architecture & Schema Reference

EduNexus utilizes Supabase PostgreSQL with a multi-tenant-ready architecture using UUID primary keys, foreign keys, unique constraints, and Row Level Security.

---

## 36 Relational Tables

### Core Module
1. `schools` — Multi-tenant root entity storing school configuration, currency, branding colors.
2. `profiles` — User account details linked to Supabase `auth.users`.
3. `roles` — System and custom access roles (Super Admin, Principal, Teacher, Accountant, etc.).
4. `permissions` — Granular operation codes (`student.create`, `payment.record`).
5. `role_permissions` — Many-to-many role to permission mappings.
6. `user_roles` — User role assignment with school-level scope.

### Academic Module
7. `academic_years` — School sessions (e.g. 2026-2027) with start and end dates.
8. `classes` — Academic standards (Class 6 through Class 10).
9. `sections` — Class divisions with room numbers and assigned class teachers.
10. `subjects` — Academic courses with total marks, pass marks, and codes.
11. `class_subjects` — Subject allocation per class.

### People Module
12. `teachers` — Faculty records, employment IDs, qualifications, salary, status.
13. `students` — Enrollment details, roll numbers, blood groups, guardian links.
14. `guardians` — Parent and emergency contact information.
15. `student_guardians` — Student-to-guardian relationships.
16. `teacher_subjects` — Teacher specialization mappings.

### Attendance Module
17. `student_attendance` — Daily roll call with unique constraint `UNIQUE(student_id, date, class_id, section_id)`.
18. `teacher_attendance` — Faculty biometric/manual check-in records.

### Examination Module
19. `examinations` — Examination terms, midterms, and finals.
20. `exam_subjects` — Schedule, room, and question paper settings.
21. `grading_scales` — Configurable national GPA thresholds (GPA 5.00, A+, A, A-, B, C, D, F).
22. `marks` — Subject scores per student with duplicate prevention.
23. `results` — Consolidated academic transcripts and merit standings.

### Finance Module
24. `fee_categories` — Tuition, admission, ICT lab, and transport fee schedules.
25. `student_fee_assignments` — Individual student waivers and discounts.
26. `invoices` — Billing notices with due dates, subtotal, discount, and status.
27. `invoice_items` — Itemized line charges per bill.
28. `payments` — Verified transactions via Cash, bKash, Nagad, Bank.
29. `expense_categories` — Campus expenditure buckets.
30. `expenses` — Operational payments, salaries, utility bills.

### Academic Operations
31. `timetables` — Weekly class routines with teacher conflict prevention `UNIQUE(teacher_id, day_of_week, start_time)`.
32. `assignments` — Coursework and homework submissions.
33. `notices` — Broadcast announcements with targeted audience filters.

### Administration
34. `school_settings` — Working day calendar, grace periods, default language.
35. `activity_logs` — Immutable audit trail with user ID, action, and timestamp.
36. `uploaded_documents` — Document catalog for student and faculty papers.
