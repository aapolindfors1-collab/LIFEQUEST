import FoodTracker from './FoodTracker';
import WaterTracker from './WaterTracker';
import GoalList from './GoalList';

export default function DailyCare({
  daily,
  date,
  mealGoals,
  mealGoal,
  waterGoalConfig,
  onWaterAdd,
  onWaterRemove,
  onWaterGoalChange,
  onWaterGoalEdit,
  onWaterGoalToggle,
  onWaterGoalAdd,
  onMealAdd,
  onMealRemove,
  onMealEdit,
  onMealGoalChange,
  onMealGoalAdd,
  onMealGoalEdit,
  onMealGoalToggle,
  onMealGoalMove,
  onGoalToggle,
  onGoalAdd,
  onGoalRemove,
  onGoalEdit,
  onGoalActive,
  onGoalMove,
  onGoalProgress,
  getGoalProgress,
}) {
  const goals = daily.goals || [];

  return (
    <section className="panel daily-care">
      <div className="panel-head"><div><span className="kicker">PÄIVÄN PIENET TEOT</span><h2>Huolehdi itsestäsi</h2><p>Vettä, ravintoa ja lempeitä omia tavoitteita.</p></div></div>
      <WaterTracker
        water={daily.water || 0}
        goal={daily.waterGoal || waterGoalConfig?.goalAmount || 6}
        date={date}
        config={waterGoalConfig}
        onAdd={onWaterAdd}
        onRemove={onWaterRemove}
        onGoalChange={onWaterGoalChange}
        onEditGoal={onWaterGoalEdit}
        onToggleGoal={onWaterGoalToggle}
        onAddGoal={onWaterGoalAdd}
      />
      <FoodTracker meals={daily.meals || []} mealGoals={mealGoals} mealGoal={mealGoal} date={date} onAdd={onMealAdd} onRemove={onMealRemove} onEditMeal={onMealEdit} onGoalChange={onMealGoalChange} onAddGoal={onMealGoalAdd} onEditGoal={onMealGoalEdit} onToggleGoal={onMealGoalToggle} onMoveGoal={onMealGoalMove} />
      <div className="care-card self-care-card">
        <div className="care-icon" aria-hidden="true">03</div>
        <div className="care-main">
          <div className="care-title"><b>Omat lempeät tavoitteet</b><strong>{goals.filter((goal) => goal.done).length}/{goals.length} tehty</strong></div>
          <p className="goal-hint">Seuraa myös muita päivän pieniä huolenpidon hetkiä.</p>
          <GoalList
            items={goals}
            isDone={(goal) => Boolean(goal.done)}
            onToggle={(goal) => onGoalToggle(goal.id)}
            onEdit={onGoalEdit}
            onDelete={(goal) => onGoalRemove(goal.id)}
            onToggleActive={onGoalActive}
            onMove={onGoalMove}
            getProgress={getGoalProgress}
            onProgressChange={onGoalProgress}
          />
          <button className="secondary add-goal" onClick={onGoalAdd}>＋ Lisää oma tavoite</button>
        </div>
      </div>
    </section>
  );
}
