/**
 * The top of the footer: the Himalaya at night-green dusk, with a river winding down from the
 * mountains. Every layer fades into the footer's own green, so the scene and the footer are one.
 */
const FAR: [number, number][] = [
  [0, 196], [70, 166], [120, 180], [200, 112], [240, 132], [300, 74], [345, 114], [390, 100],
  [470, 152], [540, 124], [610, 66], [650, 90], [700, 44], [760, 104], [820, 90], [900, 138],
  [960, 104], [1030, 54], [1080, 94], [1120, 80], [1200, 134], [1270, 98], [1330, 124], [1400, 88], [1440, 104],
];
/** Peaks (by index in FAR) that carry snow. */
const SNOWY = [3, 5, 10, 12, 17, 23];

function snowCap(i: number) {
  const [px, py] = FAR[i];
  const [lx, ly] = FAR[i - 1];
  const [rx, ry] = FAR[i + 1];
  const depth = Math.min(ly - py, ry - py) * 0.55;
  const at = (x: number, y: number, d: number) => [px + ((x - px) * d) / (y - py), py + d];
  const [l1x, l1y] = at(lx, ly, depth);
  const [r1x, r1y] = at(rx, ry, depth);
  const [, l2y] = at(lx, ly, depth * 0.6);
  const [, r2y] = at(rx, ry, depth * 0.7);
  const f = (n: number) => n.toFixed(1);
  // A ragged lower edge, like snow giving way to rock.
  return `M${px} ${py} L${f(r1x)} ${f(r1y)} L${f(px + (r1x - px) * 0.45)} ${f(r2y)} L${f(px + (r1x - px) * 0.2)} ${f(py + depth * 0.9)} L${f(px - (px - l1x) * 0.15)} ${f(l2y)} L${f(px - (px - l1x) * 0.5)} ${f(py + depth * 0.95)} L${f(l1x)} ${f(l1y)}Z`;
}

/** The river: a band that meanders along two curves and widens as it comes towards you. */
const RIVER = [
  [[704, 238], [672, 247], [592, 254], [604, 270]],
  [[604, 270], [614, 284], [748, 290], [742, 326]],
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
      const g = (s + t) / RIVER.length;
      const w = 1 + 30 * g ** 1.7;
      pts.push({ lx: x - (dy / len) * w, ly: y + (dx / len) * w, rx: x + (dy / len) * w, ry: y - (dx / len) * w });
    }
  });
  const f = (n: number) => n.toFixed(1);
  const left = pts.map((q) => `${f(q.lx)} ${f(q.ly)}`);
  const right = [...pts].reverse().map((q) => `${f(q.rx)} ${f(q.ry)}`);
  return `M${left.join(' L')} L${right.join(' L')}Z`;
}

const farPath = `M${FAR.map(([x, y]) => `${x} ${y}`).join(' L')} L1440 320 L0 320Z`;

export function NepalScene() {
  return (
    <svg
      className="block aspect-[9/2] min-h-[160px] w-full"
      viewBox="0 0 1440 320"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ns-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d8068" />
          <stop offset="0.75" stopColor="#10261a" />
        </linearGradient>
        <linearGradient id="ns-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a5d46" />
          <stop offset="0.8" stopColor="#10261a" />
        </linearGradient>
        <linearGradient id="ns-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#26473a" />
          <stop offset="1" stopColor="#10261a" />
        </linearGradient>
        <linearGradient id="ns-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a3828" />
          <stop offset="1" stopColor="#10261a" />
        </linearGradient>
        <linearGradient id="ns-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="ns-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e4f2ee" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#a6cfc5" stopOpacity="0.85" />
          <stop offset="1" stopColor="#6c9f92" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="ns-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.07" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ns-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10261a" stopOpacity="0" />
          <stop offset="1" stopColor="#10261a" />
        </linearGradient>
      </defs>

      {/* the Himalaya */}
      <path d={farPath} fill="url(#ns-far)" />
      <g fill="url(#ns-snow)">
        {SNOWY.map((i) => (
          <path key={i} d={snowCap(i)} />
        ))}
      </g>

      {/* mist in the valleys */}
      <rect x="0" y="150" width="1440" height="90" fill="url(#ns-mist)" />

      {/* the front range */}
      <path
        d="M0 226 L80 200 L150 214 L250 176 L330 204 L420 186 L520 220 L600 202 L680 232 L780 206 L860 226 L960 192 L1060 216 L1150 186 L1250 220 L1340 200 L1440 214 L1440 320 L0 320Z"
        fill="url(#ns-mid)"
      />

      {/* rolling hills */}
      <path
        d="M0 262 C150 238 300 242 440 256 C560 268 630 252 700 244 C780 236 860 254 980 262 C1120 270 1280 240 1440 250 L1440 320 L0 320Z"
        fill="url(#ns-hill)"
      />

      {/* the river, from the mountains to the plains */}
      <path
        d={riverPath()}
        fill="url(#ns-river)"
      />
      <g fill="none" stroke="#ffffff" strokeLinecap="round" opacity="0.45">
        <path d="M640 256 C626 260 618 266 620 272" strokeWidth="1.3" />
        <path d="M672 288 C700 292 724 298 738 306" strokeWidth="1.8" />
      </g>

      {/* everything settles into the footer */}
      <rect x="0" y="262" width="1440" height="58" fill="url(#ns-fade)" />
    </svg>
  );
}
