import { useState } from "react";
import { Save, Building2, Bell, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabaseClient";

export default function SettingsPage() {
  const { library, user } = useAuth();
  const [name, setName] = useState(library?.name || "");
  const [address, setAddress] = useState(library?.address || "");
  const [contactPhone, setContactPhone] = useState(library?.contact_phone || "");
  const [allowMultiShift, setAllowMultiShift] = useState(true);
  const [feeReminderDays, setFeeReminderDays] = useState(3);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const handleSaveLibrary = async (e) => {
    e.preventDefault();
    if (!library?.id) return;
    setSaving(true);
    setSavedMsg("");

    const { error } = await supabase
      .from("libraries")
      .update({
        name: name.trim(),
        address: address.trim(),
        contact_phone: contactPhone.trim(),
      })
      .eq("id", library.id);

    setSaving(false);
    if (!error) {
      setSavedMsg("Library details Supabase mein save ho gayi! (Refresh karke Topbar mein dekhein)");
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white sm:text-2xl">Settings</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Manage your library profile, booking rules &amp; notification preferences.
        </p>
      </div>

      {/* Library Info (Connected to Supabase) */}
      <form
        onSubmit={handleSaveLibrary}
        className="space-y-4 rounded-xl border border-slate-800 bg-app-card p-6"
      >
        <h2 className="flex items-center gap-2 text-base font-bold text-white">
          <Building2 className="h-4 w-4 text-brand-blue" /> Library Information
        </h2>

        {savedMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-green-500/30 bg-green-950/30 p-3 text-xs text-green-300">
            <CheckCircle2 className="h-4 w-4" /> {savedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-muted">Library Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-muted">Contact Phone</label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-brand-muted">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-app-bg px-3 py-2 text-sm text-white focus:border-brand-blue focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Library Profile"}
        </button>
      </form>

      {/* Booking & Notification Rules */}
      <div className="space-y-4 rounded-xl border border-slate-800 bg-app-card p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-white">
          <Bell className="h-4 w-4 text-brand-yellow" /> Booking &amp; Alert Rules
        </h2>

        <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-app-bg p-3.5 text-sm">
          <span className="text-white">Allow multiple shifts per student</span>
          <input
            type="checkbox"
            checked={allowMultiShift}
            onChange={(e) => setAllowMultiShift(e.target.checked)}
            className="h-4 w-4 accent-brand-blue"
          />
        </label>

        <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-app-bg p-3.5 text-sm">
          <span className="text-white">Send fee reminder before due date (days)</span>
          <input
            type="number"
            min="1"
            max="15"
            value={feeReminderDays}
            onChange={(e) => setFeeReminderDays(e.target.value)}
            className="w-20 rounded-lg border border-slate-700 bg-app-sidebar px-2.5 py-1 text-center text-sm text-white"
          />
        </div>
      </div>

      {/* Account Security */}
      <div className="rounded-xl border border-slate-800 bg-app-card p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-white">
          <ShieldCheck className="h-4 w-4 text-brand-green" /> Account &amp; Security
        </h2>
        <p className="mt-2 text-xs text-brand-muted">
          Signed in as <strong className="text-white">{user?.email}</strong>. Row Level Security (RLS) active hai—aapka data kisi aur owner ko nahi dikh sakta.
        </p>
      </div>
    </div>
  );
}