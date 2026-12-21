import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import StatsBar from './components/StatsBar.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | application
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([api.list({ status, q }), api.stats()]);
      setItems(list);
      setStats(s);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  useEffect(() => {
    const t = setTimeout(load, 200); // debounce search typing
    return () => clearTimeout(t);
  }, [load]);

  const save = async (form) => {
    editing === 'new' ? await api.create(form) : await api.update(editing._id, form);
    setEditing(null);
    await load();
  };
  const changeStatus = async (a, next) => {
    try { await api.update(a._id, { status: next }); await load(); } catch (e) { setError(e.message); }
  };
  const remove = async (a) => {
    if (!window.confirm(`Delete ${a.company} – ${a.role}?`)) return;
    try { await api.remove(a._id); await load(); } catch (e) { setError(e.message); }
  };

  return (
    <main className="wrap">
      <header className="top">
        <h1>JobTrail</h1>
        <button className="btn primary" onClick={() => setEditing('new')}>Add application</button>
      </header>
      {error && <p className="banner" role="alert">{error}</p>}
      <StatsBar stats={stats} active={status} onPick={setStatus} />
      <input className="search" type="search" placeholder="Search company or role" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search applications" />
      {editing && (
        <ApplicationForm initial={editing === 'new' ? null : editing} onSubmit={save} onCancel={() => setEditing(null)} />
      )}
      {loading ? <p className="empty">Loading…</p> : <ApplicationList items={items} onEdit={setEditing} onDelete={remove} onStatus={changeStatus} />}
    </main>
  );
}
