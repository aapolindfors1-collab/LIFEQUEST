import { useId, useState } from 'react';
import { mealFillPercentage, normalizeMeals } from '../utils/mealEntries';

const defaultMealTypes = [
  ['breakfast', 'Aamiainen', 'Aloita päivä lempeästi'],
  ['lunch', 'Lounas', 'Pieni tauko keskellä päivää'],
  ['dinner', 'Päivällinen', 'Rauhallinen hetki itselle'],
  ['snack', 'Välipala', 'Pieni energiahetki'],
];

export default function FoodTracker({ meals, mealGoals, mealGoal = 4, date = new Date(), onAdd, onRemove, onEditMeal, onGoalChange, onAddGoal, onEditGoal, onToggleGoal, onMoveGoal }) {
  const clipId = `nourish-shape-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [editingMeal, setEditingMeal] = useState(null);
  const uniqueMeals = normalizeMeals(meals);
  const mealCount = uniqueMeals.length;
  const dailyGoalValue = Number(mealGoal);
  const dailyGoal = Number.isFinite(dailyGoalValue) && dailyGoalValue > 0 ? Math.floor(dailyGoalValue) : 4;
  const percentage = mealFillPercentage(mealCount, dailyGoal);
  const bellyPath = 'M85 22 C55 22 34 40 27 68 C20 96 24 123 40 140 C51 153 67 158 85 158 C103 158 119 153 130 140 C146 123 150 96 143 68 C136 40 115 22 85 22 Z';
  const fillHeight = (170 * percentage) / 100;
  const fillY = 170 - fillHeight;
  const options = Array.isArray(mealGoals) ? mealGoals : defaultMealTypes.map(([type, title, description], order) => ({ id: type, type, title, description, icon: '✦', color: '#A8B5A0', active: true, repeat: 'daily', days: [], order }));
  const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const weekday = (date.getDay() + 6) % 7;

  function isScheduled(option) {
    if (option.repeat === 'once') return option.date === dateKey;
    if (option.repeat === 'days' || option.repeat === 'weekly') return (option.days || []).includes(weekday);
    return true;
  }

  function submitCustom(event) {
    event.preventDefault();
    const name = customName.trim();
    if (!name) return;
    onAdd({ id: crypto.randomUUID(), type: 'custom', name, description: customDescription.trim() });
    setCustomName('');
    setCustomDescription('');
    setCustomOpen(false);
  }

  function saveMealEdit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onEditMeal(editingMeal.id, { name: String(form.get('name') || '').trim(), description: String(form.get('description') || '').trim() });
    setEditingMeal(null);
  }

  return (
    <section className="tracker-card food-tracker">
      <div className="tracker-heading">
        <span className="tracker-icon food-icon" aria-hidden="true">02</span>
        <div><span className="kicker">NOURISHMENT</span><h3>Ruokaa ja lempeää huolenpitoa</h3></div>
      </div>
      <div className="tracker-visual-row">
        <svg className="tracker-illustration food-illustration" viewBox="0 0 170 170" role="img" aria-label={`${mealCount} ateriaa kirjattu ${dailyGoal} aterian tavoitteesta, vatsan täyttö ${percentage} prosenttia`}>
          <defs>
            <clipPath id={clipId}><path d={bellyPath} /></clipPath>
            <linearGradient id={`${clipId}-fill`} x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#e9b897" />
              <stop offset="100%" stopColor="#c9866b" />
            </linearGradient>
          </defs>
          <path d={bellyPath} fill="#fbf4e8" />
          <rect className="food-level" x="0" y={fillY} width="170" height={fillHeight} fill={`url(#${clipId}-fill)`} clipPath={`url(#${clipId})`} />
          <path d={bellyPath} fill="none" stroke="#967a66" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M55 47q30-18 60 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".62" />
          <path d="M68 72q17-9 34 0" fill="none" stroke="#fff8ed" strokeWidth="3" strokeLinecap="round" opacity=".8" />
          <circle className="food-glint" cx="50" cy="111" r="4" fill="#fff7e8" opacity=".8" />
          <circle className="food-glint food-glint-two" cx="120" cy="125" r="3" fill="#fff7e8" opacity=".7" />
        </svg>
        <div className="tracker-progress-copy">
          <strong>{mealCount}<small> kirjattu / {dailyGoal} tavoite</small></strong>
          <span>{percentage}% vatsan täyttö</span>
          <div className="mini-progress food-progress"><i style={{ width: `${percentage}%` }} /></div>
          <label>Päivän ruokailutavoite <input aria-label="Päivän ruokailutavoite" type="number" min="1" step="1" value={dailyGoal} onChange={(event) => {
            const value = Number(event.target.value);
            if (Number.isSafeInteger(value) && value > 0) onGoalChange(value);
          }} /> ateriaa</label>
          <span className="tracker-gentle-note">Ei pisteitä eikä kaloreita – vain lempeä muistutus ravinnosta.</span>
        </div>
      </div>
      <div className="meal-options">
        {options.map((option, index) => {
          const loggedMeal = option.type === 'custom'
            ? uniqueMeals.find((meal) => meal.goalId === option.id)
            : uniqueMeals.find((meal) => meal.type === option.type);
          const available = option.active !== false && isScheduled(option);
          return (
            <div className={`meal-option-row ${option.active === false ? 'is-paused' : ''}`} key={option.id} style={{ '--goal-color': option.color || '#A8B5A0' }}>
              <button
                className={`meal-option ${loggedMeal ? 'is-logged' : ''}`}
                aria-pressed={Boolean(loggedMeal)}
                disabled={!available && !loggedMeal}
                onClick={() => loggedMeal
                  ? onRemove(loggedMeal)
                  : onAdd({ id: crypto.randomUUID(), type: option.type || 'custom', name: option.title, goalId: option.type === 'custom' ? option.id : undefined })}
              >
                <span className="meal-option-mark" aria-hidden="true">{loggedMeal ? '✓' : option.icon || '+'}</span>
                <span><b>{option.title || 'Ateria'}</b><small>{option.description || 'Oma ateriatavoite'}</small></span>
              </button>
              <div className="meal-goal-actions">
                <button className="icon-btn" onClick={() => onMoveGoal(option, -1)} disabled={index === 0} aria-label="Siirrä ateria ylemmäs">↑</button>
                <button className="icon-btn" onClick={() => onMoveGoal(option, 1)} disabled={index === options.length - 1} aria-label="Siirrä ateria alemmas">↓</button>
                <button className="icon-btn" onClick={() => onToggleGoal(option)} aria-label={option.active === false ? 'Ota ateriatavoite käyttöön' : 'Keskeytä ateriatavoite'}>{option.active === false ? '▶' : 'Ⅱ'}</button>
                <button className="icon-btn" onClick={() => onEditGoal(option)} aria-label="Muokkaa ateriatavoitetta">✎</button>
              </div>
            </div>
          );
        })}
      </div>
      <button className="custom-meal-toggle" onClick={onAddGoal}>＋ Lisää ateriatavoite</button>
      <button className="custom-meal-toggle" onClick={() => setCustomOpen(!customOpen)}>
        {customOpen ? 'Sulje oma ateria' : '＋ Kirjaa oma ateria'}
      </button>
      {customOpen && (
        <form className="custom-meal-form" onSubmit={submitCustom}>
          <label>Aterian nimi<input value={customName} onChange={(event) => setCustomName(event.target.value)} required maxLength="60" placeholder="Esim. iltapala" /></label>
          <label>Muistiinpano (valinnainen)<input value={customDescription} onChange={(event) => setCustomDescription(event.target.value)} maxLength="120" placeholder="Mitä söit tai miltä tuntui?" /></label>
          <button className="primary">Tallenna ateria</button>
        </form>
      )}
      {mealCount > 0 && (
        <div className="meal-log">
          <b>Tänään kirjattua</b>
          {uniqueMeals.slice().reverse().map((meal) => (
            <div className="meal-log-entry" key={meal.id}>
              {editingMeal?.id === meal.id ? (
                <form className="meal-edit-form" onSubmit={saveMealEdit}>
                  <input name="name" defaultValue={meal.name || ''} aria-label="Aterian nimi" required maxLength="60"/>
                  <input name="description" defaultValue={meal.description || ''} aria-label="Aterian kuvaus" maxLength="120"/>
                  <button className="icon-btn" aria-label="Tallenna ateria">✓</button>
                </form>
              ) : (
                <div><span>{meal.name || defaultMealTypes.find(([type]) => type === meal.type)?.[1] || 'Ateria'}</span>
                  {meal.description && <small>{meal.description}</small>}
                </div>
              )}
              <div className="meal-log-actions">
                <button onClick={() => setEditingMeal(editingMeal?.id === meal.id ? null : meal)} aria-label={`Muokkaa ateriaa ${meal.name || ''}`}>✎</button>
                <button onClick={() => onRemove(meal)} aria-label={`Poista ateria ${meal.name || 'listalta'}`}>×</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
