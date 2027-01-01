import { useEffect, useRef, useState } from 'react';
import {
  FOCUS_BREAK_SECONDS,
  FOCUS_DURATION_PRESETS,
  focusTimerRemainingSeconds,
  normalizeFocusTimer,
  pauseFocusTimer,
  resetFocusTimer,
  returnFocusToStudy,
  selectFocusDuration,
  startFocusBreak,
  startFocusStudy,
  startFocusTimer,
} from '../utils/focusTimer';

export default function FocusTimer({ completedSessions, onComplete, timerState, onTimerStateChange }) {
  const [now, setNow] = useState(() => Date.now());
  const timer = normalizeFocusTimer(timerState);
  const { durationMinutes, phase, status, endsAt } = timer;
  const remainingSeconds = focusTimerRemainingSeconds(timer, now);
  const totalSeconds = phase === 'break' ? FOCUS_BREAK_SECONDS : durationMinutes * 60;
  const progress = Math.min(100, Math.max(0, ((totalSeconds - remainingSeconds) / totalSeconds) * 100));
  const minutesText = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const secondsText = String(remainingSeconds % 60).padStart(2, '0');
  const [customSelected, setCustomSelected] = useState(() => !FOCUS_DURATION_PRESETS.includes(normalizeFocusTimer(timerState).durationMinutes));
  const [customDurationDraft, setCustomDurationDraft] = useState(String(durationMinutes));
  const presetValue = customSelected ? 'custom' : String(durationMinutes);
  const onCompleteRef = useRef(onComplete);
  const onTimerStateChangeRef = useRef(onTimerStateChange);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onTimerStateChangeRef.current = onTimerStateChange;
  }, [onComplete, onTimerStateChange]);

  useEffect(() => {
    if (status !== 'running') return undefined;
    const timerId = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timerId);
  }, [status, endsAt]);

  useEffect(() => setCustomDurationDraft(String(durationMinutes)), [durationMinutes]);

  function saveTimer(nextTimer) {
    onTimerStateChangeRef.current?.({ ...nextTimer, updatedAt: Date.now() });
  }

  function startOrPause() {
    if (status === 'running') {
      const nextTimer = pauseFocusTimer(timer, Date.now());
      saveTimer(nextTimer);
      if (nextTimer.status === 'finished' && phase === 'study') onCompleteRef.current?.();
      return;
    }
    saveTimer(startFocusTimer(timer, Date.now()));
  }

  function chooseDuration(value, isCustom = false) {
    setCustomSelected(isCustom);
    saveTimer(selectFocusDuration(timer, value));
  }

  return (
    <section className="focus-card">
      <div className="focus-copy">
        <span className="kicker">OMA RAUHALLINEN HETKESI</span>
        <h2>{phase === 'break' ? 'Pieni hengähdystauko.' : 'Yksi asia kerrallaan.'}</h2>
        <p>{phase === 'break' ? 'Irrota hetkeksi ja anna ajatusten levätä.' : 'Valitse itsellesi sopiva opiskelujakso ja etene rauhassa.'}</p>
        <div className="focus-duration-settings">
          <label>Opiskelujakso
            <select value={presetValue} onChange={(event) => {
              if (event.target.value === 'custom') setCustomSelected(true);
              else chooseDuration(Number(event.target.value));
            }} disabled={status === 'running'}>
              {FOCUS_DURATION_PRESETS.map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
              <option value="custom">Oma aika</option>
            </select>
          </label>
          {presetValue === 'custom' && (
            <label>Oma aika (min)
              <input
                type="number"
                min="1"
                max="1440"
                step="1"
                value={customDurationDraft}
                disabled={status === 'running'}
                onChange={(event) => {
                  setCustomDurationDraft(event.target.value);
                  const value = Number(event.target.value);
                  if (Number.isSafeInteger(value) && value > 0 && value <= 1440) chooseDuration(value, true);
                }}
                onBlur={() => {
                  const value = Number(customDurationDraft);
                  if (Number.isSafeInteger(value) && value > 0 && value <= 1440) chooseDuration(value, true);
                  else setCustomDurationDraft(String(durationMinutes));
                }}
              />
            </label>
          )}
        </div>
        <div className="focus-controls">
          <button className="primary" type="button" onClick={startOrPause} disabled={status === 'finished'}>
            {status === 'running' ? 'Pysäytä' : status === 'paused' ? 'Jatka' : status === 'finished' ? 'Jakso valmis' : phase === 'break' ? 'Aloita tauko' : 'Aloita opiskelu'}
          </button>
          {phase === 'break'
            ? <button className="secondary" type="button" onClick={() => saveTimer(returnFocusToStudy(timer))}>Palaa opiskeluun</button>
            : <button className="secondary" type="button" onClick={() => saveTimer(startFocusBreak(timer, Date.now()))}>5 min tauko</button>}
          <button className="secondary" type="button" onClick={() => saveTimer(resetFocusTimer(timer))}>Nollaa</button>
        </div>
        {status === 'finished' && phase === 'study' && (
          <p className="focus-timer-message" role="status">
            Opiskelujakso päättyi. <button type="button" onClick={() => saveTimer(startFocusBreak(timer, Date.now()))}>Aloita 5 minuutin tauko</button>
          </p>
        )}
        {status === 'finished' && phase === 'break' && (
          <p className="focus-timer-message" role="status">
            Tauko päättyi. <button type="button" onClick={() => saveTimer(startFocusStudy(timer))}>Aloita uusi opiskelujakso</button>
          </p>
        )}
        <span className="focus-session-count">{completedSessions} keskittymishetkeä tallennettu</span>
      </div>
      <div className="focus-dial" style={{ '--focus-progress': `${progress}%` }} role="timer" aria-label={`${minutesText} minuuttia ${secondsText} sekuntia`}>
        <div><strong>{minutesText}:{secondsText}</strong><span>{phase === 'break' ? 'TAUKO' : 'OPISKELU'}</span></div>
      </div>
    </section>
  );
}
