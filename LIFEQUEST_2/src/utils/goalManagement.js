export function goalTarget(goal) {
  return Math.max(1, Math.floor(Number(goal.goalAmount) || 1));
}

export function goalPeriodKey(goal, dateKey) {
  if (goal.repeat !== 'weekly') return dateKey;
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const mondayOffset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - mondayOffset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function goalProgress(goal, dateKey) {
  const period = goalPeriodKey(goal, dateKey);
  const value = Number(goal.progress?.[period]);
  if (Number.isFinite(value)) return Math.min(goalTarget(goal), Math.max(0, Math.floor(value)));
  if (goal.repeat === 'weekly' && (goal.done || []).some((completedDate) => goalPeriodKey(goal, completedDate) === period)) {
    return goalTarget(goal);
  }
  return (goal.done || []).includes(dateKey) ? goalTarget(goal) : 0;
}

export function updateWeeklyActivity(activityByDate, goal, dateKey, change) {
  if (goal.repeat !== 'weekly' || !Number.isFinite(change) || change === 0) return activityByDate;

  const updatedActivity = { ...activityByDate };
  let remaining = Math.abs(change);
  if (change > 0) {
    updatedActivity[dateKey] = Math.max(0, Number(updatedActivity[dateKey]) || 0) + remaining;
    return updatedActivity;
  }

  const period = goalPeriodKey(goal, dateKey);
  const activityDates = [
    dateKey,
    ...Object.keys(updatedActivity).filter((day) => day !== dateKey && goalPeriodKey(goal, day) === period).sort().reverse(),
  ];
  activityDates.forEach((activityDate) => {
    if (remaining <= 0) return;
    const available = Math.max(0, Number(updatedActivity[activityDate]) || 0);
    const removed = Math.min(remaining, available);
    if (removed) {
      updatedActivity[activityDate] = available - removed;
      remaining -= removed;
      if (updatedActivity[activityDate] <= 0) delete updatedActivity[activityDate];
    }
  });
  return updatedActivity;
}

export function goalIsDone(goal, dateKey) {
  return (goal.done || []).includes(dateKey) || goalProgress(goal, dateKey) >= goalTarget(goal);
}

export function upsertGoal(goals, goal) {
  return goals.some((item) => item.id === goal.id)
    ? goals.map((item) => item.id === goal.id ? goal : item)
    : [...goals, goal];
}

export function moveGoalByVisibleItems(source, visibleItems, goalId, direction) {
  const visibleIndex = visibleItems.findIndex((goal) => goal.id === goalId);
  const nextVisibleIndex = visibleIndex + direction;
  if (visibleIndex < 0 || nextVisibleIndex < 0 || nextVisibleIndex >= visibleItems.length) return source;

  const sourceIndex = source.findIndex((goal) => goal.id === visibleItems[visibleIndex].id);
  const nextSourceIndex = source.findIndex((goal) => goal.id === visibleItems[nextVisibleIndex].id);
  if (sourceIndex < 0 || nextSourceIndex < 0) return source;
  const reordered = [...source];
  [reordered[sourceIndex], reordered[nextSourceIndex]] = [reordered[nextSourceIndex], reordered[sourceIndex]];
  return reordered;
}

export function removeGoalAndPreserveHistory(goals, history, goalId, coinFallback) {
  const goal = goals.find((item) => item.id === goalId);
  if (!goal) return { goals, history };

  const completedDates = new Set([
    ...(goal.done || []),
    ...Object.values(goal.periodCompletedAt || {}).filter(Boolean),
  ]);
  const preservedHistory = history.map((entry) => (
    entry.id === goalId && completedDates.has(entry.date)
      ? {
          ...entry,
          title: entry.title || goal.title,
          category: entry.category || goal.category,
          icon: entry.icon || goal.icon,
          color: entry.color || goal.color,
        }
      : entry
  ));
  completedDates.forEach((date) => {
    if (preservedHistory.some((entry) => entry.id === goalId && entry.date === date)) return;
    preservedHistory.push({
      id: goalId,
      title: goal.title,
      category: goal.category,
      icon: goal.icon,
      color: goal.color,
      date,
      xp: Number(goal.xp) || 0,
      coins: Number.isFinite(Number(goal.coins)) ? Number(goal.coins) : coinFallback(goal),
    });
  });

  return {
    goals: goals.filter((item) => item.id !== goalId),
    history: preservedHistory,
  };
}
