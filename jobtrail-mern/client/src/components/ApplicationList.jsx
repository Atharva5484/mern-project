import { STATUSES } from '../api.js';

export default function ApplicationList({ items, onEdit, onDelete, onStatus }) {
  if (!items.length) return <p className="empty">No applications match. Add one to start your trail.</p>;
  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a._id} className="row">
          <div className="main">
            <h3>{a.company}</h3>
            <p>{a.role}{a.location ? `, ${a.location}` : ''}</p>
            {a.notes && <p className="notes">{a.notes}</p>}
          </div>
          <time dateTime={a.appliedDate}>{new Date(a.appliedDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</time>
          <select className={`status s-${a.status}`} value={a.status} aria-label={`Status for ${a.company}`} onChange={(e) => onStatus(a, e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <div className="row-actions">
            {a.link && <a href={a.link} target="_blank" rel="noreferrer noopener">Posting</a>}
            <button onClick={() => onEdit(a)}>Edit</button>
            <button onClick={() => onDelete(a)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
