/**
 * The top of the footer: the Himalaya at the back, terraced green hills, a river winding down
 * from the mountains, a pagoda temple on the right hill, a stupa with prayer flags on the left.
 * The page's white sky fades into the night green of the footer through the layers.
 */
const FLAG_COLOURS = ['#2f6fb3', '#ffffff', '#b3261e', '#0e6b2e', '#f2b321'];

function flags(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.7) / (count + 0.4);
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
    return { x, y, fill: FLAG_COLOURS[i % FLAG_COLOURS.length] };
  });
}

export function NepalScene() {
  const left = flags(121, 266, 180, 286, 240, 254, 9);
  const right = flags(1300, 300, 1350, 318, 1402, 296, 7);
  return (
    <svg
      className="block aspect-[4/1] min-h-[170px] w-full"
      viewBox="0 0 1440 360"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      {/* morning sun behind the peaks */}
      <circle cx="985" cy="78" r="34" fill="#f2b321" opacity="0.35" />
      <circle cx="985" cy="78" r="20" fill="#f2b321" opacity="0.55" />

      {/* the Himalaya */}
      <path
        d="M0 210 L90 170 L150 190 L240 110 L300 150 L360 122 L430 60 L500 130 L560 116 L640 160 L720 90 L790 40 L860 110 L930 96 L1000 140 L1080 80 L1150 126 L1220 100 L1300 150 L1380 120 L1440 140 L1440 360 L0 360Z"
        fill="#cfdcd2"
      />
      <g fill="#ffffff">
        <path d="M222 126 L240 110 L258 128 L250 124 L242 133 L234 124Z" />
        <path d="M403 84 L430 60 L457 86 L446 80 L437 92 L428 80 L417 90Z" />
        <path d="M705 105 L720 90 L736 105 L726 101 L718 109Z" />
        <path d="M758 72 L790 40 L823 74 L810 67 L800 80 L790 67 L777 78Z" />
        <path d="M1057 100 L1080 80 L1103 101 L1092 95 L1084 105 L1076 94 L1066 103Z" />
        <path d="M1203 113 L1220 100 L1237 115 L1228 110 L1220 117 L1212 110Z" />
      </g>

      {/* birds */}
      <g fill="none" stroke="#4d7a5c" strokeWidth="2.2" strokeLinecap="round">
        <path d="M560 150 q7 -7 13 0 q7 -7 13 0" />
        <path d="M600 132 q5 -5 10 0 q5 -5 10 0" />
        <path d="M1240 170 q6 -6 12 0 q6 -6 12 0" />
      </g>

      {/* green hills, far to near */}
      <path
        d="M0 250 C120 210 220 220 320 240 C420 260 500 205 620 215 C740 225 820 260 940 240 C1060 220 1160 200 1280 225 C1360 240 1400 235 1440 230 L1440 360 L0 360Z"
        fill="#8fb39a"
      />
      <path
        d="M0 282 C140 252 260 256 380 276 C480 291 560 256 680 259 C820 263 900 296 1040 281 C1150 269 1250 246 1440 266 L1440 360 L0 360Z"
        fill="#4d7a5c"
      />
      {/* terraces on the hill */}
      <g fill="none" stroke="#5f8c6d" strokeWidth="2" opacity="0.8">
        <path d="M430 288 C480 280 540 268 600 266" />
        <path d="M450 298 C500 290 560 279 630 276" />
        <path d="M940 292 C990 286 1040 282 1090 279" />
      </g>

      {/* pagoda temple */}
      <g fill="#10261a">
        <rect x="1155" y="256" width="50" height="9" rx="1" />
        <rect x="1164" y="238" width="32" height="18" />
        <path d="M1144 242 L1160 228 L1200 228 L1216 242Z" />
        <rect x="1168" y="216" width="24" height="12" />
        <path d="M1150 219 L1164 206 L1196 206 L1210 219Z" />
        <rect x="1172" y="196" width="16" height="10" />
        <path d="M1157 199 L1170 186 L1190 186 L1203 199Z" />
      </g>
      <rect x="1176" y="243" width="8" height="13" fill="#f2b321" opacity="0.9" />
      <rect x="1178" y="168" width="4" height="18" fill="#f2b321" />
      <circle cx="1180" cy="167" r="3.5" fill="#f2b321" />

      {/* the river, coming down from the mountains */}
      <path
        d="M690 262 C702 271 660 281 640 293 C610 311 680 323 720 339 C756 352 706 360 664 360 L862 360 C842 351 832 341 802 331 C762 317 722 307 742 293 C756 283 732 271 720 262Z"
        fill="#9cc3bd"
      />
      <g fill="none" stroke="#e3f0ec" strokeWidth="2.2" strokeLinecap="round" opacity="0.75">
        <path d="M700 292 C690 302 716 314 746 323" />
        <path d="M770 336 C786 342 800 348 812 354" />
      </g>

      {/* near hills */}
      <path d="M0 320 C160 300 300 300 440 318 C540 331 600 318 640 326 C668 332 690 346 704 360 L0 360Z" fill="#24442f" />
      <path d="M826 360 C838 346 852 336 876 328 C970 300 1100 305 1220 318 C1320 329 1380 313 1440 306 L1440 360Z" fill="#24442f" />

      {/* stupa */}
      <rect x="262" y="296" width="76" height="9" rx="1" fill="#e9e5d8" />
      <path d="M270 297 A30 27 0 0 1 330 297Z" fill="#f7f5ee" />
      <rect x="290" y="262" width="20" height="11" fill="#f2b321" />
      <g fill="none" stroke="#10261a" strokeWidth="1.6" strokeLinecap="round">
        <path d="M294 267 q3 -2 6 0" />
        <path d="M301 267 q3 -2 6 0" />
      </g>
      <path d="M292 262 L300 230 L308 262Z" fill="#f2b321" />
      <g stroke="#c98d0a" strokeWidth="1.2">
        <path d="M294 254 H306" />
        <path d="M296 246 H304" />
        <path d="M297 239 H303" />
      </g>

      {/* prayer flags */}
      <g fill="#10261a">
        <rect x="118" y="262" width="3.5" height="48" />
        <rect x="238" y="250" width="3.5" height="50" />
        <rect x="1298" y="296" width="3.5" height="34" />
        <rect x="1400" y="292" width="3.5" height="34" />
      </g>
      <g fill="none" stroke="#10261a" strokeWidth="1">
        <path d="M121 266 Q180 286 240 254" />
        <path d="M1300 300 Q1350 318 1402 296" />
      </g>
      {[...left, ...right].map((f, i) => (
        <path key={i} d={`M${f.x - 5} ${f.y} h10 l-5 12z`} fill={f.fill} stroke="#10261a" strokeWidth="0.4" />
      ))}

      {/* the ground the footer stands on */}
      <path d="M0 346 C300 336 600 353 900 346 C1150 341 1300 351 1440 343 L1440 360 L0 360Z" fill="#10261a" />
    </svg>
  );
}
