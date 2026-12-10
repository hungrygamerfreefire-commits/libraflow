import { useState, useMemo } from "react";
import { X, AlertTriangle, CheckCircle2 } from "lucide-react";
import { initialShifts } from "../shifts/shiftData";
import { initialStudents } from "../students/studentData";
import { doShiftsOverlap, formatTime12h } from "../../utils/timeOverlap";

const SEAT_OPTIONS = Array.from({ length: 24 }, (_, i) => `Seat ${String(i + 1).padStart(2, "0")}`);

export default function BookingModal({ existingBookings, onClose, onSave }) {
  const [studentId, setStudentId] = useState(initialStudents[0]?.studentId || "");
  const [seatNumber, setSeatNumber] = useState("Seat 01");
  const [shiftId, setShiftId] = useState(initialShifts[0]?.id || "");
  const [planType, setPlanType] = useState("Monthly");
  const [startDate, setStartDate] = useState("2026-12-10");
  const [endDate, setEndDate] = useState("2027-01-09");
  const [paymentStatus, setPaymentStatus] = useState("Paid");

  const selectedShift = initialShifts.find((s) => s.id === shiftId);
  const selectedStudent = initialStudents.find((st) => st.studentId === studentId);

  // Real-time Conflict Check (midnight-safe)
  const conflict = useMemo(() => {
    if (!selectedShift) return null;
    return existingBookings.find(
      (b) =>
        b.status === "Active" &&
        b.seatNumber === seatNumber &&
        doShiftsOverlap(
          { startTime: b.startTime, endTime: b.endTime },
          { startTime: selectedShift.startTime, endTime: selectedShift.endTime }
        )
    );
  }, [existingBookings, seatNumber, selectedShift]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (conflict || !selectedShift || !selectedStudent) return;

    onSave({
      id: `bk-${Date.now()}`,
      studentId: selectedStudent.studentId,
      studentName: selectedStudent.fullName,
      seatNumber,
      shiftId: selectedShift.id,
      shiftName: selectedShift.name,
      startTime: selectedShift.startTime,
      endTime: selectedShift.endTime,
      planType,
      startDate,
      endDate,
      amount: selectedShift.price,
      paymentStatus,
      status: "Active",
    });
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
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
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
              <label className="mb-1 block text-xs font-medium text-brand-muted">Seat</label>
              <select
                value={seatNumber}
                onChange={(e) => setSeatNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                {SEAT_OPTIONS.map((seat) => (
                  <option key={seat} value={seat}>{seat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Shift</label>
              <select
                value={shiftId}
                onChange={(e) => setShiftId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                {initialShifts.map((sh) => (
                  <option key={sh.id} value={sh.id}>
                    {sh.name} ({formatTime12h(sh.startTime)}–{formatTime12h(sh.endTime)})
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Payment</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                <option value="Paid">Paid</option>
                <option value="Due">Due</option>
              </select>
            </div>
          </div>

          {/* Conflict Alert or Ready Indicator */}
          {conflict ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
              <div>
                <p className="font-semibold text-red-200">Booking Conflict Detected!</p>
                <p className="mt-0.5">
                  {seatNumber} par <strong>{conflict.shiftName}</strong> ({formatTime12h(conflict.startTime)}–{formatTime12h(conflict.endTime)}) pehle se{" "}
                  <strong>{conflict.studentName}</strong> ke naam par booked hai.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-950/25 p-3 text-xs text-green-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-green" />
              <span>
                {seatNumber} is available for {selectedShift?.name} (Fee: ₹{selectedShift?.price}).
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
              disabled={Boolean(conflict)}
              className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}