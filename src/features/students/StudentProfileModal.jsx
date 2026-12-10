import { X, Phone, Calendar, Armchair, Clock, CreditCard, History } from "lucide-react";

export default function StudentProfileModal({ student, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-app-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold text-white">{student.fullName}</h2>
              <span className="rounded bg-blue-500/15 px-2 py-0.5 text-xs font-semibold text-blue-400">
                {student.studentId}
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-3 text-xs text-brand-muted">
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" /> {student.mobile}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Admitted: {student.admissionDate}
              </span>
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Current Booking */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-app-card p-3.5">
              <p className="text-xs text-brand-muted">Current Seat</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-white">
                <Armchair className="h-4 w-4 text-brand-blue" /> {student.seatNumber}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-app-card p-3.5">
              <p className="text-xs text-brand-muted">Current Shift</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-white">
                <Clock className="h-4 w-4 text-brand-blue" /> {student.shiftName}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-app-card p-3.5">
              <p className="text-xs text-brand-muted">Monthly Fee</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-white">
                <CreditCard className="h-4 w-4 text-brand-green" /> ₹{student.monthlyFee} ({student.paymentStatus})
              </p>
            </div>
          </div>

          {student.notes && (
            <div className="rounded-xl border border-slate-800 bg-app-bg p-3.5 text-xs text-brand-muted">
              <strong className="text-white">Notes:</strong> {student.notes}
            </div>
          )}

          {/* Booking & Previous Seats History */}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-white">
              <History className="h-4 w-4 text-brand-blue" /> Booking &amp; Seat History
            </h3>
            <div className="overflow-hidden rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-app-card uppercase text-brand-muted">
                  <tr>
                    <th className="px-4 py-2.5">Period</th>
                    <th className="px-4 py-2.5">Seat</th>
                    <th className="px-4 py-2.5">Shift</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {student.bookingHistory.map((b, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2.5 text-white">{b.period}</td>
                      <td className="px-4 py-2.5 text-brand-muted">{b.seat}</td>
                      <td className="px-4 py-2.5 text-brand-muted">{b.shift}</td>
                      <td className="px-4 py-2.5 font-medium text-blue-400">{b.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment History */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-white">Payment History</h3>
            <div className="overflow-hidden rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-app-card uppercase text-brand-muted">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {student.paymentHistory.map((p, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2.5 text-white">{p.date}</td>
                      <td className="px-4 py-2.5 font-semibold text-white">₹{p.amount}</td>
                      <td className="px-4 py-2.5 text-brand-muted">{p.method}</td>
                      <td className="px-4 py-2.5 text-green-400">{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}