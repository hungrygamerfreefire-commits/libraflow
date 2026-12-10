import { useState, useMemo } from "react";
import { Plus, Search, Receipt, IndianRupee, AlertCircle, CheckCircle2 } from "lucide-react";
import { initialPayments } from "./paymentData";
import RecordPaymentModal from "./RecordPaymentModal";
import ReceiptModal from "./ReceiptModal";

export default function PaymentsPage() {
  const [payments, setPayments] = useState(initialPayments);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  const summary = useMemo(() => {
    const daily = payments
      .filter((p) => p.paymentDate === today)
      .reduce((sum, p) => sum + p.amountPaid, 0);
    const monthly = payments.reduce((sum, p) => sum + p.amountPaid, 0);
    const pending = payments.reduce(
      (sum, p) => sum + Math.max(0, p.totalFee - p.amountPaid),
      0
    );
    return { daily, monthly, pending };
  }, [payments, today]);

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.studentName.toLowerCase().includes(q) ||
          p.studentId.toLowerCase().includes(q) ||
          p.receiptNo.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [payments, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Payments &amp; Receipts</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Track daily/monthly collections, partial dues &amp; generate fee receipts.
          </p>
        </div>

        <button
          onClick={() => setShowRecordModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> Record Payment
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase text-brand-muted">Today&apos;s Collection</span>
            <IndianRupee className="h-4 w-4 text-brand-green" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">₹{summary.daily}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase text-brand-muted">Monthly Collection</span>
            <CheckCircle2 className="h-4 w-4 text-brand-blue" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">₹{summary.monthly}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase text-brand-muted">Total Outstanding</span>
            <AlertCircle className="h-4 w-4 text-brand-red" />
          </div>
          <p className="mt-2 text-2xl font-bold text-red-400">₹{summary.pending}</p>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {["All", "Paid", "Partial", "Pending", "Overdue"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium sm:text-sm ${
                statusFilter === st
                  ? "bg-brand-blue text-white"
                  : "border border-slate-800 bg-app-sidebar text-brand-muted hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or receipt..."
            className="w-full rounded-lg border border-slate-800 bg-app-sidebar py-1.5 pl-9 pr-3 text-sm text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-app-sidebar">
        <table className="w-full text-left text-sm">
          <thead className="bg-app-card text-xs uppercase text-brand-muted">
            <tr>
              <th className="px-4 py-3">Receipt</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Period</th>
              <th className="px-4 py-3">Paid / Total</th>
              <th className="px-4 py-3">Method &amp; Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((p) => {
              const due = Math.max(0, p.totalFee - p.amountPaid);
              return (
                <tr key={p.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-blue-400">{p.receiptNo}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{p.studentName}</p>
                    <p className="text-xs text-brand-muted">{p.studentId}</p>
                  </td>
                  <td className="px-4 py-3 text-brand-muted">{p.period}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">
                      ₹{p.amountPaid} <span className="text-xs font-normal text-brand-muted">/ ₹{p.totalFee}</span>
                    </p>
                    {due > 0 && <p className="text-xs text-red-400">Due: ₹{due}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white">{p.method}</p>
                    <p className="text-xs text-brand-muted">{p.paymentDate}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-semibold ${
                        p.status === "Paid"
                          ? "bg-green-500/15 text-green-400"
                          : p.status === "Partial"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-red-500/15 text-red-400"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.amountPaid > 0 && (
                      <button
                        onClick={() => setReceiptPayment(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-app-card px-2.5 py-1 text-xs font-medium text-white hover:border-brand-blue"
                      >
                        <Receipt className="h-3.5 w-3.5" /> View
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showRecordModal && (
        <RecordPaymentModal
          onClose={() => setShowRecordModal(false)}
          onSave={(newPay) => setPayments((prev) => [newPay, ...prev])}
        />
      )}

      {receiptPayment && (
        <ReceiptModal
          payment={receiptPayment}
          onClose={() => setReceiptPayment(null)}
        />
      )}
    </div>
  );
}