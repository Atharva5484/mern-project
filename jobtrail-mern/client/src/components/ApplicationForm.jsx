import { useState } from 'react';
import { STATUSES } from '../api.js';

const empty = { company: '', role: '', status: 'Applied', location: '', link: '', appliedDate: new Date().toISOString().slice(0, 10), notes: '' };

export default function ApplicationForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial ? { ...empty, ...initial, appliedDate: (initial.appliedDate || '').slice(0, 10) } : empty);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const local = {};
    if (!form.company.trim()) local.company = 'Enter the company name';
    if (!form.role.trim()) local.role = 'Enter the role';
    if (form.link && !/^https?:\/\/\S+$/i.test(form.link)) local.link = 'Link must start with http:// or https://';
    setErrors(local);
    if (Object.keys(local).length) return;
    setBusy(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setErrors(err.details || { form: err.message });
    } finally {
      setBusy(false);
    }
  }

  const field = (k, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <em className="err">{errors[k]}</em>}
    </label>
  );

  return (
    <form className="form" onSubmit={submit} noValidate>
      <h2>{initial ? 'Edit application' : 'Add application'}</h2>
      {errors.form && <p className="banner">{errors.form}</p>}
      <div className="grid">
        {field('company', 'Company', { maxLength: 80, autoFocus: true })}
        {field('role', 'Role', { maxLength: 80 })}
        <label className="field">
          <span>Status</span>
          <select value={form.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        {field('appliedDate', 'Date', { type: 'date' })}
        {field('location', 'Location', { maxLength: 80 })}
        {field('link', 'Posting link', { placeholder: 'https://…' })}
      </div>
      <label className="field">
        <span>Notes</span>
        <textarea rows="3" maxLength="500" value={form.notes} onChange={set('notes')} />
      </label>
      <div className="actions">
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save application'}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
