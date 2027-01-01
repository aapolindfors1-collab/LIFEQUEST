export const STANDARD_MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const mealAliases = {
  breakfast: ['breakfast', 'aamiainen'],
  lunch: ['lunch', 'lounas'],
  dinner: ['dinner', 'päivällinen', 'paivallinen', 'illallinen'],
  snack: ['snack', 'välipala', 'valipala'],
};
const mealLabels = {
  breakfast: 'Aamiainen',
  lunch: 'Lounas',
  dinner: 'Päivällinen',
  snack: 'Välipala',
};

function canonicalMealType(value) {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLocaleLowerCase('fi-FI');
  return STANDARD_MEAL_TYPES.find((type) => mealAliases[type].includes(normalized)) || null;
}

function normalizeMealRecord(value, index) {
  if (typeof value === 'string') {
    const type = canonicalMealType(value);
    return { id: `legacy-meal-${index}`, type: type || 'custom', name: type ? mealLabels[type] : value.trim() };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;

  const rawType = value.type || value.mealType || value.kind;
  const rawName = value.name || value.label || value.title;
  const type = rawType === 'custom' ? 'custom' : canonicalMealType(rawType) || canonicalMealType(rawName) || rawType || 'custom';
  const name = rawName || mealLabels[type] || 'Oma ateria';
  if (value.type === type && value.name === name) return value;

  return {
    ...value,
    type,
    name,
  };
}

export function isStandardMeal(type) {
  return STANDARD_MEAL_TYPES.includes(type);
}

export function normalizeMeals(meals) {
  const savedMeals = Array.isArray(meals) ? meals : [];
  const standardMeals = new Map();
  const customMeals = [];
  const loggedGoalIds = new Set();

  savedMeals.forEach((savedMeal, index) => {
    const meal = normalizeMealRecord(savedMeal, index);
    if (!meal) return;
    if (isStandardMeal(meal.type)) {
      if (!standardMeals.has(meal.type)) standardMeals.set(meal.type, meal);
    } else {
      if (meal.goalId && loggedGoalIds.has(meal.goalId)) return;
      if (meal.goalId) loggedGoalIds.add(meal.goalId);
      customMeals.push(meal);
    }
  });

  const uniqueMeals = [
    ...STANDARD_MEAL_TYPES.flatMap((type) => standardMeals.has(type) ? [standardMeals.get(type)] : []),
    ...customMeals,
  ];
  const usedIds = new Set();

  return uniqueMeals.map((meal, index) => {
    const fallbackId = isStandardMeal(meal.type) ? `legacy-${meal.type}` : `legacy-custom-${index}`;
    const baseId = meal.id === undefined || meal.id === null || String(meal.id).trim() === ''
      ? fallbackId
      : String(meal.id);
    let id = baseId;
    let suffix = 1;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);
    return id === meal.id ? meal : { ...meal, id };
  });
}

export function mealFillPercentage(mealCount, dailyGoal = 4) {
  const count = Number.isFinite(mealCount) ? Math.max(0, Math.floor(mealCount)) : 0;
  const goal = Number.isFinite(Number(dailyGoal)) && Number(dailyGoal) > 0
    ? Math.max(1, Math.floor(Number(dailyGoal)))
    : 4;
  return Math.min(100, Math.round((count / goal) * 100));
}

export function normalizeDailyMealLogs(dailyLog) {
  if (!dailyLog || typeof dailyLog !== 'object' || Array.isArray(dailyLog)) {
    return { dailyLog: {}, changed: Boolean(dailyLog) };
  }

  let changed = false;
  const normalizedLogs = { ...dailyLog };

  Object.entries(dailyLog).forEach(([date, entry]) => {
    if (!entry || !Array.isArray(entry.meals)) return;
    const meals = normalizeMeals(entry.meals);
    if (meals.length !== entry.meals.length || meals.some((meal, index) => meal !== entry.meals[index])) {
      normalizedLogs[date] = { ...entry, meals };
      changed = true;
    }
  });

  return { dailyLog: changed ? normalizedLogs : dailyLog, changed };
}

export function addMealEntry(meals, meal) {
  const currentMeals = normalizeMeals(meals);
  if ((isStandardMeal(meal.type) && currentMeals.some((entry) => entry.type === meal.type))
    || (meal.goalId && currentMeals.some((entry) => entry.goalId === meal.goalId))) {
    return { meals: currentMeals, added: false };
  }

  return { meals: normalizeMeals([...currentMeals, meal]), added: true };
}

export function removeMealEntry(meals, meal) {
  const currentMeals = normalizeMeals(meals);
  const remainingMeals = isStandardMeal(meal.type)
    ? currentMeals.filter((entry) => entry.type !== meal.type)
    : currentMeals.filter((entry) => entry.id !== meal.id);

  return normalizeMeals(remainingMeals);
}
