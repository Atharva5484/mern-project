import { STATUSES } from '../api.js';

export default function StatsBar({ stats, active, onPick }) {
  const total = stats?.total || 0;
  return (
    <section aria-label="Pipeline">
      <div className="pipeline" role="img" aria-label="Share of applications by status">
        {STATUSES.map((s) => {
          const n = stats?.counts[s] || 0;
          return n ? <span key={s} className={`seg s-${s}`} style={{ flexGrow: n }} title={`${s}: ${n}`} /> : null;
        })}
        {!total && <span className="seg empty" style={{ flexGrow: 1 }} />}
      </div>
      <div className="tabs">
        <button className={!active ? 'tab on' : 'tab'} onClick={() => onPick('')}>All <b>{total}</b></button>
        {STATUSES.map((s) => (
          <button key={s} className={active === s ? 'tab on' : 'tab'} onClick={() => onPick(s)}>
            <i className={`dot s-${s}`} /> {s} <b>{stats?.counts[s] || 0}</b>
          </button>
        ))}
      </div>
    </section>
  );
}
