import { useState, useEffect, useMemo, useCallback } from "react";
import { LogIn, LogOut, Users, Clock, CheckCircle2 } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../contexts/AuthContext";

const today = new Date().toISOString().split("T")[0];

export default function AttendancePage() {
  const { library } = useAuth();
  const [logs, setLogs] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!library?.id) return;
    setLoading(true);
    const [{ data: attRows }, { data: stRows }] = await Promise.all([
      supabase
        .from("attendance")
        .select("*, students(full_name, student_code)")
        .eq("library_id", library.id)
        .order("check_in_at", { ascending: false }),
      supabase
        .from("students")
        .select("*")
        .eq("library_id", library.id)
        .eq("is_active", true)
        .order("full_name"),
    ]);

    setLogs(attRows || []);
    setStudents(stRows || []);
    if (stRows?.length && !selectedStudentId) {
      setSelectedStudentId(stRows[0].id);
    }
    setLoading(false);
  }, [library?.id, selectedStudentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const currentlyInside = useMemo(
    () => logs.filter((l) => l.attendance_date === today && !l.check_out_at).length,
    [logs]
  );

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    const alreadyIn = logs.some(
      (l) => l.student_id === selectedStudentId && l.attendance_date === today && !l.check_out_at
    );
    if (alreadyIn) return;

    await supabase.from("attendance").insert({
      library_id: library.id,
      student_id: selectedStudentId,
      attendance_date: today,
      check_in_at: new Date().toISOString(),
    });
    loadData();
  };

  const handleCheckOut = async (id) => {
    await supabase
      .from("attendance")
      .update({ check_out_at: new Date().toISOString() })
      .eq("id", id);
    loadData();
  };

  const visibleLogs = useMemo(() => {
    if (filter === "Inside") return logs.filter((l) => !l.check_out_at);
    if (filter === "CheckedOut") return logs.filter((l) => Boolean(l.check_out_at));
    return logs;
  }, [logs, filter]);

  const formatTime = (iso) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white sm:text-2xl">Attendance</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Live student check-ins &amp; check-outs synced with Supabase.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase text-brand-muted">
              Currently Inside Library
            </span>
            <Users className="h-4 w-4 text-brand-green" />
          </div>
          <p className="mt-2 text-3xl font-bold text-green-400">{currentlyInside}</p>
          <p className="mt-1 text-xs text-brand-muted">Students active right now</p>
        </div>

        <form
          onSubmit={handleCheckIn}
          className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-app-card p-5 lg:col-span-2 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-medium text-brand-muted">
              Manual Check-In (Select Student)
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
            >
              {students.length === 0 ? (
                <option value="">Pehle Students page se student add karein</option>
              ) : (
                students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.full_name} ({st.student_code})
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            type="submit"
            disabled={!selectedStudentId}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-green px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" /> Check In
          </button>
        </form>
      </div>

      <div className="flex gap-2">
        {[
          { key: "All", label: "All Logs" },
          { key: "Inside", label: "Currently Inside" },
          { key: "CheckedOut", label: "Checked Out" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium sm:text-sm ${
              filter === t.key
                ? "bg-brand-blue text-white"
                : "border border-slate-800 bg-app-sidebar text-brand-muted hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-app-sidebar">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-muted">Loading attendance...</div>
        ) : visibleLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-brand-muted">
            Aaj ki koi attendance entry nahi hai. Upar se Check In karein!
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-app-card text-xs uppercase text-brand-muted">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Check-In</th>
                <th className="px-4 py-3">Check-Out</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {visibleLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{log.students?.full_name}</p>
                    <p className="text-xs text-blue-400">{log.students?.student_code}</p>
                  </td>
                  <td className="px-4 py-3 text-brand-muted">{log.attendance_date}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-green-400">
                      <Clock className="h-3.5 w-3.5" /> {formatTime(log.check_in_at)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-brand-muted">
                    {log.check_out_at ? (
                      formatTime(log.check_out_at)
                    ) : (
                      <span className="rounded bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-400">
                        Inside
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!log.check_out_at ? (
                      <button
                        onClick={() => handleCheckOut(log.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-app-card px-2.5 py-1 text-xs font-medium text-amber-400 hover:border-amber-500"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Check Out
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-brand-muted">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Done
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}