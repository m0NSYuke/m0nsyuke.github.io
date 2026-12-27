# Fast-WAM Inference Acceleration: Engineering Optimization and Empirical Findings

> **Staged Technical Report (Ongoing)**: This report synthesizes **seven rounds of closed-loop and fixed-replay experiments (10,464 closed-loop policy rollouts)** plus offline trajectory-dynamics verification conducted on **Fast-WAM** (public frozen checkpoint `libero_uncond_2cam224.pt`, step 21,700, zero retraining) on NVIDIA RTX 5090 GPUs. We evaluate `torch.compile`, one-step / few-step denoising (`F1 / F2 / F4 / E4`), and late-only action cross-attention (`E_N`: steps 1–7 OFF, steps 8–10 ON) across latency, closed-loop success, and behavioral trade-offs. Subsequent rounds (full 2,000-episode few-step validation, upstream T5 caching, and single-step counterfactual probes) will continue to be appended here.

## 1. Optimization Overview & Dynamic Telemetry

Even when future video generation is disabled at test time (`infer_action`), a single Fast-WAM action-chunk decision executes a sequential pipeline: **Online Text Encoding (UMT5-XXL) → Image Encoding (VAE) → 30-Layer Video Backbone Prefill (KV Cache) → 30-Layer Action Expert 10-Step Flow-Matching Denoising** (producing a `32 × 7` action chunk, executing the first 10 steps per replanning).

On a single GeForce RTX 5090 (BF16, dual 224×224 views, batch size 1, seed 42), the uncompiled Eager baseline (`FULL`) takes **480.84–491.50 ms** per chunk—with the 10-step denoising loop (300 action blocks, 300 direct cross-attention calls) consuming **~81.5%** of end-to-end latency. By layering `torch.compile`, late-only CA scheduling, and step compression down to one-step denoising, action denoising drops to **4.59 ms (−90.1%)** and total latency reaches **71.19–71.42 ms (~14.0 chunks/s)**.

Interact with the live telemetry dashboard below to step through each optimization stage and watch how the latency bottleneck shifts:

```figure
fastwam-hero-metrics
```

### Engineering Takeaway: Amdahl's Law & the Upstream Bottleneck Floor

In our R1 instrumented stage breakdown (compiled total `113.405 ms` vs. Eager `493.426 ms`):

| Pipeline Stage (RTX 5090 · BF16 · Per Chunk) | Compile OFF (ms) | Compile ON (ms) | Compiled Share | Compile Delta (ms) |
| --- | --- | --- | --- | --- |
| 10-Step Action Denoising (30 layers × 10 steps) | 403.388 | 46.433 | 40.94% | −356.954 |
| Online Text Encoding (UMT5-XXL) | 26.174 | 26.548 | 23.41% | +0.374 |
| Video Backbone Prefill (30-layer KV) | 39.901 | 16.376 | 14.44% | −23.524 |
| Unattributed Inside Model | 10.248 | 10.327 | 9.11% | +0.079 |
| VAE Image Encoding (Dual 224²) | 7.428 | 7.589 | 6.69% | +0.161 |
| Pre/Post-processing, KV Copy & Other | 6.287 | 6.132 | 5.41% | −0.155 |
| **Instrumented Total** | **493.426** | **113.405** | **100.00%** | **−380.021** |

This breakdown splits Fast-WAM acceleration into two distinct regimes:
1. **Regime 1 (Denoising-bound)**: `torch.compile` alone compresses action denoising from `403.39 ms` to `46.43 ms` (`93.9%` of total compile savings), and algorithmic reductions (`E_N`, `F4`, `F2`, `F1`) drive it further down to `4.59 ms`.
2. **Regime 2 (Upstream-bound)**: Once denoising falls to `4.59 ms` (**6.4%** of `71.19 ms`), the **~65–67 ms** upstream floor—led by online UMT5-XXL (`26.55 ms`) and Video Prefill (`16.38 ms`)—dominates total latency and sets the agenda for Stage 2.

---

## 2. Core Highlights: Late-Only CA (`E_N`) & One-Step / Few-Step Denoising

While keeping all 30 video KV layers, mixed self-attention (attending to video KV), and FFN intact, we validated two training-free acceleration levers: **(a) denoising-time direct CA pruning (`E_N`)** and **(b) step-count compression (`F4 / E4 / F2 / F1`)**.

### 2.1 Skip Steps 1–7 CA, Enable Steps 8–10 (`E_N`): Full 2,000-Episode Validation

Inside each action block, action tokens receive conditioning both indirectly via mixed self-attention over video KV and directly via a dedicated cross-attention branch (`norm3 + CrossAttention + residual`) reading text and proprioception (`TP`). **`E_N`** bypasses only this direct CA branch (`N`) on denoising steps 1–7 and restores `TP` on steps 8–10—slashing direct CA calls by **70% (300 → 90)**.

Across the complete Standard LIBERO suite (40 tasks × 50 paired initial states = **2,000 closed-loop episodes**, `compile` ON, `shift=5.0`):

| Suite (500 Episodes Each) | FULL (300 CA) | ALL_N (0 CA) | **E_N (1–7 OFF / 8–10 ON · 90 CA)** | E_N vs. FULL |
| --- | --- | --- | --- | --- |
| Spatial | 489 (97.80%) | 217 (43.40%) | **487 (97.40%)** | −0.40 pp (−2) |
| Object | 496 (99.20%) | 409 (81.80%) | **497 (99.40%)** | +0.20 pp (+1) |
| Goal | 477 (95.40%) | 198 (39.60%) | **479 (95.80%)** | +0.40 pp (+2) |
| Long | 471 (94.20%) | 231 (46.20%) | **478 (95.60%)** | +1.40 pp (+7) |
| **All 2,000 Episodes** | **1,933 (96.65%)** | **1,055 (52.75%)** | **1,941 (97.05%)** | **+0.40 pp (+8)** |
| End-to-End Wall Clock (Replay) | 113.019 ms | 93.286 ms | **99.807 ms (−11.69%)** | −13.21 ms |
| 10-Step Denoising CUDA Event | 46.437 ms | 27.574 ms | **33.235 ms (−28.43%)** | −13.20 ms |
| Total Control Steps (2,000 eps) | 311,089 | 665,094 (+113.8%) | **307,487 (−1.16%)** | −3,602 steps |

*Note: Stratified task-cluster bootstrap (10,000 draws) gives a 95% CI of `[−0.10, +0.95] pp` (25 Fail→Pass vs. 17 Pass→Fail; on the 32 unseen tasks outside pilot selection, 1,600 episodes shift `1,543 → 1,548`). Rather than claiming a statistically proven accuracy gain, the solid engineering result is **matching full-model accuracy across 2,000 episodes while cutting denoising time by 28.43% and end-to-end latency by 11.69%**. Across the **886** cases where `FULL` succeeded and `ALL_N` failed, restoring just the last 3 steps of CA recovered **876 / 886 (98.87%)**.*

### 2.2 Why Steps 8–10 Beat Steps 1–3 (`E_N` vs. `KEEP3`) — Even Under Equal Integration Spans

Under the default `shift=5.0` schedule ($\sigma(u) = \frac{s u}{1 + (s - 1)u}$), steps 1–3 span only `7.89%` of $\sigma$ while steps 8–10 span `68.18%`. To decouple timing from step size, R6 and R7 added the exact mirror control **`KEEP3` (steps 1–3 CA ON, 4–10 OFF; same 90 CA calls and latency)** and re-tested both under a **uniform `shift=1.0` schedule** where both windows cover **exactly `30.00%` of $\sigma$**:

- **Default `shift=5.0` (compiled)**: Standard ID `E_N` **24/24 (100%)** vs. `KEEP3` **14/24 (58.3%)** (`+41.67 pp`); LIBERO-Plus `E_N` **27/56 (48.2%)** vs. `KEEP3` **10/56 (17.9%)** (`+30.36 pp`).
- **Equal-span `shift=1.0` (compiled)**: Standard ID `E_N_S1` **24/24 (100%)** vs. `KEEP3_S1` **16/24 (66.7%)** (`+33.33 pp`); LIBERO-Plus `E_N_S1` **29/56 (51.8%)** vs. `KEEP3_S1` **11/56 (19.6%)** (**`+32.14 pp`**, `19-vs-1` paired advantage, 95% cluster CI `[+16.1, +46.4] pp`).

Scrub or play the trajectory simulator below to watch the **Step 7 → Step 8 rank reversal** occur on `56/56` Plus inputs and `100/100` ID inputs (`shift=5`):

```figure
fastwam-ca-schedule
```

**Phase-1 Offline Contraction Decomposition**:
Decomposing each step's deviation update relative to `FULL` yields:

$$\delta_{k+1} - \delta_k = \underbrace{\Delta\sigma_k\,[v^{m}(x_k^{F}) - v^{\mathrm{TP}}(x_k^{F})]}_{\text{Direct CA Term } A} + \underbrace{\Delta\sigma_k\,[v^{m}(x_k^{m}) - v^{m}(x_k^{F})]}_{\text{State-Response Term } B} + \varepsilon$$

Offline verification across 100 standard replay trajectories revealed a subtle finding: **even when CA stays OFF, the state-response term $B$ is contractive on 100/100 inputs** (median step-8 ratio $\rho = 0.8136$ vs. theoretical noise ratio $r = \sigma'/\sigma = 0.8148$). `KEEP3` diverges (`3.64×` by step 10) because continuing to bypass CA injects a larger positive direct term $A$ (`+0.0198 → +0.0382 → +0.1031`) that overwhelms $B$ (`−0.0054 → −0.0156 → −0.0665`). In contrast, `E_N` zeroes $A$ at step 8, snapping its extrapolated endpoint $y = x - \sigma v$ within `0.0029` of `FULL` (`−97.4%`) so the final three Euler steps contract the state gap by **93.1%** (`0.0364 → 0.00246`).

### 2.3 One-Step (`F1`), Two-Step (`F2`), and Merged Four-Step (`F4 / E4`) Denoising

Given that early steps tolerate CA removal and exhibit high velocity-perturbation alignment (`cos = 0.996–0.997` between steps 1 and 4), R6 and R7 pushed further to compress the number of denoising evaluations directly on the frozen weights:
- **Merged 4-step (`F4 / E4`)**: Keeps original nodes `{0, 7, 8, 9, 10}`, collapsing steps 1–7 (`31.82%` span) into one initial step while retaining the final 3 steps verbatim (`F4`: all 4 CA ON = 120; `E4`: step 1 CA OFF = 90).
- **Native 2-step (`F2`)**: Evaluates velocity twice at $\sigma \in \{1, 5/6, 0\}$ (60 CA calls).
- **One-step (`F1`)**: Single velocity evaluation at $\sigma = 1.0 \to 0$ (**30 CA calls**, **−90%** denoising compute).

| Few-Step Strategy (R7 · Compiled · `shift=5.0`) | Steps / CA | ID Wall (ms) | Plus Wall (ms) | Denoise Kernel (ms) | Standard ID (24) | Plus OOD (56) |
| --- | --- | --- | --- | --- | --- | --- |
| `FULL` (10-step baseline) | 10 / 300 | 115.94 | 111.01 | 46.14 (base) | 24/24 (100%) | 29/56 (51.8%) |
| `E_N` (1–7 OFF / 8–10 ON) | 10 / 90 | 100.87 | 98.11 | 32.92 (−28.7%) | 24/24 (100%) | 27/56 (48.2%) |
| **`F4` (Merged 4-step, all CA ON)** | 4 / 120 | 89.46 | 83.40 | 18.42 (−60.1%) | 23/24 (95.8%) | **30/56 (53.6%)** |
| **`E4` (Merged 4-step, step-1 OFF)** | 4 / 90 | 88.72 | 81.47 | 16.54 (−64.2%) | 23/24 (95.8%) | 28/56 (50.0%) |
| **`F2` (2-step native)** | 2 / 60 | 77.59 | 74.71 | 9.21 (−80.0%) | **24/24 (100%)** | 28/56 (50.0%) |
| **`F1` (1-step direct)** | **1 / 30** | **71.42** | **71.19** | **4.59 (−90.1%)** | 23/24 *(Eager 24/24)* | **28/56 (50.0%)** |

Three takeaways stand out:
1. **One-step `F1` punches far above its compute budget**: Cutting denoising to **4.59 ms (−90.1%)** yields **71.19–71.42 ms (~14.0 chunks/s)** and scores **28/56 (50.0%)** on compiled LIBERO-Plus—tying 2-step `F2`, trailing 10-step `FULL` by just 1 variant, and beating 10-step `KEEP3` (`10/56`) by **+32.14 pp** with one-third the CA calls. This proves the initial velocity at $\sigma = 1$ already carries substantial task signal (`F1` lands closer to `FULL` than `KEEP3` on `54/56` Plus chunks).
2. **Step compression drives 93% of `FULL → E4` savings**: Under `compile` ON (R6 paired timing), `FULL → F4` saves `27.42 ms` (`93.18%`) while dropping step-1 CA (`F4 → E4`) adds another `2.01 ms`. Notably, `F4` reaches the highest compiled `shift=5.0` Plus score (**30/56, 53.6%**), and Eager `E4` reaches **31/56 (55.4%)**.
3. **Same score, different winners (`F1` vs. `F2`)**: Despite tying at `28/56`, `F1` and `F2` flip outcomes on **10 out of 56 variants** (`23` both pass, `23` both fail, `5` F1-only, `5` F2-only). Full 2,000-episode validation is still required before claiming lossless one-step equivalence.

Click any strategy row in the LIBERO-Plus 7-axis OOD perturbation matrix below to inspect per-axis strengths and the `F1 / F2` trade-off:

```figure
fastwam-ood-heatmap
```

---

## 3. Comprehensive Comparison: CA On/Off & `torch.compile` On/Off

To keep engineering compilation gains strictly separated from algorithmic pruning gains, R7 evaluated all 10 strategies under both **Compile OFF (Eager)** and **Compile ON (`compile_action_infer=True`)** across identical initial states and fixed replay inputs.

Explore every trade-off interactively across domains, compile modes, and latency scopes:

```figure
fastwam-compile-pareto
```

### 3.1 `torch.compile` OFF vs. ON: Latency Scaling, Memory & Closed-Loop Flips

Complete R7 paired comparison (Plus 56 first-observation replay × 3 repeats for wall clock & CUDA Event denoising; closed-loop ID /24 & Plus /56):

| Strategy | Eager Wall (ms) | Compile Wall (ms) | Compile Speedup | Denoise: OFF → ON (ms) | ID (OFF→ON /24) | Plus (OFF→ON /56) | Plus Compile Flips |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FULL` | 480.84 | 111.01 | **4.33×** | 391.65 → 46.14 (8.49×) | 23 → 24 | 27 → 29 | +3 / −1 |
| `E_N` | 384.70 | 98.11 | **3.92×** | 293.84 → 32.92 (8.93×) | 24 → 24 | 27 → 27 | +2 / −2 |
| `KEEP3` | 387.42 | 98.07 | **3.95×** | 296.19 → 32.92 (9.00×) | 12 → 14 | 10 → 10 | +1 / −1 |
| `F4` | 245.56 | 83.40 | **2.94×** | 159.48 → 18.42 (8.66×) | 24 → 23 | 28 → 30 | +2 / −0 |
| `E4` | 229.15 | 81.47 | **2.81×** | 144.37 → 16.54 (8.73×) | 24 → 23 | 31 → 28 | +0 / −3 |
| `F2` | 167.49 | 74.71 | **2.24×** | 79.30 → 9.21 (8.61×) | 24 → 24 | 29 → 28 | +2 / −3 |
| `F1` | 128.05 | 71.19 | **1.80×** | 39.91 → 4.59 (8.69×) | 24 → 23 | 27 → 28 | +5 / −4 |
| `FULL_S1` | 481.68 | 111.58 | **4.32×** | 394.70 → 46.18 (8.55×) | 24 → 24 | 32 → 31 | +3 / −4 |
| `E_N_S1` | 382.15 | 97.94 | **3.90×** | 296.83 → 32.93 (9.01×) | 24 → 24 | 33 → 29 | +2 / −6 |
| `KEEP3_S1` | 381.73 | 98.39 | **3.88×** | 296.35 → 32.92 (9.00×) | 15 → 16 | 14 → 11 | +1 / −4 |

Four engineering conclusions emerge from the compile comparison:
1. **Constant kernel acceleration, bounded end-to-end multiplier**: `torch.compile` accelerates the action-denoising kernel consistently by **8.49×–9.01×** across all 10 strategies. End-to-end gains taper from **4.33×** (`FULL`) to **1.80×** (`F1`) strictly because the ~65 ms non-denoising floor remains uncompiled/fixed.
2. **Flat memory footprint, one-time warmup**: Steady-state allocated VRAM stays constant at **23.258 GiB** (GPU-sampled peak `24.31 GiB`), while GPU utilization doubles (`23.2% → 49.1%`). The sole trade-off is a one-time **16.88 s** first-call compilation warmup (vs. `1.26 s` Eager).
3. **Tiny numerical drift, bidirectional boundary flips**: Offline BF16 action MAE between Eager and Compiled is just `0.00134` with **100%** gripper sign agreement. In closed-loop rollouts, contact sensitivity turns minor BF16 deltas into bidirectional flips (`9/240` ID pairs, `49/560` Plus pairs), showing **no systematic accuracy loss** from compilation while underscoring why small-pilot ±1–2 episode margins must be interpreted conservatively.
4. **Honest speedup attribution**: The headline **6.75×–6.81×** reduction from Eager `FULL` (`480.8–486.6 ms`) to Compiled `F1` (`71.2–71.4 ms`) combines compilation (`4.33×`) and 10→1 step reduction (`1.56×–1.62×` within compiled mode).

### 3.2 CA On vs. Off: Avoiding the "Faster Call, Slower Episode" Trap

Comparing `FULL` (300 CA), `E_N` (90 CA late), `L_N` (270 CA, step 10 OFF), `KEEP3` (90 CA early), and `ALL_N` (0 CA) exposes a critical closed-loop pitfall:

| CA Schedule (Compiled · `shift=5.0`) | Per-Call Wall (ms) | First-10 Trans. Norm | Dir. Cosine | Success (Full / Pilot) | Control-Step Delta | Closed-Loop Cost Reality |
| --- | --- | --- | --- | --- | --- | --- |
| `FULL` (300 CA) | 113.02 / 111.01 | 100.00% | 1.00000 | 96.65% (2,000) · 24/24 | Baseline | Baseline (56 Plus policy: 199.3 s) |
| **`E_N` (90 CA · Steps 8–10)** | **99.81 / 98.11** | **99.94%** | **0.99999** | **97.05% (2,000) · 24/24** | **−1.16% (co-win med 0)** | **True speedup** (est. −12.7% full, Plus 181.7 s) |
| `L_N` (270 CA · Step 10 OFF) | 111.52 (−1.75%) | 78.47% | 0.99457 | 11/24 (45.8%) | +145.7% (8,711 vs 3,546) | Severe regression (saves 2 ms, loses 13/24) |
| `KEEP3` (90 CA · Steps 1–3) | 98.07 (−11.7%) | 78.57% *(Plus 74.4%)* | 0.99477 | 14/24 · Plus 10/56 | +122.6% ID / +36.3% Plus | **Trap** (56 Plus policy inflates to 237.9 s) |
| `ALL_N` (0 CA · All OFF) | 93.29 (−18.1%) | 78.57% (−21.43%) | 0.99472 | **52.75% (2,000)** | **+113.8% (665,094)** | **Dual-GPU wall clock +64.7%** (2h28m → 4h04m) |

Why do `ALL_N`, `KEEP3`, and `L_N` backfire? Bypassing late direct CA does **not** mispoint the robot (translation direction cosine stays `0.9947`), but systematically shrinks **translation command magnitude by 21.4%–25.6%** (`79.7%` of squared error is pure amplitude shrinkage) and delays initial gripper closure by ~10 control steps. Even on the `1,047` episodes where both `FULL` and `ALL_N` succeed, `ALL_N` requires **+41.0%** more replanning calls—wiping out its `+22.1%` per-call speedup margin. Only amplitude-preserving designs (`E_N`, `F4`, `E4`, `F2`, `F1`) convert per-call latency reductions into genuine closed-loop time savings (`199.3 s → 138.3 s` cumulative policy time on 56 Plus variants).

---

## 4. Seven-Round Archive & Staged Boundaries

| Round | Focus | Closed-Loop Rollouts | Verified Scope & Takeaways |
| --- | --- | --- | --- |
| R1 | Single RTX 5090 baseline | 2,000 | `FULL` 96.70% (1,934/2,000), 491.5 → 113.0 ms compile baseline & stage profiling |
| R2 | Full CA bypass (`ALL_N`) | 4,000 | `FULL` 96.65% (1,933) vs. `ALL_N` 52.75% (1,055); amplitude shrinkage & wall-clock inversion |
| R3 | `shift=5.0` 13-condition ablation | 312 | 8 tasks × 3 inits × 13 configs; `E_N` 24/24 vs. `L_N` 11/24 + 4,000 velocity probes |
| R4 | `shift=1.0` uniform 13-condition | 312 | `E_N` repeats 24/24; step size amplifies step 10, yet timing asymmetry persists |
| R5 | Full 2,000-episode `E_N` validation | 2,000 | `E_N` 97.05% (1,941/2,000), recovers 876/886 `ALL_N` failures, −28.43% denoising |
| R6 | Mirror `KEEP3` & merged 4-step | 240 | 5 strategies × 2 compile modes × 24 inits; Step 7→8 reversal & `F4 / E4` attribution |
| R7 | Unified ID + LIBERO-Plus benchmark | 1,600 | 10 strategies × 2 compile modes × (24 ID + 56 Plus); equal-span `E_N_S1` vs `KEEP3_S1` & `F2 / F1` |
| Phase 1 | Offline contraction decomposition | 0 (offline) | Bit-exact reconstruction of 4,752,384 scalars separating direct term $A$ from contraction $B$ |

**Explicit Scope Limits**: All runs share a frozen public checkpoint, `seed=42`, and MuJoCo LIBERO simulation. While `E_N` is validated on all **2,000** standard episodes, **`F1 / F2 / F4 / E4` are currently at paired pilot scale (24 ID + 56 Plus)** and do not yet establish full-suite non-inferiority. On LIBERO-Plus, 48 non-language variants include official prompt metadata suffixes and are interpreted as end-to-end suite performance.

---

## 5. Roadmap for Upcoming Updates

As an ongoing staged report, future updates will expand this work along three tracks:

1. **Breaking the 65 ms upstream floor (toward 20+ Hz)**: With `F1` reducing denoising to `4.59 ms`, online UMT5-XXL text encoding (`26.55 ms`) now accounts for over 37% of total latency. Caching per-task text embeddings can immediately shave ~26 ms (pushing `F1` toward **~45 ms / 22 Hz**), paired with cross-step visual/KV reuse studies.
2. **Full 2,000-episode validation of `F1 / F2 / F4 / E4`**: Scaling one-step and few-step policies across the entire 40-task LIBERO benchmark and broader LIBERO-Plus perturbations with multi-seed confidence bounds.
3. **Single-step counterfactual probes (`D1_Local_Global`)**: Disabling CA on a single isolated step (1, 4, 7, or 10) from identical states before restoring `TP`, directly measuring perturbation retention across noise levels to close the causal loop from local velocity deltas to closed-loop grasping outcomes.

---

*Staged Milestone · 2026.12.27 · Upcoming experiments and real-robot latency profiles will continue to be appended to this report.*
