// The site's moving illustrations. All motion is CSS, so one switch pauses it (MotionButton).

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { ThemeId } from './data.ts';
import leaf1 from './images/leaf1.webp';
import leaf2 from './images/leaf2.webp';
import leaf3 from './images/leaf3.webp';
import leaf4 from './images/leaf4.webp';
import leaf5 from './images/leaf5.webp';
import leaf6 from './images/leaf6.webp';
import leaf7 from './images/leaf7.webp';

// Where each leaf sits in the footprint, in percent, and where it blows in from.
const FOOTPRINT: [string, number, number, number, string, string, string][] = [
  [leaf1, 9.09, 17.32, 72.52, '-60%', '-30%', '-70deg'],
  [leaf2, 25.37, 62.3, 50.74, '90%', '40%', '80deg'],
  [leaf3, 70.61, 2.97, 29.39, '240%', '-120%', '160deg'],
  [leaf4, 49.26, 0, 24.31, '60%', '-260%', '-140deg'],
  [leaf5, 26, 2.87, 22.83, '-160%', '-240%', '120deg'],
  [leaf6, 8.88, 9.67, 20.08, '-320%', '-90%', '-200deg'],
  [leaf7, 0, 17.99, 18.39, '-340%', '180%', '220deg'],
];

// The leaves blow in and settle into a footprint when it comes into view, then keep moving a little.
export function Footprint() {
  const ref = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLanded(true);
        watch.disconnect();
      }
    }, { threshold: 0.3 });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={ref} className="footprint" data-landed={landed || undefined} role="img" aria-label="A footprint made of green leaves">
      {FOOTPRINT.map(([src, left, top, width, x, y, turn], index) => (
        <span key={src} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, '--x': x, '--y': y, '--turn': turn, '--i': index } as CSSProperties}>
          <img src={src} alt="" />
        </span>
      ))}
    </div>
  );
}

// Loose leaves that drift across a dark area.
export function Drift({ count = 7 }: { count?: number }) {
  const leaves = [leaf3, leaf5, leaf2, leaf7, leaf4, leaf6, leaf1];
  return (
    <div className="drift" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ '--top': `${(i * 37) % 88}%`, '--size': `${1.6 + ((i * 5) % 7) * 0.55}rem`, '--time': `${17 + ((i * 7) % 11)}s`, '--wait': `${-i * 4.3}s` } as CSSProperties}>
          <img src={leaves[i % leaves.length]} alt="" />
        </span>
      ))}
    </div>
  );
}

const G = '#016837', M = '#c5e5d2', Y = '#e0c262', B = '#c4e1ee', W = '#f6f9fc', D = '#0b3d2c';

function Turbine({ x, y, size, time }: { x: number; y: number; size: number; time: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-5 0 L-9 300 H9 L5 0Z" fill={W} />
      <g className="spin" style={{ '--time': time } as CSSProperties}>
        {[0, 120, 240].map((angle) => <path key={angle} transform={`rotate(${angle})`} d="M-6 0C-16-40-8-110 0-150C6-110 10-40 6 0Z" fill={W} />)}
      </g>
      <circle r="11" fill={Y} />
    </g>
  );
}

function Climate() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <circle className="pulse" cx="410" cy="190" r="105" fill={Y} />
      <g className="sway-x" fill={B}><rect x="60" y="120" width="170" height="44" rx="22" /><rect x="105" y="90" width="90" height="60" rx="30" /></g>
      <g className="sway-x late" fill={B}><rect x="380" y="270" width="150" height="36" rx="18" /><rect x="420" y="246" width="70" height="50" rx="25" /></g>
      <path d="M0 440Q160 330 330 430T600 400V600H0Z" fill={D} />
      <Turbine x={450} y={250} size={0.72} time="7s" />
      <Turbine x={165} y={230} size={1} time="9s" />
      <path d="M0 500Q190 400 370 490T600 480V600H0Z" fill={G} />
      <Turbine x={320} y={330} size={0.62} time="5s" />
      <path d="M0 560Q220 480 600 555V600H0Z" fill={M} />
    </svg>
  );
}

function Finance() {
  const coin = (x: number, y: number, i: number) => (
    <g key={`${x}${y}`} className="bob" style={{ '--i': i } as CSSProperties}>
      <path d={`M${x - 62} ${y}v24a62 20 0 0 0 124 0v-24Z`} fill="#b6973a" /><ellipse cx={x} cy={y} rx="62" ry="20" fill={Y} />
      <ellipse cx={x} cy={y} rx="40" ry="11" fill="none" stroke="#b6973a" strokeWidth="3" />
    </g>
  );
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <circle cx="300" cy="300" r="240" fill={D} />
      {[0, 1].map((i) => coin(150, 470 - i * 30, i))}
      {[0, 1, 2, 3].map((i) => coin(300, 500 - i * 30, i))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => coin(450, 470 - i * 30, i))}
      <g className="sway" style={{ transformOrigin: '300px 400px' }}>
        <path d="M300 408C300 320 292 260 306 150" fill="none" stroke={M} strokeWidth="11" strokeLinecap="round" />
        <path d="M300 300C230 300 180 262 172 200C240 196 294 236 300 300Z" fill="#2b8058" />
        <path d="M302 246C372 246 420 204 428 140C360 138 306 178 302 246Z" fill={M} />
        <path d="M306 160C262 138 250 96 262 56C304 76 322 116 306 160Z" fill="#2b8058" />
      </g>
      <g className="orbit"><circle cx="300" cy="62" r="17" fill={Y} /><circle cx="95" cy="400" r="11" fill={B} /></g>
    </svg>
  );
}

function Circular() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <circle className="pulse" cx="300" cy="300" r="120" fill={D} />
      <g className="orbit slow">
        {[0, 120, 240].map((angle, i) => (
          <g key={angle} transform={`rotate(${angle} 300 300)`}>
            <path d="M300 90A210 210 0 0 1 473 181" fill="none" stroke={[Y, M, B][i]} strokeWidth="46" />
            <path d="M505 152L494 246L425 193Z" fill={[Y, M, B][i]} transform="rotate(8 473 190)" />
          </g>
        ))}
      </g>
      <g className="bob" style={{ '--i': 0 } as CSSProperties}>
        <path d="M282 214h36v34c18 12 24 26 24 48v82c0 10-6 16-16 16h-52c-10 0-16-6-16-16v-82c0-22 6-36 24-48Z" fill={B} />
        <rect x="258" y="306" width="84" height="46" fill={G} /><rect x="278" y="200" width="44" height="18" rx="5" fill={Y} />
      </g>
    </svg>
  );
}

export function TrackArt({ id }: { id: ThemeId }) {
  return id === 'climate' ? <Climate /> : id === 'finance' ? <Finance /> : <Circular />;
}

export function ClockArt() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <g className="orbit slow">{Array.from({ length: 10 }, (_, i) => <path key={i} transform={`rotate(${i * 36} 300 300)`} d="M300 12C330 44 330 78 300 104C270 78 270 44 300 12Z" fill={i % 2 ? '#2b8058' : M} />)}</g>
      <circle cx="300" cy="300" r="180" fill={W} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} transform={`rotate(${i * 30} 300 300)`} x="296" y="138" width="8" height={i % 3 ? 14 : 28} fill="#010611" />)}
      <path d="M300 300V150A150 150 0 0 1 430 375Z" fill={Y} opacity=".5" />
      <g className="tick-hand"><rect x="293" y="200" width="14" height="110" rx="7" fill={G} /></g>
      <g className="orbit"><rect x="296" y="160" width="8" height="150" rx="4" fill="#010611" /></g>
      <circle cx="300" cy="300" r="15" fill={G} />
    </svg>
  );
}

export function MicArt() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      {[0, 1, 2].map((i) => <circle key={i} className="wave" style={{ '--i': i } as CSSProperties} cx="300" cy="240" r="150" fill="none" stroke={[Y, M, B][i]} strokeWidth="7" />)}
      <g className="sway" style={{ transformOrigin: '300px 560px' }}>
        <path d="M190 250v30a110 110 0 0 0 220 0v-30" fill="none" stroke={M} strokeWidth="18" strokeLinecap="round" />
        <path d="M300 390v120M220 520h160" stroke={M} strokeWidth="18" strokeLinecap="round" />
        <rect x="230" y="90" width="140" height="260" rx="70" fill={Y} />
        <path d="M230 170h140M230 210h140M230 250h140" stroke="#010611" strokeWidth="7" />
      </g>
    </svg>
  );
}

export function TrophyArt() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <g className="orbit slow">{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30} 300 300)`} d="M300 300L276 20H324Z" fill={D} />)}</g>
      <g className="bob" style={{ '--i': 0 } as CSSProperties}>
        <path d="M200 180H130c0 90 40 130 100 136M400 180h70c0 90-40 130-100 136" fill="none" stroke="#b6973a" strokeWidth="22" />
        <path d="M190 130H410C410 290 380 370 300 370S190 290 190 130Z" fill={Y} />
        <rect x="282" y="366" width="36" height="66" fill="#b6973a" /><path d="M220 432H380L400 490H200Z" fill={W} />
        <path d="M300 320C236 290 232 220 262 180C322 200 340 260 300 320Z" fill={G} /><path d="M300 330C292 280 284 240 268 206" stroke={M} strokeWidth="6" fill="none" />
      </g>
      {[[90, 110, M], [500, 90, B], [70, 420, Y], [530, 400, M], [430, 40, Y]].map(([x, y, fill], i) => (
        <g key={i} className="bob" style={{ '--i': i + 1 } as CSSProperties}><path transform={`translate(${x} ${y}) rotate(${i * 50})`} d="M0-24C20-8 20 12 0 24C-20 12-20-8 0-24Z" fill={String(fill)} /></g>
      ))}
    </svg>
  );
}

export function BookArt() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <circle className="pulse" cx="300" cy="260" r="180" fill={D} />
      <g className="sway" style={{ transformOrigin: '300px 420px' }}>
        <path d="M300 430C300 330 296 270 300 150" fill="none" stroke={M} strokeWidth="11" strokeLinecap="round" />
        <path d="M300 340C226 336 180 290 176 226C246 226 298 270 300 340Z" fill="#2b8058" /><path d="M300 280C374 276 420 230 424 166C354 166 302 210 300 280Z" fill={M} />
        <path d="M300 170C262 140 262 90 300 56C338 90 338 140 300 170Z" fill={Y} />
      </g>
      <path d="M300 450C240 400 150 396 70 414V540C150 522 240 526 300 570Z" fill={W} /><path d="M300 450C360 400 450 396 530 414V540C450 522 360 526 300 570Z" fill={B} />
      <path d="M110 446C160 438 214 444 262 466M110 482C160 474 214 480 262 502M338 466C386 444 440 438 490 446M338 502C386 480 440 474 490 482" stroke={G} strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
