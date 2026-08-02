import { SNAKES_AND_LADDERS } from '../game/board.ts';

// A purely-visual 10x10 Saanp-Seedhi board for sighted players. The WHOLE thing
// is aria-hidden: the blind user gets every bit of this information through the
// spoken narration and score line, and exposing 100 grid cells to TalkBack would
// bury the audio-first experience under 100 swipe stops.
//
// Coordinate system: an SVG-style 0..100 space (also used as CSS percentages),
// so squares, snakes, ladders and tokens all share one resolution-independent
// grid over a square board.

const N = 10; // 10 x 10

/** Grid (row,col) — row 0 = top — for a square number 1..100. */
function cellOf(square: number): { row: number; col: number } {
  const idx = square - 1;
  const bandFromBottom = Math.floor(idx / N);
  const within = idx % N;
  const col = bandFromBottom % 2 === 0 ? within : N - 1 - within; // boustrophedon
  const row = N - 1 - bandFromBottom; // flip so 1 is at the bottom
  return { row, col };
}

/** Center of a square in 0..100 units (= CSS % over the square board). */
function center(square: number): { x: number; y: number } {
  const { row, col } = cellOf(square);
  return { x: col * 10 + 5, y: row * 10 + 5 };
}

/** Square number shown at a given visual grid position. */
function numberAt(row: number, col: number): number {
  const bandFromBottom = N - 1 - row;
  const leftToRight = bandFromBottom % 2 === 0;
  return leftToRight ? bandFromBottom * N + col + 1 : bandFromBottom * N + (N - col);
}

const LADDER_COLOR = '#c2831f';
const SNAKE_COLOR = '#3fae5a';
const PLAYER_COLOR = 'var(--accent)';
const AI_COLOR = '#f97316';

function Ladder({ from, to }: { from: number; to: number }) {
  const a = center(from);
  const b = center(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len; // unit perpendicular
  const py = dx / len;
  const w = 1.5; // half the rail spacing
  const rungCount = Math.max(2, Math.round(len / 6));
  const rungs = [];
  for (let i = 1; i < rungCount; i++) {
    const t = i / rungCount;
    const cx = a.x + dx * t;
    const cy = a.y + dy * t;
    rungs.push({ x1: cx + px * w, y1: cy + py * w, x2: cx - px * w, y2: cy - py * w });
  }
  return (
    <g stroke={LADDER_COLOR} strokeLinecap="round" fill="none">
      <line x1={a.x + px * w} y1={a.y + py * w} x2={b.x + px * w} y2={b.y + py * w} strokeWidth={0.8} />
      <line x1={a.x - px * w} y1={a.y - py * w} x2={b.x - px * w} y2={b.y - py * w} strokeWidth={0.8} />
      {rungs.map((r, i) => (
        <line key={i} {...r} strokeWidth={0.6} />
      ))}
    </g>
  );
}

function Snake({ from, to }: { from: number; to: number }) {
  const head = center(from); // higher square
  const tail = center(to);
  const dx = tail.x - head.x;
  const dy = tail.y - head.y;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len;
  const py = dx / len;
  const bow = Math.min(9, len * 0.28);
  const c1 = { x: head.x + dx * 0.33 + px * bow, y: head.y + dy * 0.33 + py * bow };
  const c2 = { x: head.x + dx * 0.66 - px * bow, y: head.y + dy * 0.66 - py * bow };
  const d = `M ${head.x} ${head.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${tail.x} ${tail.y}`;
  return (
    <g fill="none" stroke={SNAKE_COLOR} strokeLinecap="round">
      <path d={d} strokeWidth={1.4} opacity={0.9} />
      <circle cx={head.x} cy={head.y} r={1.9} fill={SNAKE_COLOR} stroke="none" />
    </g>
  );
}

function Token({ pos, color, nudge }: { pos: number; color: string; nudge: number }) {
  // On the board for 1..100; sits on the start square (1) before the first move.
  const p = pos >= 1 && pos <= 100 ? center(pos) : center(1);
  return (
    <div
      style={{
        position: 'absolute',
        left: `${p.x}%`,
        top: `${p.y}%`,
        width: '8.5%',
        aspectRatio: '1 / 1',
        borderRadius: '50%',
        background: color,
        border: '2px solid var(--bg)',
        boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
        // Center on the point, then nudge diagonally so two tokens sharing a
        // square stay distinguishable.
        transform: `translate(calc(-50% + ${nudge * 32}%), calc(-50% + ${nudge * 32}%))`,
        transition: 'left 0.45s ease, top 0.45s ease',
      }}
    />
  );
}

export function Board({ playerPosition, aiPosition }: { playerPosition: number; aiPosition: number }) {
  const cells = [];
  for (let row = 0; row < N; row++) {
    for (let col = 0; col < N; col++) {
      const n = numberAt(row, col);
      const dest: number | undefined = SNAKES_AND_LADDERS[n];
      const isLadderFoot = dest !== undefined && dest > n;
      const isSnakeHead = dest !== undefined && dest < n;
      const checker = (row + col) % 2 === 0;
      cells.push(
        <div
          key={n}
          style={{
            position: 'relative',
            border: '0.5px solid var(--border)',
            background: isSnakeHead
              ? 'rgba(220,38,38,0.14)'
              : isLadderFoot
                ? 'rgba(22,163,74,0.14)'
                : checker
                  ? 'var(--code-bg)'
                  : 'transparent',
            fontSize: 9,
            color: 'var(--text)',
            lineHeight: 1,
          }}
        >
          <span style={{ position: 'absolute', top: 2, left: 3, opacity: 0.75 }}>{n}</span>
          {(isLadderFoot || isSnakeHead) && (
            <span style={{ position: 'absolute', bottom: 1, right: 2, fontSize: 10 }}>
              {isLadderFoot ? '🪜' : '🐍'}
            </span>
          )}
        </div>,
      );
    }
  }

  return (
    <div aria-hidden="true" style={{ width: '100%', maxWidth: 360, margin: '0 auto' }}>
      <div style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            gridTemplateColumns: `repeat(${N}, 1fr)`,
            gridTemplateRows: `repeat(${N}, 1fr)`,
            border: '1.5px solid var(--border)',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          {cells}
        </div>

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        >
          {Object.entries(SNAKES_AND_LADDERS).map(([fromStr, to]) => {
            const from = Number(fromStr);
            return to > from ? (
              <Ladder key={from} from={from} to={to} />
            ) : (
              <Snake key={from} from={from} to={to} />
            );
          })}
        </svg>

        <Token pos={playerPosition} color={PLAYER_COLOR} nudge={-1} />
        <Token pos={aiPosition} color={AI_COLOR} nudge={1} />
      </div>

      {/* Legend for sighted players. */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '4px 14px',
          marginTop: 10,
          fontSize: 14,
          color: 'var(--text)',
        }}
      >
        <LegendDot color={PLAYER_COLOR} label="आप" />
        <LegendDot color={AI_COLOR} label="चिंटू" />
        <span>🪜 सीढ़ी</span>
        <span>🐍 साँप</span>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      <span
        style={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: color,
          border: '1.5px solid var(--bg)',
          boxShadow: '0 0 0 1px var(--border)',
        }}
      />
      {label}
    </span>
  );
}
