/* Backgrounds shared by the inner pages. */

/** Ribbed-glass hero: soft colour blobs seen through vertical glass ribs. */
export function ReededHero({ className = '', variant = 'violet', children, as = 'section' }) {
  const Tag = as;
  return (
    <Tag className={`reeded ${className} reeded-${variant}`}>
      <div className="reeded-bg" aria-hidden="true">
        <i className="rb1" />
        <i className="rb2" />
        <i className="rb3" />
        <div className="reeded-ribs" />
      </div>
      {children}
    </Tag>
  );
}

/** Flowing contour lines used behind the docs header. */
export function WaveLines() {
  const lines = [];
  for (let i = 0; i < 46; i++) {
    const y = 40 + i * 9;
    const a = 70 + i * 2.2;
    lines.push(
      <path
        key={i}
        d={`M-40 ${y + 120} C 220 ${y - a}, 420 ${y + a * 1.4}, 720 ${y + 30} S 1180 ${y - a * 1.2}, 1480 ${y + 60}`}
        fill="none"
        stroke={i % 3 === 0 ? '#7fb4fe' : '#b1d1fd'}
        strokeWidth="0.9"
        opacity={0.35 + (i % 5) * 0.08}
      />
    );
  }
  return (
    <svg className="wave-lines" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {lines}
    </svg>
  );
}
