import { useEffect, useState } from "react";
import { X, Phone, Calendar, History } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

export default function StudentProfileModal({ student, onClose }) {
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      const [{ data: bRows }, { data: pRows }] = await Promise.all([
        supabase
          .from("bookings")
          .select("*, seats(seat_number), shifts(name)")
          .eq("student_id", student.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("payments")
          .select("*")
          .eq("student_id", student.id)
          .order("payment_date", { ascending: false }),
      ]);
      setBookings(bRows || []);
      setPayments(pRows || []);
      setLoading(false);
    };
    fetchHistory();
  }, [student.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-app-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold text-white">{student.full_name}</h2>
              <span className="rounded bg-blue-500/15 px-2 py-0.5 text-xs font-semibold text-blue-400">
                {student.student_code}
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-3 text-xs text-brand-muted">
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" /> {student.mobile}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Admitted: {student.admission_date}
              </span>
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {student.notes && (
            <div className="rounded-xl border border-slate-800 bg-app-bg p-3.5 text-xs text-brand-muted">
              <strong className="text-white">Notes:</strong> {student.notes}
            </div>
          )}

          {loading ? (
            <p className="text-center text-xs text-brand-muted">Loading history...</p>
          ) : (
            <>
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-white">
                  <History className="h-4 w-4 text-brand-blue" /> Booking History
                </h3>
                {bookings.length === 0 ? (
                  <p className="text-xs text-brand-muted">Abhi koi seat booking nahi hai.</p>
                ) : (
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
                        {bookings.map((b) => (
                          <tr key={b.id}>
                            <td className="px-4 py-2.5 text-white">
                              {b.start_date} – {b.end_date}
                            </td>
                            <td className="px-4 py-2.5 text-brand-muted">{b.seats?.seat_number}</td>
                            <td className="px-4 py-2.5 text-brand-muted">{b.shifts?.name}</td>
                            <td className="px-4 py-2.5 font-medium text-blue-400">{b.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-white">Payment History</h3>
                {payments.length === 0 ? (
                  <p className="text-xs text-brand-muted">Abhi koi payment record nahi hai.</p>
                ) : (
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
                        {payments.map((p) => (
                          <tr key={p.id}>
                            <td className="px-4 py-2.5 text-white">{p.payment_date}</td>
                            <td className="px-4 py-2.5 font-semibold text-white">₹{p.amount}</td>
                            <td className="px-4 py-2.5 text-brand-muted">{p.payment_method}</td>
                            <td className="px-4 py-2.5 text-green-400">{p.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}