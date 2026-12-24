import { useState } from "react";

const emptyApplication = {
  company: "",
  position: "",
  status: "saved",
  jobUrl: "",
  location: "",
  appliedAt: "",
  notes: "",
  resumeVersion: "",
};

export default function ApplicationForm({ initialValue, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => ({
    ...emptyApplication,
    ...initialValue,
    appliedAt: initialValue?.appliedAt?.slice(0, 10) || "",
  }));
  const [saving, setSaving] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const values = Object.fromEntries(Object.keys(emptyApplication).map((key) => [key, form[key]]));
      values.appliedAt = values.appliedAt || null;
      const saved = await onSubmit(values);
      if (saved && !initialValue) setForm({ ...emptyApplication });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="application-form" onSubmit={submit}>
      <label>
        Company
        <input name="company" value={form.company} onChange={update} required />
      </label>
      <label>
        Position
        <input name="position" value={form.position} onChange={update} required />
      </label>
      <label>
        Status
        <select name="status" value={form.status} onChange={update}>
          {["saved", "applied", "interviewing", "offer", "rejected"].map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </label>
      <label>
        Job URL
        <input name="jobUrl" type="url" value={form.jobUrl || ""} onChange={update} />
      </label>
      <label>
        Location
        <input name="location" value={form.location || ""} onChange={update} />
      </label>
      <label>
        Applied date
        <input name="appliedAt" type="date" value={form.appliedAt} onChange={update} />
      </label>
      <label>
        Resume version
        <input name="resumeVersion" value={form.resumeVersion || ""} onChange={update} maxLength={160} placeholder="e.g. Backend CV v2" />
      </label>
      <label className="wide-field">
        Notes
        <textarea name="notes" value={form.notes || ""} onChange={update} rows="3" />
      </label>
      <div className="form-actions wide-field">
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : initialValue ? "Save changes" : "Add application"}
        </button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
