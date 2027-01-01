export const FOCUS_DURATION_PRESETS = [10, 15, 20, 25, 30, 45, 50, 60];
export const FOCUS_BREAK_SECONDS = 5 * 60;

export function createDefaultFocusTimer() {
  return {
    durationMinutes: 25,
    phase: 'study',
    status: 'idle',
    remainingSeconds: 25 * 60,
    studyRemainingSeconds: 25 * 60,
    studyStatus: 'idle',
    endsAt: null,
    updatedAt: 0,
  };
}

function phaseDurationSeconds(timer) {
  return timer.phase === 'break' ? FOCUS_BREAK_SECONDS : timer.durationMinutes * 60;
}

export function normalizeFocusTimer(value) {
  const defaults = createDefaultFocusTimer();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;

  const duration = Number(value.durationMinutes);
  const durationMinutes = Number.isSafeInteger(duration)
    && duration > 0
    && duration <= Math.floor(Number.MAX_SAFE_INTEGER / 60)
    ? duration
    : defaults.durationMinutes;
  const phase = value.phase === 'break' ? 'break' : 'study';
  const validStatuses = ['idle', 'running', 'paused', 'finished'];
  let status = validStatuses.includes(value.status) ? value.status : 'idle';
  const maxSeconds = phase === 'break' ? FOCUS_BREAK_SECONDS : durationMinutes * 60;
  const storedRemaining = Number(value.remainingSeconds);
  const remainingSeconds = Number.isFinite(storedRemaining)
    ? Math.min(maxSeconds, Math.max(0, Math.floor(storedRemaining)))
    : maxSeconds;
  const storedStudyRemaining = Number(value.studyRemainingSeconds);
  const studyRemainingSeconds = Number.isFinite(storedStudyRemaining)
    ? Math.min(durationMinutes * 60, Math.max(0, Math.floor(storedStudyRemaining)))
    : phase === 'study' ? Math.min(durationMinutes * 60, remainingSeconds) : durationMinutes * 60;
  const validStudyStatuses = ['idle', 'paused', 'finished'];
  const studyStatus = validStudyStatuses.includes(value.studyStatus)
    ? value.studyStatus
    : phase === 'study' ? (status === 'running' ? 'paused' : status) : 'idle';
  const storedEndsAt = Number(value.endsAt);
  const endsAt = value.endsAt !== null && Number.isFinite(storedEndsAt) ? storedEndsAt : null;
  const storedUpdatedAt = Number(value.updatedAt);

  if (status === 'running' && endsAt === null) status = 'paused';

  return {
    durationMinutes,
    phase,
    status,
    remainingSeconds,
    studyRemainingSeconds,
    studyStatus,
    endsAt: status === 'running' ? endsAt : null,
    updatedAt: Number.isFinite(storedUpdatedAt) ? storedUpdatedAt : 0,
  };
}

export function focusTimerRemainingSeconds(value, now = Date.now()) {
  const timer = normalizeFocusTimer(value);
  if (timer.status !== 'running' || timer.endsAt === null) return timer.remainingSeconds;
  return Math.min(
    phaseDurationSeconds(timer),
    Math.max(0, Math.ceil((timer.endsAt - now) / 1000)),
  );
}

export function selectFocusDuration(value, durationMinutes) {
  const timer = normalizeFocusTimer(value);
  const duration = Number(durationMinutes);
  if (timer.status === 'running') return timer;
  if (!Number.isSafeInteger(duration) || duration < 1 || duration > Math.floor(Number.MAX_SAFE_INTEGER / 60)) {
    return timer;
  }

  if (timer.phase === 'break') {
    return {
      ...timer,
      durationMinutes: duration,
      studyRemainingSeconds: duration * 60,
      studyStatus: 'idle',
    };
  }
  return {
    ...timer,
    durationMinutes: duration,
    status: 'idle',
    remainingSeconds: duration * 60,
    studyRemainingSeconds: duration * 60,
    studyStatus: 'idle',
    endsAt: null,
  };
}

export function startFocusTimer(value, now = Date.now()) {
  const timer = normalizeFocusTimer(value);
  if (timer.status === 'running') return timer;

  const remainingSeconds = focusTimerRemainingSeconds(timer, now);
  if (remainingSeconds === 0) {
    return { ...timer, status: 'finished', remainingSeconds: 0, endsAt: null };
  }

  return {
    ...timer,
    status: 'running',
    remainingSeconds,
    ...(timer.phase === 'study' ? { studyRemainingSeconds: remainingSeconds, studyStatus: 'paused' } : {}),
    endsAt: now + remainingSeconds * 1000,
  };
}

export function pauseFocusTimer(value, now = Date.now()) {
  const timer = normalizeFocusTimer(value);
  if (timer.status !== 'running') return timer;

  const remainingSeconds = focusTimerRemainingSeconds(timer, now);
  return remainingSeconds === 0
    ? finishFocusTimer(timer)
    : {
      ...timer,
      status: 'paused',
      remainingSeconds,
      ...(timer.phase === 'study' ? { studyRemainingSeconds: remainingSeconds, studyStatus: 'paused' } : {}),
      endsAt: null,
    };
}

export function resetFocusTimer(value) {
  const timer = normalizeFocusTimer(value);
  return {
    ...timer,
    status: 'idle',
    remainingSeconds: phaseDurationSeconds(timer),
    ...(timer.phase === 'study'
      ? { studyRemainingSeconds: timer.durationMinutes * 60, studyStatus: 'idle' }
      : {}),
    endsAt: null,
  };
}

export function startFocusBreak(value, now = Date.now()) {
  const timer = normalizeFocusTimer(value);
  if (timer.status === 'running' && timer.phase === 'break') return timer;
  const studyRemainingSeconds = timer.phase === 'study'
    ? timer.status === 'running'
      ? focusTimerRemainingSeconds(timer, now)
      : timer.remainingSeconds
    : timer.studyRemainingSeconds;
  const studyStatus = timer.phase === 'study'
    ? timer.status === 'running' ? 'paused' : timer.status
    : timer.studyStatus;
  return {
    ...timer,
    phase: 'break',
    status: 'running',
    remainingSeconds: FOCUS_BREAK_SECONDS,
    studyRemainingSeconds,
    studyStatus,
    endsAt: now + FOCUS_BREAK_SECONDS * 1000,
  };
}

export function returnFocusToStudy(value) {
  const timer = normalizeFocusTimer(value);
  if (timer.phase !== 'break') return timer;
  return {
    ...timer,
    phase: 'study',
    status: timer.studyStatus,
    remainingSeconds: timer.studyRemainingSeconds,
    endsAt: null,
  };
}

export function startFocusStudy(value) {
  const timer = normalizeFocusTimer(value);
  return {
    ...timer,
    phase: 'study',
    status: 'idle',
    remainingSeconds: timer.durationMinutes * 60,
    studyRemainingSeconds: timer.durationMinutes * 60,
    studyStatus: 'idle',
    endsAt: null,
  };
}

export function finishFocusTimer(value) {
  const timer = normalizeFocusTimer(value);
  return {
    ...timer,
    status: 'finished',
    remainingSeconds: 0,
    ...(timer.phase === 'study' ? { studyRemainingSeconds: 0, studyStatus: 'finished' } : {}),
    endsAt: null,
  };
}
