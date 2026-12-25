/** A strip of measuring tape. Its length is the score, on the same scale for every job, so the strips can be compared at a glance. */
export default function Tape({ value, delay = 0 }: { value: number; delay?: number }) {
  return (
    <span className="tape" style={{ '--v': value, '--d': `${delay}ms` } as React.CSSProperties} aria-hidden="true">
      <span className="strip"><span className="scale">{[10, 20, 30, 40, 50, 60, 70, 80, 90].map((n) => <i key={n} style={{ left: `${n}%` }}>{n}</i>)}</span></span>
      <span className="tip" /><b>{value}</b>
    </span>
  )
}
