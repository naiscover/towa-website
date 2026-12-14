// Ticket-shaped frame shared by the collectible cards.
const BARS = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 4, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2];

export function Barcode() {
  return (
    <span className="tk-barcode" aria-hidden="true">
      {BARS.map((w, i) => (
        <i key={i} style={{ height: w }} />
      ))}
    </span>
  );
}

export default function Ticket({ variant = 'dark', children, edgeTop = 'Mindscape', edgeBottom = 'T.T.' }) {
  return (
    <div className={`tk tk--${variant}`}>
      <div className="tk-main">
        <span className="tk-edge tk-edge--top" aria-hidden="true">{edgeTop}</span>
        <span className="tk-edge tk-edge--bottom" aria-hidden="true">{edgeBottom}</span>
        <div className="tk-art">{children}</div>
      </div>
      <div className="tk-stub" aria-hidden="true">
        <span className="tk-mono">TW</span>
        <span className="tk-date">
          <span>Aug.</span>
          <i />
          <span>08</span>
        </span>
        <Barcode />
        <span className="tk-vert" lang="ja">常闇トワ</span>
      </div>
    </div>
  );
}

export function Backface({ variant = 'dark' }) {
  return (
    <div className={`bk bk--${variant}`}>
      <p className="bk-title">
        TOWA<span className="bk-q">”</span>
      </p>
      <p className="bk-date">Aug. 08</p>
      <p className="bk-num">IV</p>
      <p className="bk-fine">Fan-made mindscape · not affiliated with COVER Corp.</p>
      {variant === 'light' && <span className="holo-sheen" aria-hidden="true" />}
    </div>
  );
}
