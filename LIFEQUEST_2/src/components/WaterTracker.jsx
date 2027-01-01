import { useId } from 'react';

export default function WaterTracker({
  water,
  goal,
  date = new Date(),
  config,
  onAdd,
  onRemove,
  onGoalChange,
  onEditGoal,
  onToggleGoal,
  onAddGoal,
}) {
  const clipId = `water-shape-${useId().replaceAll(':', '')}`;
  const percentage = Math.min(100, Math.round((water / Math.max(1, goal)) * 100));
  const active = config?.active !== false;
  const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const weekday = (date.getDay() + 6) % 7;
  const scheduled = config?.repeat === 'once'
    ? config.date === dateKey
    : config?.repeat === 'days' || config?.repeat === 'weekly'
      ? (config.days || []).includes(weekday)
      : true;
  const canTrack = active && scheduled;

  if (!config) {
    return <section className="tracker-card water-tracker"><button className="secondary" onClick={onAddGoal}>＋ Lisää vedenjuontitavoite</button></section>;
  }

  return (
    <section className={`tracker-card water-tracker ${active ? '' : 'tracker-paused'}`} style={{ '--goal-color': config.color || '#A8B5A0' }}>
      <div className="tracker-heading">
        <span className="tracker-icon water-icon" aria-hidden="true">{config.icon || '💧'}</span>
        <div><span className="kicker">HYDRATION</span><h3>{config.title || 'Vettä, pieni kulaus kerrallaan'}</h3>{config.description&&<p className="tracker-description">{config.description}</p>}</div>
        <div className="tracker-goal-actions">
          <button className="icon-btn" onClick={onToggleGoal} aria-label={active ? 'Keskeytä vedenjuontitavoite' : 'Ota vedenjuontitavoite käyttöön'}>{active ? 'Ⅱ' : '▶'}</button>
          <button className="icon-btn" onClick={onEditGoal} aria-label="Muokkaa vedenjuontitavoitetta">✎</button>
        </div>
      </div>
      <div className="tracker-visual-row">
        <svg className="tracker-illustration water-illustration" viewBox="0 0 150 180" role="img" aria-label={`${water} lasillista vettä`}>
          <defs>
            <clipPath id={clipId}><path d="M48 43h54l-5 105q-1 11-12 11H65q-12 0-13-11z" /></clipPath>
            <linearGradient id={`${clipId}-fill`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={config.color || '#A8B5A0'} stopOpacity=".72" />
              <stop offset="100%" stopColor={config.color || '#A8B5A0'} />
            </linearGradient>
          </defs>
          <path d="M43 40q0-6 7-6h50q7 0 7 6l-6 111q-1 15-16 15H65q-16 0-17-15z" fill="#fdfcf5" stroke="#68877b" strokeWidth="4" />
          <rect className="water-level" x="48" y={153 - (percentage * 1.06)} width="54" height={percentage * 1.06} fill={`url(#${clipId}-fill)`} clipPath={`url(#${clipId})`} />
          <path d="M52 51h6v86h-6z" fill="#fff" opacity=".5" />
          <path d="M39 39h66" stroke="#68877b" strokeWidth="5" strokeLinecap="round" />
          <circle className="water-bubble bubble-one" cx="73" cy="128" r="4" fill="#effafa" opacity=".7" />
          <circle className="water-bubble bubble-two" cx="88" cy="111" r="3" fill="#effafa" opacity=".6" />
        </svg>
        <div className="tracker-progress-copy">
          <strong>{water}<small> / {goal} lasia</small></strong>
          <span>{percentage}% päivän tavoitteesta</span>
          <div className="mini-progress"><i style={{ width: `${percentage}%` }} /></div>
          <label>Päivän tavoite <input aria-label="Vesilasien tavoite" type="number" min="1" max="100" value={goal} disabled={!active} onChange={(event) => onGoalChange(Math.max(1, Number(event.target.value) || 1))} /> lasia</label>
          {!active&&<small className="tracker-paused-note">Tavoite on keskeytetty. Seuranta jatkuu, kun otat sen uudelleen käyttöön.</small>}
          {active&&!scheduled&&<small className="tracker-paused-note">Tätä tavoitetta ei ole suunniteltu tälle päivälle.</small>}
        </div>
      </div>
      <div className="tracker-actions">
        <button className="primary" disabled={!canTrack} onClick={onAdd}>＋ Lisää lasi</button>
        <button className="secondary" disabled={!canTrack||!water} onClick={onRemove} aria-label="Poista yksi lasillinen">−</button>
      </div>
    </section>
  );
}
