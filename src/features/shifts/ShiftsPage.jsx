import { useState } from "react";
import { Plus, Clock, Edit2, Trash2, Moon } from "lucide-react";
import { initialShifts } from "./shiftData";
import ShiftModal from "./ShiftModal";
import { formatDuration, formatTime12h, crossesMidnight } from "../../utils/timeOverlap";

export default function ShiftsPage() {
  const [shifts, setShifts] = useState(initialShifts);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState(null);

  const handleSave = (shiftData) => {
    setShifts((prev) => {
      const exists = prev.some((s) => s.id === shiftData.id);
      if (exists) return prev.map((s) => (s.id === shiftData.id ? shiftData : s));
      return [...prev, shiftData];
    });
  };

  const handleDelete = (id) => {
    setShifts((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleActive = (id) => {
    setShifts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Custom Shifts</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Create unlimited shifts with custom timings, pricing &amp; midnight support.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingShift(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" />
          Create Shift
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shifts.map((shift) => {
          const isNight = crossesMidnight(shift.startTime, shift.endTime);
          return (
            <div
              key={shift.id}
              className={`rounded-xl border p-5 transition-colors ${
                shift.isActive
                  ? "border-slate-800 bg-app-card hover:border-slate-700"
                  : "border-slate-800/60 bg-app-sidebar/60 opacity-70"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">{shift.name}</h3>
                    {isNight && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-400">
                        <Moon className="h-3 w-3" /> Midnight
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-brand-muted">
                    <Clock className="h-3.5 w-3.5 text-brand-blue" />
                    {formatTime12h(shift.startTime)} – {formatTime12h(shift.endTime)}
                  </p>
                </div>

                <span className="text-lg font-bold text-white">₹{shift.price}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/50 pt-3 text-xs">
                <span className="text-brand-muted">
                  Duration: <strong className="text-white">{formatDuration(shift.startTime, shift.endTime)}</strong>
                </span>
                <button
                  onClick={() => handleToggleActive(shift.id)}
                  className={`rounded px-2 py-0.5 font-semibold ${
                    shift.isActive
                      ? "bg-green-500/15 text-green-400"
                      : "bg-slate-700 text-slate-400"
                  }`}
                >
                  {shift.isActive ? "Active" : "Inactive"}
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-brand-muted">
                  {shift.days.length === 7 ? "All 7 Days" : shift.days.join(", ")}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setEditingShift(shift);
                      setModalOpen(true);
                    }}
                    className="rounded-lg p-1.5 text-brand-muted hover:bg-slate-700 hover:text-white"
                    aria-label="Edit shift"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(shift.id)}
                    className="rounded-lg p-1.5 text-brand-muted hover:bg-red-500/15 hover:text-red-400"
                    aria-label="Delete shift"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <ShiftModal
          existingShift={editingShift}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}