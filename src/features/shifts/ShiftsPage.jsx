import { useState, useEffect, useCallback } from "react";
import { Plus, Clock, Edit2, Trash2, Moon, Sparkles } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../contexts/AuthContext";
import { initialShifts } from "./shiftData";
import ShiftModal from "./ShiftModal";
import { formatDuration, formatTime12h, crossesMidnight } from "../../utils/timeOverlap";

export default function ShiftsPage() {
  const { library } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState(null);

  const loadShifts = useCallback(async () => {
    if (!library?.id) return;
    setLoading(true);
    const { data } = await supabase
      .from("shifts")
      .select("*")
      .eq("library_id", library.id)
      .order("start_time");

    const mapped = (data || []).map((row) => ({
      id: row.id,
      name: row.name,
      startTime: row.start_time.slice(0, 5),
      endTime: row.end_time.slice(0, 5),
      price: Number(row.price),
      days: row.applicable_days || [],
      isActive: row.is_active,
    }));

    setShifts(mapped);
    setLoading(false);
  }, [library?.id]);

  useEffect(() => {
    loadShifts();
  }, [loadShifts]);

  const handleSave = async (shiftData) => {
    const payload = {
      library_id: library.id,
      name: shiftData.name,
      start_time: shiftData.startTime,
      end_time: shiftData.endTime,
      price: shiftData.price,
      applicable_days: shiftData.days,
      is_active: shiftData.isActive,
    };

    const exists = shifts.some((s) => s.id === shiftData.id);
    if (exists) {
      await supabase.from("shifts").update(payload).eq("id", shiftData.id);
    } else {
      await supabase.from("shifts").insert(payload);
    }
    loadShifts();
  };

  const handleSeedDefaults = async () => {
    const rows = initialShifts.map((s) => ({
      library_id: library.id,
      name: s.name,
      start_time: s.startTime,
      end_time: s.endTime,
      price: s.price,
      applicable_days: s.days,
      is_active: s.isActive,
    }));
    await supabase.from("shifts").insert(rows);
    loadShifts();
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from("shifts").delete().eq("id", id);
    if (error) {
      alert("Is shift par active booking hai, pehle booking complete/cancel karein.");
      return;
    }
    loadShifts();
  };

  const handleToggleActive = async (shift) => {
    await supabase
      .from("shifts")
      .update({ is_active: !shift.isActive })
      .eq("id", shift.id);
    loadShifts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Custom Shifts</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Live shifts synced with Supabase ({shifts.length} configured).
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {shifts.length === 0 && !loading && (
            <button
              onClick={handleSeedDefaults}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-app-card px-3.5 py-2 text-sm font-medium text-white hover:border-brand-blue"
            >
              <Sparkles className="h-4 w-4 text-brand-yellow" />
              Add Default 5 Shifts
            </button>
          )}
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
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-brand-muted">Loading shifts...</div>
      ) : shifts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-sm text-brand-muted">
          Abhi koi shift nahi bani hai. Upar &quot;Add Default 5 Shifts&quot; ya &quot;Create Shift&quot; par click karein!
        </div>
      ) : (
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
                    onClick={() => handleToggleActive(shift)}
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
      )}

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