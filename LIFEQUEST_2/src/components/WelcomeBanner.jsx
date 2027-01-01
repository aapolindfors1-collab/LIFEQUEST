import ProgressBar from './ProgressBar';

export default function WelcomeBanner({ name, date, completion }) {
  const dateLabel = new Intl.DateTimeFormat('fi-FI', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);

  return (
    <section className="welcome-banner">
      <div className="welcome-copy">
        <span className="kicker">OMA TAHTI · OMA SEIKKAILU</span>
        <span className="welcome-date">{dateLabel}</span>
        <h2>Hei, {name}.</h2>
        <p>Tänään riittää yksi lempeä askel. Kaikki edistyminen on arvokasta.</p>
        <div className="welcome-progress-copy"><span>Päivän eteneminen</span><b>{completion}%</b></div>
        <ProgressBar value={completion} label="Päivän tehtävien eteneminen" />
      </div>
      <svg className="welcome-illustration" viewBox="0 0 220 170" aria-hidden="true">
        <path d="M111 153c-4-40-7-74 4-124" fill="none" stroke="#69836a" strokeWidth="4" strokeLinecap="round" />
        <path d="M112 87C82 82 66 66 70 48c22 0 39 13 42 39zm2-25c4-24 19-40 39-41 3 19-10 35-39 41zm-2 53c-26-3-42-15-44-34 20-3 39 8 44 34zm3-22c8-20 23-30 41-28 0 18-13 30-41 28z" fill="#8da489" />
        <path d="M38 151h143" stroke="#b09b7e" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="142" r="5" fill="#d5aa8b" /><circle cx="169" cy="144" r="4" fill="#d5aa8b" />
      </svg>
    </section>
  );
}
