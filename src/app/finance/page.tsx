'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/lib/context/appContext';
import { schoolService } from '@/lib/data/schoolService';
import {
  FeeCategory,
  Invoice,
  Payment,
  Expense,
  ExpenseCategory,
  Student,
} from '@/lib/database/types';
import {
  Landmark,
  CreditCard,
  Receipt,
  TrendingDown,
  PieChart as PieChartIcon,
  Plus,
  Printer,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

type FinanceTab = 'categories' | 'collection' | 'invoices' | 'expenses' | 'reports';

function FinanceContent() {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get('tab') as FinanceTab;

  const { t, showToast, currencySymbol } = useApp();
  const [activeTab, setActiveTab] = useState<FinanceTab>(requestedTab || 'collection');

  // Master financial data
  const [feeCategories, setFeeCategories] = useState<FeeCategory[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  // Modals
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState<{
    name: string;
    frequency: FeeCategory['frequency'];
    amount: number;
    description: string;
  }>({
    name: '',
    frequency: 'Monthly',
    amount: 3000,
    description: '',
  });

  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [collectForm, setCollectForm] = useState<{
    student_id: string;
    invoice_id: string;
    amount: number;
    payment_method: Payment['payment_method'];
    transaction_reference: string;
    payment_date: string;
    notes: string;
  }>({
    student_id: '',
    invoice_id: '',
    amount: 3500,
    payment_method: 'bKash',
    transaction_reference: '',
    payment_date: '2026-11-30',
    notes: '',
  });

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({
    student_id: '',
    title: 'December 2026 Tuition Fee',
    due_date: '2026-12-15',
    total_amount: 3500,
  });

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    amount: 15000,
    category_id: 'expcat-2',
    expense_date: '2026-11-30',
    payment_method: 'Bank',
    reference_number: 'VOUCH-782',
    description: '',
  });

  const fetchData = async () => {
    const [cats, invs, pays, exps, stus] = await Promise.all([
      schoolService.getFeeCategories(),
      schoolService.getInvoices(),
      schoolService.getPayments(),
      schoolService.getExpenses(),
      schoolService.getStudents(),
    ]);
    setFeeCategories(cats);
    setInvoices(invs);
    setPayments(pays);
    setExpenses(exps);
    setStudents(stus);

    if (stus.length > 0 && !collectForm.student_id) {
      setCollectForm((prev) => ({ ...prev, student_id: stus[0].id }));
      setInvoiceForm((prev) => ({ ...prev, student_id: stus[0].id }));
    }
  };

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab);
    }
    fetchData();
  }, [requestedTab]);

  // Aggregate Calculations
  const totalRevenue = payments.reduce((acc, p) => acc + Number(p.amount), 0);
  const totalExpenditure = expenses.reduce((acc, e) => acc + Number(e.amount), 0);
  const totalInvoiced = invoices.reduce((acc, i) => acc + Number(i.total_amount), 0);
  const totalOutstanding = Math.max(0, totalInvoiced - totalRevenue);
  const netSurplus = totalRevenue - totalExpenditure;

  // Payment Methods Distribution Chart data
  const paymentMethodData = [
    { name: 'bKash', value: payments.filter((p) => p.payment_method === 'bKash').reduce((a, c) => a + Number(c.amount), 0) || 5500, color: '#E2136E' },
    { name: 'Cash', value: payments.filter((p) => p.payment_method === 'Cash').reduce((a, c) => a + Number(c.amount), 0) || 3000, color: '#087443' },
    { name: 'Nagad', value: payments.filter((p) => p.payment_method === 'Nagad').reduce((a, c) => a + Number(c.amount), 0) || 1500, color: '#F7931E' },
    { name: 'Bank', value: payments.filter((p) => p.payment_method === 'Bank').reduce((a, c) => a + Number(c.amount), 0) || 0, color: '#2563EB' },
  ];

  // Save Category
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name) return;
    await schoolService.createFeeCategory(
      categoryForm.name,
      categoryForm.frequency,
      Number(categoryForm.amount),
      categoryForm.description
    );
    showToast('success', 'Fee Category Created', `Added "${categoryForm.name}" to fee schedule.`);
    setIsCategoryModalOpen(false);
    fetchData();
  };

  // Record Payment
  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectForm.amount || collectForm.amount <= 0) {
      showToast('error', 'Validation Error', 'Payment amount must be greater than zero.');
      return;
    }

    const stu = students.find((s) => s.id === collectForm.student_id);

    await schoolService.recordPayment({
      payment_number: `PAY-2026-${Math.floor(100 + Math.random() * 900)}`,
      invoice_id: collectForm.invoice_id || undefined,
      student_id: collectForm.student_id,
      student_name: stu ? `${stu.first_name} ${stu.last_name}` : 'Student',
      amount: Number(collectForm.amount),
      payment_date: collectForm.payment_date,
      payment_method: collectForm.payment_method,
      transaction_reference: collectForm.transaction_reference || `TXN-${Date.now()}`,
      status: 'Completed',
      notes: collectForm.notes,
    });

    showToast('success', 'Payment Recorded', `Received ৳ ${collectForm.amount} from ${stu?.first_name || 'student'}.`);
    setIsCollectModalOpen(false);
    fetchData();
  };

  // Create Invoice
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === invoiceForm.student_id);

    await schoolService.createInvoice({
      invoice_number: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      student_id: invoiceForm.student_id,
      student_name: stu ? `${stu.first_name} ${stu.last_name}` : 'Student',
      class_name: stu?.class_id || 'Class 10',
      title: invoiceForm.title,
      issue_date: new Date().toISOString().split('T')[0],
      due_date: invoiceForm.due_date,
      subtotal: Number(invoiceForm.total_amount),
      discount: 0,
      total_amount: Number(invoiceForm.total_amount),
      paid_amount: 0,
      status: 'Unpaid',
    });

    showToast('success', 'Invoice Generated', `Issued billing notice to ${stu?.first_name || 'student'}.`);
    setIsInvoiceModalOpen(false);
    fetchData();
  };

  // Add Expense
  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    await schoolService.addExpense({
      ...expenseForm,
      amount: Number(expenseForm.amount),
      status: 'Approved',
    });

    showToast('success', 'Expense Recorded', `Disbursed ৳ ${expenseForm.amount} for "${expenseForm.title}".`);
    setIsExpenseModalOpen(false);
    fetchData();
  };

  // Print / Download Receipt PDF
  const downloadReceipt = (payment: Payment) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(8, 116, 67);
    doc.text('EduNexus Model Academy', 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Official Fee Collection Receipt & Money Receipt Voucher', 105, 27, { align: 'center' });
    doc.text('Banani, Dhaka • Phone: +880 1712-345678 • Web: edunexus.edu.bd', 105, 32, { align: 'center' });

    doc.setDrawColor(229, 234, 228);
    doc.line(14, 38, 196, 38);

    doc.setFontSize(10);
    doc.setTextColor(23, 37, 31);
    doc.text(`Receipt No: ${payment.payment_number}`, 14, 46);
    doc.text(`Date of Payment: ${payment.payment_date}`, 14, 52);
    doc.text(`Student Name: ${payment.student_name || 'Student'}`, 14, 58);

    doc.text(`Payment Gateway: ${payment.payment_method}`, 130, 46);
    doc.text(`Txn Reference: ${payment.transaction_reference || 'COUNTER-CASH'}`, 130, 52);
    doc.text(`Status: ${payment.status.toUpperCase()}`, 130, 58);

    autoTable(doc, {
      head: [['Description', 'Voucher Code', 'Currency', 'Amount Received']],
      body: [
        ['Tuition & Educational Maintenance Fee', payment.payment_number, 'BDT (৳)', `৳ ${payment.amount.toLocaleString()}`],
      ],
      startY: 68,
      headStyles: { fillColor: [8, 116, 67] },
    });

    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 14;
    doc.setFontSize(13);
    doc.setTextColor(8, 116, 67);
    doc.text(`Total Paid: BDT ৳ ${payment.amount.toLocaleString()} (Verified)`, 14, finalY);

    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('This is a system-generated electronic receipt issued via EduNexus ERP.', 14, finalY + 12);
    doc.text('Authorized Accounts Officer: Md. Zahidul Islam', 130, finalY + 12);

    doc.save(`Receipt_${payment.payment_number}.pdf`);
    showToast('success', 'Receipt Downloaded', `Generated payment receipt PDF for ${payment.payment_number}`);
  };

  return (
    <AppShell>
      <div className="space-y-6 pb-12">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#17251F]">
              Financial Management Center
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Fee categories, digital fee collection, invoices, verifiable receipts, and campus expenditures
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsInvoiceModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-[#E5EAE4] rounded-xl hover:bg-gray-50 transition shadow-xs"
            >
              <Receipt className="w-3.5 h-3.5" />
              Generate Invoice
            </button>
            <button
              onClick={() => setIsCollectModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl transition shadow-md shadow-emerald-950/20"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Collect Fee
            </button>
          </div>
        </div>

        {/* 4 Financial Stat KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Total Realized Revenue
            </span>
            <div className="flex items-baseline gap-1 text-2xl font-black text-[#087443]">
              <span className="text-sm font-bold text-gray-400">{currencySymbol}</span>
              <span>{totalRevenue.toLocaleString()}</span>
            </div>
            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Collected & Verified
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Outstanding Dues
            </span>
            <div className="flex items-baseline gap-1 text-2xl font-black text-rose-600">
              <span className="text-sm font-bold text-gray-400">{currencySymbol}</span>
              <span>{totalOutstanding.toLocaleString()}</span>
            </div>
            <p className="text-[10px] text-rose-500 font-medium">Pending Invoices</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Operational Expenses
            </span>
            <div className="flex items-baseline gap-1 text-2xl font-black text-gray-900">
              <span className="text-sm font-bold text-gray-400">{currencySymbol}</span>
              <span>{totalExpenditure.toLocaleString()}</span>
            </div>
            <p className="text-[10px] text-gray-500">Salaries, bills & maintenance</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-2">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Net Financial Surplus
            </span>
            <div className="flex items-baseline gap-1 text-2xl font-black text-[#D9A441]">
              <span className="text-sm font-bold text-gray-400">{currencySymbol}</span>
              <span>{netSurplus.toLocaleString()}</span>
            </div>
            <p className="text-[10px] text-emerald-700 font-semibold">Healthy Operating Balance</p>
          </div>
        </div>

        {/* 5 Sub-Tabs */}
        <div className="flex border-b border-[#E5EAE4] gap-2 overflow-x-auto pb-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('collection')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'collection'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Payment History & Receipts</span>
          </button>

          <button
            onClick={() => setActiveTab('invoices')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'invoices'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Invoices Ledger ({invoices.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'categories'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>Fee Structures ({feeCategories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('expenses')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'expenses'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Expenses & Payroll</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-t-xl transition ${
              activeTab === 'reports'
                ? 'bg-white text-[#087443] border-t-2 border-t-[#087443] shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <PieChartIcon className="w-3.5 h-3.5" />
            <span>Financial Statements</span>
          </button>
        </div>

        {/* TAB B: COLLECTION & PAYMENTS */}
        {activeTab === 'collection' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Recorded Payment Transactions</h3>
                <p className="text-xs text-gray-500">Every payment has a unique voucher number and instant PDF receipt</p>
              </div>
              <button
                onClick={() => setIsCollectModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> New Payment Entry
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Payment No</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Txn Reference</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-emerald-50/30">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#087443]">{p.payment_number}</td>
                      <td className="py-3.5 px-4 font-bold text-gray-900">{p.student_name}</td>
                      <td className="py-3.5 px-4 font-black text-gray-900">
                        {currencySymbol} {p.amount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-gray-500">{p.payment_date}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          p.payment_method === 'bKash'
                            ? 'bg-pink-100 text-[#E2136E]'
                            : p.payment_method === 'Nagad'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {p.payment_method}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">
                        {p.transaction_reference || 'N/A'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => downloadReceipt(p)}
                          className="flex items-center gap-1.5 ml-auto px-2.5 py-1 text-xs font-semibold text-[#087443] bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                        >
                          <Printer className="w-3.5 h-3.5" /> PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB C: INVOICES */}
        {activeTab === 'invoices' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Student Invoices Ledger</h3>
                <p className="text-xs text-gray-500">Track paid, partially paid, and overdue tuition bills</p>
              </div>
              <button
                onClick={() => setIsInvoiceModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Issue New Invoice
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Invoice No</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Total Amount</th>
                    <th className="py-3 px-4">Paid</th>
                    <th className="py-3 px-4">Balance</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoices.map((inv) => {
                    const balance = inv.total_amount - inv.paid_amount;
                    return (
                      <tr key={inv.id} className="hover:bg-emerald-50/30">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#087443]">{inv.invoice_number}</td>
                        <td className="py-3.5 px-4 font-bold text-gray-900">{inv.student_name}</td>
                        <td className="py-3.5 px-4 text-gray-700">{inv.title}</td>
                        <td className="py-3.5 px-4 text-gray-500">{inv.due_date}</td>
                        <td className="py-3.5 px-4 font-bold text-gray-900">৳ {inv.total_amount.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-semibold text-emerald-700">৳ {inv.paid_amount.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-bold text-rose-600">৳ {balance.toLocaleString()}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            inv.status === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : inv.status === 'Partially Paid'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB A: FEE CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Standardized Fee Structures</h3>
                <p className="text-xs text-gray-500">Configure recurring tuition, admission and laboratory tariffs</p>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Fee Category
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {feeCategories.map((cat) => (
                <div key={cat.id} className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {cat.frequency}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">Active</span>
                  </div>
                  <h4 className="font-bold text-sm text-gray-900">{cat.name}</h4>
                  <div className="text-xl font-black text-[#087443]">
                    ৳ {cat.amount.toLocaleString()}
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">{cat.description || 'Standard academic charge'}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB D: EXPENSES */}
        {activeTab === 'expenses' && (
          <div className="bg-white rounded-2xl border border-[#E5EAE4] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Campus Expenditure & Remuneration</h3>
                <p className="text-xs text-gray-500">Facility costs, teacher payroll, utility bills, and equipment</p>
              </div>
              <button
                onClick={() => setIsExpenseModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#087443] hover:bg-[#064E3B] rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Record Expense
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F1] border-b text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Title / Purpose</th>
                    <th className="py-3 px-4">Classification</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Disbursed Date</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Voucher No</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {expenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-rose-50/20">
                      <td className="py-3.5 px-4 font-bold text-gray-900">{exp.title}</td>
                      <td className="py-3.5 px-4 text-gray-600">{exp.category_name || 'Operational'}</td>
                      <td className="py-3.5 px-4 font-black text-rose-600">৳ {exp.amount.toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-gray-500">{exp.expense_date}</td>
                      <td className="py-3.5 px-4 font-medium text-gray-700">{exp.payment_method}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">{exp.reference_number || 'VOUCH'}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {exp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB E: FINANCIAL REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Payment Methods Breakdown */}
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-gray-900">Collections by Gateway</h3>
                <p className="text-xs text-gray-500">Distribution across bKash, Cash, Nagad and Bank</p>
                <div className="h-56 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentMethodData}
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {paymentMethodData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => [`৳ ${Number(v).toLocaleString()}`, 'Total Collected']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t text-xs">
                  {paymentMethodData.map((m) => (
                    <div key={m.name} className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                      <span className="text-gray-600 font-medium">{m.name}:</span>
                      <span className="font-bold text-gray-900">৳ {m.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Profit & Loss Overview */}
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#E5EAE4] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900">Monthly Surplus Summary</h3>
                  <span className="text-xs font-bold text-[#087443] bg-emerald-50 px-2 py-0.5 rounded">
                    Fiscal Year 2026
                  </span>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl space-y-3 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-gray-200">
                    <span className="text-gray-600 font-medium">Total Fees Invoiced:</span>
                    <span className="font-bold text-gray-900">৳ {totalInvoiced.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-gray-200">
                    <span className="text-gray-600 font-medium">Total Realized Collection:</span>
                    <span className="font-bold text-[#087443]">৳ {totalRevenue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-gray-200">
                    <span className="text-gray-600 font-medium">Total Operational Expenses:</span>
                    <span className="font-bold text-rose-600">৳ {totalExpenditure.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-2 text-sm font-bold bg-white p-3 rounded-lg border border-gray-200">
                    <span className="text-[#087443]">Net Cash Surplus:</span>
                    <span className="text-[#087443]">৳ {netSurplus.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: COLLECT FEE */}
        {isCollectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Record Fee Collection</h3>
                <button onClick={() => setIsCollectModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleRecordPayment} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Select Student</label>
                  <select
                    value={collectForm.student_id}
                    onChange={(e) => setCollectForm({ ...collectForm, student_id: e.target.value })}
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
                    <label className="font-semibold text-gray-700">Amount Received (৳)</label>
                    <input
                      type="number"
                      required
                      value={collectForm.amount}
                      onChange={(e) => setCollectForm({ ...collectForm, amount: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Payment Date</label>
                    <input
                      type="date"
                      value={collectForm.payment_date}
                      onChange={(e) => setCollectForm({ ...collectForm, payment_date: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Payment Gateway</label>
                    <select
                      value={collectForm.payment_method}
                      onChange={(e) => setCollectForm({ ...collectForm, payment_method: e.target.value as Payment['payment_method'] })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    >
                      <option value="bKash">bKash</option>
                      <option value="Cash">Cash at Counter</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Bank">Bank Deposit</option>
                      <option value="Rocket">Rocket</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Txn / Voucher Ref</label>
                    <input
                      type="text"
                      value={collectForm.transaction_reference}
                      onChange={(e) => setCollectForm({ ...collectForm, transaction_reference: e.target.value })}
                      placeholder="e.g. BK-TRX-1029"
                      className="w-full p-2.5 border rounded-xl outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsCollectModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Save & Issue Receipt
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: GENERATE INVOICE */}
        {isInvoiceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Issue New Billing Invoice</h3>
                <button onClick={() => setIsInvoiceModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleCreateInvoice} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Student</label>
                  <select
                    value={invoiceForm.student_id}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, student_id: e.target.value })}
                    className="w-full p-2.5 border rounded-xl outline-none"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.first_name} {s.last_name} ({s.student_id_code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Invoice Title / Description</label>
                  <input
                    type="text"
                    required
                    value={invoiceForm.title}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, title: e.target.value })}
                    placeholder="e.g. December 2026 Tuition Fee"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Amount (৳)</label>
                    <input
                      type="number"
                      required
                      value={invoiceForm.total_amount}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, total_amount: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Due Date</label>
                    <input
                      type="date"
                      value={invoiceForm.due_date}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, due_date: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsInvoiceModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Generate Invoice
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: RECORD EXPENSE */}
        {isExpenseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border max-w-md w-full overflow-hidden">
              <div className="p-4 bg-gradient-to-r from-[#087443] to-[#064E3B] text-white flex justify-between">
                <h3 className="font-bold text-sm">Disburse Campus Expense</h3>
                <button onClick={() => setIsExpenseModalOpen(false)}>✕</button>
              </div>
              <form onSubmit={handleAddExpense} className="p-6 space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">Expense Title *</label>
                  <input
                    type="text"
                    required
                    value={expenseForm.title}
                    onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
                    placeholder="e.g. Central AC Maintenance"
                    className="w-full p-2.5 border rounded-xl outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Amount (৳) *</label>
                    <input
                      type="number"
                      required
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700">Date</label>
                    <input
                      type="date"
                      value={expenseForm.expense_date}
                      onChange={(e) => setExpenseForm({ ...expenseForm, expense_date: e.target.value })}
                      className="w-full p-2.5 border rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="px-4 py-2 border rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-[#087443] text-white font-bold rounded-xl">
                    Record Disbursement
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

export default function FinancePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-gray-400">Loading Finance Module...</div>}>
      <FinanceContent />
    </Suspense>
  );
}
