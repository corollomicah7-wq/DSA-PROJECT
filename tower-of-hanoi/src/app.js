class Stack {
  constructor(name = 'Stack', initialItems = []) {
    this.name = name;
    this.items = [...initialItems];
  }

  push(item) {
    this.items.push(item);
  }

  pop() {
    if (this.isEmpty()) return undefined;
    return this.items.pop();
  }

  peek() {
    if (this.isEmpty()) return undefined;
    return this.items[this.items.length - 1];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }

  toArray() {
    return [...this.items];
  }
}

// ----------------------------------------------------------------------------
// 2. RETRO 8-BIT SOUND EFFECTS (Web Audio API)
// ----------------------------------------------------------------------------
const retroSfx = (() => {
  let audioCtx = null;

  function getContext() {
    if (!state.sfxOn || typeof window === 'undefined') return null;
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'square', gainVal = 0.05, delay = 0) {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    click: () => playTone(520, 0.05, 'square', 0.04),
    pickup: () => {
      playTone(440, 0.06, 'square', 0.05, 0);
      playTone(660, 0.08, 'square', 0.05, 0.05);
    },
    place: () => {
      playTone(587.33, 0.06, 'square', 0.05, 0);
      playTone(880, 0.09, 'square', 0.05, 0.05);
    },
    error: () => {
      playTone(190, 0.12, 'sawtooth', 0.06, 0);
      playTone(140, 0.16, 'sawtooth', 0.06, 0.11);
    },
    win: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        playTone(freq, 0.14, 'square', 0.06, i * 0.1);
      });
    },
  };
})();

// ----------------------------------------------------------------------------
// 3. TOWER OF HANOI DSA ENGINE (Disks, Rules, & Recursive Solver)
// ----------------------------------------------------------------------------
const DISK_COLOR_CLASSES = ['disk-c1', 'disk-c2', 'disk-c3', 'disk-c4', 'disk-c5', 'disk-c6', 'disk-c7'];

function createDisks(count) {
  const disks = [];
  for (let size = 1; size <= count; size++) {
    const colorClass = DISK_COLOR_CLASSES[(size - 1) % DISK_COLOR_CLASSES.length];
    const widthPercent = count === 1 ? 55 : 32 + ((size - 1) / (count - 1)) * (92 - 32);
    disks.push({
      id: size,
      size,
      colorClass,
      widthPercent,
    });
  }
  return disks;
}

function initializeRods(diskCount) {
  const allDisks = createDisks(diskCount);
  const rods = {
    A: new Stack('Peg A'),
    B: new Stack('Peg B'),
    C: new Stack('Peg C'),
  };
  for (let i = allDisks.length - 1; i >= 0; i--) {
    rods.A.push(allDisks[i]);
  }
  return rods;
}

function validateMove(movingDisk, targetTopDisk) {
  if (!targetTopDisk) return { valid: true };
  if (movingDisk.size > targetTopDisk.size) {
    return {
      valid: false,
      reason: `RULE VIOLATION: DISK ${movingDisk.size} CANNOT SIT ON SMALLER DISK ${targetTopDisk.size}!`,
    };
  }
  return { valid: true };
}

function calculateMinMoves(diskCount) {
  return Math.pow(2, diskCount) - 1;
}

// Recursive Tower of Hanoi algorithm generating every step & Call Stack snapshot
function generateAlgorithmSteps(diskCount) {
  const steps = [];
  const rods = {
    A: Array.from({ length: diskCount }, (_, i) => diskCount - i),
    B: [],
    C: [],
  };
  const callStack = [];

  function solveHanoi(n, source, target, auxiliary, depth) {
    callStack.push({ n, source, target, auxiliary, depth });

    if (n === 1) {
      rods[target].push(rods[source].pop());
      steps.push({
        stepIndex: steps.length + 1,
        diskSize: 1,
        fromRod: source,
        toRod: target,
        recursionDepth: depth,
        isBaseCase: true,
        subproblemLabel: `Base Case: Peg ${source} -> ${target}`,
        explanation: `Base Case reached (n = 1): Move smallest Disk 1 directly from Peg ${source} to Peg ${target}.`,
        rodsSnapshot: { A: [...rods.A], B: [...rods.B], C: [...rods.C] },
        callStack: callStack.map(frame => ({ ...frame })),
      });
      callStack.pop();
      return;
    }

    // Step 1: Move top n - 1 disks from source to auxiliary
    solveHanoi(n - 1, source, auxiliary, target, depth + 1);

    // Step 2: Move remaining largest disk n from source to target
    rods[target].push(rods[source].pop());
    steps.push({
      stepIndex: steps.length + 1,
      diskSize: n,
      fromRod: source,
      toRod: target,
      recursionDepth: depth,
      isBaseCase: false,
      subproblemLabel: `Move Disk ${n}: Peg ${source} -> ${target}`,
      explanation: `Recursive Step: Subproblem 1 finished. Move Disk ${n} directly from Peg ${source} to Peg ${target}.`,
      rodsSnapshot: { A: [...rods.A], B: [...rods.B], C: [...rods.C] },
      callStack: callStack.map(frame => ({ ...frame })),
    });

    // Step 3: Move n - 1 disks from auxiliary to target
    solveHanoi(n - 1, auxiliary, target, source, depth + 1);

    callStack.pop();
  }

  solveHanoi(diskCount, 'A', 'C', 'B', 1);
  return steps;
}

function getNextOptimalHint(rodsObj, diskCount) {
  const rodC = rodsObj.C.toArray();
  if (rodC.length === diskCount) return null;

  const steps = generateAlgorithmSteps(diskCount);
  const current = {
    A: rodsObj.A.toArray().map(d => d.size),
    B: rodsObj.B.toArray().map(d => d.size),
    C: rodC.map(d => d.size),
  };

  const matches = snap =>
    snap.A.length === current.A.length &&
    snap.B.length === current.B.length &&
    snap.C.length === current.C.length &&
    snap.A.every((v, i) => v === current.A[i]) &&
    snap.B.every((v, i) => v === current.B[i]) &&
    snap.C.every((v, i) => v === current.C[i]);

  if (current.A.length === diskCount && steps.length > 0) {
    const first = steps[0];
    return {
      fromRod: first.fromRod,
      toRod: first.toRod,
      advice: `OPTIMAL MOVE: MOVE DISK ${first.diskSize} FROM PEG ${first.fromRod} TO PEG ${first.toRod}.`,
    };
  }

  for (let i = 0; i < steps.length - 1; i++) {
    if (matches(steps[i].rodsSnapshot)) {
      const next = steps[i + 1];
      return {
        fromRod: next.fromRod,
        toRod: next.toRod,
        advice: `NEXT OPTIMAL: MOVE DISK ${next.diskSize} FROM PEG ${next.fromRod} TO PEG ${next.toRod}.`,
      };
    }
  }

  for (const from of ['A', 'B', 'C']) {
    const fromArr = rodsObj[from].toArray();
    if (!fromArr.length) continue;
    const topFrom = fromArr[fromArr.length - 1];
    for (const to of ['A', 'B', 'C']) {
      if (from === to) continue;
      const toArr = rodsObj[to].toArray();
      const topTo = toArr.length ? toArr[toArr.length - 1] : null;
      if (!topTo || topFrom.size < topTo.size) {
        return {
          fromRod: from,
          toRod: to,
          advice: `TRY MOVING DISK ${topFrom.size} FROM PEG ${from} TO PEG ${to}.`,
        };
      }
    }
  }
  return null;
}

const JAVASCRIPT_CODE = `function solveHanoi(n, source, target, auxiliary) {
  // Base case: Only 1 disk to move
  if (n === 1) {
    console.log(\`Move disk 1 from \${source} to \${target}\`);
    return;
  }

  // Step 1: Move top n-1 disks from source to auxiliary
  solveHanoi(n - 1, source, auxiliary, target);

  // Step 2: Move the nth (largest) disk from source to target
  console.log(\`Move disk \${n} from \${source} to \${target}\`);

  // Step 3: Move n-1 disks from auxiliary to target
  solveHanoi(n - 1, auxiliary, target, source);
}

solveHanoi(3, 'A', 'C', 'B');`;

const PYTHON_CODE = `def solve_hanoi(n, source, target, auxiliary):
    # Base case: Only 1 disk to move
    if n == 1:
        print(f"Move disk 1 from {source} to {target}")
        return

    # Step 1: Move top n-1 disks from source to auxiliary
    solve_hanoi(n - 1, source, auxiliary, target)

    # Step 2: Move the nth (largest) disk from source to target
    print(f"Move disk {n} from {source} to {target}")

    # Step 3: Move n-1 disks from auxiliary to target
    solve_hanoi(n - 1, auxiliary, target, source)

solve_hanoi(3, 'A', 'C', 'B')`;

// ----------------------------------------------------------------------------
// 4. APPLICATION STATE
// ----------------------------------------------------------------------------
const MAX_HEARTS = 3;

const state = {
  view: 'home', // 'home' | 'game' | 'visualizer'
  score: 0,
  level: 3,
  hearts: MAX_HEARTS,
  unlimitedLives: false,
  sfxOn: true,

  // Play mode
  diskCount: 3,
  rods: initializeRods(3),
  selectedRod: null,
  moveCount: 0,
  moveHistory: [],
  errorMessage: null,
  hint: null,
  seconds: 0,
  timerActive: false,
  isWon: false,
  isGameOver: false,
  showResetConfirm: false,

  // Solver mode
  solverDiskCount: 3,
  solverSteps: generateAlgorithmSteps(3),
  solverStepIndex: 0,
  solverPlaying: false,
  solverSpeed: 1,
  codeTab: 'both',
  copiedLang: null,
};

let gameTimerInterval = null;
let solverInterval = null;
let errorTimeout = null;

function formatTime(totalSecs) {
  const mins = Math.floor(totalSecs / 60).toString().padStart(2, '0');
  const secs = (totalSecs % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

function syncGameTimer() {
  if (state.timerActive && !state.isWon && !state.isGameOver) {
    if (!gameTimerInterval) {
      gameTimerInterval = setInterval(() => {
        state.seconds += 1;
        const timerEl = document.getElementById('game-timer-display');
        if (timerEl) timerEl.textContent = formatTime(state.seconds);
      }, 1000);
    }
  } else if (gameTimerInterval) {
    clearInterval(gameTimerInterval);
    gameTimerInterval = null;
  }
}

function syncSolverTimer() {
  if (solverInterval) {
    clearInterval(solverInterval);
    solverInterval = null;
  }
  if (state.solverPlaying && state.view === 'visualizer') {
    const delayMs = Math.round(1200 / state.solverSpeed);
    solverInterval = setInterval(() => {
      if (state.solverStepIndex >= state.solverSteps.length) {
        state.solverPlaying = false;
        retroSfx.win();
        syncSolverTimer();
        render();
        return;
      }
      state.solverStepIndex += 1;
      retroSfx.place();
      render();
    }, delayMs);
  }
}

function setError(msg) {
  state.errorMessage = msg;
  if (errorTimeout) clearTimeout(errorTimeout);
  if (msg) {
    errorTimeout = setTimeout(() => {
      state.errorMessage = null;
      render();
    }, 4000);
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ----------------------------------------------------------------------------
// 5. HTML VIEW TEMPLATES
// ----------------------------------------------------------------------------
function renderDiskHtml(disk, isSelected = false, isTop = false) {
  const classes = ['disk', disk.colorClass];
  if (isTop) classes.push('is-top');
  if (isSelected) classes.push('is-selected');

  return `
    <div style="width: ${disk.widthPercent}%" aria-label="Disk ${disk.size}" class="${classes.join(' ')}">
      <div class="disk-highlight"></div>
      <div class="disk-shade"></div>
      <span class="disk-label">${disk.size}</span>
    </div>
  `;
}

function renderNavbarHtml() {
  const navItems = [
    { id: 'home', label: 'HOME' },
    { id: 'game', label: 'PLAY' },
    { id: 'visualizer', label: 'SOLVER' },
  ];

  const heartsHtml = state.unlimitedLives
    ? `<span style="color: #ecc34b; display: inline-flex; align-items: center; gap: 4px;"><span class="heart-on">♥</span><span>INF</span></span>`
    : Array.from({ length: MAX_HEARTS })
        .map((_, idx) => `<span class="${idx < state.hearts ? 'heart-on' : 'heart-off'}">♥</span>`)
        .join('');

  return `
    <div class="site-header-wrap">
      <header class="site-header">
        <div class="header-inner">
          <button data-nav="home" class="brand-btn">
            <div class="brand-icon">
              <span class="brand-bar" style="width: 12px;"></span>
              <span class="brand-bar" style="width: 18px;"></span>
              <span class="brand-bar" style="width: 24px;"></span>
            </div>
            <span class="brand-title">HANOI<span>.DSA</span></span>
          </button>

          <nav class="nav-links">
            ${navItems
              .map(
                item => `
              <button data-nav="${item.id}" class="nav-link ${state.view === item.id ? 'active' : ''}">
                ${item.label}
              </button>`
              )
              .join('')}
          </nav>

          <div>
            <button data-nav="${state.view === 'game' ? 'visualizer' : 'game'}" class="pixel-btn btn-green">
              ${state.view === 'game' ? 'SOLVER' : 'START'}
            </button>
          </div>
        </div>

        <div class="mobile-nav">
          ${navItems
            .map(
              item => `
            <button data-nav="${item.id}" class="mobile-nav-btn ${state.view === item.id ? 'active' : ''}">
              ${item.label}
            </button>`
            )
            .join('')}
        </div>
      </header>

      <div class="status-bar">
        <div class="status-bar-inner">
          <div class="status-metrics">
            <div class="status-item">
              <span style="color: #ecc34b;">SCORE</span>
              <span>${state.score.toString().padStart(5, '0')}</span>
            </div>
            <div class="status-item">
              <span style="color: #e8a5b8;">LEVEL</span>
              <span>${state.level.toString().padStart(2, '0')}</span>
            </div>
            <div class="status-item">
              <span style="color: #7ce87c;">HP</span>
              <span style="display: inline-flex; gap: 4px; align-items: center;">${heartsHtml}</span>
            </div>
          </div>

          <div class="flex-row-wrap">
            <span class="font-vt" style="font-size: 18px; color: rgba(124,232,124,0.9);">DSA-PROJECT // RECURSION EDITION</span>
            <button id="toggle-sfx-btn" class="sfx-btn">${state.sfxOn ? 'SFX ON' : 'MUTED'}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderHomeHtml() {
  const previewDisks = createDisks(4);

  return `
    <div class="container stack-y-10">
      <div class="pixel-card-lg">
        <div class="grid-hero">
          <div style="display: flex; flex-direction: column; gap: 18px;">
            <div>
              <span class="pixel-badge badge-pink">CARTRIDGE 01 // RECURSION ENGINE</span>
            </div>

            <h1 class="hero-title">
              HANOI<span style="color: #d65a47;">.DSA</span>
              <span class="hero-sub">RECURSION EDITION</span>
            </h1>

            <p class="body-lead">
              Master recursion through classic 8-bit gameplay! Break big puzzles into smaller self-similar subproblems, trace live recursive call frames, and hit the <strong class="highlight-mark">2ⁿ - 1</strong> optimal move target.
            </p>

            <div class="flex-row-wrap" style="padding-top: 4px;">
              <button data-nav="game" class="pixel-btn btn-green btn-lg">▶ PLAY GAME</button>
              <button data-nav="visualizer" class="pixel-btn btn-mustard btn-lg">⚙ RECURSIVE SOLVER</button>
            </div>

            <div class="grid-2" style="padding-top: 14px; border-top: 3px solid #1e1e24;">
              <div class="body-copy"><strong style="color: #4e9a51;">[✓]</strong> RULE 1: MOVE ONLY 1 TOP DISK AT A TIME.</div>
              <div class="body-copy"><strong style="color: #d65a47;">[✓]</strong> RULE 2: NO LARGER DISK ON SMALLER DISK.</div>
            </div>
          </div>

          <div class="preview-box" style="display: flex; flex-direction: column; gap: 12px;">
            <div class="flex-between-wrap">
              <span class="font-pixel" style="font-size: 9px;">PREVIEW MONITOR</span>
              <span class="pixel-badge badge-mustard" style="font-size: 8px;">4 DISKS</span>
            </div>

            <div class="pixel-screen scanlines preview-stage">
              <div class="preview-peg">
                <div class="preview-pole"></div>
                <div class="peg-disks-stack" style="margin-bottom: 4px;">
                  ${previewDisks.map(d => renderDiskHtml(d)).join('')}
                </div>
                <div class="preview-base"></div>
                <span class="font-pixel" style="font-size: 8px; margin-top: 4px;">PEG A</span>
              </div>
              <div class="preview-peg">
                <div class="preview-pole"></div>
                <div class="preview-base"></div>
                <span class="font-pixel" style="font-size: 8px; margin-top: 4px;">PEG B</span>
              </div>
              <div class="preview-peg">
                <div class="preview-pole"></div>
                <div class="preview-base"></div>
                <span class="font-pixel" style="font-size: 8px; margin-top: 4px;">PEG C</span>
              </div>
            </div>

            <div class="pixel-screen flex-between-wrap" style="padding: 10px 12px;">
              <span class="font-pixel" style="font-size: 9px; color: #ecc34b;">T(4) = 2⁴ - 1:</span>
              <span class="font-pixel" style="font-size: 9px; color: #7ce87c;">15 MOVES</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 3-Step Recursion Cards -->
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <div style="text-align: center;">
          <h2 class="section-title">HOW RECURSION SOLVES HANOI</h2>
          <p class="body-lead" style="margin-top: 8px; color: rgba(30,30,36,0.8);">
            Every move follows one simple recursive pattern until reaching the base case n = 1.
          </p>
        </div>

        <div class="grid-3">
          <button data-nav="visualizer" class="pixel-card module-card">
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div class="flex-between-wrap">
                <div class="step-icon-box" style="background-color: #e8a5b8;">01</div>
                <span class="font-pixel" style="font-size: 9px; color: rgba(30,30,36,0.6);">STEP 01</span>
              </div>
              <h3 class="font-pixel" style="font-size: 12px;">MOVE N-1 TO AUX</h3>
              <p class="body-copy">Recursively shift the top n-1 disks from Source (A) to Auxiliary (B) using Target (C).</p>
            </div>
            <div class="font-pixel" style="font-size: 9px; color: #5b8c5a; padding-top: 10px; border-top: 2px solid #1e1e24;">
              WATCH IN SOLVER &gt;&gt;
            </div>
          </button>

          <button data-nav="visualizer" class="pixel-card module-card">
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div class="flex-between-wrap">
                <div class="step-icon-box" style="background-color: #ecc34b;">02</div>
                <span class="font-pixel" style="font-size: 9px; color: rgba(30,30,36,0.6);">STEP 02</span>
              </div>
              <h3 class="font-pixel" style="font-size: 12px;">BASE CASE &amp; NTH DISK</h3>
              <p class="body-copy">When n = 1, stop recursing (Base Case). Otherwise move largest Disk n directly A -&gt; C.</p>
            </div>
            <div class="font-pixel" style="font-size: 9px; color: #5b8c5a; padding-top: 10px; border-top: 2px solid #1e1e24;">
              TRACE CALL STACK &gt;&gt;
            </div>
          </button>

          <button data-nav="game" class="pixel-card module-card">
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div class="flex-between-wrap">
                <div class="step-icon-box" style="background-color: #7ce87c;">03</div>
                <span class="font-pixel" style="font-size: 9px; color: rgba(30,30,36,0.6);">STEP 03</span>
              </div>
              <h3 class="font-pixel" style="font-size: 12px;">MOVE N-1 TO TARGET</h3>
              <p class="body-copy">Recursively re-stack the n-1 disks from Auxiliary (B) onto Target (C). Time: O(2ⁿ).</p>
            </div>
            <div class="font-pixel" style="font-size: 9px; color: #5b8c5a; padding-top: 10px; border-top: 2px solid #1e1e24;">
              TEST YOURSELF IN PLAY &gt;&gt;
            </div>
          </button>
        </div>
      </div>

      <!-- About HANOI.DSA Section -->
      <section aria-labelledby="about-heading" class="pixel-card-lg" style="display: flex; flex-direction: column; gap: 22px;">
        <div class="flex-between-wrap" style="padding-bottom: 16px; border-bottom: 3px solid #1e1e24;">
          <div>
            <span class="pixel-badge badge-mustard" style="margin-bottom: 8px;">ABOUT // DSA-PROJECT</span>
            <h2 id="about-heading" class="section-title">ABOUT HANOI.DSA</h2>
          </div>
          <span class="body-copy" style="color: rgba(30,30,36,0.75);">ORIGIN: ÉDOUARD LUCAS (1883)</span>
        </div>

        <div class="grid-about">
          <div style="display: flex; flex-direction: column; gap: 16px;">
            <p class="body-lead">
              <strong style="color: #d65a47;">HANOI.DSA</strong> is an interactive learning game built for our Data Structures and Algorithms (DSA) project to make <strong>recursion</strong> tangible and fun.
            </p>
            <p class="body-lead">
              First popularized by French mathematician Édouard Lucas in 1883, the Tower of Hanoi puzzle is one of the clearest ways to see how a big problem shrinks into smaller self-similar subproblems—each peg acting as a Last-In, First-Out (LIFO) stack while function calls stack up in memory.
            </p>
            <div class="flex-row-wrap" style="padding-top: 4px;">
              <button data-nav="game" class="pixel-btn btn-pink">PLAY NOW</button>
              <button data-nav="visualizer" class="pixel-btn btn-green">INSPECT RECURSION</button>
            </div>
          </div>

          <div class="pixel-screen scanlines" style="padding: 16px; display: flex; flex-direction: column; gap: 12px;">
            <div class="font-pixel" style="font-size: 9px; color: #ecc34b; padding-bottom: 8px; border-bottom: 1px solid rgba(124,232,124,0.3);">
              CARTRIDGE SPECS // COMPLEXITY
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;" class="font-vt">
              <div class="flex-between-wrap" style="font-size: 20px; border-bottom: 1px solid rgba(124,232,124,0.16); padding-bottom: 4px;">
                <span style="color: #e8a5b8;">PARADIGM</span>
                <span style="color: #7ce87c;">DIVIDE &amp; CONQUER</span>
              </div>
              <div class="flex-between-wrap" style="font-size: 20px; border-bottom: 1px solid rgba(124,232,124,0.16); padding-bottom: 4px;">
                <span style="color: #e8a5b8;">RECURRENCE</span>
                <span style="color: #7ce87c;">T(N) = 2T(N-1) + 1</span>
              </div>
              <div class="flex-between-wrap" style="font-size: 20px; border-bottom: 1px solid rgba(124,232,124,0.16); padding-bottom: 4px;">
                <span style="color: #e8a5b8;">TIME COMPLEXITY</span>
                <span style="color: #ecc34b;">O(2ⁿ) EXPONENTIAL</span>
              </div>
              <div class="flex-between-wrap" style="font-size: 20px; border-bottom: 1px solid rgba(124,232,124,0.16); padding-bottom: 4px;">
                <span style="color: #e8a5b8;">STACK SPACE</span>
                <span style="color: #7ce87c;">O(N) CALL DEPTH</span>
              </div>
              <div class="flex-between-wrap" style="font-size: 20px;">
                <span style="color: #e8a5b8;">LIVES MODES</span>
                <span style="color: #7ce87c;">3 HEARTS / UNLIMITED</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderGameHtml() {
  const minMoves = calculateMinMoves(state.diskCount);
  const efficiency = state.moveCount === 0 ? 100 : Math.min(100, Math.round((minMoves / state.moveCount) * 100));
  const selectedDisk = state.selectedRod ? state.rods[state.selectedRod].peek() : null;

  const rodsMeta = [
    { id: 'A', name: 'PEG A', role: 'SOURCE' },
    { id: 'B', name: 'PEG B', role: 'AUXILIARY' },
    { id: 'C', name: 'PEG C', role: 'TARGET' },
  ];

  const rodsHtml = rodsMeta
    .map(({ id, name, role }) => {
      const disks = state.rods[id].toArray();
      const topDisk = disks[disks.length - 1];
      const isSelectedSource = state.selectedRod === id;
      const canReceive = selectedDisk && state.selectedRod !== id && (!topDisk || selectedDisk.size < topDisk.size);
      const isInvalidDrop = selectedDisk && state.selectedRod !== id && topDisk && selectedDisk.size > topDisk.size;
      const isHintSource = state.hint && state.hint.fromRod === id;
      const isHintTarget = state.hint && state.hint.toRod === id;

      const pegClasses = ['peg-box'];
      if (isSelectedSource) pegClasses.push('is-selected');
      else if (canReceive) pegClasses.push('can-drop');
      else if (isInvalidDrop) pegClasses.push('invalid-drop');
      if (isHintSource) pegClasses.push('hint-src');
      if (isHintTarget) pegClasses.push('hint-tgt');

      return `
        <div data-rod-click="${id}" role="button" tabindex="0" class="${pegClasses.join(' ')}">
          <div class="peg-header">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span class="peg-id-badge">${id}</span>
              <span class="font-pixel" style="font-size: 10px;">${name}</span>
            </div>
            <div class="font-vt" style="font-size: 18px; color: rgba(30,30,36,0.8); margin-top: 2px;">
              ${role} / <strong>${disks.length} DISKS</strong>
            </div>
          </div>

          <div class="peg-pole"><div class="peg-pole-inner"></div></div>

          <div class="peg-disks-stack">
            ${disks
              .map((disk, idx) => {
                const isTop = idx === disks.length - 1;
                return renderDiskHtml(disk, isSelectedSource && isTop, isTop);
              })
              .join('')}
          </div>

          <div class="peg-base"><div class="peg-base-notch"></div></div>

          ${canReceive ? `<span class="peg-tag badge-green">DROP HERE</span>` : ''}
          ${isSelectedSource ? `<span class="peg-tag badge-mustard">SELECTED</span>` : ''}
        </div>
      `;
    })
    .join('');

  return `
    <div class="container stack-y-6">
      <div class="pixel-card-lg flex-between-wrap">
        <div>
          <span class="pixel-badge badge-pink" style="margin-bottom: 8px;">PLAY MODE // RECURSION CHALLENGE</span>
          <h1 class="section-title">TOWER OF HANOI STAGE</h1>
          <p class="body-copy" style="margin-top: 4px;">
            Move all disks from <strong style="color: #d65a47;">PEG A</strong> to <strong style="color: #4e9a51;">PEG C</strong> in <strong>2ⁿ - 1</strong> moves!
            ${state.unlimitedLives ? 'Unlimited lives mode active.' : 'Illegal moves cost 1 ♥ heart!'}
          </p>
        </div>

        <div class="pixel-screen scanlines telemetry-grid">
          <div>
            <span class="telemetry-label" style="color: #ecc34b;">MOVES</span>
            <span class="telemetry-val">${state.moveCount}</span>
          </div>
          <div>
            <span class="telemetry-label" style="color: #e8a5b8;">MIN (2ⁿ-1)</span>
            <span class="telemetry-val">${minMoves}</span>
          </div>
          <div>
            <span class="telemetry-label" style="color: #7ce87c;">EFFICIENCY</span>
            <span class="telemetry-val">${efficiency}%</span>
          </div>
          <div>
            <span class="telemetry-label" style="color: #fffdf7;">TIME</span>
            <span id="game-timer-display" class="telemetry-val">${formatTime(state.seconds)}</span>
          </div>
        </div>
      </div>

      <div class="pixel-card flex-between-wrap">
        <div class="flex-row-wrap" style="gap: 16px;">
          <div class="flex-row-wrap">
            <span class="font-pixel" style="font-size: 10px;">DISKS:</span>
            ${[3, 4, 5, 6, 7]
              .map(
                c => `
              <button data-game-disks="${c}" class="pixel-btn btn-sm ${state.diskCount === c ? 'btn-mustard' : ''}">
                ${c}
              </button>`
              )
              .join('')}
          </div>

          <button id="toggle-lives-btn" class="pixel-btn btn-sm ${state.unlimitedLives ? 'btn-neon' : ''}">
            ${state.unlimitedLives ? '∞ LIVES: UNLIMITED' : '♥ LIVES: 3 HEARTS'}
          </button>
        </div>

        <div class="flex-row-wrap">
          <button id="game-hint-btn" ${state.isWon || state.isGameOver ? 'disabled' : ''} class="pixel-btn btn-mustard">HINT</button>
          <button id="game-undo-btn" ${state.moveHistory.length === 0 || state.isWon || state.isGameOver ? 'disabled' : ''} class="pixel-btn btn-pink">UNDO</button>
          <button id="game-reset-btn" class="pixel-btn btn-coral">RESET</button>
        </div>
      </div>

      ${
        state.errorMessage
          ? `<div class="error-banner">
              <span class="font-pixel" style="font-size: 12px; color: #ecc34b;">[!]</span>
              <span class="font-vt" style="font-size: 21px;">${state.errorMessage}</span>
            </div>`
          : ''
      }

      ${
        state.hint
          ? `<div class="hint-banner">
              <span class="font-vt" style="font-size: 21px; font-weight: bold;">💡 ${state.hint.advice}</span>
              <button id="dismiss-hint-btn" class="pixel-btn btn-sm btn-cream">OK</button>
            </div>`
          : ''
      }

      <div class="stage-frame grid-pegs">
        ${rodsHtml}
      </div>

      <div class="pixel-card flex-between-wrap">
        <div class="body-copy">
          <strong style="color: #5b8c5a;">[✓]</strong> CLICK A PEG TO SELECT ITS TOP DISK, THEN CLICK TARGET PEG TO PLACE.
        </div>
        <button data-nav="visualizer" class="pixel-btn btn-sm btn-green">OPEN SOLVER &gt;</button>
      </div>

      ${
        state.showResetConfirm
          ? `<div class="modal-backdrop">
              <div class="pixel-card-lg modal-box" style="display: flex; flex-direction: column; gap: 18px;">
                <h2 class="font-pixel" style="font-size: 15px; color: #d65a47;">RESET STAGE?</h2>
                <p class="body-lead">Current moves (${state.moveCount}) will be lost. Restart puzzle?</p>
                <div class="flex-row-wrap" style="justify-content: center;">
                  <button id="confirm-reset-yes" class="pixel-btn btn-green" style="flex: 1;">YES</button>
                  <button id="confirm-reset-no" class="pixel-btn btn-coral" style="flex: 1;">NO</button>
                </div>
              </div>
            </div>`
          : ''
      }

      ${
        state.isGameOver
          ? `<div class="modal-backdrop">
              <div class="pixel-screen modal-box" style="padding: 28px; display: flex; flex-direction: column; gap: 18px;">
                <h2 class="font-pixel" style="font-size: 20px; color: #d65a47;">GAME OVER</h2>
                <p class="font-vt" style="font-size: 23px; color: #fffdf7;">OUT OF HEARTS! REMEMBER: LARGER DISKS CAN NEVER SIT ON SMALLER DISKS.</p>
                <p class="font-pixel" style="font-size: 10px; color: #ecc34b;">CONTINUE?</p>
                <div class="flex-row-wrap" style="justify-content: center;">
                  <button id="gameover-retry-btn" class="pixel-btn btn-green" style="flex: 1;">YES (3 HEARTS)</button>
                  <button id="gameover-unlimited-btn" class="pixel-btn btn-mustard" style="flex: 1;">UNLIMITED ♥</button>
                  <button data-nav="visualizer" class="pixel-btn btn-pink" style="flex: 1;">NO (SOLVER)</button>
                </div>
              </div>
            </div>`
          : ''
      }

      ${
        state.isWon
          ? `<div class="modal-backdrop">
              <div class="pixel-card-lg modal-box" style="display: flex; flex-direction: column; gap: 18px; align-items: center;">
                <div class="step-icon-box" style="width: 60px; height: 60px; background-color: #ecc34b; font-size: 24px;">★</div>
                <div>
                  <h2 class="font-pixel" style="font-size: 18px; color: #4e9a51;">STAGE CLEAR!</h2>
                  <p class="body-lead" style="margin-top: 8px;">ALL ${state.diskCount} DISKS STACKED ON TARGET PEG C!</p>
                </div>
                <div class="pixel-screen scanlines" style="width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 12px;">
                  <div><span class="telemetry-label" style="color: #ecc34b;">MOVES</span><span class="telemetry-val">${state.moveCount}</span></div>
                  <div><span class="telemetry-label" style="color: #e8a5b8;">OPTIMAL</span><span class="telemetry-val">${minMoves}</span></div>
                  <div><span class="telemetry-label" style="color: #7ce87c;">EFF.</span><span class="telemetry-val">${efficiency}%</span></div>
                </div>
                <p class="body-copy">
                  ${
                    efficiency === 100
                      ? 'PERFECT! 2ⁿ - 1 OPTIMAL SOLUTION ACHIEVED! (+500 PTS)'
                      : `CLEARED IN ${state.moveCount} MOVES! OPTIMAL IS ${minMoves}. (+200 PTS)`
                  }
                </p>
                <div class="flex-row-wrap" style="width: 100%;">
                  <button id="win-play-again-btn" class="pixel-btn btn-green" style="flex: 1;">PLAY AGAIN</button>
                  <button data-nav="visualizer" class="pixel-btn btn-mustard" style="flex: 1;">VIEW SOLVER</button>
                </div>
              </div>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderSolverHtml() {
  const steps = state.solverSteps;
  const currentStep = steps[state.solverStepIndex - 1] || null;
  const masterDisks = createDisks(state.solverDiskCount);

  const rodsSizes = currentStep
    ? currentStep.rodsSnapshot
    : {
        A: Array.from({ length: state.solverDiskCount }, (_, i) => state.solverDiskCount - i),
        B: [],
        C: [],
      };

  const rodsHtml = ['A', 'B', 'C']
    .map(rodId => {
      const role = rodId === 'A' ? 'SOURCE' : rodId === 'B' ? 'AUXILIARY' : 'TARGET';
      const disks = rodsSizes[rodId].map(s => masterDisks.find(d => d.size === s));
      const isFrom = currentStep && currentStep.fromRod === rodId;
      const isTo = currentStep && currentStep.toRod === rodId;

      const pegClasses = ['peg-box'];
      if (isTo) pegClasses.push('solver-to');
      else if (isFrom) pegClasses.push('solver-from');

      return `
        <div class="${pegClasses.join(' ')}" style="cursor: default;">
          <div class="peg-header">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span class="peg-id-badge">${rodId}</span>
              <span class="font-pixel" style="font-size: 10px;">PEG ${rodId}</span>
            </div>
            <div class="font-vt" style="font-size: 18px; color: rgba(30,30,36,0.8); margin-top: 2px;">${role} / ${disks.length} DISKS</div>
          </div>

          <div class="peg-pole"><div class="peg-pole-inner"></div></div>

          <div class="peg-disks-stack">
            ${disks.map((d, idx) => renderDiskHtml(d, isTo && idx === disks.length - 1, false)).join('')}
          </div>

          <div class="peg-base"><div class="peg-base-notch"></div></div>

          ${isTo ? `<span class="peg-tag badge-green">PLACED #${currentStep.diskSize}</span>` : ''}
          ${isFrom ? `<span class="peg-tag badge-coral">MOVED</span>` : ''}
        </div>
      `;
    })
    .join('');

  const callStackHtml = !currentStep
    ? `<div style="margin: auto; text-align: center; color: rgba(124,232,124,0.75);" class="font-vt">WAITING TO CALL solveHanoi(${state.solverDiskCount}, A, C, B)...</div>`
    : currentStep.callStack
        .map((frame, index) => {
          const isTop = index === currentStep.callStack.length - 1;
          return `
            <div class="call-frame ${isTop ? 'is-active' : ''}">
              <div class="flex-between-wrap font-pixel" style="font-size: 8px;">
                <span>${isTop ? '▼ ' : ''}#${index + 1} hanoi(${frame.n})</span>
                <span>${isTop ? 'EXEC' : 'WAIT'}</span>
              </div>
              <div class="font-vt" style="font-size: 18px; margin-top: 4px;">src:${frame.source} -&gt; tgt:${frame.target} (aux:${frame.auxiliary})</div>
            </div>
          `;
        })
        .join('');

  return `
    <div class="container stack-y-6">
      <div class="pixel-card-lg flex-between-wrap">
        <div>
          <span class="pixel-badge badge-mustard" style="margin-bottom: 8px;">RECURSIVE TRACE SOLVER</span>
          <h1 class="section-title">RECURSION SOLVER</h1>
          <p class="body-copy" style="margin-top: 4px;">
            Step through each recursive call, inspect the live call stack depth O(n), and see 2ⁿ - 1 optimal moves.
          </p>
        </div>

        <div class="pixel-screen scanlines" style="padding: 12px 16px;">
          <span class="telemetry-label" style="color: #ecc34b;">EXECUTION STEP</span>
          <span class="telemetry-val">${state.solverStepIndex} / ${steps.length}</span>
        </div>
      </div>

      <div class="pixel-card flex-between-wrap">
        <div class="flex-row-wrap">
          <span class="font-pixel" style="font-size: 10px;">DISKS:</span>
          ${[3, 4, 5, 6]
            .map(
              c => `
            <button data-solver-disks="${c}" class="pixel-btn btn-sm ${state.solverDiskCount === c ? 'btn-mustard' : ''}">
              ${c}
            </button>`
            )
            .join('')}
        </div>

        <div class="flex-row-wrap">
          <button id="solver-prev-btn" ${state.solverStepIndex === 0 ? 'disabled' : ''} class="pixel-btn btn-sm">&lt;&lt;</button>
          <button id="solver-play-btn" class="pixel-btn btn-green">
            ${state.solverPlaying ? 'PAUSE' : state.solverStepIndex >= steps.length ? 'REPLAY' : 'START'}
          </button>
          <button id="solver-next-btn" ${state.solverStepIndex >= steps.length ? 'disabled' : ''} class="pixel-btn btn-sm">&gt;&gt;</button>
          <button id="solver-reset-btn" class="pixel-btn btn-coral btn-sm">RESET</button>
        </div>

        <div class="flex-row-wrap">
          <span class="font-pixel" style="font-size: 9px;">SPD:</span>
          ${[0.5, 1, 1.5, 2]
            .map(
              spd => `
            <button data-solver-speed="${spd}" class="pixel-btn btn-sm ${state.solverSpeed === spd ? 'btn-pink' : ''}">
              ${spd}X
            </button>`
            )
            .join('')}
        </div>
      </div>

      <div class="pixel-screen scanlines" style="padding: 18px; display: flex; flex-direction: column; gap: 12px;">
        <div class="flex-between-wrap" style="padding-bottom: 10px; border-bottom: 1px solid rgba(124,232,124,0.3);">
          <div class="flex-row-wrap">
            <span class="font-pixel" style="font-size: 10px; color: #ecc34b;">
              ${currentStep ? currentStep.subproblemLabel.toUpperCase() : 'ZERO STATE // READY'}
            </span>
            ${currentStep && currentStep.isBaseCase ? `<span class="pixel-badge badge-pink" style="font-size: 8px;">BASE CASE (N=1)</span>` : ''}
          </div>
          ${currentStep ? `<span class="font-pixel" style="font-size: 9px;">CALL DEPTH: LVL ${currentStep.recursionDepth} / ${state.solverDiskCount}</span>` : ''}
        </div>

        <div class="flex-between-wrap">
          <p class="font-vt" style="font-size: 22px; color: #7ce87c;">
            ${
              currentStep
                ? `&gt; ${currentStep.explanation}`
                : `&gt; ALL ${state.solverDiskCount} DISKS LOADED ON PEG A. PRESS START OR STEP FORWARD TO WATCH RECURSION.`
            }
          </p>
          ${
            currentStep
              ? `<div style="padding: 8px 12px; background-color: #1e2d21; border: 2px solid #7ce87c; color: #ecc34b;" class="font-pixel">
                  <span style="font-size: 9px;">DISK ${currentStep.diskSize}: ${currentStep.fromRod} -&gt; ${currentStep.toRod}</span>
                </div>`
              : ''
          }
        </div>
      </div>

      <div class="grid-solver">
        <div class="stage-frame grid-pegs">
          ${rodsHtml}
        </div>

        <div class="pixel-card-lg" style="display: flex; flex-direction: column; justify-content: space-between; gap: 16px;">
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div class="flex-between-wrap" style="padding-bottom: 10px; border-bottom: 3px solid #1e1e24;">
              <h2 class="font-pixel" style="font-size: 10px;">CALL STACK</h2>
              <span class="font-pixel" style="font-size: 8px; color: #4e9a51;">O(N) SPACE</span>
            </div>
            <p class="body-copy" style="font-size: 19px;">
              Active recursive calls stacked in memory (max depth ${state.solverDiskCount}):
            </p>
            <div class="pixel-screen scanlines callstack-list">
              ${callStackHtml}
            </div>
          </div>

          <button data-nav="game" class="pixel-btn btn-green" style="width: 100%;">TRY IT IN PLAY MODE &gt;</button>
        </div>
      </div>

      <!-- Code Reference Panel -->
      <div class="pixel-card-lg" style="display: flex; flex-direction: column; gap: 18px;">
        <div class="flex-between-wrap" style="padding-bottom: 14px; border-bottom: 3px solid #1e1e24;">
          <h2 class="section-title" style="font-size: 13px;">JAVASCRIPT &amp; PYTHON CODE</h2>
          <div class="flex-row-wrap">
            ${[
              { id: 'both', label: 'SIDE-BY-SIDE' },
              { id: 'js', label: 'JS ONLY' },
              { id: 'py', label: 'PYTHON ONLY' },
            ]
              .map(
                t => `
              <button data-code-tab="${t.id}" class="pixel-btn btn-sm ${state.codeTab === t.id ? 'btn-mustard' : ''}">
                ${t.label}
              </button>`
              )
              .join('')}
          </div>
        </div>

        <p class="body-copy">
          Both implementations pass the exact same 4 parameters:
          <code style="background: #e8a5b8; padding: 0 4px; border: 1px solid #1e1e24;">n</code>,
          <code style="background: #ecc34b; padding: 0 4px; border: 1px solid #1e1e24;">source</code>,
          <code style="background: #7ce87c; padding: 0 4px; border: 1px solid #1e1e24;">target</code>, and
          <code style="background: #f5ebd6; padding: 0 4px; border: 1px solid #1e1e24;">auxiliary</code>.
        </p>

        <div class="${state.codeTab === 'both' ? 'grid-2' : ''}" style="display: grid; gap: 16px;">
          ${
            state.codeTab === 'both' || state.codeTab === 'js'
              ? `<div class="pixel-screen code-block">
                  <div class="code-block-header">
                    <span class="font-pixel" style="font-size: 9px; color: #ecc34b;">HANOI.JS</span>
                    <button data-copy-code="js" class="sfx-btn">${state.copiedLang === 'js' ? 'COPIED' : 'COPY'}</button>
                  </div>
                  <pre><code>${escapeHtml(JAVASCRIPT_CODE)}</code></pre>
                </div>`
              : ''
          }
          ${
            state.codeTab === 'both' || state.codeTab === 'py'
              ? `<div class="pixel-screen code-block">
                  <div class="code-block-header">
                    <span class="font-pixel" style="font-size: 9px; color: #e8a5b8;">HANOI.PY</span>
                    <button data-copy-code="py" class="sfx-btn">${state.copiedLang === 'py' ? 'COPIED' : 'COPY'}</button>
                  </div>
                  <pre><code>${escapeHtml(PYTHON_CODE)}</code></pre>
                </div>`
              : ''
          }
        </div>

        <div class="grid-3">
          <div style="padding: 14px; background: rgba(232,165,184,0.45); border: 3px solid #1e1e24; box-shadow: 3px 3px 0px #1e1e24;">
            <span class="font-pixel" style="font-size: 9px; display: block; margin-bottom: 6px;">1. BASE CASE (N=1)</span>
            <p class="body-copy" style="font-size: 19px;">Halts unbounded recursion. Moves disk 1 directly to target peg.</p>
          </div>
          <div style="padding: 14px; background: rgba(236,195,75,0.45); border: 3px solid #1e1e24; box-shadow: 3px 3px 0px #1e1e24;">
            <span class="font-pixel" style="font-size: 9px; display: block; margin-bottom: 6px;">2. SUBPROBLEM 1</span>
            <p class="body-copy" style="font-size: 19px;">Moves top n-1 disks from source to auxiliary peg out of the way.</p>
          </div>
          <div style="padding: 14px; background: rgba(124,232,124,0.35); border: 3px solid #1e1e24; box-shadow: 3px 3px 0px #1e1e24;">
            <span class="font-pixel" style="font-size: 9px; display: block; margin-bottom: 6px;">3. SUBPROBLEM 2</span>
            <p class="body-copy" style="font-size: 19px;">Re-stacks the n-1 disks from auxiliary peg onto target peg.</p>
          </div>
        </div>
      </div>

      <div class="pixel-card flex-between-wrap">
        <div class="body-copy">
          <strong style="color: #5b8c5a;">[✓]</strong> TIME COMPLEXITY: O(2ⁿ) · AUXILIARY RECURSION STACK SPACE: O(N).
        </div>
      </div>
    </div>
  `;
}

function renderFooterHtml() {
  return `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="font-pixel" style="font-size: 10px;">
          <span style="color: #d65a47;">HANOI.DSA</span>
          <span> // </span>
          <span>DSA-PROJECT</span>
        </div>
        <div class="body-copy">
          <span>RECURSION FOCUS / </span>
          <strong style="color: #5b8c5a;">O(2ⁿ) TIME · O(N) STACK SPACE</strong>
        </div>
      </div>
    </footer>
  `;
}

// ----------------------------------------------------------------------------
// 6. GAME ACTIONS & EVENT BINDINGS
// ----------------------------------------------------------------------------
function resetGame(newDiskCount = state.diskCount) {
  state.diskCount = newDiskCount;
  state.level = newDiskCount;
  state.rods = initializeRods(newDiskCount);
  state.selectedRod = null;
  state.moveCount = 0;
  state.moveHistory = [];
  state.errorMessage = null;
  state.hint = null;
  state.seconds = 0;
  state.timerActive = false;
  state.isWon = false;
  state.isGameOver = false;
  state.showResetConfirm = false;
  state.hearts = MAX_HEARTS;
  syncGameTimer();
}

function handleRodClick(rodId) {
  if (state.isWon || state.isGameOver) return;

  if (!state.timerActive && state.moveCount === 0) {
    state.timerActive = true;
    syncGameTimer();
  }

  const targetStack = state.rods[rodId];

  if (!state.selectedRod) {
    if (targetStack.isEmpty()) {
      retroSfx.error();
      setError(`PEG ${rodId} IS EMPTY! SELECT A PEG WITH DISKS.`);
      render();
      return;
    }
    retroSfx.pickup();
    state.selectedRod = rodId;
    setError(null);
    state.hint = null;
    render();
    return;
  }

  if (state.selectedRod === rodId) {
    retroSfx.click();
    state.selectedRod = null;
    render();
    return;
  }

  const sourceStack = state.rods[state.selectedRod];
  const movingDisk = sourceStack.peek();
  const targetTop = targetStack.peek();
  const validation = validateMove(movingDisk, targetTop);

  if (!validation.valid) {
    retroSfx.error();
    if (!state.unlimitedLives) {
      state.hearts = Math.max(0, state.hearts - 1);
      if (state.hearts <= 0) {
        state.isGameOver = true;
        state.timerActive = false;
        syncGameTimer();
      }
    }
    setError(
      state.unlimitedLives
        ? `${validation.reason} (UNLIMITED LIVES ACTIVE)`
        : validation.reason
    );
    render();
    return;
  }

  sourceStack.pop();
  targetStack.push(movingDisk);
  retroSfx.place();
  state.score += 50;
  state.moveCount += 1;
  state.moveHistory.push({ fromRod: state.selectedRod, toRod: rodId, diskSize: movingDisk.size });
  state.selectedRod = null;
  setError(null);
  state.hint = null;

  if (state.rods.C.size() === state.diskCount) {
    state.isWon = true;
    state.timerActive = false;
    syncGameTimer();
    retroSfx.win();
    const minMoves = calculateMinMoves(state.diskCount);
    const eff = Math.min(100, Math.round((minMoves / state.moveCount) * 100));
    state.score += eff === 100 ? 500 : 200;
  }

  render();
}

function attachEvents() {
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      retroSfx.click();
      const target = btn.getAttribute('data-nav');
      state.view = target;
      if (target !== 'visualizer') state.solverPlaying = false;
      syncSolverTimer();
      render();
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  });

  const sfxBtn = document.getElementById('toggle-sfx-btn');
  if (sfxBtn) {
    sfxBtn.addEventListener('click', () => {
      state.sfxOn = !state.sfxOn;
      if (state.sfxOn) retroSfx.click();
      render();
    });
  }

  document.querySelectorAll('[data-game-disks]').forEach(btn => {
    btn.addEventListener('click', () => {
      retroSfx.click();
      resetGame(Number(btn.getAttribute('data-game-disks')));
      render();
    });
  });

  document.querySelectorAll('[data-rod-click]').forEach(el => {
    el.addEventListener('click', () => handleRodClick(el.getAttribute('data-rod-click')));
  });

  const livesBtn = document.getElementById('toggle-lives-btn');
  if (livesBtn) {
    livesBtn.addEventListener('click', () => {
      retroSfx.click();
      state.unlimitedLives = !state.unlimitedLives;
      if (state.unlimitedLives && state.isGameOver) state.isGameOver = false;
      render();
    });
  }

  const hintBtn = document.getElementById('game-hint-btn');
  if (hintBtn) {
    hintBtn.addEventListener('click', () => {
      retroSfx.click();
      const nextHint = getNextOptimalHint(state.rods, state.diskCount);
      if (nextHint) state.hint = nextHint;
      else setError('NO HINT AVAILABLE — PUZZLE MAY BE SOLVED!');
      render();
    });
  }

  const dismissHintBtn = document.getElementById('dismiss-hint-btn');
  if (dismissHintBtn) {
    dismissHintBtn.addEventListener('click', () => {
      state.hint = null;
      render();
    });
  }

  const undoBtn = document.getElementById('game-undo-btn');
  if (undoBtn) {
    undoBtn.addEventListener('click', () => {
      if (!state.moveHistory.length || state.isWon || state.isGameOver) return;
      retroSfx.click();
      const last = state.moveHistory.pop();
      const disk = state.rods[last.toRod].pop();
      state.rods[last.fromRod].push(disk);
      state.moveCount = Math.max(0, state.moveCount - 1);
      state.selectedRod = null;
      setError(null);
      state.hint = null;
      render();
    });
  }

  const resetBtn = document.getElementById('game-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      retroSfx.click();
      if (state.moveCount > 0 && !state.isWon && !state.isGameOver) {
        state.showResetConfirm = true;
      } else {
        resetGame();
      }
      render();
    });
  }

  const confirmYes = document.getElementById('confirm-reset-yes');
  if (confirmYes) {
    confirmYes.addEventListener('click', () => {
      retroSfx.click();
      resetGame();
      render();
    });
  }

  const confirmNo = document.getElementById('confirm-reset-no');
  if (confirmNo) {
    confirmNo.addEventListener('click', () => {
      retroSfx.click();
      state.showResetConfirm = false;
      render();
    });
  }

  const retryBtn = document.getElementById('gameover-retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      retroSfx.click();
      resetGame();
      render();
    });
  }

  const unlimitedGoBtn = document.getElementById('gameover-unlimited-btn');
  if (unlimitedGoBtn) {
    unlimitedGoBtn.addEventListener('click', () => {
      retroSfx.click();
      state.unlimitedLives = true;
      state.isGameOver = false;
      render();
    });
  }

  const playAgainBtn = document.getElementById('win-play-again-btn');
  if (playAgainBtn) {
    playAgainBtn.addEventListener('click', () => {
      retroSfx.click();
      resetGame();
      render();
    });
  }

  document.querySelectorAll('[data-solver-disks]').forEach(btn => {
    btn.addEventListener('click', () => {
      retroSfx.click();
      const count = Number(btn.getAttribute('data-solver-disks'));
      state.solverPlaying = false;
      state.solverDiskCount = count;
      state.solverSteps = generateAlgorithmSteps(count);
      state.solverStepIndex = 0;
      syncSolverTimer();
      render();
    });
  });

  document.querySelectorAll('[data-solver-speed]').forEach(btn => {
    btn.addEventListener('click', () => {
      retroSfx.click();
      state.solverSpeed = Number(btn.getAttribute('data-solver-speed'));
      syncSolverTimer();
      render();
    });
  });

  const solverPlayBtn = document.getElementById('solver-play-btn');
  if (solverPlayBtn) {
    solverPlayBtn.addEventListener('click', () => {
      retroSfx.click();
      if (state.solverPlaying) {
        state.solverPlaying = false;
      } else {
        if (state.solverStepIndex >= state.solverSteps.length) {
          state.solverStepIndex = 1;
        }
        state.solverPlaying = true;
      }
      syncSolverTimer();
      render();
    });
  }

  const solverNextBtn = document.getElementById('solver-next-btn');
  if (solverNextBtn) {
    solverNextBtn.addEventListener('click', () => {
      retroSfx.pickup();
      state.solverPlaying = false;
      state.solverStepIndex = Math.min(state.solverSteps.length, state.solverStepIndex + 1);
      syncSolverTimer();
      render();
    });
  }

  const solverPrevBtn = document.getElementById('solver-prev-btn');
  if (solverPrevBtn) {
    solverPrevBtn.addEventListener('click', () => {
      retroSfx.click();
      state.solverPlaying = false;
      state.solverStepIndex = Math.max(0, state.solverStepIndex - 1);
      syncSolverTimer();
      render();
    });
  }

  const solverResetBtn = document.getElementById('solver-reset-btn');
  if (solverResetBtn) {
    solverResetBtn.addEventListener('click', () => {
      retroSfx.click();
      state.solverPlaying = false;
      state.solverStepIndex = 0;
      syncSolverTimer();
      render();
    });
  }

  document.querySelectorAll('[data-code-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      retroSfx.click();
      state.codeTab = btn.getAttribute('data-code-tab');
      render();
    });
  });

  document.querySelectorAll('[data-copy-code]').forEach(btn => {
    btn.addEventListener('click', () => {
      retroSfx.click();
      const lang = btn.getAttribute('data-copy-code');
      navigator.clipboard.writeText(lang === 'js' ? JAVASCRIPT_CODE : PYTHON_CODE);
      state.copiedLang = lang;
      render();
      setTimeout(() => {
        state.copiedLang = null;
        render();
      }, 2000);
    });
  });
}

// ----------------------------------------------------------------------------
// 7. MAIN RENDER LOOP
// ----------------------------------------------------------------------------
function render() {
  const root = document.getElementById('root');
  if (!root) return;

  let mainHtml = '';
  if (state.view === 'home') mainHtml = renderHomeHtml();
  else if (state.view === 'game') mainHtml = renderGameHtml();
  else if (state.view === 'visualizer') mainHtml = renderSolverHtml();

  root.innerHTML = `
    <div class="app-shell">
      ${renderNavbarHtml()}
      <main class="main-content">${mainHtml}</main>
      ${renderFooterHtml()}
    </div>
  `;

  attachEvents();
}

render();