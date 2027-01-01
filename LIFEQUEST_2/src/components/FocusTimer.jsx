import { useEffect, useRef, useState } from 'react';

const SESSION_SECONDS = 25 * 60;

export default function FocusTimer({ completedSessions, onComplete }) {
  const [seconds, setSeconds] = useState(SESSION_SECONDS);
  const [running, setRunning] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const progress = ((SESSION_SECONDS - seconds) / SESSION_SECONDS) * 100;
  const minutesText = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secondsText = String(seconds % 60).padStart(2, '0');

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!running) return undefined;
    if (seconds <= 0) {
      setRunning(false);
      setSeconds(SESSION_SECONDS);
      onCompleteRef.current();
      return undefined;
    }

    const timerId = setInterval(() => setSeconds((value) => value - 1), 1000);
    return () => clearInterval(timerId);
  }, [running, seconds]);

  function reset() {
    setRunning(false);
    setSeconds(SESSION_SECONDS);
  }

  return (
    <section className="focus-card">
      <div className="focus-copy">
        <span className="kicker">OMA RAUHALLINEN HETKESI</span>
        <h2>Yksi asia kerrallaan.</h2>
        <p>Hengitä syvään, valitse pieni tavoite ja anna itsellesi 25 minuuttia.</p>
        <div className="focus-controls">
          <button className="primary" onClick={() => setRunning(!running)}>{running ? 'Pidä tauko' : 'Aloita keskittyminen'}</button>
          <button className="secondary" onClick={reset}>Aloita alusta</button>
        </div>
        <span className="focus-session-count">{completedSessions} keskittymishetkeä tallennettu</span>
      </div>
      <div className="focus-dial" style={{ '--focus-progress': `${progress}%` }}>
        <div><strong>{minutesText}:{secondsText}</strong><span>{running ? 'KESKITY' : 'OMA TAHTI'}</span></div>
      </div>
    </section>
  );
}
