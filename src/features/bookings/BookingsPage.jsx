import { useState, useMemo } from "react";
import { Plus, Search, CheckCircle2, XCircle } from "lucide-react";
import { initialBookings } from "./bookingData";
import BookingModal from "./BookingModal";
import { formatTime12h } from "../../utils/timeOverlap";

export default function BookingsPage() {
  const [bookings, setBookings] = useState(initialBookings);
  const [tab, setTab] = useState("Active");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const handleSave = (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
  };

  const updateStatus = (id, status) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
  };

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (tab === "Active" && b.status !== "Active") return false;
      if (tab === "History" && b.status === "Active") return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.studentName.toLowerCase().includes(q) ||
          b.seatNumber.toLowerCase().includes(q) ||
          b.shiftName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, tab, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Bookings</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Manage seat allocations, prevent shift overlaps &amp; preserve booking history.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> New Booking
        </button>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {["Active", "History"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                tab === t
                  ? "bg-brand-blue text-white"
                  : "border border-slate-800 bg-app-sidebar text-brand-muted hover:text-white"
              }`}
            >
              {t === "Active" ? "Active Bookings" : "Past / Cancelled History"}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or seat..."
            className="w-full rounded-lg border border-slate-800 bg-app-sidebar py-1.5 pl-9 pr-3 text-sm text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-app-sidebar">
        <table className="w-full text-left text-sm">
          <thead className="bg-app-card text-xs uppercase text-brand-muted">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Seat &amp; Shift</th>
              <th className="px-4 py-3">Plan &amp; Period</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              {tab === "Active" && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((b) => (
              <tr key={b.id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <p className="font-medium text-white">{b.studentName}</p>
                  <p className="text-xs text-blue-400">{b.studentId}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-white">{b.seatNumber} • {b.shiftName}</p>
                  <p className="text-xs text-brand-muted">
                    {formatTime12h(b.startTime)} – {formatTime12h(b.endTime)}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-white">{b.planType}</p>
                  <p className="text-xs text-brand-muted">{b.startDate} to {b.endDate}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-white">₹{b.amount}</p>
                  <span className={`text-xs ${b.paymentStatus === "Paid" ? "text-green-400" : "text-red-400"}`}>
                    {b.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                      b.status === "Active"
                        ? "bg-blue-500/15 text-blue-400"
                        : b.status === "Completed"
                        ? "bg-green-500/15 text-green-400"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {b.status}
                  </span>
                </td>
                {tab === "Active" && (
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => updateStatus(b.id, "Completed")}
                        title="Mark Completed"
                        className="rounded-lg p-1.5 text-brand-muted hover:bg-green-500/15 hover:text-green-400"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => updateStatus(b.id, "Cancelled")}
                        title="Cancel Booking"
                        className="rounded-lg p-1.5 text-brand-muted hover:bg-red-500/15 hover:text-red-400"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <BookingModal
          existingBookings={bookings}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}