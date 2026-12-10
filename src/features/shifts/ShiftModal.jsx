import { useState } from "react";
import { X, Clock } from "lucide-react";
import { ALL_DAYS } from "./shiftData";
import { formatDuration, crossesMidnight } from "../../utils/timeOverlap";

export default function ShiftModal({ existingShift, onClose, onSave }) {
  const [name, setName] = useState(existingShift?.name || "");
  const [startTime, setStartTime] = useState(existingShift?.startTime || "06:00");
  const [endTime, setEndTime] = useState(existingShift?.endTime || "10:00");
  const [price, setPrice] = useState(existingShift?.price ?? 600);
  const [days, setDays] = useState(existingShift?.days || ALL_DAYS);
  const [isActive, setIsActive] = useState(existingShift?.isActive ?? true);

  const toggleDay = (day) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || days.length === 0) return;

    onSave({
      id: existingShift?.id || `sh-${Date.now()}`,
      name: name.trim(),
      startTime,
      endTime,
      price: Number(price),
      days,
      isActive,
    });
    onClose();
  };

  const isMidnight = crossesMidnight(startTime, endTime);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-app-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="text-lg font-bold text-white">
            {existingShift ? "Edit Custom Shift" : "Create Custom Shift"}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Shift Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Full Day, Morning"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Monthly Fee (₹)</label>
              <input
                type="number"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Start Time</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">End Time</label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          {/* Live Duration Preview */}
          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-app-card px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-brand-muted">
              <Clock className="h-4 w-4 text-brand-blue" />
              Calculated Duration:{" "}
              <strong className="text-white">{formatDuration(startTime, endTime)}</strong>
            </span>
            {isMidnight && (
              <span className="rounded bg-amber-500/15 px-2 py-0.5 font-medium text-amber-400">
                Crosses Midnight
              </span>
            )}
          </div>

          {/* Applicable Days */}
          <div>
            <label className="mb-2 block text-xs font-medium text-brand-muted">
              Applicable Days
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const selected = days.includes(day);
                return (
                  <button
                    type="button"
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? "bg-brand-blue text-white"
                        : "border border-slate-700 bg-app-bg text-brand-muted hover:text-white"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-white">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 accent-brand-blue"
            />
            Shift is Active
          </label>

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
              {existingShift ? "Update Shift" : "Save Shift"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}