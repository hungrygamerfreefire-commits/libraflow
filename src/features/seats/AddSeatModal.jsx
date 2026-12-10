import { useState } from "react";
import { X, Plus } from "lucide-react";

export default function AddSeatModal({ floors, onClose, onAddSeats }) {
  const [prefix, setPrefix] = useState("Seat");
  const [startNum, setStartNum] = useState(25);
  const [count, setCount] = useState(1);
  const [floor, setFloor] = useState(floors[0] || "Ground Floor");

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = Math.max(1, Math.min(50, Number(count)));
    const start = Math.max(1, Number(startNum));

    const newSeats = Array.from({ length: qty }, (_, i) => {
      const num = String(start + i).padStart(2, "0");
      return {
        id: `seat-${Date.now()}-${i}`,
        seatNumber: `${prefix.trim()} ${num}`,
        floor,
        isActive: true,
        shifts: [
          { id: "s1", name: "Morning", timing: "06 AM–10 AM", student: null, payment: null, status: "available" },
          { id: "s2", name: "Day", timing: "10 AM–02 PM", student: null, payment: null, status: "available" },
          { id: "s3", name: "Evening", timing: "02 PM–06 PM", student: null, payment: null, status: "available" },
          { id: "s4", name: "Night", timing: "06 PM–10 PM", student: null, payment: null, status: "available" },
        ],
      };
    });

    onAddSeats(newSeats);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-app-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="text-lg font-bold text-white">Add Seats</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Label Prefix</label>
              <input
                type="text"
                required
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Starting Number</label>
              <input
                type="number"
                min="1"
                required
                value={startNum}
                onChange={(e) => setStartNum(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">How Many Seats?</label>
              <input
                type="number"
                min="1"
                max="50"
                required
                value={count}
                onChange={(e) => setCount(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">Floor / Room</label>
              <select
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
              >
                {floors.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
            >
              <Plus className="h-4 w-4" /> Add {count > 1 ? `${count} Seats` : "Seat"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}