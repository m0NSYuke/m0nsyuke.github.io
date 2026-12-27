import {useEffect, useRef, useState} from 'react';
import {ArrowCounterClockwise, Pause, Play} from '@phosphor-icons/react';
import {onThemeChange} from '../../lib/theme';
import {useLang} from '../../lib/i18n';

function FigureFrame({badge, caption, animated = false, children, footer = null}) {
  return <figure className={`dl-fig ${animated ? 'is-animated' : ''}`}>
    <div className="dl-fig-body">{children}</div>
    {footer}
    <figcaption className="dl-fig-caption">
      <span className={`dl-fig-tag ${animated ? 'is-kinetic' : ''}`}>{badge}</span>
      <span>{caption}</span>
    </figcaption>
  </figure>;
}

// 图 1（静态）：网络结构可微性在高维参数空间中提供丰富的局部下降方向
export function DifferentiabilityFigure() {
  const lang = useLang();
  const en = lang === 'en';

  return <FigureFrame
    badge={en ? 'Fig. 1 · Static' : '图 1 · 静态示意'}
    caption={en
      ? 'Because neural networks are differentiable almost everywhere, optimization gets clear, rich local descent directions at every step.'
      : '网络结构几乎处处可微，使参数在每一步都能获得清晰且丰富的局部下降方向。'}
  >
    <div className="dl-split">
      <div className="dl-panel">
        <div className="dl-panel-head">
          <span className="dl-panel-num">01</span>
          <span className="dl-panel-title">{en ? 'Non-differentiable · Discrete' : '不可微 · 离散地形'}</span>
        </div>
        <div className="dl-panel-stage">
          <svg viewBox="0 0 280 156" className="dl-svg" role="img" aria-label={en ? 'Non-differentiable staircase loss landscape without local gradient cues' : '不可微的离散阶梯地形，缺乏局部梯度方向指引'}>
            <defs>
              <marker id="dl-arrow-muted" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--color-text-tertiary)"/>
              </marker>
            </defs>
            <g stroke="var(--color-border)" strokeOpacity="0.5" strokeWidth="0.75">
              <line x1="0" y1="52" x2="280" y2="52"/>
              <line x1="0" y1="104" x2="280" y2="104"/>
              <line x1="93" y1="0" x2="93" y2="156"/>
              <line x1="186" y1="0" x2="186" y2="156"/>
            </g>
            <path
              d="M 16 84 H 52 V 42 H 86 V 108 H 144 V 60 H 186 V 120 H 228 V 48 H 266"
              fill="none"
              stroke="var(--color-text-tertiary)"
              strokeWidth="1.7"
              strokeLinejoin="miter"
            />
            <path d="M 116 108 Q 96 78 72 56" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="1.15" strokeDasharray="3 4" markerEnd="url(#dl-arrow-muted)"/>
            <path d="M 116 108 Q 140 70 164 60" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="1.15" strokeDasharray="3 4" markerEnd="url(#dl-arrow-muted)"/>
            <path d="M 116 108 Q 174 142 204 122" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="1.15" strokeDasharray="3 4" markerEnd="url(#dl-arrow-muted)"/>
            <circle cx="116" cy="108" r="4.6" fill="var(--color-bg)" stroke="var(--color-text-secondary)" strokeWidth="1.9"/>
            <text x="58" y="68" className="dl-mono-muted">?</text>
            <text x="158" y="51" className="dl-mono-muted">?</text>
            <text x="208" y="135" className="dl-mono-muted">?</text>
            <text x="111" y="132" className="dl-mono-muted">θ</text>
          </svg>
        </div>
        <p className="dl-panel-note">
          {en ? 'No local gradient cue — updates degenerate into blind trial and error.' : '缺乏局部梯度信息，更新方向无从判断'}
        </p>
      </div>

      <div className="dl-panel">
        <div className="dl-panel-head">
          <span className="dl-panel-num is-accent">02</span>
          <span className="dl-panel-title is-accent">{en ? 'Differentiable · Local Directions' : '可微连续地形 · 局部方向'}</span>
        </div>
        <div className="dl-panel-stage">
          <svg viewBox="0 0 280 156" className="dl-svg" role="img" aria-label={en ? 'Smooth differentiable loss contours with local gradient descent cone' : '可微连续等值线地形与局部下降方向锥'}>
            <defs>
              <marker id="dl-arrow-accent" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--color-accent)"/>
              </marker>
              <marker id="dl-arrow-soft" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 1 2 L 8 5 L 1 8 z" fill="rgb(var(--color-art-line) / 0.62)"/>
              </marker>
              <linearGradient id="dl-cone-grad" x1="0%" y1="0%" x2="100%" y2="55%">
                <stop offset="0%" stopColor="rgb(var(--color-art-line) / 0.30)"/>
                <stop offset="100%" stopColor="rgb(var(--color-art-line) / 0.02)"/>
              </linearGradient>
              <clipPath id="dl-diff-stage-clip">
                <rect x="0" y="0" width="280" height="156"/>
              </clipPath>
            </defs>

            <g clipPath="url(#dl-diff-stage-clip)">
              <g fill="none" transform="translate(218 102) rotate(-18)">
                <ellipse rx="144" ry="72" stroke="rgb(var(--color-art-line) / 0.14)" strokeWidth="1"/>
                <ellipse rx="110" ry="54" stroke="rgb(var(--color-art-line) / 0.22)" strokeWidth="1"/>
                <ellipse rx="76" ry="37" stroke="rgb(var(--color-art-line) / 0.34)" strokeWidth="1"/>
                <ellipse rx="42" ry="20" stroke="rgb(var(--color-art-line) / 0.52)" strokeWidth="1.1"/>
                <ellipse rx="16" ry="8" fill="rgb(var(--color-art-line) / 0.16)" stroke="rgb(var(--color-art-line) / 0.72)" strokeWidth="1.1"/>
              </g>
              <path d="M 70 50 L 154 22 A 88 88 0 0 1 110 128 Z" fill="url(#dl-cone-grad)"/>
              <line x1="46" y1="118" x2="86" y2="6" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 4"/>
            </g>

            <line x1="70" y1="50" x2="136" y2="39" stroke="rgb(var(--color-art-line) / 0.58)" strokeWidth="1.15" markerEnd="url(#dl-arrow-soft)"/>
            <line x1="70" y1="50" x2="134" y2="90" stroke="rgb(var(--color-art-line) / 0.58)" strokeWidth="1.15" markerEnd="url(#dl-arrow-soft)"/>
            <line x1="70" y1="50" x2="112" y2="106" stroke="rgb(var(--color-art-line) / 0.45)" strokeWidth="1.15" markerEnd="url(#dl-arrow-soft)"/>
            <line x1="70" y1="50" x2="146" y2="76" stroke="var(--color-accent)" strokeWidth="2.2" markerEnd="url(#dl-arrow-accent)"/>

            <circle cx="70" cy="50" r="8" fill="rgb(var(--color-art-line) / 0.22)"/>
            <circle cx="70" cy="50" r="4.3" fill="var(--color-accent)"/>
            <circle cx="218" cy="102" r="3.6" fill="var(--color-accent)"/>

            <text x="41" y="42" className="dl-mono-primary">θ<tspan dy="3" fontSize="9">t</tspan></text>
            <text x="148" y="67" className="dl-mono-accent">-∇L(θ<tspan dy="3" fontSize="9">t</tspan><tspan dy="-3">)</tspan></text>
            <text x="234" y="132" className="dl-mono-accent">θ*</text>
            <line x1="221" y1="106" x2="233" y2="120" stroke="rgb(var(--color-art-line) / 0.65)" strokeWidth="0.9"/>
            <text x="12" y="140" className="dl-tiny-label">{en ? 'Tangent plane' : '局部切面'}</text>
          </svg>
        </div>
        <p className="dl-panel-note">
          {en ? 'The gradient and descent half-space supply abundant valid local steps.' : '梯度与下降半空间提供大量有效的局部更新方向'}
        </p>
      </div>
    </div>
  </FigureFrame>;
}

// 图 2（静态）：过参数化让“好解”从孤立点扩展为连通低损区域
export function OverparameterizationFigure() {
  const lang = useLang();
  const en = lang === 'en';

  return <FigureFrame
    badge={en ? 'Fig. 2 · Static' : '图 2 · 静态示意'}
    caption={en
      ? 'Overparameterization turns "good solutions" from an isolated point into a broad, connected low-loss region across parameter space.'
      : '过参数化让“好解”不再是一个孤立的点，而是高维参数空间中一片宽广、连通的低损解区域。'}
  >
    <div className="dl-split">
      <div className="dl-panel">
        <div className="dl-panel-head">
          <span className="dl-panel-num">01</span>
          <span className="dl-panel-title">{en ? 'Underparameterized · Low-dim' : '低维 · 欠参数化空间'}</span>
        </div>
        <div className="dl-panel-stage">
          <svg viewBox="0 0 280 156" className="dl-svg" role="img" aria-label={en ? 'Isolated optimum surrounded by local traps in low-dimensional parameter space' : '低维欠参数化空间中孤立的好解与局部陷阱'}>
            <defs>
              <marker id="dl-op-muted" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--color-text-tertiary)"/>
              </marker>
            </defs>

            <g fill="none" stroke="var(--color-border-strong)" strokeOpacity="0.45" strokeWidth="1">
              <circle cx="68" cy="48" r="26"/>
              <circle cx="68" cy="48" r="14"/>
              <circle cx="222" cy="112" r="24"/>
              <circle cx="222" cy="112" r="12"/>
            </g>

            <g fill="none">
              <circle cx="146" cy="82" r="22" stroke="rgb(var(--color-art-line) / 0.25)" strokeWidth="1"/>
              <circle cx="146" cy="82" r="11" stroke="rgb(var(--color-art-line) / 0.56)" strokeWidth="1.2"/>
              <circle cx="146" cy="82" r="4" fill="var(--color-accent)"/>
            </g>

            <path d="M 24 22 Q 42 28 60 42" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="1.4" strokeDasharray="3 3" markerEnd="url(#dl-op-muted)"/>
            <circle cx="24" cy="22" r="3" fill="var(--color-bg)" stroke="var(--color-text-tertiary)" strokeWidth="1.4"/>
            <path d="M 260 136 Q 244 128 230 118" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="1.4" strokeDasharray="3 3" markerEnd="url(#dl-op-muted)"/>
            <circle cx="260" cy="136" r="3" fill="var(--color-bg)" stroke="var(--color-text-tertiary)" strokeWidth="1.4"/>

            <line x1="154" y1="74" x2="178" y2="50" stroke="rgb(var(--color-art-line) / 0.65)" strokeWidth="0.9"/>
            <text x="182" y="48" className="dl-mono-accent">{en ? 'Isolated θ*' : '孤立好解 θ*'}</text>
            <text x="40" y="92" className="dl-tiny-label">{en ? 'Local trap' : '局部陷阱'}</text>
          </svg>
        </div>
        <p className="dl-panel-note">
          {en ? 'A narrow, isolated target leaves almost no margin for initialization.' : '好解极窄且孤立，路径容错空间极小'}
        </p>
      </div>

      <div className="dl-panel">
        <div className="dl-panel-head">
          <span className="dl-panel-num is-accent">02</span>
          <span className="dl-panel-title is-accent">{en ? 'Overparameterized · High-dim' : '过参数化 · 高维空间'}</span>
        </div>
        <div className="dl-panel-stage">
          <svg viewBox="0 0 280 156" className="dl-svg" role="img" aria-label={en ? 'Wide connected low-loss manifold reached from multiple initializations' : '过参数化高维空间中连通的低损解流形'}>
            <defs>
              <marker id="dl-op-accent" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--color-accent)"/>
              </marker>
            </defs>

            <path
              d="M 26 130 C 72 118, 94 70, 140 76 C 184 82, 212 42, 256 30"
              fill="none"
              stroke="rgb(var(--color-art-line) / 0.14)"
              strokeWidth="34"
              strokeLinecap="round"
            />
            <path
              d="M 26 130 C 72 118, 94 70, 140 76 C 184 82, 212 42, 256 30"
              fill="none"
              stroke="rgb(var(--color-art-line) / 0.28)"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path
              d="M 26 130 C 72 118, 94 70, 140 76 C 184 82, 212 42, 256 30"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />

            <g fill="none" stroke="var(--color-accent)" strokeWidth="1.5">
              <path d="M 30 28 Q 56 48 84 84" markerEnd="url(#dl-op-accent)"/>
              <path d="M 142 140 Q 150 116 146 86" markerEnd="url(#dl-op-accent)"/>
              <path d="M 252 124 Q 234 90 216 56" markerEnd="url(#dl-op-accent)"/>
            </g>

            <circle cx="30" cy="28" r="3.4" fill="var(--color-bg)" stroke="var(--color-text-secondary)" strokeWidth="1.5"/>
            <circle cx="142" cy="140" r="3.4" fill="var(--color-bg)" stroke="var(--color-text-secondary)" strokeWidth="1.5"/>
            <circle cx="252" cy="124" r="3.4" fill="var(--color-bg)" stroke="var(--color-text-secondary)" strokeWidth="1.5"/>

            <circle cx="88" cy="90" r="4" fill="var(--color-accent)"/>
            <circle cx="146" cy="77" r="4" fill="var(--color-accent)"/>
            <circle cx="212" cy="48" r="4" fill="var(--color-accent)"/>

            <text x="40" y="27" className="dl-mono-muted">θ<tspan dy="3" fontSize="9">0</tspan></text>
            <text x="152" y="142" className="dl-mono-muted">θ<tspan dy="3" fontSize="9">0</tspan><tspan dy="-3">'</tspan></text>
            <text x="144" y="34" textAnchor="middle" className="dl-tiny-label is-accent">
              {en ? 'Connected low-loss region' : '连通低损解区域'}
            </text>
          </svg>
        </div>
        <p className="dl-panel-note">
          {en ? 'Solutions connect into a wide manifold reachable from many starting points.' : '大量参数使好解连成一片，不同起点皆可抵达'}
        </p>
      </div>
    </div>
  </FigureFrame>;
}

// Smooth 2D saddle potential: L(x, y) = 0.22x² - 0.16y² + 0.055y⁴ + 0.03x⁴ - 0.06xy²
const X_MIN = -1.95, X_MAX = 1.65, Y_MIN = -1.55, Y_MAX = 1.55;
const lossAt = (x, y) => 0.22 * x * x - 0.16 * y * y + 0.055 * y ** 4 + 0.03 * x ** 4 - 0.06 * x * y * y;
const gradAt = (x, y) => [
  0.44 * x + 0.12 * x ** 3 - 0.06 * y * y,
  -0.32 * y + 0.22 * y ** 3 - 0.12 * x * y,
];

function precomputeTrajectories() {
  const steps = 215, lr = 0.132;
  const gd = [[-1.68, 0]];
  const sgd = [[-1.68, 0]];
  const noises = [[0, 0]];

  let seed = 4219;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const randn = () => Math.sqrt(-2 * Math.log(Math.max(1e-6, rand()))) * Math.cos(2 * Math.PI * rand());

  let gx = -1.68, gy = 0;
  let sx = -1.68, sy = 0;
  for (let i = 1; i <= steps; i++) {
    const [dgx, dgy] = gradAt(gx, gy);
    gx -= lr * dgx;
    gy -= lr * dgy;
    gd.push([gx, gy]);

    const [dsx, dsy] = gradAt(sx, sy);
    const ridgeRamp = i < 26 ? 0.32 : 1;
    let nx = randn() * 0.068 * ridgeRamp;
    let ny = randn() * 0.068 * ridgeRamp;
    if (i >= 34 && i <= 54 && sy < 0.22) ny -= 0.075;
    const damp = i > 145 ? Math.max(0.22, 1 - (i - 145) / 55) : 1;
    nx *= damp; ny *= damp;
    sx = Math.max(X_MIN + 0.1, Math.min(X_MAX - 0.1, sx - lr * (dsx + nx)));
    sy = Math.max(Y_MIN + 0.1, Math.min(Y_MAX - 0.1, sy - lr * (dsy + ny)));
    sgd.push([sx, sy]);
    noises.push([dsx + nx, dsy + ny]);
  }
  const basinY = sgd[sgd.length - 1][1] >= 0 ? 1.25 : -1.25;
  return {gd, sgd, noises, steps, basinY};
}

const TRAJ = precomputeTrajectories();

function buildContourSegments(levels) {
  const nx = 76, ny = 42;
  const vals = Array.from({length: ny + 1}, (_, j) => {
    const y = Y_MIN + (j / ny) * (Y_MAX - Y_MIN);
    return Array.from({length: nx + 1}, (_, i) => {
      const x = X_MIN + (i / nx) * (X_MAX - X_MIN);
      return lossAt(x, y);
    });
  });
  const dx = (X_MAX - X_MIN) / nx, dy = (Y_MAX - Y_MIN) / ny;
  const lerp = (a, b, va, vb, lv) => a + ((lv - va) / (vb - va || 1e-9)) * (b - a);

  return levels.map(lv => {
    const segs = [];
    for (let j = 0; j < ny; j++) {
      const y0 = Y_MIN + j * dy, y1 = y0 + dy;
      for (let i = 0; i < nx; i++) {
        const x0 = X_MIN + i * dx, x1 = x0 + dx;
        const v0 = vals[j][i], v1 = vals[j][i + 1], v2 = vals[j + 1][i + 1], v3 = vals[j + 1][i];
        const pts = [];
        if ((v0 < lv) !== (v1 < lv)) pts.push([lerp(x0, x1, v0, v1, lv), y0]);
        if ((v1 < lv) !== (v2 < lv)) pts.push([x1, lerp(y0, y1, v1, v2, lv)]);
        if ((v2 < lv) !== (v3 < lv)) pts.push([lerp(x1, x0, v2, v3, lv), y1]);
        if ((v3 < lv) !== (v0 < lv)) pts.push([x0, lerp(y1, y0, v3, v0, lv)]);
        if (pts.length === 2) segs.push([pts[0], pts[1]]);
        else if (pts.length === 4) { segs.push([pts[0], pts[1]]); segs.push([pts[2], pts[3]]); }
      }
    }
    return {lv, segs};
  });
}

const CONTOUR_LEVELS = [-0.11, -0.075, -0.04, -0.012, 0, 0.04, 0.12, 0.24, 0.42, 0.66, 0.96];
const CONTOURS = buildContourSegments(CONTOUR_LEVELS);

// 图 3（动态交互演示）：Mini-batch SGD 借助梯度波动逃离鞍点与平坦区
export function SgdSaddleFigure() {
  const lang = useLang();
  const en = lang === 'en';
  const canvasRef = useRef(null);
  const apiRef = useRef(null);
  const langRef = useRef(lang);
  langRef.current = lang;

  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [playing, setPlaying] = useState(!reduced);
  const [phase, setPhase] = useState(reduced ? 2 : 0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d');

    let width = 0, height = 0, dpr = 1, raf = 0, visible = false;
    let progress = reduced ? 1 : 0;
    let hold = 0;
    let running = !reduced;
    let last = performance.now();
    let lastPhase = reduced ? 2 : 0;
    let palette = {};

    const readTheme = () => {
      const style = getComputedStyle(document.documentElement);
      const art = style.getPropertyValue('--color-art-line').trim() || '217 169 95';
      const light = style.colorScheme === 'light' || style.getPropertyValue('color-scheme').includes('light');
      palette = {
        art,
        light,
        bg: style.getPropertyValue('--color-bg').trim() || '#141413',
        border: style.getPropertyValue('--color-border').trim() || '#30302e',
        textPrimary: style.getPropertyValue('--color-text-primary').trim() || '#faf9f5',
        textSecondary: style.getPropertyValue('--color-text-secondary').trim() || '#c2c0b6',
        textTertiary: style.getPropertyValue('--color-text-tertiary').trim() || '#9c9a92',
        accent: style.getPropertyValue('--color-accent').trim() || '#d9a95f',
        sans: style.getPropertyValue('--font-sans').trim() || '"Instrument Sans Variable", "m0 Sans", sans-serif',
      };
    };

    const toPx = (x, y) => [
      ((x - X_MIN) / (X_MAX - X_MIN)) * width,
      ((y - Y_MIN) / (Y_MAX - Y_MIN)) * height,
    ];

    const renderBackground = () => {
      const isEn = langRef.current === 'en';
      bgCanvas.width = Math.max(1, Math.round(width * dpr));
      bgCanvas.height = Math.max(1, Math.round(height * dpr));
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.clearRect(0, 0, width, height);

      for (const by of [1.25, -1.25]) {
        const [bx, py] = toPx(0.22, by);
        const r = Math.min(width, height) * 0.34;
        const grad = bgCtx.createRadialGradient(bx, py, 2, bx, py, r);
        grad.addColorStop(0, `rgb(${palette.art} / ${palette.light ? 0.16 : 0.18})`);
        grad.addColorStop(0.6, `rgb(${palette.art} / ${palette.light ? 0.05 : 0.06})`);
        grad.addColorStop(1, `rgb(${palette.art} / 0)`);
        bgCtx.fillStyle = grad;
        bgCtx.fillRect(0, 0, width, height);
      }

      const [rx0, ry0] = toPx(X_MIN, 0);
      const [rx1] = toPx(X_MAX, 0);
      bgCtx.strokeStyle = palette.border;
      bgCtx.lineWidth = 1;
      bgCtx.setLineDash([2, 6]);
      bgCtx.beginPath();
      bgCtx.moveTo(rx0, ry0);
      bgCtx.lineTo(rx1, ry0);
      bgCtx.stroke();
      bgCtx.setLineDash([]);

      for (const {lv, segs} of CONTOURS) {
        const isSaddle = lv === 0;
        const isBasin = lv < 0;
        bgCtx.beginPath();
        for (const [p0, p1] of segs) {
          const [x0, y0] = toPx(p0[0], p0[1]);
          const [x1, y1] = toPx(p1[0], p1[1]);
          bgCtx.moveTo(x0, y0);
          bgCtx.lineTo(x1, y1);
        }
        if (isSaddle) {
          bgCtx.strokeStyle = `rgb(${palette.art} / ${palette.light ? 0.42 : 0.38})`;
          bgCtx.lineWidth = 1.1;
          bgCtx.setLineDash([4, 5]);
        } else if (isBasin) {
          bgCtx.strokeStyle = `rgb(${palette.art} / ${palette.light ? 0.34 : 0.30})`;
          bgCtx.lineWidth = 1;
          bgCtx.setLineDash([]);
        } else {
          bgCtx.strokeStyle = palette.light ? 'rgb(20 20 19 / 0.12)' : 'rgb(255 255 255 / 0.11)';
          bgCtx.lineWidth = 0.9;
          bgCtx.setLineDash([]);
        }
        bgCtx.stroke();
      }
      bgCtx.setLineDash([]);

      const [sx, sy] = toPx(0, 0);
      bgCtx.strokeStyle = `rgb(${palette.art} / 0.55)`;
      bgCtx.lineWidth = 1;
      bgCtx.beginPath();
      bgCtx.moveTo(sx - 7, sy); bgCtx.lineTo(sx + 7, sy);
      bgCtx.moveTo(sx, sy - 7); bgCtx.lineTo(sx, sy + 7);
      bgCtx.stroke();

      const compact = width < 460;
      const fontSize = compact ? 10.5 : 12;
      bgCtx.font = `500 ${fontSize}px ${palette.sans}`;
      bgCtx.fillStyle = palette.textTertiary;
      bgCtx.textAlign = 'left';
      bgCtx.fillText(isEn ? 'Saddle / Plateau (∇L ≈ 0)' : '鞍点 / 平坦区 (∇L ≈ 0)', sx + 10, sy - 10);

      const [bx, by] = toPx(0.22, TRAJ.basinY);
      bgCtx.fillStyle = palette.accent;
      bgCtx.textAlign = 'left';
      bgCtx.fillText(isEn ? 'Low-loss basin' : '低损区域', bx + 12, by + 4);
      bgCtx.beginPath();
      bgCtx.arc(bx, by, 3, 0, Math.PI * 2);
      bgCtx.fill();

      const [stx, sty] = toPx(-1.68, 0);
      bgCtx.fillStyle = palette.textSecondary;
      bgCtx.textAlign = 'left';
      bgCtx.fillText(isEn ? 'Shared start θ0' : '相同起点 θ0', stx - 4, sty - 14);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      renderBackground();
    };

    const interp = (arr, tIndex) => {
      const clamped = Math.max(0, Math.min(arr.length - 1, tIndex));
      const i0 = Math.floor(clamped);
      const i1 = Math.min(arr.length - 1, i0 + 1);
      const f = clamped - i0;
      return [
        arr[i0][0] + (arr[i1][0] - arr[i0][0]) * f,
        arr[i0][1] + (arr[i1][1] - arr[i0][1]) * f,
      ];
    };

    const draw = now => {
      const isEn = langRef.current === 'en';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(bgCanvas, 0, 0, width, height);

      const maxIdx = progress * TRAJ.steps;
      const whole = Math.floor(maxIdx);

      const [xStart, yStart] = toPx(TRAJ.gd[0][0], TRAJ.gd[0][1]);
      ctx.beginPath();
      ctx.arc(xStart, yStart, 4, 0, Math.PI * 2);
      ctx.fillStyle = palette.bg;
      ctx.fill();
      ctx.strokeStyle = palette.textSecondary;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const gdHead = interp(TRAJ.gd, maxIdx);
      ctx.beginPath();
      for (let i = 0; i <= whole; i++) {
        const [px, py] = toPx(TRAJ.gd[i][0], TRAJ.gd[i][1]);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      const [gx, gy] = toPx(gdHead[0], gdHead[1]);
      ctx.lineTo(gx, gy);
      ctx.strokeStyle = palette.textTertiary;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      if (progress > 0.36) {
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.005);
        ctx.beginPath();
        ctx.arc(gx, gy, 7 + pulse * 4, 0, Math.PI * 2);
        ctx.strokeStyle = palette.light ? 'rgb(77 76 72 / 0.35)' : 'rgb(194 192 182 / 0.32)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(gx, gy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = palette.bg;
      ctx.fill();
      ctx.strokeStyle = palette.textSecondary;
      ctx.lineWidth = 2;
      ctx.stroke();

      const sgdHead = interp(TRAJ.sgd, maxIdx);
      ctx.beginPath();
      for (let i = 0; i <= whole; i++) {
        const [px, py] = toPx(TRAJ.sgd[i][0], TRAJ.sgd[i][1]);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      const [sx, sy] = toPx(sgdHead[0], sgdHead[1]);
      ctx.lineTo(sx, sy);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      if (progress > 0.02 && progress < 0.96) {
        const [ngX, ngY] = interp(TRAJ.noises, maxIdx);
        const scale = 34;
        const vx = -ngX * scale, vy = -ngY * scale;
        const len = Math.hypot(vx, vy);
        const clamp = len > 28 ? 28 / len : 1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + vx * clamp, sy + vy * clamp);
        ctx.strokeStyle = `rgb(${palette.art} / 0.62)`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(sx, sy, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${palette.art} / 0.22)`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = palette.accent;
      ctx.fill();

      if (progress > 0.52) {
        const alpha = Math.min(1, (progress - 0.52) / 0.18);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `500 ${width < 460 ? 10.5 : 11.5}px ${palette.sans}`;
        ctx.fillStyle = palette.textSecondary;
        ctx.textAlign = 'right';
        ctx.fillText(isEn ? 'GD stalls' : 'GD 停滞', gx - 10, gy - 12);
        ctx.restore();
      }
    };

    const syncPhase = () => {
      const next = progress < 0.30 ? 0 : progress < 0.56 ? 1 : 2;
      if (next !== lastPhase) { lastPhase = next; setPhase(next); }
    };

    const tick = now => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.max(0, Math.min(now - last, 64));
      last = now;
      if (running) {
        if (progress < 1) {
          progress = Math.max(0, Math.min(1, progress + dt / 7400));
          hold = 0;
        } else {
          hold += dt;
          if (hold > 2400) { progress = 0; hold = 0; }
        }
        syncPhase();
      }
      draw(now);
      if (running) raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!raf && visible && running) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) { draw(performance.now()); startLoop(); }
    });
    io.observe(canvas);

    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(canvas);

    const stopTheme = onThemeChange(() => { readTheme(); renderBackground(); draw(performance.now()); });

    readTheme();
    resize();
    draw(performance.now());

    apiRef.current = {
      redraw() { renderBackground(); draw(performance.now()); },
      toggle() {
        running = !running;
        setPlaying(running);
        if (running) {
          if (progress >= 1) { progress = 0; hold = 0; syncPhase(); }
          startLoop();
        }
      },
      replay() {
        progress = 0;
        hold = 0;
        running = true;
        setPlaying(true);
        syncPhase();
        draw(performance.now());
        startLoop();
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      stopTheme();
    };
  }, [reduced]);

  useEffect(() => {
    apiRef.current?.redraw();
  }, [lang]);

  const phaseLabels = en
    ? ['Approaching saddle', 'Perturbation breaks stall', 'Escaped into low-loss basin']
    : ['沿脊线逼近鞍点', '平坦区微扰打破停滞', '离开鞍点，落入低损区域'];

  return <FigureFrame
    badge={en ? 'Fig. 3 · Interactive' : '图 3 · 动态演示'}
    caption={en
      ? 'From the same starting point, deterministic Full-batch GD stalls where the gradient vanishes at the saddle, while Mini-batch SGD uses batch-to-batch fluctuations to slip off the ridge and descend into the low-loss basin.'
      : '相同起点出发：Full-batch GD 在梯度趋零的鞍点附近几乎停滞，而 Mini-batch SGD 的小批量梯度波动提供了轻微扰动，帮助参数离开鞍点并继续下降。'}
    animated
    footer={
      <div className="dl-fig-bar">
        <div className="dl-fig-legend">
          <span className="dl-legend-item"><i className="dl-swatch is-gd" aria-hidden="true"/>Full-batch GD</span>
          <span className="dl-legend-item"><i className="dl-swatch is-sgd" aria-hidden="true"/>Mini-batch SGD</span>
        </div>
        <span className="dl-fig-phase" aria-live="polite">{phaseLabels[phase]}</span>
        <div className="dl-fig-controls">
          <button type="button" className="dl-fig-btn" onClick={() => apiRef.current?.replay()} aria-label={en ? 'Replay animation' : '重新播放演示'} title={en ? 'Replay' : '重播'}>
            <ArrowCounterClockwise size={16} aria-hidden="true"/>
          </button>
          <button type="button" className="dl-fig-btn" onClick={() => apiRef.current?.toggle()} aria-label={playing ? (en ? 'Pause animation' : '暂停演示') : (en ? 'Play animation' : '播放演示')} title={playing ? (en ? 'Pause' : '暂停') : (en ? 'Play' : '播放')}>
            {playing ? <Pause size={16} aria-hidden="true"/> : <Play size={16} aria-hidden="true"/>}
          </button>
        </div>
      </div>
    }
  >
    <canvas ref={canvasRef} className="dl-sgd-canvas" role="img" aria-label={en ? 'Animated comparison of Full-batch GD stalling at a saddle point versus Mini-batch SGD escaping into a low-loss basin' : '动画对比 Full-batch GD 停滞在鞍点与 Mini-batch SGD 借助随机微扰离开鞍点'}/>
  </FigureFrame>;
}

// 图 4（静态）：真实数据分布在高维输入空间中的低维结构流形上
export function DataManifoldFigure() {
  const lang = useLang();
  const en = lang === 'en';

  const cards = en
    ? [
        {title: 'Vast ambient space', desc: 'Raw pixel or token combinations explode exponentially, yet almost all of it is noise.'},
        {title: 'Low-dim data manifold', desc: 'Real samples carry strong structure and concentrate along a tiny curved subset.', accent: true},
        {title: 'Lower effective complexity', desc: 'The network only needs to capture structure on the manifold, not the entire space.'},
      ]
    : [
        {title: '高维空白空间', desc: '像素或符号组合极多，绝大部分区域是无意义噪声'},
        {title: '真实数据低维流形', desc: '自然数据具有强相关性，集中在极小的结构子集上', accent: true},
        {title: '降低拟合复杂度', desc: '模型只需捕获流形结构，不必拟合整个输入空间'},
      ];

  return <FigureFrame
    badge={en ? 'Fig. 4 · Static' : '图 4 · 静态示意'}
    caption={en
      ? 'Real-world data does not fill the entire high-dimensional input space; it concentrates near a low-dimensional structured manifold that models can learn.'
      : '真实数据并非铺满整个高维输入空间，而是集中在其中的低维结构流形附近，因此模型只需学到这些结构规律。'}
  >
    <div className="dl-manifold-grid">
      <div className="dl-panel">
        <div className="dl-panel-head">
          <span className="dl-panel-num is-accent">R<sup>D</sup></span>
          <span className="dl-panel-title">{en ? 'Ambient Input Space' : '高维输入空间'}</span>
        </div>
        <div className="dl-panel-stage">
          <svg viewBox="0 0 330 192" className="dl-svg" role="img" aria-label={en ? 'Isometric cube showing a curved low-dimensional data manifold embedded inside a high-dimensional ambient space' : '高维输入空间中嵌入着低维弯曲数据流形的立体结构示意图'}>
            <defs>
              <linearGradient id="dl-manifold-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgb(var(--color-art-line) / 0.30)"/>
                <stop offset="52%" stopColor="rgb(var(--color-art-line) / 0.14)"/>
                <stop offset="100%" stopColor="rgb(var(--color-art-line) / 0.28)"/>
              </linearGradient>
            </defs>

            <g stroke="var(--color-border-strong)" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 4" fill="none">
              <line x1="94" y1="12" x2="94" y2="138"/>
              <line x1="94" y1="138" x2="20" y2="182"/>
              <line x1="94" y1="138" x2="314" y2="138"/>
            </g>

            <polygon points="20,56 94,12 314,12 314,138 240,182 20,182" fill="var(--color-bg)" fillOpacity="0.42"/>

            <g fill="none" stroke="var(--color-text-tertiary)" strokeOpacity="0.48" strokeWidth="1">
              <circle cx="50" cy="72" r="2.2"/>
              <circle cx="118" cy="36" r="2.2"/>
              <circle cx="260" cy="34" r="2.2"/>
              <circle cx="290" cy="88" r="2.2"/>
              <circle cx="222" cy="160" r="2.2"/>
              <circle cx="72" cy="162" r="2.2"/>
              <circle cx="178" cy="30" r="2.2"/>
              <circle cx="274" cy="126" r="2.2"/>
            </g>

            <path
              d="M 44 142 C 88 84, 144 124, 190 82 C 220 54, 252 52, 280 64 L 254 104 C 224 94, 194 98, 164 124 C 120 162, 74 132, 34 164 Z"
              fill="url(#dl-manifold-fill)"
              stroke="var(--color-accent)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            <g fill="none" stroke="rgb(var(--color-art-line) / 0.56)" strokeWidth="0.9">
              <path d="M 39 153 C 81 108, 132 143, 177 103 C 208 76, 238 73, 267 84"/>
              <path d="M 84 114 L 72 144"/>
              <path d="M 130 108 L 120 142"/>
              <path d="M 178 91 L 166 122"/>
              <path d="M 226 64 L 213 98"/>
            </g>

            <g fill="var(--color-accent)">
              <circle cx="62" cy="136" r="3.3"/>
              <circle cx="94" cy="120" r="3.3"/>
              <circle cx="124" cy="128" r="3.3"/>
              <circle cx="158" cy="112" r="3.3"/>
              <circle cx="192" cy="92" r="3.3"/>
              <circle cx="230" cy="78" r="3.3"/>
              <circle cx="256" cy="82" r="3.3"/>
            </g>

            <g stroke="var(--color-border-strong)" strokeWidth="1.1" fill="none">
              <polygon points="20,56 240,56 240,182 20,182"/>
              <line x1="20" y1="56" x2="94" y2="12"/>
              <line x1="240" y1="56" x2="314" y2="12"/>
              <line x1="240" y1="182" x2="314" y2="138"/>
              <line x1="94" y1="12" x2="314" y2="12"/>
              <line x1="314" y1="12" x2="314" y2="138"/>
            </g>
          </svg>
        </div>
        <p className="dl-panel-note">
          {en ? 'Low-dimensional data manifold M (d ≪ D)' : '低维数据流形 M（d ≪ D）'}
        </p>
      </div>

      <div className="dl-manifold-cards">
        {cards.map((card, index) => (
          <div key={card.title} className={`dl-mini-card ${card.accent ? 'is-accent' : ''}`}>
            <div className="dl-mini-card-head">
              <span className="dl-mini-card-idx">{String(index + 1).padStart(2, '0')}</span>
              <strong>{card.title}</strong>
            </div>
            <p>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </FigureFrame>;
}
