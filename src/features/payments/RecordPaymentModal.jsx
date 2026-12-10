import { useState } from "react";
import { X } from "lucide-react";
import { initialStudents } from "../students/studentData";

export default function RecordPaymentModal({ onClose, onSave }) {
  const [studentId, setStudentId] = useState(initialStudents[0]?.studentId || "");
  const [totalFee, setTotalFee] = useState(initialStudents[0]?.monthlyFee ?? 700);
  const [amountPaid, setAmountPaid] = useState(initialStudents[0]?.monthlyFee ?? 700);
  const [method, setMethod] = useState("UPI");
  const [period, setPeriod] = useState("Dec 2026");
  const [transactionRef, setTransactionRef] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const handleStudentChange = (id) => {
    setStudentId(id);
    const st = initialStudents.find((s) => s.studentId === id);
    if (st) {
      setTotalFee(st.monthlyFee);
      setAmountPaid(st.monthlyFee);
    }
  };

  const outstanding = Math.max(0, Number(totalFee) - Number(amountPaid));
  const computedStatus =
    Number(amountPaid) <= 0
      ? "Pending"
      : outstanding > 0
      ? "Partial"
      : "Paid";

  const handleSubmit = (e) => {
    e.preventDefault();
    const st = initialStudents.find((s) => s.studentId === studentId);
    onSave({
      id: `pay-${Date.now()}`,
      receiptNo: `RCP-${String(Date.now()).slice(-6)}`,
      studentId,
      studentName: st?.fullName || "Student",
      totalFee: Number(totalFee),
      amountPaid: Number(amountPaid),
      paymentDate,
      method,
      period,
      transactionRef: transactionRef.trim() || "—",
      status: computedStatus,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-app-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="text-lg font-bold text-white">Record Payment</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Student</label>
              <select
                value={studentId}
                onChange={(e) => handleStudentChange(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                {initialStudents.map((st) => (
                  <option key={st.id} value={st.studentId}>
                    {st.fullName} ({st.studentId})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Fee Period</label>
              <input
                type="text"
                required
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Total Fee (₹)</label>
              <input
                type="number"
                min="0"
                required
                value={totalFee}
                onChange={(e) => setTotalFee(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Amount Paid (₹)</label>
              <input
                type="number"
                min="0"
                max={totalFee}
                required
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-app-card px-3.5 py-2 text-xs">
            <span className="text-brand-muted">
              Outstanding Balance:{" "}
              <strong className={outstanding > 0 ? "text-amber-400" : "text-green-400"}>
                ₹{outstanding}
              </strong>
            </span>
            <span className="font-semibold text-white">Status: {computedStatus}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Date</label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Txn Reference</label>
              <input
                type="text"
                placeholder="UPI ID / Ref"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-brand-muted hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
            >
              Save Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}