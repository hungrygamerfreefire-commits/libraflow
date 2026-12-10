import { X, Printer, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

export default function ReceiptModal({ payment, onClose }) {
  const { library } = useAuth();
  const outstanding = Math.max(0, payment.totalFee - payment.amountPaid);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-app-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="text-lg font-bold text-white">Payment Receipt</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-sm">
          <div className="text-center border-b border-slate-800 pb-4">
            <p className="text-base font-bold text-white">
              {library?.name || "LIBRAFLOW Library"}
            </p>
            <p className="text-xs text-brand-muted">Official Fee Receipt</p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-brand-muted">Receipt No</span>
              <span className="font-mono font-semibold text-white">{payment.receiptNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Student</span>
              <span className="font-medium text-white">
                {payment.studentName} ({payment.studentId})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Fee Period</span>
              <span className="text-white">{payment.period}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Payment Date</span>
              <span className="text-white">{payment.paymentDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Payment Method</span>
              <span className="text-white">{payment.method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Transaction Ref</span>
              <span className="font-mono text-white">{payment.transactionRef}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-app-card p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-brand-muted">Total Fee</span>
              <span className="text-white">₹{payment.totalFee}</span>
            </div>
            <div className="flex justify-between font-bold text-sm">
              <span className="text-green-400">Amount Paid</span>
              <span className="text-green-400">₹{payment.amountPaid}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Balance Due</span>
              <span className={outstanding > 0 ? "text-red-400 font-semibold" : "text-brand-muted"}>
                ₹{outstanding}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="inline-flex items-center gap-1 text-xs text-green-400">
              <CheckCircle2 className="h-4 w-4" /> Verified by LIBRAFLOW
            </span>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Save PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}