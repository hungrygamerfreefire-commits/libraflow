import { useState, useMemo } from "react";
import { X, AlertTriangle, CheckCircle2 } from "lucide-react";
import { doShiftsOverlap, formatTime12h } from "../../utils/timeOverlap";

export default function BookingModal({
  students,
  seats,
  shifts,
  existingBookings,
  onClose,
  onSave,
}) {
  const [studentId, setStudentId] = useState(students[0]?.id || "");
  const [seatId, setSeatId] = useState(seats[0]?.id || "");
  const [shiftId, setShiftId] = useState(shifts[0]?.id || "");
  const [planType, setPlanType] = useState("Monthly");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split("T")[0];
  });
  const [saving, setSaving] = useState(false);

  const selectedShift = shifts.find((s) => s.id === shiftId);
  const selectedSeat = seats.find((s) => s.id === seatId);

  const conflict = useMemo(() => {
    if (!selectedShift || !seatId) return null;
    return existingBookings.find(
      (b) =>
        b.status === "Active" &&
        b.seat_id === seatId &&
        b.start_date <= endDate &&
        b.end_date >= startDate &&
        doShiftsOverlap(
          {
            startTime: b.shifts?.start_time?.slice(0, 5) || "00:00",
            endTime: b.shifts?.end_time?.slice(0, 5) || "00:00",
          },
          {
            startTime: selectedShift.start_time.slice(0, 5),
            endTime: selectedShift.end_time.slice(0, 5),
          }
        )
    );
  }, [existingBookings, seatId, selectedShift, startDate, endDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (conflict || !selectedShift || !studentId || !seatId) return;
    setSaving(true);

    await onSave({
      student_id: studentId,
      seat_id: seatId,
      shift_id: shiftId,
      plan_type: planType,
      start_date: startDate,
      end_date: endDate,
      amount: Number(selectedShift.price),
      status: "Active",
    });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-app-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="text-lg font-bold text-white">New Seat Booking</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Student</label>
              <select
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.full_name} ({st.student_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Seat</label>
              <select
                required
                value={seatId}
                onChange={(e) => setSeatId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                {seats.map((seat) => (
                  <option key={seat.id} value={seat.id}>{seat.seat_number}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Shift</label>
              <select
                required
                value={shiftId}
                onChange={(e) => setShiftId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                {shifts.map((sh) => (
                  <option key={sh.id} value={sh.id}>
                    {sh.name} ({formatTime12h(sh.start_time.slice(0, 5))}–{formatTime12h(sh.end_time.slice(0, 5))})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Plan Type</label>
              <select
                value={planType}
                onChange={(e) => setPlanType(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">End Date</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          {conflict ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
              <div>
                <p className="font-semibold text-red-200">Booking Conflict Detected!</p>
                <p className="mt-0.5">
                  {selectedSeat?.seat_number} par <strong>{conflict.shifts?.name}</strong> pehle se{" "}
                  <strong>{conflict.students?.full_name}</strong> ke naam par booked hai.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-950/25 p-3 text-xs text-green-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-green" />
              <span>
                {selectedSeat?.seat_number} available hai for {selectedShift?.name} (Fee: ₹{selectedShift?.price}).
              </span>
            </div>
          )}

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
              disabled={Boolean(conflict) || saving}
              className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}