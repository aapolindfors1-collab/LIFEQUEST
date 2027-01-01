export default function ProgressBar({ value, label, tone = 'sage' }) {
  const progress = Math.max(0, Math.min(100, value));

  return (
    <div
      className={`quest-progress quest-progress-${tone}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={progress}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span style={{ width: `${progress}%` }} />
    </div>
  );
}
