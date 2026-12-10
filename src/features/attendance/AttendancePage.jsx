import { useState, useMemo } from "react";
import { LogIn, LogOut, Users, Clock, CheckCircle2 } from "lucide-react";
import { initialStudents } from "../students/studentData";

const today = new Date().toISOString().split("T")[0];

const initialLogs = [
  {
    id: "att-1",
    studentId: "STU-1001",
    studentName: "Rahul Kumar",
    seatNumber: "Seat 01",
    date: today,
    checkIn: "08:05 AM",
    checkOut: null,
  },
  {
    id: "att-2",
    studentId: "STU-1003",
    studentName: "Priya Sharma",
    seatNumber: "Seat 03",
    date: today,
    checkIn: "08:15 AM",
    checkOut: "01:02 PM",
  },
];

export default function AttendancePage() {
  const [logs, setLogs] = useState(initialLogs);
  const [selectedStudentId, setSelectedStudentId] = useState(
    initialStudents[0]?.studentId || ""
  );
  const [filter, setFilter] = useState("All");

  const currentlyInside = useMemo(
    () => logs.filter((l) => l.date === today && !l.checkOut).length,
    [logs]
  );

  const handleCheckIn = (e) => {
    e.preventDefault();
    const st = initialStudents.find((s) => s.studentId === selectedStudentId);
    if (!st) return;

    const alreadyIn = logs.some(
      (l) => l.studentId === st.studentId && l.date === today && !l.checkOut
    );
    if (alreadyIn) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setLogs((prev) => [
      {
        id: `att-${Date.now()}`,
        studentId: st.studentId,
        studentName: st.fullName,
        seatNumber: st.seatNumber,
        date: today,
        checkIn: nowTime,
        checkOut: null,
      },
      ...prev,
    ]);
  };

  const handleCheckOut = (id) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setLogs((prev) =>
      prev.map((l) => (l.id === id ? { ...l, checkOut: nowTime } : l))
    );
  };

  const visibleLogs = useMemo(() => {
    if (filter === "Inside") return logs.filter((l) => !l.checkOut);
    if (filter === "CheckedOut") return logs.filter((l) => Boolean(l.checkOut));
    return logs;
  }, [logs, filter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white sm:text-2xl">Attendance</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Track live student check-ins, check-outs &amp; daily presence.
        </p>
      </div>

      {/* Live Summary + Manual Check-In */}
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
              {initialStudents.map((st) => (
                <option key={st.id} value={st.studentId}>
                  {st.fullName} ({st.studentId} • {st.seatNumber})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-green px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
          >
            <LogIn className="h-4 w-4" /> Check In
          </button>
        </form>
      </div>

      {/* Filter Tabs */}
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

      {/* Attendance Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-app-sidebar">
        <table className="w-full text-left text-sm">
          <thead className="bg-app-card text-xs uppercase text-brand-muted">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Seat</th>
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
                  <p className="font-medium text-white">{log.studentName}</p>
                  <p className="text-xs text-blue-400">{log.studentId}</p>
                </td>
                <td className="px-4 py-3 text-white">{log.seatNumber}</td>
                <td className="px-4 py-3 text-brand-muted">{log.date}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-green-400">
                    <Clock className="h-3.5 w-3.5" /> {log.checkIn}
                  </span>
                </td>
                <td className="px-4 py-3 text-brand-muted">
                  {log.checkOut || (
                    <span className="rounded bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-400">
                      Inside
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {!log.checkOut ? (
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
      </div>
    </div>
  );
}