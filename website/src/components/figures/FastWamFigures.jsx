import {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowCounterClockwise, Pause, Play} from '@phosphor-icons/react';
import {useLang} from '../../lib/i18n';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

function useInView(ref, threshold = 0.15) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== 'function') { setVisible(true); return; }
    const io = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) setVisible(true);
    }, {threshold});
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return visible;
}

function AnimatedNumber({value, decimals = 2, prefix = '', suffix = '', active = true, duration = 720}) {
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);
  const prevRef = useRef(reduced ? value : 0);

  useEffect(() => {
    if (reduced || !active) {
      prevRef.current = value;
      setDisplay(value);
      return;
    }
    const from = prevRef.current;
    const to = value;
    if (Math.abs(to - from) < 1e-6) { setDisplay(to); return; }
    let raf = 0;
    const start = performance.now();
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const step = now => {
      const p = Math.min(1, (now - start) / duration);
      const cur = from + (to - from) * easeOut(p);
      setDisplay(cur);
      if (p < 1) raf = requestAnimationFrame(step);
      else prevRef.current = to;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, active, reduced, duration]);

  return <span>{prefix}{display.toFixed(decimals)}{suffix}</span>;
}

function FigureFrame({badge, caption, animated = false, children, footer = null}) {
  return <figure className={`dl-fig fw-fig ${animated ? 'is-animated' : ''}`}>
    <div className="fw-fig-body">{children}</div>
    {footer}
    <figcaption className="dl-fig-caption">
      <span className={`dl-fig-tag ${animated ? 'is-kinetic' : ''}`}>{badge}</span>
      <span>{caption}</span>
    </figcaption>
  </figure>;
}

// ============================================================================
// Figure 1: Dynamic Optimization Pipeline & Bottleneck Shift Dashboard
// ============================================================================
const OPT_STAGES = [
  {
    id: 'eager-full',
    shortZh: '基线 Eager',
    shortEn: 'Eager FULL',
    tagZh: '关 compile · 10 步全开 CA',
    tagEn: 'Compile OFF · 10-step full CA',
    wallMs: 480.84,
    denoiseMs: 391.65,
    textMs: 26.17,
    prefillMs: 39.90,
    vaeOtherMs: 23.12,
    steps: 10,
    caCalls: 300,
    idSuccess: '23/24',
    plusSuccess: '27/56',
    noteZh: '未编译状态下，300 次动作块迭代（含 300 次直接 CA）占端到端延迟 81.5%，单块接近 0.5 秒。',
    noteEn: 'In Eager mode, the 300 action-block calls (300 direct CAs) consume 81.5% of latency (~481 ms per chunk).',
  },
  {
    id: 'compile-full',
    shortZh: '+ Compile',
    shortEn: '+ Compile',
    tagZh: '开 compile · 10 步全开 CA',
    tagEn: 'Compile ON · 10-step full CA',
    wallMs: 111.01,
    denoiseMs: 46.14,
    textMs: 26.55,
    prefillMs: 16.38,
    vaeOtherMs: 21.94,
    steps: 10,
    caCalls: 300,
    idSuccess: '24/24',
    plusSuccess: '29/56',
    noteZh: '仅开启 torch.compile 即带来 4.33× 端到端提速（去噪内核 8.49×），全量 2,000 回合基线 96.65%。',
    noteEn: 'Enabling torch.compile alone yields 4.33× end-to-end speedup (8.49× on denoising); 96.65% on 2,000 LIBERO episodes.',
  },
  {
    id: 'compile-en',
    shortZh: '+ 前7关后3开',
    shortEn: '+ E_N (7 OFF / 3 ON)',
    tagZh: '开 compile · 10 步末 3 步开 CA',
    tagEn: 'Compile ON · CA on steps 8–10 only',
    wallMs: 98.11,
    denoiseMs: 32.92,
    textMs: 26.55,
    prefillMs: 16.38,
    vaeOtherMs: 22.26,
    steps: 10,
    caCalls: 90,
    idSuccess: '24/24 · 全量 97.05%',
    idSuccessEn: '24/24 · Full 97.05%',
    plusSuccess: '27/56',
    noteZh: '跳过前 7 步动作直连 CA（CA 减 70%），全量 2,000 回合成功率 97.05%（+0.40 pp），去噪耗时降 28.7%。',
    noteEn: 'Bypassing direct CA on steps 1–7 cuts CA calls by 70%, lowers denoising by 28.7%, and hits 97.05% across 2,000 episodes.',
  },
  {
    id: 'compile-e4',
    shortZh: '+ 合并 4 步 E4',
    shortEn: '+ 4-Step E4',
    tagZh: '开 compile · 4 步（首步关 CA）',
    tagEn: 'Compile ON · 4-step merged (step 1 CA OFF)',
    wallMs: 81.47,
    denoiseMs: 16.54,
    textMs: 26.55,
    prefillMs: 16.38,
    vaeOtherMs: 22.00,
    steps: 4,
    caCalls: 90,
    idSuccess: '23/24',
    plusSuccess: '28/56',
    noteZh: '将原前 7 步（31.8% 跨度）合为 1 大步并关首步 CA，去噪降至 16.54 ms（−64.2%）；同网格全开 F4 在 Plus 达 30/56。',
    noteEn: 'Merges steps 1–7 (31.8% span) into one step with step-1 CA off, cutting denoising to 16.54 ms (−64.2%); F4 hits 30/56 on Plus.',
  },
  {
    id: 'compile-f2',
    shortZh: '+ 2 步 F2',
    shortEn: '+ 2-Step F2',
    tagZh: '开 compile · 2 步原生全开 CA',
    tagEn: 'Compile ON · 2-step native full CA',
    wallMs: 74.71,
    denoiseMs: 9.21,
    textMs: 26.55,
    prefillMs: 16.38,
    vaeOtherMs: 22.57,
    steps: 2,
    caCalls: 60,
    idSuccess: '24/24',
    plusSuccess: '28/56',
    noteZh: '两步去噪（σ: 1 → 5/6 → 0）将去噪压缩至 9.21 ms（−80.0%），标准 ID 保持 24/24，Plus 28/56。',
    noteEn: '2-step denoising (σ: 1 → 5/6 → 0) cuts denoising to 9.21 ms (−80.0%) while keeping 24/24 on ID and 28/56 on Plus.',
  },
  {
    id: 'compile-f1',
    shortZh: '+ 1 步去噪 F1',
    shortEn: '+ 1-Step F1',
    tagZh: '开 compile · 1 步单次速度预测',
    tagEn: 'Compile ON · 1-step single velocity eval',
    wallMs: 71.19,
    denoiseMs: 4.59,
    textMs: 26.55,
    prefillMs: 16.38,
    vaeOtherMs: 23.67,
    steps: 1,
    caCalls: 30,
    idSuccess: '23/24 (关编译 24/24)',
    idSuccessEn: '23/24 (Eager 24/24)',
    plusSuccess: '28/56',
    noteZh: '一步直出把动作去噪压到 4.59 ms（仅占总耗时 6.4%，−90.1%），端到端 14.0 Hz；主瓶颈彻底转移至前端 T5 与视觉预填充（~66.6 ms）。',
    noteEn: '1-step denoising drops action denoising to 4.59 ms (only 6.4% of total, −90.1%) at 14.0 chunks/s; upstream T5 & video prefill (~66.6 ms) now dominate.',
  },
];

export function FastWamHeroMetricsFigure() {
  const lang = useLang();
  const en = lang === 'en';
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef(null);
  const inView = useInView(rootRef, 0.12);
  const [stageIdx, setStageIdx] = useState(5);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!inView || reduced) return;
    setStageIdx(0);
    setAutoPlay(true);
  }, [inView, reduced]);

  useEffect(() => {
    if (!autoPlay || reduced) return;
    const id = setInterval(() => {
      setStageIdx(cur => (cur + 1) % OPT_STAGES.length);
    }, 2800);
    return () => clearInterval(id);
  }, [autoPlay, reduced]);

  const stage = OPT_STAGES[stageIdx];
  const baseWall = OPT_STAGES[0].wallMs;
  const compWall = OPT_STAGES[1].wallMs;
  const maxBar = baseWall;
  const speedupTotal = baseWall / stage.wallMs;
  const speedupVsComp = compWall / stage.wallMs;
  const hz = 1000 / stage.wallMs;
  const denoisePct = (stage.denoiseMs / stage.wallMs) * 100;
  const fixedMs = stage.wallMs - stage.denoiseMs;

  const kpis = [
    {
      label: en ? 'Cumulative Speedup' : '累计端到端提速',
      val: 6.75,
      decimals: 2,
      suffix: '×',
      sub: en ? '480.8 → 71.2 ms (Plus replay · ID 6.81×)' : '480.8 → 71.2 ms（Plus 口径 · ID 6.81×）',
      accent: true,
    },
    {
      label: en ? 'Full LIBERO · E_N' : '全量 2,000 回合 · E_N',
      val: 97.05,
      decimals: 2,
      suffix: '%',
      sub: en ? '1,941 / 2,000 (+0.40 pp vs FULL, −28.4% denoise)' : '1,941 / 2,000（比 FULL +0.40 pp，去噪 −28.4%）',
      success: true,
    },
    {
      label: en ? '1-Step Denoising (F1)' : '一步去噪内核 · F1',
      val: 4.59,
      decimals: 2,
      suffix: ' ms',
      sub: en ? '−90.1% vs 46.14 ms · Plus 28/56 (vs 29/56)' : '相对 46.14 ms 降 90.1% · Plus 28/56',
      accent: true,
    },
    {
      label: en ? 'Late-CA Gain (s=1)' : '等跨度末三步优势',
      val: 32.14,
      decimals: 2,
      prefix: '+',
      suffix: ' pp',
      sub: en ? 'Equal-span Plus compiled: 29/56 vs 11/56' : 'shift=1 Plus 开编译：29/56 对 11/56',
      success: true,
    },
  ];

  return <FigureFrame
    badge={en ? 'Fig. 1 · Live Telemetry' : '图 1 · 动态优化面板'}
    caption={en
      ? 'Interactive optimization progression on RTX 5090 (R7 Plus fixed replay, 56 first observations × 3 repeats; stage non-denoising breakdown calibrated to R1 instrumented profiling). Switching stages shows how torch.compile and step compression crush denoising from 391.7 ms to 4.59 ms until the ~66 ms upstream floor (T5 + Video Prefill + VAE) dominates.'
      : 'RTX 5090 动态优化演进（基于 R7 Plus 固定回放 56 首观测 × 3 遍；非去噪子项参考 R1 分段插桩）。切换或自动播放各优化阶段，可直观看到动作去噪如何从 391.65 ms 压缩至 4.59 ms，并将端到端瓶颈移交给约 65–67 ms 的前端编码与视觉预填充链路。'}
    animated
    footer={
      <div className="dl-fig-bar">
        <div className="dl-fig-legend">
          <span className="dl-legend-item"><i className="fw-dot is-accent" aria-hidden="true"/>{en ? 'Action Denoising' : '动作去噪'}</span>
          <span className="dl-legend-item"><i className="fw-dot is-text" aria-hidden="true"/>{en ? 'T5 Text' : '在线 T5'}</span>
          <span className="dl-legend-item"><i className="fw-dot is-prefill" aria-hidden="true"/>{en ? 'Video Prefill' : '视觉预填充'}</span>
          <span className="dl-legend-item"><i className="fw-dot is-other" aria-hidden="true"/>{en ? 'VAE & Other' : 'VAE 与其他'}</span>
        </div>
        <div className="dl-fig-controls">
          <button
            type="button"
            className="dl-fig-btn"
            onClick={() => { setStageIdx(0); setAutoPlay(true); }}
            aria-label={en ? 'Replay optimization sequence' : '从基线重新演示优化演进'}
            title={en ? 'Replay' : '重播'}
          >
            <ArrowCounterClockwise size={16} aria-hidden="true"/>
          </button>
          <button
            type="button"
            className="dl-fig-btn"
            onClick={() => setAutoPlay(v => !v)}
            aria-label={autoPlay ? (en ? 'Pause auto cycle' : '暂停自动切换') : (en ? 'Play auto cycle' : '自动演示演进')}
            title={autoPlay ? (en ? 'Pause' : '暂停') : (en ? 'Play' : '播放')}
          >
            {autoPlay ? <Pause size={16} aria-hidden="true"/> : <Play size={16} aria-hidden="true"/>}
          </button>
        </div>
      </div>
    }
  >
    <div className="fw-hero" ref={rootRef}>
      <div className="fw-kpi-grid">
        {kpis.map(kpi => (
          <div key={kpi.label} className={`fw-kpi ${kpi.accent ? 'is-accent' : ''} ${kpi.success ? 'is-success' : ''}`}>
            <span className="fw-kpi-label">{kpi.label}</span>
            <strong className="fw-kpi-value">
              <AnimatedNumber value={kpi.val} decimals={kpi.decimals} prefix={kpi.prefix || ''} suffix={kpi.suffix || ''} active={inView}/>
            </strong>
            <span className="fw-kpi-sub">{kpi.sub}</span>
          </div>
        ))}
      </div>

      <div className="fw-stage-picker" role="tablist" aria-label={en ? 'Optimization stages' : '推理加速优化阶段'}>
        {OPT_STAGES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={stageIdx === idx}
            className={`fw-stage-btn ${stageIdx === idx ? 'is-active' : ''}`}
            onClick={() => { setAutoPlay(false); setStageIdx(idx); }}
          >
            <span className="fw-stage-idx">0{idx + 1}</span>
            <span>{en ? item.shortEn : item.shortZh}</span>
          </button>
        ))}
      </div>

      <div className="fw-stage-panel">
        <div className="fw-stage-head">
          <div>
            <p className="fw-stage-title">{en ? stage.shortEn : stage.shortZh}</p>
            <p className="fw-stage-tag">{en ? stage.tagEn : stage.tagZh}</p>
          </div>
          <div className="fw-stage-readout">
            <strong className="fw-stage-ms">
              <AnimatedNumber value={stage.wallMs} decimals={2} suffix=" ms" active duration={420}/>
            </strong>
            <span className="fw-stage-hz">
              <AnimatedNumber value={hz} decimals={1} suffix={en ? ' chunks/s' : ' 块/秒'} active duration={420}/>
              {' · '}
              {stageIdx === 0
                ? (en ? 'Baseline' : '未编译基线')
                : `${speedupTotal.toFixed(2)}× vs Eager${stageIdx > 1 ? ` · ${speedupVsComp.toFixed(2)}× vs Compile` : ''}`}
            </span>
          </div>
        </div>

        <div className="fw-stack-wrap" aria-label={en ? 'Latency breakdown bar' : '单次策略延时构成条'}>
          <div className="fw-stack-scale">
            <span>0 ms</span>
            <span>120 ms</span>
            <span>240 ms</span>
            <span>360 ms</span>
            <span>481 ms</span>
          </div>
          <div className="fw-stack-track">
            <div className="fw-stack-seg is-accent" style={{width: `${(stage.denoiseMs / maxBar) * 100}%`}} title={`${en ? 'Action Denoising' : '动作去噪'}: ${stage.denoiseMs.toFixed(2)} ms`}/>
            <div className="fw-stack-seg is-text" style={{width: `${(stage.textMs / maxBar) * 100}%`}} title={`${en ? 'T5 Text' : '在线 T5'}: ${stage.textMs.toFixed(2)} ms`}/>
            <div className="fw-stack-seg is-prefill" style={{width: `${(stage.prefillMs / maxBar) * 100}%`}} title={`${en ? 'Video Prefill' : '视觉预填充'}: ${stage.prefillMs.toFixed(2)} ms`}/>
            <div className="fw-stack-seg is-other" style={{width: `${(stage.vaeOtherMs / maxBar) * 100}%`}} title={`${en ? 'VAE & Other' : 'VAE 与其他'}: ${stage.vaeOtherMs.toFixed(2)} ms`}/>
          </div>
        </div>

        <div className="fw-stage-stats">
          <div className="fw-stat-pill">
            <span>{en ? 'Denoising Share' : '去噪耗时与占比'}</span>
            <strong>{stage.denoiseMs.toFixed(2)} ms ({denoisePct.toFixed(1)}%)</strong>
          </div>
          <div className="fw-stat-pill">
            <span>{en ? 'Upstream Floor' : '非去噪固定底座'}</span>
            <strong>{fixedMs.toFixed(2)} ms</strong>
          </div>
          <div className="fw-stat-pill">
            <span>{en ? 'Steps / Direct CA' : '去噪步数 / CA 次数'}</span>
            <strong>{stage.steps} {en ? (stage.steps === 1 ? 'step' : 'steps') : '步'} · {stage.caCalls} CA</strong>
          </div>
          <div className="fw-stat-pill">
            <span>{en ? 'ID / Plus OOD' : '标准 ID / Plus OOD'}</span>
            <strong>{en ? (stage.idSuccessEn || stage.idSuccess) : stage.idSuccess} · {stage.plusSuccess}</strong>
          </div>
        </div>

        <p className="fw-stage-note">{en ? stage.noteEn : stage.noteZh}</p>
      </div>
    </div>
  </FigureFrame>;
}

// ============================================================================
// Figure 2: Interactive 10-Step CA Schedule & Step 7→8 Rank Reversal Simulator
// ============================================================================
const SCHEDULE_DATA = {
  s5: {
    labelZh: '默认调度 shift = 5.0',
    labelEn: 'Default schedule (shift = 5.0)',
    spans: [2.17, 2.59, 3.13, 3.88, 4.91, 6.40, 8.74, 12.63, 19.84, 35.71],
    sigmas: [1.0, 0.978, 0.952, 0.921, 0.882, 0.833, 0.769, 0.682, 0.556, 0.357, 0.0],
    first3Pct: '7.89%',
    last3Pct: '68.18%',
    enScore: {id: '24/24', plus: '27/56'},
    k3Score: {id: '14/24', plus: '10/56'},
    enCurve: [0, 0.003389, 0.006215, 0.009691, 0.013947, 0.019448, 0.026527, 0.036359, 0.029657, 0.019115, 0.002459],
    k3Curve: [0, 0, 0, 0, 0.005191, 0.011244, 0.019001, 0.029687, 0.045222, 0.069385, 0.109000],
    step8Cos: {en: '−0.974', k3: '+0.981'},
    decomp: {
      8: {enA: 0, enB: -0.00644, k3A: 0.01983, k3B: -0.00535},
      9: {enA: 0, enB: -0.01010, k3A: 0.03819, k3B: -0.01559},
      10: {enA: 0, enB: -0.01808, k3A: 0.10312, k3B: -0.06648},
    },
  },
  s1: {
    labelZh: '等跨度调度 shift = 1.0',
    labelEn: 'Equal-span schedule (shift = 1.0)',
    spans: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
    sigmas: [1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.0],
    first3Pct: '30.00%',
    last3Pct: '30.00%',
    enScore: {id: '24/24', plus: '29/56'},
    k3Score: {id: '16/24', plus: '11/56'},
    enCurve: [0, 0.012489, 0.023661, 0.034857, 0.046117, 0.057231, 0.068251, 0.078712, 0.053956, 0.030939, 0.013377],
    k3Curve: [0, 0, 0, 0, 0.016500, 0.032732, 0.048744, 0.064209, 0.078474, 0.089675, 0.094789],
    step8Cos: {en: '−0.998', k3: '+0.981'},
    decomp: {
      8: {enA: 0, enB: -0.02421, k3A: 0.03337, k3B: -0.02015},
      9: {enA: 0, enB: -0.02301, k3A: 0.04482, k3B: -0.03505},
      10: {enA: 0, enB: -0.01860, k3A: 0.06058, k3B: -0.05975},
    },
  },
};

export function FastWamCaScheduleFigure() {
  const lang = useLang();
  const en = lang === 'en';
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef(null);
  const inView = useInView(rootRef, 0.12);
  const [shift, setShift] = useState('s5');
  const [step, setStep] = useState(10);
  const [playing, setPlaying] = useState(false);

  const data = SCHEDULE_DATA[shift];

  useEffect(() => {
    if (!inView || reduced) return;
    setStep(0);
    setPlaying(true);
  }, [inView, reduced]);

  useEffect(() => {
    if (!playing || reduced) return;
    const timer = setInterval(() => {
      setStep(cur => (cur >= 10 ? 0 : cur + 1));
    }, 680);
    return () => clearInterval(timer);
  }, [playing, reduced]);

  const W = 620, H = 200;
  const padL = 48, padR = 20, padT = 18, padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxY = 0.12;
  const xOf = i => padL + (i / 10) * plotW;
  const yOf = v => padT + plotH - (Math.min(maxY, v) / maxY) * plotH;

  const enPts = data.enCurve.slice(0, step + 1).map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
  const k3Pts = data.k3Curve.slice(0, step + 1).map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
  const enVal = data.enCurve[step];
  const k3Val = data.k3Curve[step];
  const decomp = data.decomp[step];

  const phaseText = step === 0
    ? (en ? 'Shared initial noise x₀ (σ = 1.0)' : '相同初始噪声起点 x₀（σ = 1.0）')
    : step <= 3
      ? (en ? `Step ${step}/10 · KEEP3 CA ON (0 drift), E_N CA OFF (drifting)` : `第 ${step}/10 步 · KEEP3 开 CA 与 FULL 重合，E_N 关 CA 开始累积偏差`)
      : step <= 7
        ? (en ? `Step ${step}/10 · Both CA OFF — KEEP3 stays closer to FULL than E_N` : `第 ${step}/10 步 · 双方均关 CA，第 7 步时 KEEP3 仍比 E_N 更接近 FULL`)
        : (en ? `Step ${step}/10 · Rank Reversal! E_N restores CA (cos ${data.step8Cos.en}), KEEP3 diverges (${data.step8Cos.k3})` : `第 ${step}/10 步 · 排序反转！E_N 恢复 CA 快速回缩（余弦 ${data.step8Cos.en}），KEEP3 持续发散（${data.step8Cos.k3}）`);

  return <FigureFrame
    badge={en ? 'Fig. 2 · Interactive Trajectory' : '图 2 · 时序与轨迹反转演示'}
    caption={en
      ? 'Same 90 direct CA calls, opposite timing: E_N (steps 8–10 ON) vs KEEP3 (steps 1–3 ON) on 56 LIBERO-Plus first observations (compiled). Toggle shift = 5.0 vs uniform shift = 1.0 to verify that even when both windows span an identical 30% of σ, late CA still wins 29/56 vs 11/56 (+32.14 pp) and flips the RMS rank at Step 8 on 56/56 inputs.'
      : '同样仅调用 90 次动作直接 CA，位置互换的对比（R7 Plus 56 首观测 · 开编译）。切换 shift=5.0 与等跨度 shift=1.0 可见：即使前 3 步与后 3 步各占完全相同的 30% 积分跨度，E_N 仍以 29/56 对 11/56 领先 +32.14 pp，并在第 8 步对全部 56/56 输入发生距离排序反转。'}
    animated
    footer={
      <div className="dl-fig-bar">
        <div className="dl-fig-legend">
          <span className="dl-legend-item"><i className="fw-dot is-success" aria-hidden="true"/>E_N (8–10 CA)</span>
          <span className="dl-legend-item"><i className="fw-dot is-danger" aria-hidden="true"/>KEEP3 (1–3 CA)</span>
        </div>
        <span className="dl-fig-phase" aria-live="polite">{phaseText}</span>
        <div className="dl-fig-controls">
          <button
            type="button"
            className="dl-fig-btn"
            onClick={() => { setStep(0); setPlaying(true); }}
            aria-label={en ? 'Replay trajectory' : '重新播放去噪轨迹'}
            title={en ? 'Replay' : '重播'}
          >
            <ArrowCounterClockwise size={16} aria-hidden="true"/>
          </button>
          <button
            type="button"
            className="dl-fig-btn"
            onClick={() => setPlaying(v => !v)}
            aria-label={playing ? (en ? 'Pause trajectory' : '暂停轨迹') : (en ? 'Play trajectory' : '播放轨迹')}
            title={playing ? (en ? 'Pause' : '暂停') : (en ? 'Play' : '播放')}
          >
            {playing ? <Pause size={16} aria-hidden="true"/> : <Play size={16} aria-hidden="true"/>}
          </button>
        </div>
      </div>
    }
  >
    <div className="fw-ca-wrap" ref={rootRef}>
      <div className="fw-toolbar">
        <div className="fw-seg" role="radiogroup" aria-label={en ? 'Noise schedule' : '去噪调度'}>
          {(['s5', 's1']).map(key => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={shift === key}
              className={`fw-seg-btn ${shift === key ? 'is-active' : ''}`}
              onClick={() => setShift(key)}
            >
              {en ? SCHEDULE_DATA[key].labelEn : SCHEDULE_DATA[key].labelZh}
            </button>
          ))}
        </div>
        <div className="fw-step-scrub">
          <label htmlFor="fw-step-range">{en ? `Step ${step}/10` : `当前第 ${step}/10 步`}</label>
          <input
            id="fw-step-range"
            type="range"
            min={0}
            max={10}
            value={step}
            onChange={e => { setPlaying(false); setStep(Number(e.target.value)); }}
          />
        </div>
      </div>

      {/* Proportional σ-span strip comparing E_N vs KEEP3 */}
      <div className="fw-span-grid">
        <div className="fw-span-row">
          <div className="fw-span-meta">
            <strong className="is-success">E_N</strong>
            <span>{en ? `CA span ${data.last3Pct}` : `CA 跨度 ${data.last3Pct}`}</span>
            <span className="fw-span-score">ID {data.enScore.id} · Plus {data.enScore.plus}</span>
          </div>
          <div className="fw-span-blocks" aria-label="E_N 10-step schedule">
            {data.spans.map((pct, i) => {
              const caOn = i >= 7;
              const isCur = step === i + 1;
              return <span
                key={i}
                className={`fw-span-cell ${caOn ? 'is-on-success' : 'is-off'} ${isCur ? 'is-current' : ''}`}
                style={{flexGrow: pct}}
                title={`${en ? 'Step' : '第'} ${i + 1}: Δσ ${pct.toFixed(1)}% · ${caOn ? 'CA ON' : 'CA OFF'}`}
              >{pct >= 8 ? i + 1 : ''}</span>;
            })}
          </div>
        </div>

        <div className="fw-span-row">
          <div className="fw-span-meta">
            <strong className="is-danger">KEEP3</strong>
            <span>{en ? `CA span ${data.first3Pct}` : `CA 跨度 ${data.first3Pct}`}</span>
            <span className="fw-span-score">ID {data.k3Score.id} · Plus {data.k3Score.plus}</span>
          </div>
          <div className="fw-span-blocks" aria-label="KEEP3 10-step schedule">
            {data.spans.map((pct, i) => {
              const caOn = i < 3;
              const isCur = step === i + 1;
              return <span
                key={i}
                className={`fw-span-cell ${caOn ? 'is-on-danger' : 'is-off'} ${isCur ? 'is-current' : ''}`}
                style={{flexGrow: pct}}
                title={`${en ? 'Step' : '第'} ${i + 1}: Δσ ${pct.toFixed(1)}% · ${caOn ? 'CA ON' : 'CA OFF'}`}
              >{pct >= 8 ? i + 1 : ''}</span>;
            })}
          </div>
        </div>
      </div>

      {/* Trajectory SVG */}
      <div className="fw-chart-stage">
        <svg viewBox={`0 0 ${W} ${H}`} className="dl-svg" role="img" aria-label={en ? 'Denoising trajectory RMS distance to FULL for E_N and KEEP3 across steps 0 to 10' : 'E_N 与 KEEP3 相对 FULL 的 10 步去噪 RMS 距离变化曲线'}>
          {[0, 0.03, 0.06, 0.09, 0.12].map(tick => (
            <g key={tick}>
              <line x1={padL} y1={yOf(tick)} x2={W - padR} y2={yOf(tick)} stroke="var(--color-border)" strokeOpacity="0.65" strokeWidth="1"/>
              <text x={padL - 8} y={yOf(tick) + 4} textAnchor="end" className="dl-mono-muted">{tick === 0 ? '0' : tick.toFixed(2)}</text>
            </g>
          ))}

          {/* Shaded late-CA recovery window (steps 7 -> 10) */}
          <rect
            x={xOf(7)}
            y={padT}
            width={xOf(10) - xOf(7)}
            height={plotH}
            fill="rgb(var(--color-art-line) / 0.08)"
          />
          <line x1={xOf(7)} y1={padT} x2={xOf(7)} y2={padT + plotH} stroke="var(--color-accent)" strokeWidth="1.2" strokeDasharray="4 4"/>
          <text x={xOf(7) + 6} y={padT + 12} className="dl-mono-accent">
            {en ? 'Step 7→8: E_N restores CA' : '第 7→8 步：E_N 恢复 CA'}
          </text>

          {/* Ghost full curves so readers always see context */}
          <polyline
            fill="none"
            stroke="var(--color-success)"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="3 4"
            points={data.enCurve.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ')}
          />
          <polyline
            fill="none"
            stroke="var(--color-danger)"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="3 4"
            points={data.k3Curve.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ')}
          />

          {/* Active animated curves */}
          {step > 0 && <polyline fill="none" stroke="var(--color-success)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points={enPts}/>}
          {step > 0 && <polyline fill="none" stroke="var(--color-danger)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points={k3Pts}/>}

          {/* Step dots */}
          {data.enCurve.slice(0, step + 1).map((v, i) => (
            <circle key={`e-${i}`} cx={xOf(i)} cy={yOf(v)} r={i === step ? 4.8 : 2.6} fill="var(--color-success)"/>
          ))}
          {data.k3Curve.slice(0, step + 1).map((v, i) => (
            <circle key={`k-${i}`} cx={xOf(i)} cy={yOf(v)} r={i === step ? 4.8 : 2.6} fill="var(--color-danger)"/>
          ))}

          {/* Current vertical cursor */}
          <line x1={xOf(step)} y1={padT} x2={xOf(step)} y2={padT + plotH} stroke="var(--color-text-secondary)" strokeOpacity="0.35" strokeWidth="1"/>

          {/* X-axis step labels */}
          {Array.from({length: 11}, (_, i) => (
            <text
              key={i}
              x={xOf(i)}
              y={H - 8}
              textAnchor="middle"
              className={i === step ? 'dl-mono-accent' : 'dl-mono-muted'}
            >{i}</text>
          ))}
        </svg>
      </div>

      {/* Live readout cards */}
      <div className="fw-ca-metrics">
        <div className="fw-stat-pill">
          <span>{en ? `Step ${step} · E_N RMS to FULL` : `第 ${step} 步 · E_N 距 FULL`}</span>
          <strong className="is-success">{enVal.toFixed(4)}</strong>
        </div>
        <div className="fw-stat-pill">
          <span>{en ? `Step ${step} · KEEP3 RMS to FULL` : `第 ${step} 步 · KEEP3 距 FULL`}</span>
          <strong className="is-danger">{k3Val.toFixed(4)}</strong>
        </div>
        <div className="fw-stat-pill">
          <span>{en ? 'Remaining Noise σ' : '当前剩余噪声 σ'}</span>
          <strong>{data.sigmas[step].toFixed(3)}</strong>
        </div>
        <div className="fw-stat-pill">
          <span>{decomp ? (en ? 'Phase-1 KEEP3 (A / B)' : '阶段一 KEEP3（直接项 A / 状态项 B）') : (en ? 'Closer to FULL' : '当前更接近 FULL')}</span>
          <strong>
            {decomp
              ? `+${decomp.k3A.toFixed(3)} / ${decomp.k3B.toFixed(3)}`
              : step === 0
                ? (en ? 'Tied (0)' : '同起点')
                : enVal < k3Val
                  ? (en ? 'E_N closer' : 'E_N 更近')
                  : (en ? 'KEEP3 closer' : 'KEEP3 更近')}
          </strong>
        </div>
      </div>
    </div>
  </FigureFrame>;
}

// ============================================================================
// Figure 3: Compile OFF vs ON & Strategy Pareto Comparator
// ============================================================================
const R7_STRATEGIES = [
  {
    id: 'FULL', steps: 10, ca: 300, shift: 5, group: 'base',
    nameZh: 'FULL（10 步全开 CA）', nameEn: 'FULL (10-step full CA)',
    idOffMs: 486.63, idOnMs: 115.94, idOffDen: 394.42, idOnDen: 46.13,
    plusOffMs: 480.84, plusOnMs: 111.01, plusOffDen: 391.65, plusOnDen: 46.14,
    idOffSucc: 23, idOnSucc: 24, plusOffSucc: 27, plusOnSucc: 29,
    flipsId: '+1 / −0', flipsPlus: '+3 / −1',
    plusEpSec: 1455.9, plusPolSec: 199.3,
    noteZh: '默认完整基线。开启 compile 端到端提速 4.20×–4.33×，动作内核提速 8.55×，闭环成功率小幅波动（ID 23→24，Plus 27→29）。',
    noteEn: 'Full 10-step baseline. torch.compile gives 4.20×–4.33× end-to-end speedup (8.55× denoising) with tiny bidirectional boundary flips.',
  },
  {
    id: 'E_N', steps: 10, ca: 90, shift: 5, group: 'best',
    nameZh: 'E_N（前 7 关 / 后 3 开 CA）', nameEn: 'E_N (Steps 1–7 OFF, 8–10 ON)',
    idOffMs: 382.21, idOnMs: 100.87, idOffDen: 294.72, idOnDen: 32.94,
    plusOffMs: 384.70, plusOnMs: 98.11, plusOffDen: 293.84, plusOnDen: 32.92,
    idOffSucc: 24, idOnSucc: 24, plusOffSucc: 27, plusOnSucc: 27,
    flipsId: '+0 / −0', flipsPlus: '+2 / −2',
    plusEpSec: 1452.6, plusPolSec: 181.7,
    noteZh: '最稳健的 CA 裁剪方案：全量 2,000 回合 97.05%（+0.40 pp），ID 24/24 开关编译零翻转；compile OFF 省 21.5%，compile ON 省 11.6%–13.0%。',
    noteEn: 'Most thoroughly validated CA pruning: 97.05% on 2,000 LIBERO episodes (+0.40 pp), 24/24 zero-flip on ID; saves 21.5% Eager / 11.6%–13.0% Compiled.',
  },
  {
    id: 'KEEP3', steps: 10, ca: 90, shift: 5, group: 'trap',
    nameZh: 'KEEP3（前 3 开 / 后 7 关 CA）', nameEn: 'KEEP3 (Steps 1–3 ON, 4–10 OFF)',
    idOffMs: 379.29, idOnMs: 101.49, idOffDen: 295.26, idOnDen: 32.95,
    plusOffMs: 387.42, plusOnMs: 98.07, plusOffDen: 296.19, plusOnDen: 32.92,
    idOffSucc: 12, idOnSucc: 14, plusOffSucc: 10, plusOnSucc: 10,
    flipsId: '+3 / −1', flipsPlus: '+1 / −1',
    plusEpSec: 1736.5, plusPolSec: 237.9,
    noteZh: '反面教材（“快而慢陷阱”）：单次耗时与 E_N 几乎一致，但因后段缺失 CA 导致动作幅值缩水至 74.4%，Plus 成功率暴跌至 17.9%，总回合时间反涨 19.3%！',
    noteEn: 'The "faster-call, slower-episode" trap: same latency as E_N, yet translation norm shrinks to 74.4%, Plus collapses to 17.9%, and total episode time jumps +19.3%.',
  },
  {
    id: 'F4', steps: 4, ca: 120, shift: 5, group: 'best',
    nameZh: 'F4（合并 4 步全开 CA）', nameEn: 'F4 (Merged 4-step, all CA ON)',
    idOffMs: 242.81, idOnMs: 89.46, idOffDen: 157.36, idOnDen: 18.42,
    plusOffMs: 245.56, plusOnMs: 83.40, plusOffDen: 159.48, plusOnDen: 18.42,
    idOffSucc: 24, idOnSucc: 23, plusOffSucc: 28, plusOnSucc: 30,
    flipsId: '+0 / −1', flipsPlus: '+2 / −0',
    plusEpSec: 1425.9, plusPolSec: 152.5,
    noteZh: '将原 1–7 步合为 1 大步并保留全部 CA，开编译 Plus 达到 30/56（shift=5 最高！），去噪降 60.1%，端到端 83.4 ms。',
    noteEn: 'Merging steps 1–7 into one step with full CA reaches 30/56 on compiled Plus (highest under shift=5), cutting denoising −60.1% (83.4 ms wall).',
  },
  {
    id: 'E4', steps: 4, ca: 90, shift: 5, group: 'best',
    nameZh: 'E4（合并 4 步 · 首步关 CA）', nameEn: 'E4 (Merged 4-step, step-1 CA OFF)',
    idOffMs: 228.81, idOnMs: 88.72, idOffDen: 143.53, idOnDen: 16.54,
    plusOffMs: 229.15, plusOnMs: 81.47, plusOffDen: 144.37, plusOnDen: 16.54,
    idOffSucc: 24, idOnSucc: 23, plusOffSucc: 31, plusOnSucc: 28,
    flipsId: '+0 / −1', flipsPlus: '+0 / −3',
    plusEpSec: 1437.6, plusPolSec: 153.8,
    noteZh: '叠加四步合并与首步关 CA：关编译 Plus 达 31/56（55.4%），开编译 81.5 ms；相比 F4 再省 1.9–2.0 ms（93% 收益来自步数合并）。',
    noteEn: 'Combines 4-step merging with step-1 CA bypass: 31/56 Eager Plus, 81.5 ms compiled wall; step compression accounts for ~93% of FULL→E4 savings.',
  },
  {
    id: 'F2', steps: 2, ca: 60, shift: 5, group: 'best',
    nameZh: 'F2（2 步去噪）', nameEn: 'F2 (2-step denoising)',
    idOffMs: 168.77, idOnMs: 77.59, idOffDen: 78.99, idOnDen: 9.20,
    plusOffMs: 167.49, plusOnMs: 74.71, plusOffDen: 79.30, plusOnDen: 9.21,
    idOffSucc: 24, idOnSucc: 24, plusOffSucc: 29, plusOnSucc: 28,
    flipsId: '+0 / −0', flipsPlus: '+2 / −3',
    plusEpSec: 1425.9, plusPolSec: 145.8,
    noteZh: '仅 2 次速度预测：去噪骤降 80%（9.21 ms），ID 开关编译均 24/24，Plus 29/56 (关) · 28/56 (开)。',
    noteEn: 'Only 2 velocity evaluations: denoising drops 80% (9.21 ms) with 24/24 ID in both modes and 29/56 (Eager) / 28/56 (Compiled) on Plus.',
  },
  {
    id: 'F1', steps: 1, ca: 30, shift: 5, group: 'best',
    nameZh: 'F1（1 步去噪直出）', nameEn: 'F1 (1-step denoising)',
    idOffMs: 129.76, idOnMs: 71.42, idOffDen: 39.47, idOnDen: 4.59,
    plusOffMs: 128.05, plusOnMs: 71.19, plusOffDen: 39.91, plusOnDen: 4.59,
    idOffSucc: 24, idOnSucc: 23, plusOffSucc: 27, plusOnSucc: 28,
    flipsId: '+0 / −1', flipsPlus: '+5 / −4',
    plusEpSec: 1425.2, plusPolSec: 138.3,
    noteZh: '极致少步：单次预测直达 σ=0，去噪仅 4.59 ms（−90.1%），端到端 71.2 ms（14.0 Hz），Plus 开编译 28/56 与 F2 持平，但存在 10 个胜负互换案例且待全量 2,000 回合验证。',
    noteEn: 'Extreme compression: single step σ=1→0 takes just 4.59 ms denoising (−90.1%), 71.2 ms total (14.0 Hz), matching F2 at 28/56 Plus (with 10 case flips; full 2,000-episode check pending).',
  },
  {
    id: 'FULL_S1', steps: 10, ca: 300, shift: 1, group: 's1',
    nameZh: 'FULL_S1（等距 10 步全开）', nameEn: 'FULL_S1 (Uniform 10-step full CA)',
    idOffMs: 486.43, idOnMs: 115.51, idOffDen: 397.32, idOnDen: 46.11,
    plusOffMs: 481.68, plusOnMs: 111.58, plusOffDen: 394.70, plusOnDen: 46.18,
    idOffSucc: 24, idOnSucc: 24, plusOffSucc: 32, plusOnSucc: 31,
    flipsId: '+0 / −0', flipsPlus: '+3 / −4',
    plusEpSec: 1439.4, plusPolSec: 194.4,
    noteZh: '均匀调度 shift=1.0 对照基线，Plus 表现亮眼（32/56 关编译 · 31/56 开编译），延迟与 shift=5 FULL 几乎一致。',
    noteEn: 'Uniform shift=1.0 baseline: strong Plus scores (32/56 Eager, 31/56 Compiled) at nearly identical latency to shift=5 FULL.',
  },
  {
    id: 'E_N_S1', steps: 10, ca: 90, shift: 1, group: 's1',
    nameZh: 'E_N_S1（等距 · 后 3 步开 CA）', nameEn: 'E_N_S1 (Uniform · steps 8–10 CA)',
    idOffMs: 379.38, idOnMs: 104.69, idOffDen: 293.77, idOnDen: 32.95,
    plusOffMs: 382.15, plusOnMs: 97.94, plusOffDen: 296.83, plusOnDen: 32.93,
    idOffSucc: 24, idOnSucc: 24, plusOffSucc: 33, plusOnSucc: 29,
    flipsId: '+0 / −0', flipsPlus: '+2 / −6',
    plusEpSec: 1450.8, plusPolSec: 177.5,
    noteZh: '等跨度验证核心组：末 3 步仅覆盖 30% 跨度，仍取得 ID 24/24、Plus 33/56 (关) / 29/56 (开)，大幅领先同跨度 KEEP3_S1。',
    noteEn: 'Key equal-span control: covering only 30% of σ, E_N_S1 achieves 24/24 ID and 33/56 (Eager) / 29/56 (Compiled) Plus.',
  },
  {
    id: 'KEEP3_S1', steps: 10, ca: 90, shift: 1, group: 'trap',
    nameZh: 'KEEP3_S1（等距 · 前 3 步开 CA）', nameEn: 'KEEP3_S1 (Uniform · steps 1–3 CA)',
    idOffMs: 383.07, idOnMs: 105.10, idOffDen: 294.27, idOnDen: 32.95,
    plusOffMs: 381.73, plusOnMs: 98.39, plusOffDen: 296.35, plusOnDen: 32.92,
    idOffSucc: 15, idOnSucc: 16, plusOffSucc: 14, plusOnSucc: 11,
    flipsId: '+1 / −0', flipsPlus: '+1 / −4',
    plusEpSec: 1696.2, plusPolSec: 233.1,
    noteZh: '即使把前 3 步跨度从 7.89% 拉升至 30%，Plus 开编译仍仅 11/56（落后 E_N_S1 32.14 pp），排除了“纯积分跨度”单一解释。',
    noteEn: 'Even after expanding steps 1–3 from 7.89% to 30% span, Plus remains 11/56 (−32.14 pp vs E_N_S1), ruling out span-only explanations.',
  },
];

const FULL_2000_ROWS = [
  {
    id: 'FULL', labelZh: 'FULL（10 步全开 CA · 300 次）', labelEn: 'FULL (10-step full CA · 300)',
    succ: 1933, total: 2000, pct: 96.65, wallOn: 113.02, wallOff: 490.68, denOn: 46.44, denOff: 403.68,
    steps: 311089, tone: 'base',
  },
  {
    id: 'E_N', labelZh: 'E_N（前 7 关 / 后 3 开 CA · 90 次）', labelEn: 'E_N (Steps 1–7 OFF / 8–10 ON · 90)',
    succ: 1941, total: 2000, pct: 97.05, wallOn: 99.81, wallOff: 388.03, denOn: 33.24, denOff: 297.07,
    steps: 307487, tone: 'success',
  },
  {
    id: 'ALL_N', labelZh: 'ALL_N（10 步全关 CA · 0 次）', labelEn: 'ALL_N (All 10 steps CA OFF · 0)',
    succ: 1055, total: 2000, pct: 52.75, wallOn: 93.29, wallOff: 346.77, denOn: 27.57, denOff: 257.14,
    steps: 665094, tone: 'danger',
  },
];

export function FastWamCompileParetoFigure() {
  const lang = useLang();
  const en = lang === 'en';
  const [domain, setDomain] = useState('plus'); // 'plus' | 'id' | 'full2000'
  const [compileMode, setCompileMode] = useState('both'); // 'both' | 'on' | 'off'
  const [metric, setMetric] = useState('wall'); // 'wall' | 'denoise'
  const [selectedId, setSelectedId] = useState('F1');

  const selected = useMemo(
    () => R7_STRATEGIES.find(s => s.id === selectedId) || R7_STRATEGIES[0],
    [selectedId],
  );

  const getLat = (s, isOn) => {
    if (domain === 'id') {
      if (metric === 'wall') return isOn ? s.idOnMs : s.idOffMs;
      return isOn ? s.idOnDen : s.idOffDen;
    }
    if (metric === 'wall') return isOn ? s.plusOnMs : s.plusOffMs;
    return isOn ? s.plusOnDen : s.plusOffDen;
  };
  const getSuccPct = (s, isOn) => {
    if (domain === 'id') return ((isOn ? s.idOnSucc : s.idOffSucc) / 24) * 100;
    return ((isOn ? s.plusOnSucc : s.plusOffSucc) / 56) * 100;
  };
  const getSuccLabel = (s, isOn) => (
    domain === 'id' ? `${isOn ? s.idOnSucc : s.idOffSucc}/24` : `${isOn ? s.plusOnSucc : s.plusOffSucc}/56`
  );

  // Pareto SVG dimensions
  const W = 620, H = 276;
  const padL = 52, padR = 28, padT = 30, padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxX = compileMode === 'on'
    ? (metric === 'wall' ? 132 : 54)
    : (metric === 'wall' ? 520 : 425);
  const minY = domain === 'id' ? 42 : 12;
  const maxY = domain === 'id' ? 106 : 64;

  const xOf = ms => padL + (Math.min(maxX, ms) / maxX) * plotW;
  const yOf = pct => padT + plotH - ((Math.max(minY, Math.min(maxY, pct)) - minY) / (maxY - minY)) * plotH;

  const xTicks = compileMode === 'on'
    ? (metric === 'wall' ? [0, 30, 60, 90, 120] : [0, 10, 20, 30, 40, 50])
    : (metric === 'wall' ? [0, 100, 200, 300, 400, 500] : [0, 100, 200, 300, 400]);
  const yTicks = domain === 'id' ? [50, 75, 100] : [15, 30, 45, 60];

  const colorForGroup = g => g === 'trap' ? 'var(--color-danger)' : g === 'best' ? 'var(--color-accent)' : g === 's1' ? 'var(--color-success)' : 'var(--color-text-secondary)';

  // Collision-free SVG label placement: selected strategy gets top priority + leader line when offset.
  const placedLabels = useMemo(() => {
    const boxes = [];
    const overlaps = b => boxes.some(a =>
      !(b.x + b.w + 4 < a.x || b.x > a.x + a.w + 4 || b.y + b.h + 3 < a.y || b.y > a.y + a.h + 3),
    );
    const items = [];
    const wantKeys = compileMode === 'both'
      ? [selectedId, 'FULL', 'KEEP3', 'F1', 'F4', 'E_N_S1']
      : [selectedId, 'F1', 'F2', 'E4', 'F4', 'E_N', 'FULL', 'KEEP3', 'E_N_S1', 'FULL_S1', 'KEEP3_S1'];
    const orderedIds = [...new Set(wantKeys)];

    const candidates = [
      [0, -14], [0, 20], [34, -12], [-34, -12], [38, 16], [-38, 16], [0, -28], [0, 34], [54, 0], [-54, 0],
    ];

    const placeOne = (key, text, cx, cy, isSel) => {
      const w = text.length * 6.8 + 12;
      const h = 16;
      for (const [dx, dy] of candidates) {
        const lx = Math.max(padL + w / 2 + 2, Math.min(W - padR - w / 2 - 2, cx + dx));
        const ly = Math.max(padT + h / 2 + 2, Math.min(padT + plotH - h / 2 - 2, cy + dy));
        const box = {x: lx - w / 2, y: ly - h / 2, w, h};
        if (!overlaps(box)) {
          boxes.push(box);
          const dist = Math.hypot(lx - cx, ly - cy);
          items.push({key, text, cx, cy, lx, ly, w, h, isSel, leader: dist > 20});
          return true;
        }
      }
      if (isSel) {
        const lx = Math.max(padL + w / 2 + 2, Math.min(W - padR - w / 2 - 2, cx));
        const ly = Math.max(padT + h / 2 + 2, Math.min(padT + plotH - h / 2 - 2, cy - 18));
        boxes.push({x: lx - w / 2, y: ly - h / 2, w, h});
        items.push({key, text, cx, cy, lx, ly, w, h, isSel: true, leader: true});
      }
      return false;
    };

    if (compileMode === 'both') {
      const sel = R7_STRATEGIES.find(s => s.id === selectedId);
      if (sel) {
        placeOne(`${sel.id}-on`, `${sel.id} (on)`, xOf(getLat(sel, true)), yOf(getSuccPct(sel, true)), true);
        placeOne(`${sel.id}-off`, `${sel.id} (off)`, xOf(getLat(sel, false)), yOf(getSuccPct(sel, false)), true);
      }
      for (const id of orderedIds) {
        if (id === selectedId) continue;
        const s = R7_STRATEGIES.find(entry => entry.id === id);
        if (!s) continue;
        placeOne(`${s.id}-on`, s.id, xOf(getLat(s, true)), yOf(getSuccPct(s, true)), false);
      }
    } else {
      const isOn = compileMode === 'on';
      for (const id of orderedIds) {
        const s = R7_STRATEGIES.find(entry => entry.id === id);
        if (!s) continue;
        placeOne(`${s.id}-${compileMode}`, s.id, xOf(getLat(s, isOn)), yOf(getSuccPct(s, isOn)), id === selectedId);
      }
    }
    return items;
  }, [domain, compileMode, metric, selectedId]);

  return <FigureFrame
    badge={en ? 'Fig. 3 · Compile & Strategy Explorer' : '图 3 · Compile 与全策略全景交互对比'}
    caption={en
      ? 'Compare Compile OFF (Eager) vs Compile ON (torch.compile) and all 10 CA / step-reduction strategies across Standard LIBERO (24 paired ID trials), LIBERO-Plus (56 OOD variants), and Full LIBERO (2,000 paired episodes). Click any point or row to inspect exact latency, speedup ratio, compile flips, and closed-loop cumulative time.'
      : '切换测试域、Compile 状态与计时口径（端到端策略墙钟 vs CUDA Event 去噪内核），交互查看全部 10 组策略及全量 2,000 回合在延时与成功率上的权衡。点击任意点或列表行可查看精确加速比、编译翻转与闭环累计耗时。'}
    animated
    footer={
      <div className="dl-fig-bar">
        <div className="dl-fig-legend">
          <span className="dl-legend-item"><i className="fw-dot is-accent" aria-hidden="true"/>{en ? 'Core Accelerations (E_N / 4·2·1-step)' : '核心加速方案（E_N / 4·2·1 步）'}</span>
          <span className="dl-legend-item"><i className="fw-dot is-success" aria-hidden="true"/>{en ? 'Uniform shift=1' : '等距 shift=1'}</span>
          <span className="dl-legend-item"><i className="fw-dot is-danger" aria-hidden="true"/>{en ? 'Trap (KEEP3 / ALL_N)' : '陷阱对照（KEEP3 / ALL_N）'}</span>
        </div>
        <span className="dl-fig-phase">
          {domain === 'full2000'
            ? (en ? '2,000 paired standard LIBERO episodes' : '标准 LIBERO 全量 2,000 配对回合')
            : (en ? `Selected: ${selected.id}` : `当前选中：${selected.id}`)}
        </span>
      </div>
    }
  >
    <div className="fw-pareto-wrap">
      <div className="fw-toolbar fw-toolbar-multi">
        <div className="fw-seg" role="radiogroup" aria-label={en ? 'Benchmark domain' : '测试域'}>
          {[
            ['plus', en ? 'Plus OOD (56)' : 'Plus 扰动 (56)'],
            ['id', en ? 'Standard ID (24)' : '标准 ID (24)'],
            ['full2000', en ? 'Full LIBERO (2,000)' : '全量 LIBERO (2,000)'],
          ].map(([k, lbl]) => (
            <button key={k} type="button" role="radio" aria-checked={domain === k} className={`fw-seg-btn ${domain === k ? 'is-active' : ''}`} onClick={() => setDomain(k)}>
              {lbl}
            </button>
          ))}
        </div>

        {domain !== 'full2000' && <div className="fw-seg" role="radiogroup" aria-label={en ? 'Compile mode' : '编译状态'}>
          {[
            ['both', en ? 'OFF → ON' : '关 → 开对比'],
            ['on', en ? 'Compile ON' : '仅开 Compile'],
            ['off', en ? 'Compile OFF' : '仅关 Compile'],
          ].map(([k, lbl]) => (
            <button key={k} type="button" role="radio" aria-checked={compileMode === k} className={`fw-seg-btn ${compileMode === k ? 'is-active' : ''}`} onClick={() => setCompileMode(k)}>
              {lbl}
            </button>
          ))}
        </div>}

        <div className="fw-seg" role="radiogroup" aria-label={en ? 'Latency metric' : '延时指标'}>
          {[
            ['wall', en ? 'End-to-End ms' : '端到端墙钟'],
            ['denoise', en ? 'Denoise Kernel' : '去噪内核'],
          ].map(([k, lbl]) => (
            <button key={k} type="button" role="radio" aria-checked={metric === k} className={`fw-seg-btn ${metric === k ? 'is-active' : ''}`} onClick={() => setMetric(k)}>
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {domain === 'full2000' ? (
        <div className="fw-full-cards">
          {FULL_2000_ROWS.map(row => {
            const onLat = metric === 'wall' ? row.wallOn : row.denOn;
            const offLat = metric === 'wall' ? row.wallOff : row.denOff;
            const maxRef = metric === 'wall' ? 500 : 410;
            return <div key={row.id} className={`fw-full-row is-${row.tone}`}>
              <div className="fw-full-head">
                <strong>{en ? row.labelEn : row.labelZh}</strong>
                <span className="fw-full-score">{row.pct.toFixed(2)}% <small>({row.succ.toLocaleString()}/2,000)</small></span>
              </div>
              <div className="fw-dual-bars">
                <div className="fw-bar-line">
                  <span className="fw-bar-lbl">{en ? 'Compile OFF' : '关 Compile'}</span>
                  <div className="fw-bar-track"><div className="fw-bar-fill is-muted" style={{width: `${(offLat / maxRef) * 100}%`}}/></div>
                  <span className="fw-bar-num">{offLat.toFixed(1)} ms</span>
                </div>
                <div className="fw-bar-line">
                  <span className="fw-bar-lbl">{en ? 'Compile ON' : '开 Compile'}</span>
                  <div className="fw-bar-track"><div className={`fw-bar-fill is-${row.tone}`} style={{width: `${(onLat / maxRef) * 100}%`}}/></div>
                  <span className="fw-bar-num">{onLat.toFixed(1)} ms</span>
                </div>
              </div>
              <div className="fw-full-foot">
                <span>{en ? `Compile gain: ${(offLat / onLat).toFixed(2)}×` : `Compile 提速：${(offLat / onLat).toFixed(2)}×`}</span>
                <span>{en ? `Total control steps: ${row.steps.toLocaleString()}` : `2,000 回合总控制步：${row.steps.toLocaleString()}`}</span>
              </div>
            </div>;
          })}
          <p className="fw-stage-note">
            {en
              ? 'Full 2,000-episode closed-loop runs were evaluated with compile ON (R2 FULL A / ALL_N C + R5 E_N). Compile OFF latencies come from paired fixed-input replay (R2 B/D & R6 E_N). ALL_N saves 18.1% per call yet inflates total control steps +113.8% (dual-GPU wall clock +64.7%).'
              : '全量 2,000 回合闭环在开编译下完成（R2 基线 A / 全关 C + R5 E_N）；关编译延时取自同架构固定回放（R2 B/D 与 R6 E_N）。全关 ALL_N 虽然单次最快，却使总控制步暴涨 +113.8%、双卡墙钟反增 +64.7%；而 E_N 在 97.05% 高成功率下让总步数减少 3,602 步。'}
          </p>
        </div>
      ) : (
        <>
          <div className="fw-chart-stage">
            <svg viewBox={`0 0 ${W} ${H}`} className="dl-svg" role="img" aria-label={en ? 'Latency versus success rate Pareto scatter across strategies and compile modes' : '各加速策略在开关 Compile 下的推理延时与成功率帕累托散点图'}>
              <defs>
                <marker id="fw-arrow" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--color-accent)" fillOpacity="0.65"/>
                </marker>
              </defs>

              {yTicks.map(t => (
                <g key={`y-${t}`}>
                  <line x1={padL} y1={yOf(t)} x2={W - padR} y2={yOf(t)} stroke="var(--color-border)" strokeOpacity="0.6" strokeWidth="1"/>
                  <text x={padL - 8} y={yOf(t) + 4} textAnchor="end" className="dl-mono-muted">{t}%</text>
                </g>
              ))}
              {xTicks.map(t => (
                <g key={`x-${t}`}>
                  <line x1={xOf(t)} y1={padT} x2={xOf(t)} y2={padT + plotH} stroke="var(--color-border)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 4"/>
                  <text x={xOf(t)} y={H - 10} textAnchor="middle" className="dl-mono-muted">{t} ms</text>
                </g>
              ))}

              {/* Ideal corner hint sits cleanly in the top header band above the plot */}
              <text x={padL} y={15} className="dl-tiny-label is-accent">
                {en ? '← Lower Latency · Higher Success ↑' : '← 更低延时 · 更高成功率 ↑'}
              </text>
              {compileMode === 'both' && (
                <text x={W - padR} y={15} textAnchor="end" className="dl-mono-muted">
                  {en ? '○ Compile OFF  ● Compile ON' : '○ 关 Compile   ● 开 Compile'}
                </text>
              )}

              {/* OFF -> ON arrows in 'both' mode */}
              {compileMode === 'both' && R7_STRATEGIES.map(s => {
                const x1 = xOf(getLat(s, false)), y1 = yOf(getSuccPct(s, false));
                const x2 = xOf(getLat(s, true)), y2 = yOf(getSuccPct(s, true));
                const isSel = s.id === selectedId;
                return <line
                  key={`arr-${s.id}`}
                  x1={x1} y1={y1} x2={x2 + 6} y2={y2}
                  stroke={isSel ? 'var(--color-accent)' : 'var(--color-border-strong)'}
                  strokeOpacity={isSel ? 0.9 : 0.32}
                  strokeWidth={isSel ? 1.8 : 1}
                  strokeDasharray={isSel ? undefined : '3 3'}
                  markerEnd={isSel ? 'url(#fw-arrow)' : undefined}
                />;
              })}

              {/* Compile OFF hollow dots */}
              {(compileMode === 'both' || compileMode === 'off') && R7_STRATEGIES.map(s => {
                const cx = xOf(getLat(s, false)), cy = yOf(getSuccPct(s, false));
                const isSel = s.id === selectedId;
                const col = colorForGroup(s.group);
                return <g key={`off-${s.id}`} className="fw-dot-hit" onClick={() => setSelectedId(s.id)}>
                  <circle cx={cx} cy={cy} r={isSel ? 6.5 : 4.4} fill="var(--color-bg)" stroke={col} strokeWidth={isSel ? 2.4 : 1.5}/>
                </g>;
              })}

              {/* Compile ON filled dots */}
              {(compileMode === 'both' || compileMode === 'on') && R7_STRATEGIES.map(s => {
                const cx = xOf(getLat(s, true)), cy = yOf(getSuccPct(s, true));
                const isSel = s.id === selectedId;
                const col = colorForGroup(s.group);
                return <g key={`on-${s.id}`} className="fw-dot-hit" onClick={() => setSelectedId(s.id)}>
                  {isSel && <circle cx={cx} cy={cy} r={11} fill="rgb(var(--color-art-line) / 0.22)"/>}
                  <circle cx={cx} cy={cy} r={isSel ? 6.2 : 4.5} fill={col}/>
                </g>;
              })}

              {/* Collision-free pill labels */}
              {placedLabels.map(lbl => (
                <g key={lbl.key} pointerEvents="none">
                  {lbl.leader && (
                    <line
                      x1={lbl.cx} y1={lbl.cy} x2={lbl.lx} y2={lbl.ly}
                      stroke={lbl.isSel ? 'var(--color-accent)' : 'var(--color-border-strong)'}
                      strokeOpacity="0.65"
                      strokeWidth="0.9"
                    />
                  )}
                  <rect
                    x={lbl.lx - lbl.w / 2}
                    y={lbl.ly - lbl.h / 2}
                    width={lbl.w}
                    height={lbl.h}
                    rx="4"
                    fill="var(--color-bg)"
                    fillOpacity="0.92"
                    stroke={lbl.isSel ? 'var(--color-accent)' : 'var(--color-border)'}
                    strokeWidth={lbl.isSel ? '1.1' : '0.75'}
                  />
                  <text
                    x={lbl.lx}
                    y={lbl.ly + 4}
                    textAnchor="middle"
                    className={lbl.isSel ? 'dl-mono-accent' : 'dl-mono-muted'}
                  >{lbl.text}</text>
                </g>
              ))}
            </svg>
          </div>

          {/* Interactive strategy selector chips */}
          <div className="fw-chip-row" role="listbox" aria-label={en ? 'Select strategy' : '选择策略查看详情'}>
            {R7_STRATEGIES.map(s => (
              <button
                key={s.id}
                type="button"
                role="option"
                aria-selected={s.id === selectedId}
                className={`fw-chip is-${s.group} ${s.id === selectedId ? 'is-selected' : ''}`}
                onClick={() => setSelectedId(s.id)}
              >
                <span>{s.id}</span>
                <small>{getLat(s, compileMode !== 'off').toFixed(1)} ms</small>
              </button>
            ))}
          </div>

          {/* Live detail drawer for selected strategy */}
          <div className="fw-detail-box">
            <div className="fw-detail-head">
              <strong>{en ? selected.nameEn : selected.nameZh}</strong>
              <span className="fw-detail-meta">
                {selected.steps} {en ? 'steps' : '步'} · {selected.ca} CA · shift={selected.shift}.0
              </span>
            </div>
            <div className="fw-stage-stats">
              <div className="fw-stat-pill">
                <span>{en ? 'Compile OFF → ON' : '关 → 开 Compile 延时'}</span>
                <strong>{getLat(selected, false).toFixed(1)} → {getLat(selected, true).toFixed(1)} ms ({(getLat(selected, false) / getLat(selected, true)).toFixed(2)}×)</strong>
              </div>
              <div className="fw-stat-pill">
                <span>{en ? 'Success (OFF → ON)' : '成功率（关 → 开）'}</span>
                <strong>{getSuccLabel(selected, false)} → {getSuccLabel(selected, true)}</strong>
              </div>
              <div className="fw-stat-pill">
                <span>{en ? 'Compile Flips (ID / Plus)' : '编译成败翻转（ID / Plus）'}</span>
                <strong>ID {selected.flipsId} · Plus {selected.flipsPlus}</strong>
              </div>
              <div className="fw-stat-pill">
                <span>{en ? '56 Plus Policy / Ep Time' : '56 变体累计策略 / 回合秒'}</span>
                <strong>{selected.plusPolSec}s / {selected.plusEpSec}s</strong>
              </div>
            </div>
            <p className="fw-stage-note">{en ? selected.noteEn : selected.noteZh}</p>
          </div>
        </>
      )}
    </div>
  </FigureFrame>;
}

// ============================================================================
// Figure 4: LIBERO-Plus 7-Dimension OOD Perturbation Matrix & F1/F2 Analysis
// ============================================================================
const OOD_AXES_ZH = ['视角', '初态', '语言', '光照', '纹理', '噪声', '布局'];
const OOD_AXES_EN = ['View', 'Init', 'Lang', 'Light', 'Texture', 'Noise', 'Layout'];
const OOD_ROWS = [
  {id: 'FULL', vals: [2, 4, 6, 7, 3, 3, 4], total: 29, tone: 'base',
    tipZh: '十步全开基线：光照 7/8、语言 6/8 较稳，但相机视角（2/8）与噪声/纹理（3/8）构成主要 OOD 瓶颈。',
    tipEn: '10-step full baseline: strong on light (7/8) & language (6/8), while camera view (2/8) and texture/noise (3/8) dominate failures.'},
  {id: 'E_N', vals: [1, 4, 5, 7, 4, 3, 3], total: 27, tone: 'accent',
    tipZh: '前 7 关后 3 开（shift=5）：整体 27/56（较 FULL 少 2 例），纹理反升至 4/8；等跨度 E_N_S1 回升至 29/56。',
    tipEn: 'Steps 1–7 OFF / 8–10 ON (shift=5): 27/56 overall (−2 vs FULL), texture improves to 4/8; uniform E_N_S1 rises to 29/56.'},
  {id: 'KEEP3', vals: [0, 2, 2, 2, 0, 1, 3], total: 10, tone: 'danger',
    tipZh: '前 3 开后 7 关：视角与纹理归零（0/8），所有七个扰动维度全线溃败，总计仅 10/56（17.9%）。',
    tipEn: 'Steps 1–3 ON / 4–10 OFF: collapses across every perturbation axis (0/8 on view & texture), scoring only 10/56 (17.9%).'},
  {id: 'F4', vals: [1, 5, 6, 7, 5, 3, 3], total: 30, tone: 'success',
    tipZh: '合并 4 步全开 CA：Plus 开编译最高分 30/56（53.6%），初态（5/8）与纹理（5/8）表现突出。',
    tipEn: 'Merged 4-step all CA ON: highest compiled shift=5 score at 30/56 (53.6%), notably strong on init (5/8) and texture (5/8).'},
  {id: 'E4', vals: [1, 4, 6, 6, 5, 3, 3], total: 28, tone: 'accent',
    tipZh: '合并 4 步首步关 CA：开编译 28/56（关编译达 31/56），保留与 F4 接近的纹理鲁棒性（5/8）。',
    tipEn: 'Merged 4-step with step-1 CA OFF: 28/56 compiled (31/56 Eager), preserving F4’s 5/8 texture robustness.'},
  {id: 'F2', vals: [2, 2, 6, 6, 5, 3, 4], total: 28, tone: 'accent',
    tipZh: '2 步去噪：总分 28/56，与 F1 同分但有 10 个案例互换胜负（F2 独赢 S2/7、S9/3、S9/7、O8/5、G4/1）。',
    tipEn: '2-step denoising: 28/56 total, tied with F1 yet flipping 10 cases (F2-only wins: S2/7, S9/3, S9/7, O8/5, G4/1).'},
  {id: 'F1', vals: [2, 4, 5, 6, 4, 4, 3], total: 28, tone: 'success',
    tipZh: '1 步直出：仅 30 次 CA（4.59 ms 去噪）便拿到 28/56，在噪声（4/8）与初态（4/8）上甚至反超 F2（独赢 O2/1、O2/2、G4/6、L8/2、L8/7）。',
    tipEn: '1-step denoising: just 30 CAs (4.59 ms) achieves 28/56, outperforming F2 on noise (4/8) & init (4/8) with 5 unique wins (O2/1, O2/2, G4/6, L8/2, L8/7).'},
  {id: 'FULL_S1', vals: [2, 5, 6, 8, 4, 3, 3], total: 31, tone: 'base',
    tipZh: '均匀调度 10 步全开：光照达到满分 8/8，Plus 开编译总计 31/56（55.4%）。',
    tipEn: 'Uniform 10-step full CA: perfect 8/8 on lighting, 31/56 (55.4%) overall on compiled Plus.'},
  {id: 'E_N_S1', vals: [2, 4, 6, 6, 4, 4, 4], total: 29, tone: 'success',
    tipZh: '均匀调度末 3 步开 CA：总分 29/56（19-vs-1 碾压 KEEP3_S1），七维表现均衡无明显短板。',
    tipEn: 'Uniform late-3 CA: 29/56 (19-vs-1 paired advantage over KEEP3_S1), balanced across all 7 perturbation axes.'},
  {id: 'KEEP3_S1', vals: [1, 2, 2, 2, 1, 1, 2], total: 11, tone: 'danger',
    tipZh: '均匀调度前 3 步开 CA：与 E_N_S1 共享相同 30% 跨度与 90 次 CA，仅 11/56（19.6%）。',
    tipEn: 'Uniform early-3 CA: identical 30% σ span and 90 CA calls as E_N_S1, yet drops to 11/56 (19.6%).'},
];

export function FastWamOodHeatmapFigure() {
  const lang = useLang();
  const en = lang === 'en';
  const [activeId, setActiveId] = useState('F1');
  const axes = en ? OOD_AXES_EN : OOD_AXES_ZH;
  const activeRow = OOD_ROWS.find(r => r.id === activeId) || OOD_ROWS[0];

  return <FigureFrame
    badge={en ? 'Fig. 4 · OOD Perturbation Matrix' : '图 4 · LIBERO-Plus 七维扰动热力矩阵'}
    caption={en
      ? 'Compiled success counts out of 8 per perturbation dimension across 56 LIBERO-Plus OOD variants (R7). Click any row to compare dimension strengths and the F1 vs F2 tie-with-10-flips behavior. Note: 48 non-language variants include official metadata suffixes in prompts; results reflect official suite behavior.'
      : 'R7 开编译状态下 10 组策略在 LIBERO-Plus 七维扰动（每维 8 例，共 56 例）上的成功数热力矩阵。点击任意策略行查看分维度特征与 F1 / F2 同分异轨详情。注：48 个非语言变体附带官方变体提示词后缀，结果对应官方套件整体表现。'}
  >
    <div className="fw-ood-wrap">
      <div className="fw-ood-scroll">
        <table className="fw-ood-table">
          <thead>
            <tr>
              <th>{en ? 'Strategy' : '策略'}</th>
              {axes.map(ax => <th key={ax}>{ax}</th>)}
              <th>{en ? 'Total / 56' : '合计 / 56'}</th>
            </tr>
          </thead>
          <tbody>
            {OOD_ROWS.map(row => {
              const isSel = row.id === activeId;
              return <tr
                key={row.id}
                className={`${isSel ? 'is-selected' : ''} is-${row.tone}`}
                onClick={() => setActiveId(row.id)}
                tabIndex={0}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveId(row.id); } }}
              >
                <td className="fw-ood-id">{row.id}</td>
                {row.vals.map((v, i) => {
                  const pct = Math.round((v / 8) * 100);
                  const tone = v <= 1 ? 'low' : v >= 6 ? 'high' : 'mid';
                  return <td key={i} className={`fw-ood-cell is-${tone}`} style={{'--cell-pct': `${pct}%`}}>{v}</td>;
                })}
                <td className="fw-ood-total">{row.total} <small>({((row.total / 56) * 100).toFixed(1)}%)</small></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>

      <div className="fw-ood-foot">
        <div className="fw-ood-tip">
          <span className="dl-panel-num is-accent">{activeRow.id}</span>
          <p>{en ? activeRow.tipEn : activeRow.tipZh}</p>
        </div>
        <div className="fw-tie-strip">
          <span className="fw-tie-title">{en ? 'F1 vs F2 (Both 28/56 · 10 Cases Flipped)' : 'F1 对 F2（同为 28/56 · 10 例胜负互换）'}</span>
          <div className="fw-tie-bar" role="img" aria-label={en ? '23 both pass, 5 F1 only, 5 F2 only, 23 both fail' : '23 共同成功，5 仅 F1 成功，5 仅 F2 成功，23 共同失败'}>
            <span className="is-both-pass" style={{flexGrow: 23}}>{en ? '23 Both Pass' : '23 共胜'}</span>
            <span className="is-f1" style={{flexGrow: 5}}>5 F1</span>
            <span className="is-f2" style={{flexGrow: 5}}>5 F2</span>
            <span className="is-both-fail" style={{flexGrow: 23}}>{en ? '23 Both Fail' : '23 共败'}</span>
          </div>
        </div>
      </div>
    </div>
  </FigureFrame>;
}
