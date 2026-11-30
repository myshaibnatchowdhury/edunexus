# EduNexus — Security & RLS Policy Guide

EduNexus implements defense-in-depth security across database, backend client, server actions, and frontend views.

---

## 1. Row Level Security (RLS)

All 36 tables enforce PostgreSQL Row Level Security:

- **Tenant Isolation**: Every query validates `school_id = current_user_school_id()`. Cross-school data leakage is physically prevented by the PostgreSQL engine.
- **Audit Immutability**: The `activity_logs` table has explicit `DELETE` and `UPDATE` restrictions preventing ordinary users or administrators from tampering with history.
- **Role Isolation**:
  - Teachers only see students enrolled in their assigned classes/sections.
  - Students and parents can access only their own fee notices, attendance sheets, and transcripts.
  - Accountants have restricted access to financial modules and payment receipt generation.

---

## 2. Helper Functions

```sql
CREATE OR REPLACE FUNCTION current_user_school_id()
RETURNS UUID AS $$
    SELECT school_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;
```

---

## 3. Financial Integrity

- Payments are validated against existing invoices.
- Duplicate transaction references and duplicate student attendance entries are blocked by database constraints.
- Money receipts are generated with traceable timestamped vouchers.
- Service role keys are kept strictly server-side and never exposed to the client bundle.
