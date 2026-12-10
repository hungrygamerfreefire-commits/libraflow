import { useState } from "react";
import { X, Edit2, Wrench, Trash2, Check, Clock, User, CreditCard } from "lucide-react";
import { getSeatSummary } from "./seatData";

export default function SeatDetailModal({
  seat,
  floors,
  onClose,
  onUpdateSeat,
  onDeleteSeat,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [seatNumber, setSeatNumber] = useState(seat.seatNumber);
  const [floorId, setFloorId] = useState(seat.floorId || floors[0]?.id || "");
  const [selectedShift, setSelectedShift] = useState(null);

  const summary = getSeatSummary(seat);

  const handleSaveEdit = async () => {
    if (!seatNumber.trim()) return;
    await onUpdateSeat(seat.id, {
      seat_number: seatNumber.trim(),
      floor_id: floorId || null,
    });
    setIsEditing(false);
  };

  const handleToggleActive = async () => {
    await onUpdateSeat(seat.id, { is_active: !seat.isActive });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-app-sidebar shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            {isEditing ? (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={seatNumber}
                  onChange={(e) => setSeatNumber(e.target.value)}
                  className="w-32 rounded-lg border border-slate-600 bg-app-bg px-2.5 py-1 text-sm font-bold text-white focus:border-brand-blue focus:outline-none"
                />
                <select
                  value={floorId}
                  onChange={(e) => setFloorId(e.target.value)}
                  className="rounded-lg border border-slate-600 bg-app-bg px-2.5 py-1 text-sm text-white focus:border-brand-blue focus:outline-none"
                >
                  {floors.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
                <button
                  onClick={handleSaveEdit}
                  className="inline-flex items-center gap-1 rounded-lg bg-brand-green px-2.5 py-1 text-xs font-semibold text-white hover:bg-green-700"
                >
                  <Check className="h-3.5 w-3.5" /> Save
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-white">{seat.seatNumber}</h2>
                <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-brand-muted">
                  {seat.floor}
                </span>
                <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-xs font-medium text-blue-400">
                  {summary.label}
                </span>
              </div>
            )}
          </div>

          <button onClick={onClose} className="rounded-lg p-1.5 text-brand-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-white">Shift-wise Allocation</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-app-card px-3 py-1.5 text-xs font-medium text-white hover:border-brand-blue"
              >
                <Edit2 className="h-3.5 w-3.5" /> Edit Seat
              </button>
              <button
                onClick={handleToggleActive}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-app-card px-3 py-1.5 text-xs font-medium text-amber-400 hover:border-amber-500"
              >
                <Wrench className="h-3.5 w-3.5" />
                {seat.isActive ? "Mark Maintenance" : "Activate Seat"}
              </button>
              <button
                onClick={() => onDeleteSeat(seat.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-900/40"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>

          {seat.shifts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-brand-muted">
              Abhi koi custom shift create nahi hui hai. Custom Shifts page se shift banayein.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-app-card text-xs uppercase text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">Shift</th>
                    <th className="px-4 py-3">Timing</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {seat.shifts.map((shift) => (
                    <tr
                      key={shift.id}
                      onClick={() => setSelectedShift(shift)}
                      className="cursor-pointer transition-colors hover:bg-slate-800/60"
                    >
                      <td className="px-4 py-3 font-medium text-white">{shift.name}</td>
                      <td className="px-4 py-3 text-brand-muted">{shift.timing}</td>
                      <td className="px-4 py-3">
                        {shift.student ? (
                          <span className="text-white">{shift.student}</span>
                        ) : (
                          <span className="font-medium text-green-400">Available</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {shift.payment ? (
                          <span className="rounded bg-green-500/15 px-2 py-0.5 text-xs font-semibold text-green-400">
                            {shift.payment}
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {selectedShift && (
            <div className="rounded-xl border border-slate-700 bg-app-card p-4 text-xs text-brand-muted">
              <div className="flex items-center gap-2 font-semibold text-white">
                <Clock className="h-4 w-4 text-brand-blue" />
                {selectedShift.name} ({selectedShift.timing})
              </div>
              <div className="mt-2 flex gap-4">
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" /> {selectedShift.student || "Available"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CreditCard className="h-3.5 w-3.5" /> {selectedShift.payment || "—"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}