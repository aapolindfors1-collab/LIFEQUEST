import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createDefaultFocusTimer,
  finishFocusTimer,
  focusTimerRemainingSeconds,
  normalizeFocusTimer,
  pauseFocusTimer,
  returnFocusToStudy,
  selectFocusDuration,
  startFocusBreak,
  startFocusStudy,
  startFocusTimer,
} from './focusTimer.js';
import { addMealEntry, mealFillPercentage, removeMealEntry } from './mealEntries.js';
import { adjustWaterCount, waterFillPercentage, withWaterGoal } from './waterProgress.js';

test('meal fill uses the editable target and never exceeds 100 percent', () => {
  assert.deepEqual([0, 1, 4, 5, 6].map((count) => mealFillPercentage(count)), [0, 25, 100, 100, 100]);
  assert.equal(mealFillPercentage(1, 3), 33);
  assert.equal(mealFillPercentage(3, 3), 100);
  assert.equal(mealFillPercentage(5, 5), 100);
  assert.equal(mealFillPercentage(5, 6), 83);
});

test('meal entries remain listed above the target and removing one lowers the fill', () => {
  let meals = [];
  for (let index = 0; index < 6; index += 1) {
    const result = addMealEntry(meals, { id: `meal-${index}`, type: 'custom', name: `Ateria ${index}` });
    assert.equal(result.added, true);
    meals = result.meals;
  }

  assert.equal(meals.length, 6);
  assert.equal(mealFillPercentage(meals.length, 6), 100);
  meals = removeMealEntry(meals, meals[5]);
  assert.equal(meals.length, 5);
  assert.equal(mealFillPercentage(meals.length, 6), 83);
});

test('water count increments and can be decremented to zero', () => {
  let water = 0;
  water = adjustWaterCount(water, 1);
  assert.equal(water, 1);
  for (let index = 0; index < 5; index += 1) water = adjustWaterCount(water, -1);
  assert.equal(water, 0);
  assert.equal(adjustWaterCount(0, -1), 0);
  assert.equal(adjustWaterCount(6, 1), 7);
  assert.equal(waterFillPercentage(0, 6), 0);
  assert.equal(waterFillPercentage(1, 6), 17);
  assert.equal(waterFillPercentage(8, 6), 100);
});

test('changing the water target preserves the recorded amount', () => {
  const zeroWater = withWaterGoal({ water: 0, waterGoal: 6 }, 3);
  assert.deepEqual(zeroWater, { water: 0, waterGoal: 3 });
  const existingWater = withWaterGoal({ water: 7, waterGoal: 6, meals: [] }, 5);
  assert.deepEqual(existingWater, { water: 7, waterGoal: 5, meals: [] });
});

test('focus duration selection persists and timer time is based on its deadline', () => {
  const initial = createDefaultFocusTimer();
  const selected = selectFocusDuration(initial, 10);
  assert.equal(selected.durationMinutes, 10);
  assert.equal(selected.remainingSeconds, 600);
  assert.equal(normalizeFocusTimer(selected).durationMinutes, 10);
  assert.equal(selectFocusDuration(selected, 37).durationMinutes, 37);

  const started = startFocusTimer(selected, 1_000);
  assert.equal(started.endsAt, 601_000);
  const persisted = normalizeFocusTimer(JSON.parse(JSON.stringify({ ...started, updatedAt: 900 })));
  assert.equal(persisted.updatedAt, 900);
  assert.equal(focusTimerRemainingSeconds(persisted, 121_000), 480);
  assert.deepEqual(selectFocusDuration(persisted, 15), persisted);
  assert.deepEqual(startFocusTimer(persisted, 121_000), persisted);
  const paused = pauseFocusTimer(persisted, 121_000);
  assert.equal(paused.status, 'paused');
  assert.equal(paused.remainingSeconds, 480);
  assert.equal(finishFocusTimer(persisted).status, 'finished');
});

test('five-minute break uses an exact five-minute deadline', () => {
  const breakTimer = startFocusBreak(createDefaultFocusTimer(), 1_000);
  assert.equal(breakTimer.phase, 'break');
  assert.equal(breakTimer.endsAt, 301_000);
  assert.equal(focusTimerRemainingSeconds(breakTimer, 6_000), 295);
  assert.equal(focusTimerRemainingSeconds(breakTimer, 301_000), 0);
  assert.deepEqual(startFocusBreak(breakTimer, 100_000), breakTimer);
  const nextStudy = startFocusStudy(breakTimer);
  assert.equal(nextStudy.phase, 'study');
  assert.equal(nextStudy.remainingSeconds, 25 * 60);
});

test('returning from a break restores paused study time and permits another break', () => {
  const study = startFocusTimer(selectFocusDuration(createDefaultFocusTimer(), 10), 1_000);
  const firstBreak = startFocusBreak(study, 121_000);
  assert.equal(firstBreak.studyRemainingSeconds, 480);
  assert.equal(firstBreak.studyStatus, 'paused');

  const restoredBreak = normalizeFocusTimer(JSON.parse(JSON.stringify(firstBreak)));
  const returnedStudy = returnFocusToStudy(restoredBreak);
  assert.equal(returnedStudy.phase, 'study');
  assert.equal(returnedStudy.status, 'paused');
  assert.equal(returnedStudy.remainingSeconds, 480);
  assert.notEqual(returnedStudy.status, 'finished');

  const resumedStudy = startFocusTimer(returnedStudy, 121_000);
  const secondBreak = startFocusBreak(resumedStudy, 241_000);
  const returnedAgain = returnFocusToStudy(secondBreak);
  assert.equal(returnedAgain.phase, 'study');
  assert.equal(returnedAgain.remainingSeconds, 360);
  assert.equal(returnedAgain.status, 'paused');
});
