export default function WeeklyOverview({ history }) {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return { date, count: history.filter((entry) => entry.date === dateKey).length, dateKey };
  });
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const max = Math.max(1, ...days.map((day) => day.count));

  return (
    <section className="panel week-panel">
      <div className="panel-head">
        <div><span className="kicker">PIENIÄ ASKELIA, SUURI MUUTOS</span><h2>Viikkosi tähän asti</h2><p>{total} tehtävää valmiina viimeisen seitsemän päivän aikana</p></div>
        <span className="week-flower" aria-hidden="true">✿</span>
      </div>
      <div className="week-bars">
        {days.map(({ date, count, dateKey }) => (
          <div className="week-day" key={dateKey}>
            <span className="week-count">{count || '·'}</span>
            <div className="week-track"><i style={{ height: `${count ? Math.max(10, (count / max) * 100) : 4}%` }} /></div>
            <small>{new Intl.DateTimeFormat('fi-FI', { weekday: 'short' }).format(date)}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
