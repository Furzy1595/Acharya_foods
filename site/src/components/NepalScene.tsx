/**
 * The top of the footer: the Himalaya at dusk above the hills, and a river finding its way down.
 * Ridgelines are grown from a few hand-placed peaks (seeded, so every build draws the same range).
 * Every layer settles into the footer's own green, so scene and footer read as one.
 */
type Pt = [number, number];

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A natural ridgeline through the given peaks and saddles (midpoint displacement). */
function ridge(points: Pt[], roughness: number, seed: number, floor: number) {
  const rand = rng(seed);
  const out: Pt[] = [points[0]];
  const split = (a: Pt, b: Pt, depth: number) => {
    if (depth === 0) {
      out.push(b);
      return;
    }
    const len = b[0] - a[0];
    const m: Pt = [(a[0] + b[0]) / 2 + (rand() - 0.5) * len * 0.15, (a[1] + b[1]) / 2 + (rand() - 0.5) * len * roughness];
    split(a, m, depth - 1);
    split(m, b, depth - 1);
  };
  for (let i = 1; i < points.length; i++) split(points[i - 1], points[i], 4);
  return `M${out.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} L1440 ${floor} L0 ${floor}Z`;
}

const FAR = ridge(
  [[0, 132], [120, 104], [200, 118], [300, 66], [380, 100], [470, 88], [560, 116], [660, 58], [720, 74], [792, 34], [880, 94], [975, 78], [1060, 50], [1140, 92], [1230, 108], [1320, 70], [1440, 100]],
  0.32,
  7,
  260,
);
const MID = ridge(
  [[0, 170], [140, 150], [270, 172], [390, 142], [520, 168], [640, 152], [760, 182], [900, 156], [1040, 174], [1180, 144], [1300, 166], [1440, 152]],
  0.22,
  19,
  260,
);

/** The river: a band along two curves, widening as it comes towards you. */
const RIVER: Pt[][] = [
  [[640, 194], [720, 196], [880, 199], [866, 210]],
  [[866, 210], [852, 222], [690, 226], [736, 262]],
];
function riverPath() {
  const pts: { lx: number; ly: number; rx: number; ry: number }[] = [];
  const N = 30;
  RIVER.forEach((p, s) => {
    for (let i = s === 0 ? 0 : 1; i <= N; i++) {
      const t = i / N;
      const u = 1 - t;
      const c = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
      const d = [-3 * u * u, 3 * u * u - 6 * u * t, 6 * u * t - 3 * t * t, 3 * t * t];
      const x = c.reduce((a, k, j) => a + k * p[j][0], 0);
      const y = c.reduce((a, k, j) => a + k * p[j][1], 0);
      const dx = d.reduce((a, k, j) => a + k * p[j][0], 0);
      const dy = d.reduce((a, k, j) => a + k * p[j][1], 0);
      const len = Math.hypot(dx, dy) || 1;
      const w = 0.4 + 14 * ((s + t) / RIVER.length) ** 1.8;
      pts.push({ lx: x - (dy / len) * w, ly: y + (dx / len) * w, rx: x + (dy / len) * w, ry: y - (dx / len) * w });
    }
  });
  const f = (n: number) => n.toFixed(1);
  const left = pts.map((q) => `${f(q.lx)} ${f(q.ly)}`);
  const right = [...pts].reverse().map((q) => `${f(q.rx)} ${f(q.ry)}`);
  return `M${left.join(' L')} L${right.join(' L')}Z`;
}
const RIVER_PATH = riverPath();

export function NepalScene() {
  return (
    <svg
      className="block aspect-[1440/260] min-h-[130px] w-full"
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* One snowline for the whole range: high peaks are white, lower ones are rock. */}
        <linearGradient id="ns-far" gradientUnits="userSpaceOnUse" x1="0" y1="34" x2="0" y2="230">
          <stop offset="0" stopColor="#eef3ef" />
          <stop offset="0.14" stopColor="#d6e2da" />
          <stop offset="0.3" stopColor="#5e7f69" />
          <stop offset="0.62" stopColor="#24402f" />
          <stop offset="1" stopColor="#10261a" />
        </linearGradient>
        <linearGradient id="ns-mid" gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="0" y2="250">
          <stop offset="0" stopColor="#2a4a37" />
          <stop offset="1" stopColor="#10261a" />
        </linearGradient>
        <linearGradient id="ns-hill" gradientUnits="userSpaceOnUse" x1="0" y1="196" x2="0" y2="260">
          <stop offset="0" stopColor="#1b3727" />
          <stop offset="1" stopColor="#10261a" />
        </linearGradient>
        <linearGradient id="ns-river" gradientUnits="userSpaceOnUse" x1="0" y1="188" x2="0" y2="262">
          <stop offset="0" stopColor="#dbe9e3" stopOpacity="0.75" />
          <stop offset="1" stopColor="#8fb8ad" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="ns-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10261a" stopOpacity="0" />
          <stop offset="1" stopColor="#10261a" />
        </linearGradient>
      </defs>

      <path d={FAR} fill="url(#ns-far)" />
      <path d={MID} fill="url(#ns-mid)" />
      <path d="M0 214 C180 198 340 204 520 214 C640 221 700 206 760 198 C860 188 980 210 1120 214 C1260 218 1360 202 1440 206 L1440 260 L0 260Z" fill="url(#ns-hill)" />
      <path d={RIVER_PATH} fill="url(#ns-river)" />
      <rect y="214" width="1440" height="46" fill="url(#ns-fade)" />
    </svg>
  );
}
