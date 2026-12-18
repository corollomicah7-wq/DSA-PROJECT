// ============================================================================
// HANOI.DSA — Vanilla JavaScript (HTML + CSS + JS)
// Focus: Recursion, Stack (LIFO) Data Structure, & 90s Retro Pixel Arcade UI
// ============================================================================

// ----------------------------------------------------------------------------
// 1. DATA STRUCTURE: Stack (Last-In, First-Out)
// ----------------------------------------------------------------------------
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
const DISK_PALETTES = [
  { name: 'Bubblegum Pink', bg: 'bg-[#e8a5b8]', text: 'text-[#1e1e24]' },
  { name: 'Mustard Yellow', bg: 'bg-[#ecc34b]', text: 'text-[#1e1e24]' },
  { name: 'Arcade Green', bg: 'bg-[#5b8c5a]', text: 'text-[#fffdf7]' },
  { name: 'Brick Coral', bg: 'bg-[#d65a47]', text: 'text-[#fffdf7]' },
  { name: 'Handheld Neon', bg: 'bg-[#7ce87c]', text: 'text-[#141e16]' },
  { name: 'Sage Olive', bg: 'bg-[#4e9a51]', text: 'text-[#fffdf7]' },
  { name: 'Retro Charcoal', bg: 'bg-[#3c3c47]', text: 'text-[#ecc34b]' },
];

function createDisks(count) {
  const disks = [];
  for (let size = 1; size <= count; size++) {
    const palette = DISK_PALETTES[(size - 1) % DISK_PALETTES.length];
    const widthPercent = count === 1 ? 55 : 32 + ((size - 1) / (count - 1)) * (92 - 32);
    disks.push({
      id: size,
      size,
      colorName: palette.name,
      bg: palette.bg,
      text: palette.text,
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

  // Fallback legal move suggestion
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

  // Play mode state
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

  // Solver mode state
  solverDiskCount: 3,
  solverSteps: generateAlgorithmSteps(3),
  solverStepIndex: 0,
  solverPlaying: false,
  solverSpeed: 1,
  codeTab: 'both', // 'both' | 'js' | 'py'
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

// ----------------------------------------------------------------------------
// 5. HTML TEMPLATE HELPERS (Clean UI Rendering)
// ----------------------------------------------------------------------------
function renderDiskHtml(disk, isSelected = false, isInteractive = false) {
  const selectClass = isSelected
    ? '-translate-y-5 shadow-[4px_4px_0px_#ecc34b] ring-2 ring-[#ecc34b] z-20'
    : 'shadow-[3px_3px_0px_#1e1e24] z-10';
  const cursorClass = isInteractive ? 'cursor-pointer hover:-translate-y-0.5' : 'cursor-default';

  return `
    <div
      style="width: ${disk.widthPercent}%"
      aria-label="Disk ${disk.size}, ${disk.colorName}"
      class="relative h-8 sm:h-9 rounded-none flex items-center justify-center ${disk.bg} ${disk.text} border-[3px] border-[#1e1e24] transition-transform duration-150 select-none ${cursorClass} ${selectClass}"
    >
      <div class="absolute inset-x-1 top-0.5 h-[3px] bg-white/45 pointer-events-none"></div>
      <div class="absolute inset-x-1 bottom-0.5 h-[3px] bg-black/15 pointer-events-none"></div>
      <span class="font-pixel text-[10px] sm:text-xs tabular-nums leading-none">${disk.size}</span>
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
    ? `<span class="flex items-center gap-1 text-[#ecc34b]"><span class="text-[#d65a47] text-sm sm:text-base leading-none">♥</span><span>INF</span></span>`
    : Array.from({ length: MAX_HEARTS })
        .map(
          (_, idx) =>
            `<span class="text-sm sm:text-base leading-none ${
              idx < state.hearts ? 'text-[#d65a47]' : 'text-[#2b3e2e]'
            }">♥</span>`
        )
        .join('');

  return `
    <div class="sticky top-0 z-40 w-full">
      <header class="w-full bg-[#fffdf7] border-b-[4px] border-[#1e1e24]">
        <div class="max-w-7xl mx-auto flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-3">
          <button data-nav="home" class="flex items-center gap-2.5 text-left cursor-pointer shrink-0 group">
            <div class="w-9 h-9 bg-[#e8a5b8] border-[3px] border-[#1e1e24] shadow-[3px_3px_0px_#1e1e24] flex flex-col items-center justify-center gap-0.5 p-1 group-hover:bg-[#ecc34b] transition-colors">
              <span class="w-3 h-1 bg-[#1e1e24] block"></span>
              <span class="w-4.5 h-1 bg-[#1e1e24] block"></span>
              <span class="w-6 h-1 bg-[#1e1e24] block"></span>
            </div>
            <span class="font-pixel text-xs sm:text-sm tracking-tight text-[#1e1e24] whitespace-nowrap shrink-0">
              HANOI<span class="text-[#d65a47]">.DSA</span>
            </span>
          </button>

          <nav class="hidden md:flex items-center gap-6 font-pixel text-[10px] text-[#1e1e24]">
            ${navItems
              .map(
                item => `
              <button
                data-nav="${item.id}"
                class="px-2.5 py-1.5 whitespace-nowrap shrink-0 cursor-pointer border-b-[3px] transition-colors ${
                  state.view === item.id
                    ? 'border-[#d65a47] text-[#d65a47]'
                    : 'border-transparent hover:border-[#1e1e24] text-[#1e1e24]'
                }"
              >${item.label}</button>`
              )
              .join('')}
          </nav>

          <div class="flex items-center gap-3 shrink-0">
            <button
              data-nav="${state.view === 'game' ? 'visualizer' : 'game'}"
              class="pixel-btn px-4 py-2 text-[10px] sm:text-xs bg-[#5b8c5a] hover:bg-[#4e9a51] text-[#fffdf7] whitespace-nowrap shrink-0"
            >${state.view === 'game' ? 'SOLVER' : 'START'}</button>
          </div>
        </div>

        <div class="flex md:hidden border-t-[3px] border-[#1e1e24] bg-[#f5ebd6] px-2 py-1.5 gap-2">
          ${navItems
            .map(
              item => `
            <button
              data-nav="${item.id}"
              class="flex-1 font-pixel text-[9px] px-2.5 py-1.5 border-[2px] border-[#1e1e24] whitespace-nowrap cursor-pointer ${
                state.view === item.id ? 'bg-[#ecc34b] text-[#1e1e24]' : 'bg-[#fffdf7] text-[#1e1e24]'
              }"
            >${item.label}</button>`
            )
            .join('')}
        </div>
      </header>

      <div class="w-full bg-[#141e16] border-b-[4px] border-[#1e1e24] text-[#7ce87c]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-5 sm:gap-8 font-pixel text-[10px] sm:text-[11px]">
            <div class="flex items-center gap-2">
              <span class="text-[#ecc34b]">SCORE</span>
              <span class="tabular-nums tracking-wider">${state.score.toString().padStart(5, '0')}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-[#e8a5b8]">LEVEL</span>
              <span class="tabular-nums">${state.level.toString().padStart(2, '0')}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="text-[#7ce87c] hidden sm:inline mr-1">HP</span>
              ${heartsHtml}
            </div>
          </div>

          <div class="flex items-center gap-3">
            <span class="hidden md:inline font-vt text-lg text-[#7ce87c]/90 tracking-wide">
              DSA-PROJECT // RECURSION EDITION
            </span>
            <button
              id="toggle-sfx-btn"
              class="flex items-center gap-1.5 px-2.5 py-1 bg-[#1e2d21] border-[2px] border-[#7ce87c]/60 text-[#7ce87c] hover:bg-[#273c2b] font-pixel text-[9px] cursor-pointer"
            >${state.sfxOn ? 'SFX ON' : 'MUTED'}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderHomeHtml() {
  const previewDisks = createDisks(4);

  return `
    <div class="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div class="pixel-card-lg p-6 sm:p-10 bg-[#fffdf7]">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-7 space-y-5">
            <div class="inline-block px-3 py-1 bg-[#e8a5b8] border-[3px] border-[#1e1e24] shadow-[3px_3px_0px_#1e1e24] font-pixel text-[9px] sm:text-[10px] text-[#1e1e24]">
              CARTRIDGE 01 // RECURSION ENGINE
            </div>

            <h1 class="font-pixel text-2xl sm:text-4xl text-[#1e1e24] leading-[1.35]">
              HANOI<span class="text-[#d65a47]">.DSA</span>
              <span class="block text-base sm:text-xl text-[#5b8c5a] mt-2">RECURSION EDITION</span>
            </h1>

            <p class="font-vt text-2xl text-[#1e1e24]/90 leading-snug max-w-xl">
              Master recursion through classic 8-bit gameplay! Break big puzzles into smaller self-similar subproblems, trace live recursive call frames, and hit the <strong class="bg-[#ecc34b] px-1.5 border-[2px] border-[#1e1e24]">2ⁿ - 1</strong> optimal move target.
            </p>

            <div class="flex flex-wrap items-center gap-4 pt-2">
              <button data-nav="game" class="pixel-btn px-6 py-3.5 text-xs bg-[#5b8c5a] hover:bg-[#4e9a51] text-[#fffdf7]">
                ▶ PLAY GAME
              </button>
              <button data-nav="visualizer" class="pixel-btn px-6 py-3.5 text-xs bg-[#ecc34b] text-[#1e1e24]">
                ⚙ RECURSIVE SOLVER
              </button>
            </div>

            <div class="pt-4 border-t-[3px] border-[#1e1e24] grid grid-cols-1 sm:grid-cols-2 gap-3 font-vt text-xl text-[#1e1e24]">
              <div><strong class="text-[#4e9a51]">[✓]</strong> RULE 1: MOVE ONLY 1 TOP DISK AT A TIME.</div>
              <div><strong class="text-[#d65a47]">[✓]</strong> RULE 2: NO LARGER DISK ON SMALLER DISK.</div>
            </div>
          </div>

          <div class="lg:col-span-5">
            <div class="pixel-card p-4 bg-[#e8a5b8]/35 space-y-3">
              <div class="flex items-center justify-between font-pixel text-[9px] text-[#1e1e24]">
                <span>PREVIEW MONITOR</span>
                <span class="px-2 py-0.5 bg-[#ecc34b] border-[2px] border-[#1e1e24]">4 DISKS</span>
              </div>

              <div class="pixel-screen scanlines p-3 grid grid-cols-3 gap-2 h-48 items-end">
                <div class="relative flex flex-col items-center justify-end h-full">
                  <div class="absolute bottom-3 w-2 h-28 bg-[#7ce87c]/35 border border-[#7ce87c]"></div>
                  <div class="w-full flex flex-col-reverse items-center gap-1 z-10 mb-2">
                    ${previewDisks.map(d => renderDiskHtml(d)).join('')}
                  </div>
                  <div class="w-full h-2.5 bg-[#7ce87c] border border-[#1e1e24] z-10"></div>
                  <span class="font-pixel text-[8px] text-[#7ce87c] mt-1">PEG A</span>
                </div>
                <div class="relative flex flex-col items-center justify-end h-full">
                  <div class="absolute bottom-3 w-2 h-28 bg-[#7ce87c]/35 border border-[#7ce87c]"></div>
                  <div class="w-full h-2.5 bg-[#7ce87c] border border-[#1e1e24] z-10"></div>
                  <span class="font-pixel text-[8px] text-[#7ce87c] mt-1">PEG B</span>
                </div>
                <div class="relative flex flex-col items-center justify-end h-full">
                  <div class="absolute bottom-3 w-2 h-28 bg-[#7ce87c]/35 border border-[#7ce87c]"></div>
                  <div class="w-full h-2.5 bg-[#7ce87c] border border-[#1e1e24] z-10"></div>
                  <span class="font-pixel text-[8px] text-[#7ce87c] mt-1">PEG C</span>
                </div>
              </div>

              <div class="pixel-screen p-2.5 flex items-center justify-between font-pixel text-[9px]">
                <span class="text-[#ecc34b]">T(4) = 2⁴ - 1:</span>
                <span class="text-[#7ce87c]">15 MOVES</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3-Step Recursion Blueprint Cards -->
      <div class="space-y-5">
        <div class="text-center space-y-2">
          <h2 class="font-pixel text-base sm:text-lg text-[#1e1e24]">HOW RECURSION SOLVES HANOI</h2>
          <p class="font-vt text-2xl text-[#1e1e24]/80">
            Every move follows one simple recursive pattern until reaching the base case n = 1.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button data-nav="visualizer" class="pixel-card p-5 text-left flex flex-col justify-between gap-4 hover:-translate-y-1 transition-transform cursor-pointer group">
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="w-10 h-10 bg-[#e8a5b8] border-[3px] border-[#1e1e24] shadow-[2px_2px_0px_#1e1e24] flex items-center justify-center font-pixel text-xs">01</div>
                <span class="font-pixel text-[10px] text-[#1e1e24]/60">STEP 01</span>
              </div>
              <h3 class="font-pixel text-xs text-[#1e1e24]">MOVE N-1 TO AUX</h3>
              <p class="font-vt text-xl text-[#1e1e24]/85 leading-snug">
                Recursively shift the top n-1 disks from Source (A) to Auxiliary (B) using Target (C).
              </p>
            </div>
            <div class="pt-2 border-t-[2px] border-[#1e1e24] font-pixel text-[9px] text-[#5b8c5a] group-hover:text-[#d65a47]">WATCH IN SOLVER &gt;&gt;</div>
          </button>

          <button data-nav="visualizer" class="pixel-card p-5 text-left flex flex-col justify-between gap-4 hover:-translate-y-1 transition-transform cursor-pointer group">
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="w-10 h-10 bg-[#ecc34b] border-[3px] border-[#1e1e24] shadow-[2px_2px_0px_#1e1e24] flex items-center justify-center font-pixel text-xs">02</div>
                <span class="font-pixel text-[10px] text-[#1e1e24]/60">STEP 02</span>
              </div>
              <h3 class="font-pixel text-xs text-[#1e1e24]">BASE CASE &amp; NTH DISK</h3>
              <p class="font-vt text-xl text-[#1e1e24]/85 leading-snug">
                When n = 1, stop recursing (Base Case). Otherwise move largest Disk n directly A -&gt; C.
              </p>
            </div>
            <div class="pt-2 border-t-[2px] border-[#1e1e24] font-pixel text-[9px] text-[#5b8c5a] group-hover:text-[#d65a47]">TRACE CALL STACK &gt;&gt;</div>
          </button>

          <button data-nav="game" class="pixel-card p-5 text-left flex flex-col justify-between gap-4 hover:-translate-y-1 transition-transform cursor-pointer group">
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="w-10 h-10 bg-[#7ce87c] border-[3px] border-[#1e1e24] shadow-[2px_2px_0px_#1e1e24] flex items-center justify-center font-pixel text-xs">03</div>
                <span class="font-pixel text-[10px] text-[#1e1e24]/60">STEP 03</span>
              </div>
              <h3 class="font-pixel text-xs text-[#1e1e24]">MOVE N-1 TO TARGET</h3>
              <p class="font-vt text-xl text-[#1e1e24]/85 leading-snug">
                Recursively re-stack the n-1 disks from Auxiliary (B) onto Target (C). Time: O(2ⁿ).
              </p>
            </div>
            <div class="pt-2 border-t-[2px] border-[#1e1e24] font-pixel text-[9px] text-[#5b8c5a] group-hover:text-[#d65a47]">TEST YOURSELF IN PLAY &gt;&gt;</div>
          </button>
        </div>
      </div>

      <!-- About HANOI.DSA Section -->
      <section aria-labelledby="about-heading" class="pixel-card-lg p-6 sm:p-8 bg-[#fffdf7] space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#1e1e24] pb-4">
          <div>
            <span class="inline-block px-2.5 py-0.5 bg-[#ecc34b] border-[2px] border-[#1e1e24] font-pixel text-[9px] text-[#1e1e24] mb-2">
              ABOUT // DSA-PROJECT
            </span>
            <h2 id="about-heading" class="font-pixel text-base sm:text-lg text-[#1e1e24]">ABOUT HANOI.DSA</h2>
          </div>
          <span class="font-vt text-xl text-[#1e1e24]/75">ORIGIN: ÉDOUARD LUCAS (1883)</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-7 space-y-4 font-vt text-xl sm:text-2xl text-[#1e1e24]/90 leading-snug">
            <p>
              <strong class="text-[#d65a47]">HANOI.DSA</strong> is an interactive learning game built for our Data Structures and Algorithms (DSA) project to make <strong>recursion</strong> tangible and fun.
            </p>
            <p>
              First popularized by French mathematician Édouard Lucas in 1883, the Tower of Hanoi puzzle is one of the clearest ways to see how a big problem shrinks into smaller self-similar subproblems—each peg acting as a Last-In, First-Out (LIFO) stack while function calls stack up in memory.
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button data-nav="game" class="pixel-btn px-4 py-2.5 text-[10px] bg-[#e8a5b8] text-[#1e1e24]">PLAY NOW</button>
              <button data-nav="visualizer" class="pixel-btn px-4 py-2.5 text-[10px] bg-[#5b8c5a] text-[#fffdf7]">INSPECT RECURSION</button>
            </div>
          </div>

          <div class="lg:col-span-5 pixel-screen scanlines p-4 space-y-3">
            <div class="font-pixel text-[9px] text-[#ecc34b] border-b border-[#7ce87c]/30 pb-2">
              CARTRIDGE SPECS // COMPLEXITY
            </div>
            <div class="space-y-2.5 font-vt text-xl">
              <div class="flex items-center justify-between border-b border-[#7ce87c]/15 pb-1">
                <span class="text-[#e8a5b8]">PARADIGM</span>
                <span class="text-[#7ce87c]">DIVIDE &amp; CONQUER</span>
              </div>
              <div class="flex items-center justify-between border-b border-[#7ce87c]/15 pb-1">
                <span class="text-[#e8a5b8]">RECURRENCE</span>
                <span class="text-[#7ce87c]">T(N) = 2T(N-1) + 1</span>
              </div>
              <div class="flex items-center justify-between border-b border-[#7ce87c]/15 pb-1">
                <span class="text-[#e8a5b8]">TIME COMPLEXITY</span>
                <span class="text-[#ecc34b]">O(2ⁿ) EXPONENTIAL</span>
              </div>
              <div class="flex items-center justify-between border-b border-[#7ce87c]/15 pb-1">
                <span class="text-[#e8a5b8]">STACK SPACE</span>
                <span class="text-[#7ce87c]">O(N) CALL DEPTH</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-[#e8a5b8]">LIVES MODES</span>
                <span class="text-[#7ce87c]">3 HEARTS / UNLIMITED</span>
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

      let rodBg = 'bg-[#fffdf7] hover:bg-[#f5ebd6]/70';
      if (isSelectedSource) rodBg = 'bg-[#ecc34b]/25 shadow-[4px_4px_0px_#1e1e24]';
      else if (canReceive) rodBg = 'bg-[#7ce87c]/20 hover:bg-[#7ce87c]/35 border-dashed shadow-[4px_4px_0px_#5b8c5a]';
      else if (isInvalidDrop) rodBg = 'bg-[#fffdf7] hover:bg-[#d65a47]/15';

      return `
        <div
          data-rod-click="${id}"
          role="button"
          tabindex="0"
          class="relative flex flex-col items-center justify-end h-72 sm:h-84 md:h-96 px-2 sm:px-4 pb-3 border-[3px] border-[#1e1e24] transition-colors duration-100 cursor-pointer select-none ${rodBg} ${
        isHintSource ? 'ring-4 ring-[#d65a47]' : ''
      } ${isHintTarget ? 'ring-4 ring-[#4e9a51]' : ''}"
        >
          <div class="absolute top-2.5 inset-x-2 flex flex-col items-center pointer-events-none">
            <div class="flex items-center gap-1.5">
              <span class="w-6 h-6 bg-[#ecc34b] border-[2px] border-[#1e1e24] text-[#1e1e24] flex items-center justify-center font-pixel text-[10px]">${id}</span>
              <span class="font-pixel text-[9px] sm:text-[10px] text-[#1e1e24]">${name}</span>
            </div>
            <div class="font-vt text-base sm:text-lg text-[#1e1e24]/80 leading-tight mt-0.5">
              <span>${role}</span>
              <span class="mx-1">/</span>
              <span class="tabular-nums font-bold">${disks.length} DISKS</span>
            </div>
          </div>

          <div class="absolute bottom-9 w-3.5 sm:w-4 h-52 sm:h-60 bg-[#1e1e24] z-0 pointer-events-none flex justify-center">
            <div class="w-1 h-full bg-[#ecc34b]/70"></div>
          </div>

          <div class="w-full flex flex-col-reverse items-center gap-1 z-10 min-h-[40px] mb-1.5">
            ${disks
              .map((disk, idx) => {
                const isTop = idx === disks.length - 1;
                return renderDiskHtml(disk, isSelectedSource && isTop, isTop);
              })
              .join('')}
          </div>

          <div class="w-full h-5 bg-[#ecc34b] border-[3px] border-[#1e1e24] shadow-[2px_2px_0px_#1e1e24] z-10 flex items-center justify-center">
            <div class="w-12 h-1 bg-[#1e1e24]"></div>
          </div>

          ${
            canReceive
              ? `<span class="mt-1.5 px-2 py-0.5 bg-[#4e9a51] text-[#fffdf7] border-[2px] border-[#1e1e24] font-pixel text-[8px] pointer-events-none">DROP HERE</span>`
              : ''
          }
          ${
            isSelectedSource
              ? `<span class="mt-1.5 px-2 py-0.5 bg-[#ecc34b] text-[#1e1e24] border-[2px] border-[#1e1e24] font-pixel text-[8px] pointer-events-none">SELECTED</span>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  return `
    <div class="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div class="pixel-card-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span class="inline-block px-2 py-0.5 bg-[#e8a5b8] border-[2px] border-[#1e1e24] font-pixel text-[9px] text-[#1e1e24] mb-2">
            PLAY MODE // RECURSION CHALLENGE
          </span>
          <h1 class="font-pixel text-lg sm:text-xl text-[#1e1e24] leading-snug">TOWER OF HANOI STAGE</h1>
          <p class="font-vt text-xl text-[#1e1e24]/85 mt-1">
            Move all disks from <strong class="text-[#d65a47]">PEG A</strong> to <strong class="text-[#4e9a51]">PEG C</strong> in <strong>2ⁿ - 1</strong> moves!
            ${state.unlimitedLives ? 'Unlimited lives mode active.' : 'Illegal moves cost 1 ♥ heart!'}
          </p>
        </div>

        <div class="pixel-screen scanlines p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5 shrink-0">
          <div>
            <span class="font-pixel text-[8px] text-[#ecc34b] block">MOVES</span>
            <span class="font-pixel text-base sm:text-lg tabular-nums mt-1 block">${state.moveCount}</span>
          </div>
          <div>
            <span class="font-pixel text-[8px] text-[#e8a5b8] block">MIN (2ⁿ-1)</span>
            <span class="font-pixel text-base sm:text-lg tabular-nums mt-1 block">${minMoves}</span>
          </div>
          <div>
            <span class="font-pixel text-[8px] text-[#7ce87c] block">EFFICIENCY</span>
            <span class="font-pixel text-base sm:text-lg tabular-nums mt-1 block">${efficiency}%</span>
          </div>
          <div>
            <span class="font-pixel text-[8px] text-[#fffdf7] block">TIME</span>
            <span id="game-timer-display" class="font-pixel text-base sm:text-lg tabular-nums mt-1 block">${formatTime(state.seconds)}</span>
          </div>
        </div>
      </div>

      <div class="pixel-card p-3.5 flex flex-wrap items-center justify-between gap-3 bg-[#fffdf7]">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-2">
            <span class="font-pixel text-[10px] text-[#1e1e24]">DISKS:</span>
            <div class="flex items-center gap-1.5">
              ${[3, 4, 5, 6, 7]
                .map(
                  c => `
                <button
                  data-game-disks="${c}"
                  class="pixel-btn px-3 py-1.5 text-[10px] ${
                    state.diskCount === c ? 'bg-[#ecc34b] text-[#1e1e24]' : 'bg-[#f5ebd6] text-[#1e1e24] hover:bg-[#e8a5b8]'
                  }"
                >${c}</button>`
                )
                .join('')}
            </div>
          </div>

          <button
            id="toggle-lives-btn"
            class="pixel-btn flex items-center gap-1.5 px-3 py-1.5 text-[9px] ${
              state.unlimitedLives ? 'bg-[#7ce87c] text-[#141e16]' : 'bg-[#f5ebd6] text-[#1e1e24] hover:bg-[#e8a5b8]'
            }"
          >
            ${state.unlimitedLives ? '∞ LIVES: UNLIMITED' : '♥ LIVES: 3 HEARTS'}
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button id="game-hint-btn" ${state.isWon || state.isGameOver ? 'disabled' : ''} class="pixel-btn px-3.5 py-2 text-[10px] bg-[#ecc34b] text-[#1e1e24]">HINT</button>
          <button id="game-undo-btn" ${state.moveHistory.length === 0 || state.isWon || state.isGameOver ? 'disabled' : ''} class="pixel-btn px-3.5 py-2 text-[10px] bg-[#e8a5b8] text-[#1e1e24]">UNDO</button>
          <button id="game-reset-btn" class="pixel-btn px-3.5 py-2 text-[10px] bg-[#d65a47] text-[#fffdf7]">RESET</button>
        </div>
      </div>

      ${
        state.errorMessage
          ? `<div class="pixel-card bg-[#d65a47] text-[#fffdf7] p-3.5 flex items-center gap-3 animate-pixel-shake">
              <span class="font-pixel text-xs text-[#ecc34b]">[!]</span>
              <span class="font-vt text-xl tracking-wide">${state.errorMessage}</span>
            </div>`
          : ''
      }

      ${
        state.hint
          ? `<div class="pixel-card bg-[#ecc34b] text-[#1e1e24] p-3.5 flex items-center justify-between gap-3">
              <span class="font-vt text-xl font-bold">💡 ${state.hint.advice}</span>
              <button id="dismiss-hint-btn" class="pixel-btn px-2.5 py-1 text-[9px] bg-[#fffdf7] text-[#1e1e24]">OK</button>
            </div>`
          : ''
      }

      <div class="pixel-card-lg p-4 sm:p-6 bg-[#f5ebd6]/75 grid grid-cols-3 gap-3 sm:gap-5">
        ${rodsHtml}
      </div>

      <div class="pixel-card p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#fffdf7]">
        <div class="font-vt text-xl text-[#1e1e24]">
          <strong class="text-[#5b8c5a]">[✓]</strong> CLICK A PEG TO SELECT ITS TOP DISK, THEN CLICK TARGET PEG TO PLACE.
        </div>
        <button data-nav="visualizer" class="pixel-btn px-3.5 py-2 text-[9px] bg-[#5b8c5a] text-[#fffdf7] whitespace-nowrap">
          OPEN SOLVER &gt;
        </button>
      </div>

      ${
        state.showResetConfirm
          ? `<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1e1e24]/70">
              <div class="w-full max-w-sm pixel-card-lg bg-[#fffdf7] p-6 text-center space-y-5">
                <h2 class="font-pixel text-sm text-[#d65a47]">RESET STAGE?</h2>
                <p class="font-vt text-2xl text-[#1e1e24]">Current moves (${state.moveCount}) will be lost. Restart puzzle?</p>
                <div class="flex items-center justify-center gap-4">
                  <button id="confirm-reset-yes" class="pixel-btn flex-1 py-2.5 text-xs bg-[#5b8c5a] text-[#fffdf7]">YES</button>
                  <button id="confirm-reset-no" class="pixel-btn flex-1 py-2.5 text-xs bg-[#d65a47] text-[#fffdf7]">NO</button>
                </div>
              </div>
            </div>`
          : ''
      }

      ${
        state.isGameOver
          ? `<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1e1e24]/75">
              <div class="w-full max-w-md pixel-card-lg bg-[#141e16] text-[#7ce87c] p-6 sm:p-8 text-center space-y-5">
                <h2 class="font-pixel text-xl text-[#d65a47]">GAME OVER</h2>
                <p class="font-vt text-2xl text-[#fffdf7]">OUT OF HEARTS! REMEMBER: LARGER DISKS CAN NEVER SIT ON SMALLER DISKS.</p>
                <p class="font-pixel text-[10px] text-[#ecc34b]">CONTINUE?</p>
                <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button id="gameover-retry-btn" class="pixel-btn w-full sm:flex-1 py-3 text-[10px] bg-[#4e9a51] text-[#fffdf7]">YES (3 HEARTS)</button>
                  <button id="gameover-unlimited-btn" class="pixel-btn w-full sm:flex-1 py-3 text-[10px] bg-[#ecc34b] text-[#1e1e24]">UNLIMITED ♥</button>
                  <button data-nav="visualizer" class="pixel-btn w-full sm:flex-1 py-3 text-[10px] bg-[#e8a5b8] text-[#1e1e24]">NO (SOLVER)</button>
                </div>
              </div>
            </div>`
          : ''
      }

      ${
        state.isWon
          ? `<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1e1e24]/75">
              <div class="w-full max-w-md pixel-card-lg bg-[#fffdf7] p-6 sm:p-8 text-center space-y-5">
                <div class="w-16 h-16 mx-auto bg-[#ecc34b] border-[4px] border-[#1e1e24] shadow-[4px_4px_0px_#1e1e24] flex items-center justify-center font-pixel text-2xl text-[#1e1e24]">★</div>
                <div>
                  <h2 class="font-pixel text-lg text-[#4e9a51]">STAGE CLEAR!</h2>
                  <p class="font-vt text-2xl text-[#1e1e24] mt-2">ALL ${state.diskCount} DISKS STACKED ON TARGET PEG C!</p>
                </div>
                <div class="pixel-screen scanlines grid grid-cols-3 gap-2 p-3 text-center">
                  <div><span class="font-pixel text-[8px] text-[#ecc34b] block">MOVES</span><span class="font-pixel text-base">${state.moveCount}</span></div>
                  <div><span class="font-pixel text-[8px] text-[#e8a5b8] block">OPTIMAL</span><span class="font-pixel text-base">${minMoves}</span></div>
                  <div><span class="font-pixel text-[8px] text-[#7ce87c] block">EFF.</span><span class="font-pixel text-base">${efficiency}%</span></div>
                </div>
                <p class="font-vt text-xl text-[#1e1e24]">
                  ${
                    efficiency === 100
                      ? 'PERFECT! 2ⁿ - 1 OPTIMAL SOLUTION ACHIEVED! (+500 PTS)'
                      : `CLEARED IN ${state.moveCount} MOVES! OPTIMAL IS ${minMoves}. (+200 PTS)`
                  }
                </p>
                <div class="flex items-center gap-3 pt-2">
                  <button id="win-play-again-btn" class="pixel-btn flex-1 py-3 text-[10px] bg-[#5b8c5a] text-[#fffdf7]">PLAY AGAIN</button>
                  <button data-nav="visualizer" class="pixel-btn flex-1 py-3 text-[10px] bg-[#ecc34b] text-[#1e1e24]">VIEW SOLVER</button>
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

      return `
        <div class="relative flex flex-col items-center justify-end h-72 sm:h-84 md:h-96 px-2 sm:px-4 pb-3 border-[3px] border-[#1e1e24] select-none ${
        isTo
          ? 'bg-[#7ce87c]/25 shadow-[4px_4px_0px_#5b8c5a]'
          : isFrom
          ? 'bg-[#e8a5b8]/30 shadow-[4px_4px_0px_#d65a47]'
          : 'bg-[#fffdf7]'
      }">
          <div class="absolute top-2.5 inset-x-2 flex flex-col items-center pointer-events-none">
            <div class="flex items-center gap-1.5">
              <span class="w-6 h-6 bg-[#ecc34b] border-[2px] border-[#1e1e24] font-pixel text-[10px] flex items-center justify-center">${rodId}</span>
              <span class="font-pixel text-[9px] sm:text-[10px] text-[#1e1e24]">PEG ${rodId}</span>
            </div>
            <div class="font-vt text-base sm:text-lg text-[#1e1e24]/80 mt-0.5">${role} / ${disks.length} DISKS</div>
          </div>

          <div class="absolute bottom-9 w-3.5 sm:w-4 h-52 sm:h-60 bg-[#1e1e24] z-0 pointer-events-none flex justify-center">
            <div class="w-1 h-full bg-[#ecc34b]/70"></div>
          </div>

          <div class="w-full flex flex-col-reverse items-center gap-1 z-10 min-h-[40px] mb-1.5">
            ${disks.map((d, idx) => renderDiskHtml(d, isTo && idx === disks.length - 1, false)).join('')}
          </div>

          <div class="w-full h-5 bg-[#ecc34b] border-[3px] border-[#1e1e24] shadow-[2px_2px_0px_#1e1e24] z-10 flex items-center justify-center">
            <div class="w-12 h-1 bg-[#1e1e24]"></div>
          </div>

          ${isTo ? `<span class="mt-1.5 px-2 py-0.5 bg-[#4e9a51] text-[#fffdf7] border-[2px] border-[#1e1e24] font-pixel text-[8px]">PLACED #${currentStep.diskSize}</span>` : ''}
          ${isFrom ? `<span class="mt-1.5 px-2 py-0.5 bg-[#d65a47] text-[#fffdf7] border-[2px] border-[#1e1e24] font-pixel text-[8px]">MOVED</span>` : ''}
        </div>
      `;
    })
    .join('');

  const callStackHtml = !currentStep
    ? `<div class="m-auto text-center font-vt text-xl text-[#7ce87c]/75">WAITING TO CALL solveHanoi(${state.solverDiskCount}, A, C, B)...</div>`
    : currentStep.callStack
        .map((frame, index) => {
          const isTop = index === currentStep.callStack.length - 1;
          return `
            <div class="p-2.5 border-[2px] ${
              isTop ? 'bg-[#ecc34b] text-[#1e1e24] border-[#fffdf7]' : 'bg-[#1e2d21] text-[#7ce87c] border-[#7ce87c]/50'
            }">
              <div class="flex items-center justify-between font-pixel text-[8px]">
                <span>${isTop ? '▼ ' : ''}#${index + 1} hanoi(${frame.n})</span>
                <span>${isTop ? 'EXEC' : 'WAIT'}</span>
              </div>
              <div class="mt-1 font-vt text-base">src:${frame.source} -&gt; tgt:${frame.target} (aux:${frame.auxiliary})</div>
            </div>
          `;
        })
        .join('');

  return `
    <div class="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div class="pixel-card-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span class="inline-block px-2 py-0.5 bg-[#ecc34b] border-[2px] border-[#1e1e24] font-pixel text-[9px] text-[#1e1e24] mb-2">
            RECURSIVE TRACE SOLVER
          </span>
          <h1 class="font-pixel text-lg sm:text-xl text-[#1e1e24]">RECURSION SOLVER</h1>
          <p class="font-vt text-xl text-[#1e1e24]/85 mt-1">
            Step through each recursive call, inspect the live call stack depth O(n), and see 2ⁿ - 1 optimal moves.
          </p>
        </div>

        <div class="pixel-screen scanlines px-4 py-3 shrink-0">
          <span class="font-pixel text-[8px] text-[#ecc34b] block">EXECUTION STEP</span>
          <span class="font-pixel text-base sm:text-lg tabular-nums mt-1 block">${state.solverStepIndex} / ${steps.length}</span>
        </div>
      </div>

      <div class="pixel-card p-4 flex flex-wrap items-center justify-between gap-4 bg-[#fffdf7]">
        <div class="flex items-center gap-2">
          <span class="font-pixel text-[10px] text-[#1e1e24]">DISKS:</span>
          <div class="flex items-center gap-1.5">
            ${[3, 4, 5, 6]
              .map(
                c => `
              <button
                data-solver-disks="${c}"
                class="pixel-btn px-3 py-1.5 text-[10px] ${
                  state.solverDiskCount === c ? 'bg-[#ecc34b] text-[#1e1e24]' : 'bg-[#f5ebd6] text-[#1e1e24] hover:bg-[#e8a5b8]'
                }"
              >${c}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button id="solver-prev-btn" ${state.solverStepIndex === 0 ? 'disabled' : ''} class="pixel-btn px-3 py-2 text-[10px] bg-[#f5ebd6] text-[#1e1e24]">&lt;&lt;</button>
          <button id="solver-play-btn" class="pixel-btn px-4 py-2 text-[10px] bg-[#5b8c5a] hover:bg-[#4e9a51] text-[#fffdf7]">
            ${state.solverPlaying ? 'PAUSE' : state.solverStepIndex >= steps.length ? 'REPLAY' : 'START'}
          </button>
          <button id="solver-next-btn" ${state.solverStepIndex >= steps.length ? 'disabled' : ''} class="pixel-btn px-3 py-2 text-[10px] bg-[#f5ebd6] text-[#1e1e24]">&gt;&gt;</button>
          <button id="solver-reset-btn" class="pixel-btn px-3 py-2 text-[10px] bg-[#d65a47] text-[#fffdf7]">RESET</button>
        </div>

        <div class="flex items-center gap-2">
          <span class="font-pixel text-[9px] text-[#1e1e24]">SPD:</span>
          <div class="flex items-center gap-1">
            ${[0.5, 1, 1.5, 2]
              .map(
                spd => `
              <button
                data-solver-speed="${spd}"
                class="pixel-btn px-2 py-1 text-[9px] ${
                  state.solverSpeed === spd ? 'bg-[#e8a5b8] text-[#1e1e24]' : 'bg-[#f5ebd6] text-[#1e1e24]'
                }"
              >${spd}X</button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="pixel-screen scanlines p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#7ce87c]/30 pb-2.5">
          <div class="flex items-center gap-2.5">
            <span class="font-pixel text-[10px] text-[#ecc34b]">
              ${currentStep ? currentStep.subproblemLabel.toUpperCase() : 'ZERO STATE // READY'}
            </span>
            ${
              currentStep && currentStep.isBaseCase
                ? `<span class="px-2 py-0.5 bg-[#e8a5b8] text-[#1e1e24] border-[2px] border-[#1e1e24] font-pixel text-[8px]">BASE CASE (N=1)</span>`
                : ''
            }
          </div>
          ${
            currentStep
              ? `<span class="font-pixel text-[9px] text-[#7ce87c]">CALL DEPTH: LVL ${currentStep.recursionDepth} / ${state.solverDiskCount}</span>`
              : ''
          }
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p class="font-vt text-xl sm:text-2xl text-[#7ce87c] leading-snug">
            ${
              currentStep
                ? `&gt; ${currentStep.explanation}`
                : `&gt; ALL ${state.solverDiskCount} DISKS LOADED ON PEG A. PRESS START OR STEP FORWARD TO WATCH RECURSION.`
            }
          </p>
          ${
            currentStep
              ? `<div class="shrink-0 px-3 py-2 bg-[#1e2d21] border-[2px] border-[#7ce87c] font-pixel text-[9px] text-[#ecc34b]">
                  DISK ${currentStep.diskSize}: ${currentStep.fromRod} -&gt; ${currentStep.toRod}
                </div>`
              : ''
          }
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 pixel-card-lg p-4 sm:p-6 bg-[#f5ebd6]/75 grid grid-cols-3 gap-3 sm:gap-5">
          ${rodsHtml}
        </div>

        <div class="lg:col-span-4 pixel-card-lg p-4 sm:p-5 bg-[#fffdf7] flex flex-col justify-between gap-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between border-b-[3px] border-[#1e1e24] pb-2.5">
              <h2 class="font-pixel text-[10px] text-[#1e1e24]">CALL STACK</h2>
              <span class="font-pixel text-[8px] text-[#4e9a51]">O(N) SPACE</span>
            </div>
            <p class="font-vt text-lg text-[#1e1e24]/85 leading-snug">
              Active recursive calls stacked in memory (max depth ${state.solverDiskCount}):
            </p>
            <div class="pixel-screen scanlines p-3 flex flex-col-reverse gap-2 min-h-[220px]">
              ${callStackHtml}
            </div>
          </div>

          <button data-nav="game" class="pixel-btn w-full py-2.5 text-[9px] bg-[#5b8c5a] text-[#fffdf7]">
            TRY IT IN PLAY MODE &gt;
          </button>
        </div>
      </div>

      <!-- Code Reference Panel -->
      <div class="w-full pixel-card-lg p-5 sm:p-6 bg-[#fffdf7] space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#1e1e24] pb-3.5">
          <h2 class="font-pixel text-xs sm:text-sm text-[#1e1e24]">JAVASCRIPT &amp; PYTHON CODE</h2>
          <div class="flex flex-wrap items-center gap-2">
            ${[
              { id: 'both', label: 'SIDE-BY-SIDE' },
              { id: 'js', label: 'JS ONLY' },
              { id: 'py', label: 'PYTHON ONLY' },
            ]
              .map(
                t => `
              <button data-code-tab="${t.id}" class="pixel-btn px-3 py-1.5 text-[9px] ${
                  state.codeTab === t.id ? 'bg-[#ecc34b] text-[#1e1e24]' : 'bg-[#f5ebd6] text-[#1e1e24]'
                }">${t.label}</button>`
              )
              .join('')}
          </div>
        </div>

        <p class="font-vt text-xl text-[#1e1e24]/90">
          Both implementations pass the exact same 4 parameters: <code class="bg-[#e8a5b8] px-1 border border-[#1e1e24]">n</code>, <code class="bg-[#ecc34b] px-1 border border-[#1e1e24]">source</code>, <code class="bg-[#7ce87c] px-1 border border-[#1e1e24]">target</code>, and <code class="bg-[#f5ebd6] px-1 border border-[#1e1e24]">auxiliary</code>.
        </p>

        <div class="grid gap-4 ${state.codeTab === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}">
          ${
            state.codeTab === 'both' || state.codeTab === 'js'
              ? `<div class="pixel-screen overflow-hidden">
                  <div class="flex items-center justify-between px-4 py-2.5 bg-[#1e2d21] border-b-[3px] border-[#1e1e24]">
                    <span class="font-pixel text-[9px] text-[#ecc34b]">HANOI.JS</span>
                    <button data-copy-code="js" class="px-2 py-1 bg-[#141e16] border-[2px] border-[#7ce87c] font-pixel text-[8px] text-[#7ce87c] hover:bg-[#5b8c5a] hover:text-[#fffdf7] cursor-pointer">
                      ${state.copiedLang === 'js' ? 'COPIED' : 'COPY'}
                    </button>
                  </div>
                  <pre class="p-4 text-xs sm:text-sm font-mono leading-relaxed overflow-x-auto text-[#7ce87c]"><code>${escapeHtml(JAVASCRIPT_CODE)}</code></pre>
                </div>`
              : ''
          }
          ${
            state.codeTab === 'both' || state.codeTab === 'py'
              ? `<div class="pixel-screen overflow-hidden">
                  <div class="flex items-center justify-between px-4 py-2.5 bg-[#1e2d21] border-b-[3px] border-[#1e1e24]">
                    <span class="font-pixel text-[9px] text-[#e8a5b8]">HANOI.PY</span>
                    <button data-copy-code="py" class="px-2 py-1 bg-[#141e16] border-[2px] border-[#7ce87c] font-pixel text-[8px] text-[#7ce87c] hover:bg-[#5b8c5a] hover:text-[#fffdf7] cursor-pointer">
                      ${state.copiedLang === 'py' ? 'COPIED' : 'COPY'}
                    </button>
                  </div>
                  <pre class="p-4 text-xs sm:text-sm font-mono leading-relaxed overflow-x-auto text-[#7ce87c]"><code>${escapeHtml(PYTHON_CODE)}</code></pre>
                </div>`
              : ''
          }
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2">
          <div class="p-3.5 bg-[#e8a5b8]/45 border-[3px] border-[#1e1e24] shadow-[3px_3px_0px_#1e1e24]">
            <span class="font-pixel text-[9px] text-[#1e1e24] block mb-1.5">1. BASE CASE (N=1)</span>
            <p class="font-vt text-lg text-[#1e1e24] leading-snug">Halts unbounded recursion. Moves disk 1 directly to target peg.</p>
          </div>
          <div class="p-3.5 bg-[#ecc34b]/45 border-[3px] border-[#1e1e24] shadow-[3px_3px_0px_#1e1e24]">
            <span class="font-pixel text-[9px] text-[#1e1e24] block mb-1.5">2. SUBPROBLEM 1</span>
            <p class="font-vt text-lg text-[#1e1e24] leading-snug">Moves top n-1 disks from source to auxiliary peg out of the way.</p>
          </div>
          <div class="p-3.5 bg-[#7ce87c]/35 border-[3px] border-[#1e1e24] shadow-[3px_3px_0px_#1e1e24]">
            <span class="font-pixel text-[9px] text-[#1e1e24] block mb-1.5">3. SUBPROBLEM 2</span>
            <p class="font-vt text-lg text-[#1e1e24] leading-snug">Re-stacks the n-1 disks from auxiliary peg onto target peg.</p>
          </div>
        </div>
      </div>

      <div class="pixel-card p-3.5 flex flex-wrap items-center justify-between gap-3 bg-[#fffdf7]">
        <div class="font-vt text-xl text-[#1e1e24]">
          <strong class="text-[#5b8c5a]">[✓]</strong> TIME COMPLEXITY: O(2ⁿ) · AUXILIARY RECURSION STACK SPACE: O(N).
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderFooterHtml() {
  return `
    <footer class="border-t-[4px] border-[#1e1e24] bg-[#fffdf7] py-5 text-[#1e1e24]">
      <div class="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div class="flex items-center gap-2 font-pixel text-[9px] sm:text-[10px]">
          <span class="text-[#d65a47]">HANOI.DSA</span>
          <span>//</span>
          <span>DSA-PROJECT</span>
        </div>
        <div class="flex items-center gap-3 font-vt text-xl">
          <span>RECURSION FOCUS</span>
          <span>/</span>
          <span class="font-bold text-[#5b8c5a]">O(2ⁿ) TIME · O(N) STACK SPACE</span>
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

  // Select top disk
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

  // Deselect if same peg clicked
  if (state.selectedRod === rodId) {
    retroSfx.click();
    state.selectedRod = null;
    render();
    return;
  }

  // Validate move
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

  // Execute LIFO pop & push
  sourceStack.pop();
  targetStack.push(movingDisk);
  retroSfx.place();
  state.score += 50;
  state.moveCount += 1;
  state.moveHistory.push({ fromRod: state.selectedRod, toRod: rodId, diskSize: movingDisk.size });
  state.selectedRod = null;
  setError(null);
  state.hint = null;

  // Check victory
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
  // Navigation links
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

  // Sound toggle
  const sfxBtn = document.getElementById('toggle-sfx-btn');
  if (sfxBtn) {
    sfxBtn.addEventListener('click', () => {
      state.sfxOn = !state.sfxOn;
      if (state.sfxOn) retroSfx.click();
      render();
    });
  }

  // Game mode bindings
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

  // Solver mode bindings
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
    <div class="min-h-screen flex flex-col text-[#1e1e24]">
      ${renderNavbarHtml()}
      <main class="flex-1 pb-16">${mainHtml}</main>
      ${renderFooterHtml()}
    </div>
  `;

  attachEvents();
}

// Initial mount
render();
