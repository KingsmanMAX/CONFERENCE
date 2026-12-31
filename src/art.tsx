// The site's moving illustrations. The figure is the Trustova logo mark. All motion is CSS, so one switch pauses it.

import type { CSSProperties } from 'react';

const MINT = '#44c0a4', DARK = '#07584a', PALE = '#d3fdf3', INK = '#060606', GOLD = '#fbd512', AMBER = '#c9a400';

// The logo mark: a person with raised arms, 275 by 341.
export function Figure({ x = 0, y = 0, size = 1, flip = false, fill = MINT, move = '' }: {
  x?: number; y?: number; size?: number; flip?: boolean; fill?: string; move?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`} fill={fill}>
      <g className={move}>
        <path className="arms" transform="translate(0 37.5)" d="M250.26 14.55C190.34 -0.41 134.44 39.86 77.47 49.33C73.4 49.99 71.72 45.2 74.57 42.25C120.03 -5.66 23.25 -18.23 4.11 32.98C-28.52 120.24 142.33 32.88 189.62 40.47C201.33 41.18 210.24 51.77 199.96 61.29C150.02 109.91 223.73 121.31 253.82 88.93C278.51 70.4 286.71 24.48 250.26 14.55Z" />
        <path transform="translate(127.6 0)" d="M28.43 52.59C32.4 52.24 36.22 51.12 39.68 49.23C57.65 39.56 57.96 12.63 40.04 2.75C19.37 -8.65 -12.29 17.57 4.96 40.99C10.41 48.52 19.17 53.36 28.43 52.59Z" />
        <path transform="translate(42.9 88.9)" d="M110.5 36.66C114.37 29.38 126.23 11.87 121.55 4.18C118.29 -2.69 109.28 0.67 103.58 2.04C73.85 11.25 51.85 19.45 34.24 55.9C12.81 100.35 -24.61 208.63 23.29 239.73C47.93 255.72 111.87 259.44 130.05 235.51C162.02 193.46 122.11 164.44 94.57 170.09C70.99 174.98 64.48 210.92 42.43 210.05C20.09 209.19 36.33 174.32 48.14 150.64C67.53 111.85 88.46 73.87 110.5 36.66Z" />
      </g>
    </g>
  );
}

export function Logo() {
  return <span className="logo"><svg viewBox="0 0 275 341" aria-hidden="true"><Figure /></svg>Trust<span>ova</span></span>;
}

function Coin({ x = 0, y = 0, r = 30 }: { x?: number; y?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
      <circle r="30" fill={AMBER} cy="4" /><circle r="30" fill={GOLD} />
      <path d="M-9 14V-14L9 14V-14M-15 -4H15M-15 5H15" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

const Disc = ({ fill = PALE }: { fill?: string }) => <circle cx="300" cy="300" r="285" fill={fill} />;

// Two people throw a coin to each other.
export function SendArt() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <Disc />
      <path d="M170 236Q300 20 430 236" fill="none" stroke={DARK} strokeWidth="4" strokeDasharray="2 16" strokeLinecap="round" />
      <Figure x={42} y={240} size={0.86} move="throw" />
      <Figure x={558} y={240} size={0.86} flip fill={DARK} move="throw late" />
      <g className="toss"><Coin r={34} /></g>
    </svg>
  );
}

// A coin drops into the pig, and the pig bounces.
export function SaveArt() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <Disc fill="#ffffff" />
      <ellipse cx="300" cy="530" rx="215" ry="18" fill="#e3e8ec" />
      <g className="squash">
        <path d="M150 440h62v86h-62zM352 440h62v86h-62z" fill={DARK} />
        <path d="M212 266L176 186C230 186 272 214 286 254Z" fill={DARK} />
        <ellipse cx="282" cy="374" rx="186" ry="140" fill={MINT} />
        <path d="M424 296C452 256 470 226 456 196C500 214 512 258 486 306Z" fill={DARK} opacity="0" />
        <path d="M462 330C500 300 536 322 520 352C508 374 480 360 492 344" fill="none" stroke={DARK} strokeWidth="11" strokeLinecap="round" />
        <ellipse cx="150" cy="392" rx="58" ry="46" fill={DARK} /><ellipse cx="133" cy="390" rx="8" ry="13" fill={PALE} /><ellipse cx="166" cy="390" rx="8" ry="13" fill={PALE} />
        <circle cx="196" cy="322" r="10" fill={INK} /><rect x="262" y="243" width="92" height="13" rx="6.5" fill={INK} />
      </g>
      <g className="drop"><Coin x={308} y={0} r={36} /></g>
      <Figure x={392} y={40} size={0.6} fill={INK} move="throw" />
    </svg>
  );
}

// The figure stands guard and waves off what comes at the shield.
export function SafetyArt() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <Disc fill="#0f2b26" />
      {[0, 1, 2].map((i) => (
        <g key={i} className="bounce-off" style={{ '--i': i } as CSSProperties}>
          <g transform={`translate(${[70, 60, 120][i]} ${[190, 330, 90][i]})`}><rect width="92" height="60" rx="14" fill="#e5484d" /><path d="M46 14v20M46 44v2" stroke="#fff" strokeWidth="8" strokeLinecap="round" /></g>
        </g>
      ))}
      <path className="breathe" d="M330 100C390 140 450 152 510 152C516 330 460 446 330 516C200 446 144 330 150 152C210 152 270 140 330 100Z" fill={MINT} />
      <path d="M330 134C382 166 432 178 482 180C484 324 438 422 330 482C222 422 176 324 178 180C228 178 278 166 330 134Z" fill={INK} />
      <Figure x={222} y={178} size={0.76} move="throw" />
    </svg>
  );
}

// A clear jar: you can see every coin in it.
export function JarArt() {
  const coins = [[190, 470], [250, 482], [312, 474], [374, 480], [414, 462], [218, 430], [282, 436], [346, 430], [398, 412], [250, 388], [318, 390]];
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <Disc />
      <g className="sway">
        {coins.map(([x, y], i) => <Coin key={i} x={x} y={y} r={33} />)}
        <path d="M180 190H420V214C462 232 470 262 470 300V470C470 500 450 520 420 520H180C150 520 130 500 130 470V300C130 262 138 232 180 214Z" fill="#fff" fillOpacity="0.35" stroke={DARK} strokeWidth="9" />
        <path d="M158 300V440" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
        <rect x="236" y="272" width="128" height="68" rx="10" fill={INK} /><text x="300" y="319" textAnchor="middle" fill="#fff" fontSize="38" fontWeight="800">₦0</text>
      </g>
      <g className="lift"><rect x="162" y="140" width="276" height="50" rx="14" fill={DARK} /></g>
      <g className="hover-coin"><Coin x={300} y={84} r={36} /></g>
    </svg>
  );
}

// Bars that keep growing and settling.
export function BarsArt() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <Disc fill={MINT} />
      {[150, 240, 190, 310, 250].map((height, i) => (
        <rect key={i} className="bar-grow" style={{ '--i': i } as CSSProperties} x={108 + i * 80} y={490 - height} width="56" height={height} rx="12" fill={i === 3 ? GOLD : INK} />
      ))}
      <path d="M90 500H510" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <Figure x={296} y={18} size={0.42} fill={INK} move="throw" />
    </svg>
  );
}

// Coins and shapes that drift behind a heading.
export function Floaters() {
  return (
    <div className="floaters" aria-hidden="true">
      {[[50, 8, 26], [52, 84, 40], [94, 14, 30], [92, 78, 24]].map(([x, y, r], i) => (
        <svg key={i} viewBox="-34 -34 68 72" style={{ left: `${x}%`, top: `${y}%`, width: r * 2, '--i': i } as CSSProperties}><Coin /></svg>
      ))}
    </div>
  );
}
