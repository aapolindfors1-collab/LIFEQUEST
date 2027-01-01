export function adjustWaterCount(current, change) {
  const count = Number(current);
  const amount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const delta = Number(change);
  return Math.max(0, amount + (Number.isFinite(delta) ? Math.trunc(delta) : 0));
}

export function withWaterGoal(dailyEntry, goal) {
  const target = Number(goal);
  return {
    ...(dailyEntry || {}),
    water: adjustWaterCount(dailyEntry?.water, 0),
    waterGoal: Number.isSafeInteger(target) && target > 0 ? target : 1,
  };
}

export function waterFillPercentage(water, goal) {
  const amount = Number(water);
  const count = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  const targetValue = Number(goal);
  const target = Number.isFinite(targetValue) && targetValue > 0 ? Math.max(1, Math.floor(targetValue)) : 1;
  return Math.min(100, Math.round((count / target) * 100));
}
