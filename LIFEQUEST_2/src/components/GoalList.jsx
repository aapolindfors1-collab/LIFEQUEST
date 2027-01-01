export default function GoalList({
  items,
  isDone,
  onToggle,
  onEdit,
  onDelete,
  onToggleActive,
  onMove,
  getProgress,
  onProgressChange,
  canComplete,
}) {
  if (!items.length) {
    return <div className="empty">Täällä on vielä rauhallista. Lisää ensimmäinen tavoitteesi. 🌱</div>;
  }

  return (
    <div className="task-list">
      {items.map((item, index) => {
        const done = isDone(item);
        const active = item.active !== false;
        const title = item.title || item.label;
        const period = item.repeat === 'weekly' ? 'viikossa' : 'päivässä';
        const target = Math.max(1, Number(item.goalAmount) || 1);
        const progress = getProgress ? getProgress(item) : (done ? target : 0);
        const completionAllowed = canComplete ? canComplete(item) : true;

        return (
          <div
            className={`task goal-row ${done ? 'is-done' : ''} ${!active ? 'is-paused' : ''}`}
            key={item.id}
            style={{ '--goal-color': item.color || '#A8B5A0' }}
          >
            <button
              className={`check ${done ? 'checked' : ''}`}
              onClick={() => onToggle(item)}
              disabled={!active || !completionAllowed}
              aria-label={done ? 'Merkitse keskeneräiseksi' : 'Merkitse tehdyksi'}
            >
              {done ? '✓' : ''}
            </button>
            <div className="task-icon">{item.icon || '✨'}</div>
            <div className="task-info">
              <b>{title}</b>
              <small>
                {item.category || 'Itsestä huolehtiminen'}
                {item.time ? ` · ${item.time}` : ''}
                {item.goalAmount > 1 ? ` · Tavoite ${item.goalAmount}× / ${period}` : ''}
                {item.xp ? ` · +${item.xp} XP` : ''}
                {item.coins ? ` · ◈ ${item.coins}` : ''}
                {!active ? ' · Keskeytetty' : ''}
              </small>
              {item.description && <span className="goal-description">{item.description}</span>}
            </div>
            {target > 1 && (
              <div className="goal-count-control">
                <button className="icon-btn" onClick={() => onProgressChange(item, -1)} disabled={!active || !completionAllowed || progress <= 0} aria-label={`Vähennä tavoitteen ${title} määrää`}>−</button>
                <span>{progress}/{target}</span>
                <button className="icon-btn" onClick={() => onProgressChange(item, 1)} disabled={!active || !completionAllowed || progress >= target} aria-label={`Lisää tavoitteen ${title} määrää`}>＋</button>
              </div>
            )}
            <div className="task-actions goal-actions">
              <button className="icon-btn" onClick={() => onMove(item, -1)} disabled={index === 0} aria-label="Siirrä ylemmäs" title="Siirrä ylemmäs">↑</button>
              <button className="icon-btn" onClick={() => onMove(item, 1)} disabled={index === items.length - 1} aria-label="Siirrä alemmas" title="Siirrä alemmas">↓</button>
              <button
                className="icon-btn"
                onClick={() => onToggleActive(item)}
                aria-label={active ? 'Keskeytä tavoite' : 'Ota tavoite uudelleen käyttöön'}
                title={active ? 'Keskeytä' : 'Ota käyttöön'}
              >
                {active ? 'Ⅱ' : '▶'}
              </button>
              <button className="icon-btn" onClick={() => onEdit(item)} aria-label="Muokkaa tavoitetta" title="Muokkaa">✎</button>
              <button className="icon-btn remove" onClick={() => onDelete(item)} aria-label="Poista tavoite" title="Poista">×</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
