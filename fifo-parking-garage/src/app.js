const MAX_CAPACITY = 10;

const SAMPLE_PLATES = [
  { plate: 'CAR-001', color: 'coral' },
  { plate: 'TOAD-77', color: 'green' },
  { plate: 'BOW-888', color: 'pink' },
  { plate: 'STAR-24', color: 'gold' },
  { plate: 'ARC-09', color: 'pink' },
  { plate: 'PARK-05', color: 'coral' },
  { plate: 'LANE-12', color: 'green' },
  { plate: 'GOLD-03', color: 'gold' },
  { plate: 'BIT-64', color: 'coral' },
  { plate: 'LOT-100', color: 'gold' },
];

const CAR_PALETTES = {
  coral: {
    body: '#d65a47',
    highlight: '#ee8e7e',
    shade: '#a43a2a',
    roof: '#f5b4a8',
    stripe: '#ecc34b',
  },
  pink: {
    body: '#e8a5b8',
    highlight: '#f7ceda',
    shade: '#b86880',
    roof: '#fce3ea',
    stripe: '#1e1e24',
  },
  green: {
    body: '#5b8c5a',
    highlight: '#87b886',
    shade: '#3b633a',
    roof: '#b2d4b1',
    stripe: '#ecc34b',
  },
  gold: {
    body: '#ecc34b',
    highlight: '#f7dc84',
    shade: '#bd9222',
    roof: '#f9eab4',
    stripe: '#1e1e24',
  },
};

const SVG_ICONS = {
  exitSign: `<svg viewBox="0 0 18 14" width="24" height="19" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="2" y="2" width="2" height="12" fill="#1e1e24"/>
    <rect x="0" y="1" width="6" height="4" fill="#d65a47"/>
    <rect x="1" y="2" width="4" height="2" fill="#fffdf7"/>
    <rect x="5" y="3" width="12" height="3" fill="#fffdf7"/>
    <rect x="5" y="3" width="3" height="3" fill="#d65a47"/>
    <rect x="11" y="3" width="3" height="3" fill="#d65a47"/>
    <rect x="5" y="2" width="12" height="1" fill="#1e1e24"/>
    <rect x="5" y="6" width="12" height="1" fill="#1e1e24"/>
  </svg>`,
  entrySign: `<svg viewBox="0 0 18 14" width="24" height="19" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="14" y="2" width="2" height="12" fill="#1e1e24"/>
    <rect x="12" y="1" width="6" height="4" fill="#4e9a51"/>
    <rect x="13" y="2" width="4" height="2" fill="#ecc34b"/>
    <rect x="1" y="3" width="12" height="3" fill="#ecc34b"/>
    <rect x="4" y="3" width="3" height="3" fill="#1e1e24"/>
    <rect x="10" y="3" width="3" height="3" fill="#1e1e24"/>
    <rect x="1" y="2" width="12" height="1" fill="#1e1e24"/>
    <rect x="1" y="6" width="12" height="1" fill="#1e1e24"/>
  </svg>`,
  cone: `<svg viewBox="0 0 12 12" width="20" height="20" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="5" y="1" width="2" height="2" fill="#d65a47"/>
    <rect x="4" y="3" width="4" height="2" fill="#fffdf7"/>
    <rect x="3" y="5" width="6" height="2" fill="#d65a47"/>
    <rect x="2" y="7" width="8" height="2" fill="#fffdf7"/>
    <rect x="1" y="9" width="10" height="2" fill="#1e1e24"/>
    <rect x="2" y="9" width="8" height="1" fill="#d65a47"/>
  </svg>`,
  lamp: `<svg viewBox="0 0 8 16" width="16" height="30" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="3" y="5" width="2" height="10" fill="#1e1e24"/>
    <rect x="1" y="14" width="6" height="2" fill="#57534a"/>
    <rect x="1" y="1" width="6" height="4" fill="#1e1e24"/>
    <rect x="2" y="2" width="4" height="2" fill="#ecc34b"/>
  </svg>`,
};

function createCarSvg(variant, isFront, widthPx, heightPx) {
  const palette = CAR_PALETTES[variant] || CAR_PALETTES.coral;
  const topMarker = isFront
    ? `<rect x="14" y="1" width="7" height="3" fill="#1e1e24"/>
       <rect x="15" y="2" width="5" height="1" fill="#ecc34b"/>`
    : `<rect x="15" y="2" width="5" height="2" fill="${palette.stripe}"/>`;

  return `<svg viewBox="0 0 34 22" width="${widthPx}" height="${heightPx}" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="3" y="19" width="28" height="2" fill="#1e1e24" fill-opacity="0.32"/>
    ${topMarker}
    <rect x="10" y="4" width="15" height="1" fill="#1e1e24"/>
    <rect x="9" y="5" width="1" height="5" fill="#1e1e24"/>
    <rect x="25" y="5" width="1" height="5" fill="#1e1e24"/>
    <rect x="10" y="5" width="15" height="5" fill="${palette.roof}"/>
    <rect x="10" y="5" width="15" height="1" fill="#fffdf7"/>
    <rect x="11" y="6" width="6" height="3" fill="#7ce87c"/>
    <rect x="12" y="6" width="1" height="2" fill="#fffdf7"/>
    <rect x="18" y="6" width="6" height="3" fill="#7ce87c"/>
    <rect x="19" y="6" width="1" height="2" fill="#fffdf7"/>
    <rect x="3" y="10" width="28" height="1" fill="#1e1e24"/>
    <rect x="2" y="11" width="1" height="5" fill="#1e1e24"/>
    <rect x="31" y="11" width="1" height="5" fill="#1e1e24"/>
    <rect x="3" y="11" width="28" height="5" fill="${palette.body}"/>
    <rect x="4" y="11" width="26" height="1" fill="${palette.highlight}"/>
    <rect x="3" y="15" width="28" height="1" fill="${palette.shade}"/>
    <rect x="3" y="16" width="28" height="1" fill="#1e1e24"/>
    <rect x="1" y="11" width="2" height="3" fill="#ecc34b"/>
    <rect x="1" y="12" width="1" height="1" fill="#fffdf7"/>
    <rect x="30" y="12" width="2" height="2" fill="#d65a47"/>
    <rect x="14" y="12" width="6" height="2" fill="${palette.stripe}"/>
    <g class="wheel-group">
      <rect x="6" y="15" width="6" height="5" fill="#1e1e24"/>
      <rect x="7" y="16" width="4" height="3" fill="#fffdf7"/>
      <rect x="8" y="16" width="2" height="3" fill="#ecc34b"/>
      <rect x="7" y="17" width="4" height="1" fill="#1e1e24"/>
    </g>
    <g class="wheel-group">
      <rect x="22" y="15" width="6" height="5" fill="#1e1e24"/>
      <rect x="23" y="16" width="4" height="3" fill="#fffdf7"/>
      <rect x="24" y="16" width="2" height="3" fill="#ecc34b"/>
      <rect x="23" y="17" width="4" height="1" fill="#1e1e24"/>
    </g>
  </svg>`;
}

// --- Web Audio API 8-Bit Chimes ---
let audioCtx = null;

function playTone(freq, durationSec, type, gainVal, delaySec) {
  if (!state.soundEnabled) return;
  const AudioCtx = window.AudioContext || window['webkitAudioContext'];
  if (!AudioCtx) return;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  const now = audioCtx.currentTime + (delaySec || 0);
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || 'square';
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainVal || 0.04, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

function playSound(kind) {
  if (!state.soundEnabled) return;
  if (kind === 'enqueue') {
    playTone(587.33, 0.07, 'square', 0.035, 0);
    playTone(880.0, 0.12, 'square', 0.035, 0.06);
  } else if (kind === 'dequeue') {
    playTone(783.99, 0.07, 'square', 0.032, 0);
    playTone(523.25, 0.12, 'square', 0.032, 0.06);
  } else if (kind === 'requeue') {
    playTone(659.25, 0.07, 'triangle', 0.045, 0);
  } else if (kind === 'peek') {
    playTone(987.77, 0.06, 'square', 0.03, 0);
    playTone(1318.51, 0.1, 'square', 0.03, 0.05);
  } else if (kind === 'error') {
    playTone(196, 0.09, 'sawtooth', 0.035, 0);
    playTone(146.83, 0.14, 'sawtooth', 0.035, 0.08);
  }
}

function formatTime() {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

// --- Application State ---
const INITIAL_CARS = [
  { plateNumber: 'CAR-001', arrivals: 1, departures: 0, colorVariant: 'coral' },
  { plateNumber: 'TOAD-77', arrivals: 1, departures: 0, colorVariant: 'green' },
  { plateNumber: 'BOW-888', arrivals: 1, departures: 0, colorVariant: 'pink' },
];

const state = {
  route: '/',
  queue: [],
  carHistory: {},
  traceLog: [],
  stepCounter: 0,
  totalArrivals: 0,
  totalDepartures: 0,
  selectedColor: 'gold',
  requeueMode: true,
  fastSpeed: false,
  autoSimulate: false,
  soundEnabled: true,
  isAnimatingRequeue: false,
  isMotionActive: false,
  circlingCars: [],
  departingTarget: null,
  peekHighlighted: false,
  resetSignal: 0,
};

/**
 * Sequential 2D actors animated via requestAnimationFrame.
 * Only one car moves at a time; each move awaits actor completion before the next starts.
 */
const laneActors = new Map();
const detourActors = new Map();
let lastFrameTs = 0;
let autoSimTimer = null;
let peekTimer = null;
let motionChain = Promise.resolve();

// --- DOM References ---
const hudSize = document.getElementById('hud-size');
const hudArrivals = document.getElementById('hud-arrivals');
const hudDepartures = document.getElementById('hud-departures');
const hudFront = document.getElementById('hud-front');
const hudRear = document.getElementById('hud-rear');
const btnSoundToggle = document.getElementById('btn-sound-toggle');
const btnResetAll = document.getElementById('btn-reset-all');

const trackCapacityLabel = document.getElementById('track-capacity-label');
const gateHint = document.getElementById('gate-hint');
const detourStatusBadge = document.getElementById('detour-status-badge');
const detourLane = document.getElementById('detour-lane');
const stallGrid = document.getElementById('stall-grid');
const drivingLayer = document.getElementById('driving-layer');
const emptyLaneHint = document.getElementById('empty-lane-hint');

const plateInput = /** @type {HTMLInputElement} */ (document.getElementById('plate-input'));
const btnRandomPlate = document.getElementById('btn-random-plate');
const enqueueForm = document.getElementById('enqueue-form');
const btnEnqueue = /** @type {HTMLButtonElement} */ (document.getElementById('btn-enqueue'));
const btnDequeue = /** @type {HTMLButtonElement} */ (document.getElementById('btn-dequeue'));
const btnPeek = /** @type {HTMLButtonElement} */ (document.getElementById('btn-peek'));
const btnSample = /** @type {HTMLButtonElement} */ (document.getElementById('btn-sample'));
const btnAuto = /** @type {HTMLButtonElement} */ (document.getElementById('btn-auto'));
const btnClearLane = /** @type {HTMLButtonElement} */ (document.getElementById('btn-clear-lane'));
const btnRequeueYes = /** @type {HTMLButtonElement} */ (document.getElementById('btn-requeue-yes'));
const btnRequeueNo = /** @type {HTMLButtonElement} */ (document.getElementById('btn-requeue-no'));
const btnSpeedYes = /** @type {HTMLButtonElement} */ (document.getElementById('btn-speed-yes'));
const btnSpeedNo = /** @type {HTMLButtonElement} */ (document.getElementById('btn-speed-no'));

const alertBanner = document.getElementById('alert-banner');
const alertTitle = document.getElementById('alert-title');
const alertMessage = document.getElementById('alert-message');

const ledgerCount = document.getElementById('ledger-count');
const ledgerTbody = document.getElementById('ledger-tbody');
const traceList = document.getElementById('trace-list');
const btnClearTrace = /** @type {HTMLButtonElement} */ (document.getElementById('btn-clear-trace'));

// --- Initialization Helpers ---
function injectStaticSvgs() {
  document.querySelectorAll('[data-svg]').forEach((el) => {
    const key = el.getAttribute('data-svg');
    if (key && SVG_ICONS[key]) {
      el.innerHTML = SVG_ICONS[key];
    }
  });
}

function seedDefaultState() {
  state.queue = INITIAL_CARS.map((c) => ({ ...c }));
  state.carHistory = {};
  const now = formatTime();
  for (const car of INITIAL_CARS) {
    state.carHistory[car.plateNumber] = {
      plateNumber: car.plateNumber,
      arrivals: car.arrivals,
      departures: car.departures,
      colorVariant: car.colorVariant,
      currentlyParked: true,
      lastUpdated: now,
    };
  }
  state.totalArrivals = INITIAL_CARS.length;
  state.totalDepartures = 0;
  state.stepCounter = 3;
  state.traceLog = [
    {
      id: 'init-3',
      step: 3,
      operation: 'ENQUEUE',
      plateNumber: 'BOW-888',
      message: 'Parked BOW-888 in cement slot [2].',
      complexity: 'O(1)',
      pointerDetail: 'front = 0 · rear = 2 · slots = 3/10',
      timestamp: now,
    },
    {
      id: 'init-2',
      step: 2,
      operation: 'ENQUEUE',
      plateNumber: 'TOAD-77',
      message: 'Parked TOAD-77 in cement slot [1].',
      complexity: 'O(1)',
      pointerDetail: 'front = 0 · rear = 1 · slots = 2/10',
      timestamp: now,
    },
    {
      id: 'init-1',
      step: 1,
      operation: 'ENQUEUE',
      plateNumber: 'CAR-001',
      message: 'Parked CAR-001 in cement slot [0].',
      complexity: 'O(1)',
      pointerDetail: 'front = 0 · rear = 0 · slots = 1/10',
      timestamp: now,
    },
  ];
}

function setAlert(type, title, message) {
  if (!alertBanner || !alertTitle || !alertMessage) return;
  const tagMap = {
    error: '[ERR]',
    warning: '[WARN]',
    success: '[OK]',
    info: '[INFO]',
  };
  const prefix = tagMap[type] || '[INFO]';
  alertBanner.className = `alert-banner type-${type}`;
  alertTitle.textContent = `${prefix} ${title}: `;
  alertMessage.textContent = message;
  alertBanner.hidden = false;
}

function hideAlert() {
  if (alertBanner) alertBanner.hidden = true;
}

function appendTrace(operation, message, complexity, pointerDetail, plateNumber) {
  state.stepCounter += 1;
  state.traceLog.unshift({
    id: `step-${state.stepCounter}-${Date.now()}`,
    step: state.stepCounter,
    operation,
    plateNumber,
    message,
    complexity,
    pointerDetail,
    timestamp: formatTime(),
  });
  if (state.traceLog.length > 60) {
    state.traceLog.length = 60;
  }
}

// --- Sequential Motion Queue & 2D requestAnimationFrame Driving Loop ---
function enqueueMotionTask(fn) {
  const signal = state.resetSignal;
  const run = async () => {
    if (state.resetSignal !== signal) return false;
    state.isMotionActive = true;
    renderHudAndControls();
    try {
      return await fn(signal);
    } finally {
      if (state.resetSignal === signal) {
        state.isMotionActive = false;
        renderHudAndControls();
        syncLaneMetadata();
      }
    }
  };
  motionChain = motionChain.then(run, run);
  return motionChain;
}

function getSpeedForMode(speedMode) {
  const mult = state.fastSpeed ? 1.9 : 1;
  if (speedMode === 'shift') return 58 * mult;
  if (speedMode === 'exit') return 72 * mult;
  return 105 * mult;
}

function moveActorTo(actor, targetX, speedMode, signal) {
  if (!actor || state.resetSignal !== signal) return Promise.resolve(false);

  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    actor.currentX = targetX;
    actor.targetX = targetX;
    actor.el.style.left = `${targetX.toFixed(2)}%`;
    actor.el.classList.remove('is-moving');
    if (actor.exiting) {
      if (actor.el.parentNode) actor.el.parentNode.removeChild(actor.el);
      laneActors.delete(actor.plateNumber);
      detourActors.delete(actor.plateNumber);
    }
    return Promise.resolve(true);
  }

  if (!actor.exiting && Math.abs(actor.currentX - targetX) <= 0.12) {
    actor.currentX = targetX;
    actor.targetX = targetX;
    actor.el.style.left = `${targetX.toFixed(2)}%`;
    actor.el.classList.remove('is-moving');
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    actor.speedMode = speedMode || 'drive';
    actor.targetX = targetX;
    actor.onDone = () => resolve(state.resetSignal === signal);
  });
}

function createLaneCarElement(car, startX) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'car-btn';
  el.style.left = `${startX.toFixed(2)}%`;
  el.style.opacity = '1';
  el.innerHTML = `
    <div class="car-sprite-wrap">
      <div class="petal-puffs" aria-hidden="true">
        <span class="petal-dot-a"></span>
        <span class="petal-dot-b"></span>
      </div>
      <div class="svg-holder"></div>
    </div>
    <div class="car-plate-tag">
      <div class="car-plate-text">${car.plateNumber}</div>
      <div class="car-stats-text">In:${car.arrivals} Out:${car.departures}</div>
    </div>
  `;

  el.addEventListener('click', () => {
    const idxNow = state.queue.findIndex((item) => item.plateNumber === car.plateNumber);
    if (idxNow !== -1) {
      handleCarClick(idxNow, state.queue[idxNow]);
    }
  });

  return el;
}

function spawnLaneActor(car, startX) {
  if (!drivingLayer) return null;
  const el = createLaneCarElement(car, startX);
  drivingLayer.appendChild(el);
  const actor = {
    plateNumber: car.plateNumber,
    el,
    currentX: startX,
    targetX: startX,
    opacity: startX > 100 ? 0.95 : 1,
    exiting: false,
    speedMode: 'drive',
    isFront: null,
    colorVariant: null,
    onDone: null,
  };
  laneActors.set(car.plateNumber, actor);
  return actor;
}

function spawnDetourActor(car, startX) {
  if (!detourLane) return null;
  const el = document.createElement('div');
  el.className = 'detour-car-pill';
  el.style.left = `${startX.toFixed(2)}%`;
  el.style.opacity = '0.95';
  el.innerHTML = `
    <div class="car-sprite-wrap facing-right">
      <div class="petal-puffs" aria-hidden="true">
        <span class="petal-dot-a"></span>
        <span class="petal-dot-b"></span>
      </div>
      ${createCarSvg(car.colorVariant, false, 48, 30)}
    </div>
    <span class="detour-car-plate">${car.plateNumber}</span>
  `;
  detourLane.appendChild(el);
  const actor = {
    plateNumber: car.plateNumber,
    el,
    currentX: startX,
    targetX: startX,
    opacity: 0.95,
    exiting: false,
    speedMode: 'drive',
    onDone: null,
  };
  detourActors.set(car.plateNumber, actor);
  return actor;
}

function placeInitialCarsParked() {
  laneActors.clear();
  detourActors.clear();
  if (drivingLayer) drivingLayer.innerHTML = '';
  state.queue.forEach((car, slotIndex) => {
    spawnLaneActor(car, slotIndex * 10);
  });
  syncLaneMetadata();
}

function stepActorMap(actorMap, dt) {
  for (const [plate, actor] of actorMap.entries()) {
    const dx = actor.targetX - actor.currentX;
    const dist = Math.abs(dx);
    const speedPctPerSec = getSpeedForMode(actor.speedMode);

    if (dist > 0.12) {
      const step = Math.min(dist, speedPctPerSec * dt);
      actor.currentX += Math.sign(dx) * step;
      actor.el.classList.add('is-moving');
    } else {
      actor.currentX = actor.targetX;
      actor.el.classList.remove('is-moving');
    }

    if (actor.exiting && dist <= 0.12) {
      actor.opacity = Math.max(0, actor.opacity - dt * 6.5);
      if (actor.opacity <= 0.02) {
        if (actor.el.parentNode) actor.el.parentNode.removeChild(actor.el);
        actorMap.delete(plate);
        if (actor.onDone) {
          const cb = actor.onDone;
          actor.onDone = null;
          cb();
        }
        continue;
      }
    } else {
      actor.opacity = Math.min(1, actor.opacity + dt * 6);
      if (dist <= 0.12 && actor.onDone) {
        const cb = actor.onDone;
        actor.onDone = null;
        cb();
      }
    }

    actor.el.style.left = `${actor.currentX.toFixed(2)}%`;
    actor.el.style.opacity = actor.opacity.toFixed(2);
  }
}

function start2DAnimationLoop() {
  function tick(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const dt = Math.min((ts - lastFrameTs) / 1000, 0.05);
    lastFrameTs = ts;

    stepActorMap(laneActors, dt);
    stepActorMap(detourActors, dt);

    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
}

// --- Rendering Functions ---
function renderHudAndControls() {
  const size = state.queue.length;
  if (hudSize) hudSize.textContent = `${size}/${MAX_CAPACITY}`;
  if (hudArrivals) hudArrivals.textContent = String(state.totalArrivals);
  if (hudDepartures) hudDepartures.textContent = String(state.totalDepartures);
  if (hudFront) {
    hudFront.textContent = size > 0 ? `${state.queue[0].plateNumber} [0]` : 'EMPTY';
  }
  if (hudRear) {
    hudRear.textContent =
      size > 0 ? `${state.queue[size - 1].plateNumber} [${size - 1}]` : 'EMPTY';
  }
  if (btnSoundToggle) {
    btnSoundToggle.textContent = state.soundEnabled ? 'SFX: ON' : 'SFX: OFF';
    btnSoundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
  }

  if (trackCapacityLabel) {
    trackCapacityLabel.textContent = `${size} / ${MAX_CAPACITY} SLOTS OCCUPIED`;
  }
  if (gateHint) {
    gateHint.textContent = state.requeueMode
      ? '← CLICK ANY PARKED CAR TO EXIT ONE AT A TIME ←'
      : '← CLICK FRONT [0] CAR TO EXIT ←';
  }
  if (emptyLaneHint) {
    emptyLaneHint.hidden = size > 0 || laneActors.size > 0;
  }

  if (btnRequeueYes && btnRequeueNo) {
    btnRequeueYes.className = `yesno-btn${state.requeueMode ? ' is-yes' : ''}`;
    btnRequeueNo.className = `yesno-btn${!state.requeueMode ? ' is-no' : ''}`;
    btnRequeueYes.setAttribute('aria-pressed', String(state.requeueMode));
    btnRequeueNo.setAttribute('aria-pressed', String(!state.requeueMode));
  }

  if (btnSpeedYes && btnSpeedNo) {
    btnSpeedYes.className = `yesno-btn${state.fastSpeed ? ' is-yes' : ''}`;
    btnSpeedNo.className = `yesno-btn${!state.fastSpeed ? ' is-no' : ''}`;
    btnSpeedYes.setAttribute('aria-pressed', String(state.fastSpeed));
    btnSpeedNo.setAttribute('aria-pressed', String(!state.fastSpeed));
  }

  const busy = state.isAnimatingRequeue;
  if (btnEnqueue) btnEnqueue.disabled = busy || state.autoSimulate;
  if (btnDequeue) btnDequeue.disabled = busy || size === 0 || state.autoSimulate;
  if (btnPeek) btnPeek.disabled = busy || size === 0;
  if (btnSample) {
    btnSample.disabled = busy || state.isMotionActive || size >= MAX_CAPACITY || state.autoSimulate;
  }
  if (btnClearLane) {
    btnClearLane.disabled = busy || state.isMotionActive || size === 0 || state.autoSimulate;
  }
  if (btnRandomPlate) /** @type {HTMLButtonElement} */ (btnRandomPlate).disabled = busy;
  if (btnAuto) {
    btnAuto.disabled = busy && !state.autoSimulate;
    btnAuto.textContent = state.autoSimulate ? 'STOP' : 'START';
    btnAuto.className = state.autoSimulate
      ? 'pixel-btn btn-active-dark btn-sm'
      : 'pixel-btn btn-green btn-sm';
  }
}

function renderStalls() {
  if (!stallGrid) return;
  const size = state.queue.length;
  let html = '';

  for (let i = 0; i < MAX_CAPACITY; i++) {
    const car = state.queue[i];
    const isFront = i === 0 && Boolean(car);
    const isRear = i === size - 1 && Boolean(car);
    const isNext = i === size && size < MAX_CAPACITY;
    const isTarget = Boolean(car && state.departingTarget === car.plateNumber);

    let ptrHtml = '';
    if (isFront && isRear) {
      ptrHtml = '<span class="ptr-tag ptr-front">FRONT/REAR</span>';
    } else if (isFront) {
      ptrHtml = '<span class="ptr-tag ptr-front">FRONT</span>';
    } else if (isRear) {
      ptrHtml = '<span class="ptr-tag ptr-rear">REAR</span>';
    } else if (isNext) {
      ptrHtml = '<span class="ptr-next">NEXT</span>';
    }

    const boxClasses = ['stall-box'];
    if (isFront && state.peekHighlighted) boxClasses.push('is-peek');
    if (isTarget) boxClasses.push('is-target');

    html += `
      <div class="stall-col">
        <div class="pointer-row">${ptrHtml}</div>
        <div class="${boxClasses.join(' ')}">
          ${car ? '' : `<span class="stall-stencil">P${i}</span>`}
        </div>
        <div class="stall-index">[${i}]</div>
      </div>
    `;
  }

  stallGrid.innerHTML = html;
}

function syncLaneMetadata() {
  state.queue.forEach((car, slotIndex) => {
    const actor = laneActors.get(car.plateNumber);
    if (!actor) return;
    const isFront = slotIndex === 0;
    actor.el.disabled = state.isAnimatingRequeue;

    const svgHolder = actor.el.querySelector('.svg-holder');
    const statsEl = actor.el.querySelector('.car-stats-text');
    if (svgHolder && (actor.isFront !== isFront || actor.colorVariant !== car.colorVariant)) {
      svgHolder.innerHTML = createCarSvg(car.colorVariant, isFront, 66, 44);
      actor.isFront = isFront;
      actor.colorVariant = car.colorVariant;
    }
    if (statsEl) {
      statsEl.textContent = `In:${car.arrivals} Out:${car.departures}`;
    }

    actor.el.title = isFront
      ? `Click to drive ${car.plateNumber} out of the Exit Gate (Dequeue)`
      : state.requeueMode
      ? `Click to drive ${car.plateNumber} out (${slotIndex} car(s) ahead will loop around the bypass)`
      : `Strict FIFO: ${car.plateNumber} must wait behind ${slotIndex} car(s)`;
  });
}

function renderDetourStatus() {
  if (!detourLane || !detourStatusBadge) return;

  if (state.departingTarget) {
    detourStatusBadge.textContent = `BYPASS ACTIVE · CLEARING ${state.departingTarget}`;
  } else if (state.circlingCars.length > 0 || detourActors.size > 0) {
    detourStatusBadge.textContent = 'BYPASS ACTIVE · RE-ENTERING REAR';
  } else {
    detourStatusBadge.textContent = 'BYPASS LANE READY';
  }

  const emptyHint = detourLane.querySelector('.detour-empty-hint');
  if (emptyHint) {
    /** @type {HTMLElement} */ (emptyHint).hidden =
      state.circlingCars.length > 0 || detourActors.size > 0;
  }
}

function renderLedgerAndTrace() {
  const entries = Object.values(state.carHistory).sort((a, b) => {
    if (a.currentlyParked !== b.currentlyParked) {
      return a.currentlyParked ? -1 : 1;
    }
    return b.arrivals + b.departures - (a.arrivals + a.departures);
  });

  if (ledgerCount) {
    ledgerCount.textContent = `${entries.length} plate${entries.length === 1 ? '' : 's'}`;
  }

  if (ledgerTbody) {
    if (entries.length === 0) {
      ledgerTbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center;padding:24px;color:#57534a;">
            No vehicles recorded yet. Enqueue a car to populate the ledger.
          </td>
        </tr>
      `;
    } else {
      ledgerTbody.innerHTML = entries
        .map((entry) => {
          const actionCell = entry.currentlyParked
            ? '<span style="color:#57534a;font-size:17px;">Parked</span>'
            : `<button type="button" class="reenter-btn" data-reenter="${entry.plateNumber}" data-color="${entry.colorVariant}" ${
                state.isAnimatingRequeue || state.queue.length >= MAX_CAPACITY
                  ? 'disabled'
                  : ''
              }>RE-ENTER</button>`;

          return `
            <tr>
              <td class="code-cell">${entry.plateNumber}</td>
              <td>${
                entry.currentlyParked
                  ? '<span class="status-parked">PARKED</span>'
                  : '<span class="status-departed">EXITED</span>'
              }</td>
              <td class="num-col">${entry.arrivals}</td>
              <td class="num-col">${entry.departures}</td>
              <td class="num-col">${actionCell}</td>
            </tr>
          `;
        })
        .join('');
    }
  }

  if (btnClearTrace) {
    btnClearTrace.disabled = state.traceLog.length === 0;
  }

  if (traceList) {
    if (state.traceLog.length === 0) {
      traceList.innerHTML = `
        <div style="padding:28px;text-align:center;color:#7ce87c;font-size:19px;">
          CONSOLE READY. TRIGGER ENQUEUE, DEQUEUE, OR PEEK TO VIEW STEPS.
        </div>
      `;
    } else {
      traceList.innerHTML = state.traceLog
        .map(
          (item) => `
          <div class="trace-item">
            <div class="trace-top">
              <div>
                <span class="trace-step">#${item.step}</span>
                <span class="op-tag op-${item.operation}">${item.operation}</span>
                ${item.plateNumber ? `<span class="trace-plate">${item.plateNumber}</span>` : ''}
              </div>
              <span class="trace-meta">${item.complexity} · ${item.timestamp}</span>
            </div>
            <p class="trace-msg">${item.message}</p>
            <p class="trace-ptr">${item.pointerDetail}</p>
          </div>
        `
        )
        .join('');
    }
  }
}

function renderAll() {
  renderHudAndControls();
  renderStalls();
  syncLaneMetadata();
  renderDetourStatus();
  renderLedgerAndTrace();
}

async function shiftRemainingCarsOneByOne(signal) {
  for (let i = 0; i < state.queue.length; i++) {
    if (state.resetSignal !== signal) return false;
    const car = state.queue[i];
    const actor = laneActors.get(car.plateNumber);
    if (!actor) continue;
    const targetX = i * 10;
    if (Math.abs(actor.currentX - targetX) > 0.12) {
      const ok = await moveActorTo(actor, targetX, 'shift', signal);
      if (!ok) return false;
    }
  }
  return true;
}

// --- Core Queue Operations (Strictly One Car Moves at a Time) ---
function enqueuePlate(rawPlate, colorOverride) {
  return enqueueMotionTask(async (signal) => {
    const cleaned = String(rawPlate || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '');

    if (!cleaned) {
      playSound('error');
      setAlert('warning', 'Invalid Plate', 'Please enter an alphanumeric plate (e.g. CAR-101).');
      return false;
    }

    if (state.queue.length >= MAX_CAPACITY) {
      playSound('error');
      setAlert(
        'error',
        'Parking Lot Full',
        `All ${MAX_CAPACITY} cement slots are occupied. Dequeue a car first.`
      );
      appendTrace(
        'ERROR',
        `Overflow rejected for ${cleaned}: Parking Station full (${MAX_CAPACITY}/${MAX_CAPACITY}).`,
        'O(1)',
        `front = 0 · rear = ${state.queue.length - 1} · isFull() = true`,
        cleaned
      );
      renderAll();
      return false;
    }

    if (state.queue.some((c) => c.plateNumber === cleaned)) {
      playSound('error');
      setAlert('warning', 'Duplicate Plate', `${cleaned} is already parked in a slot.`);
      appendTrace(
        'ERROR',
        `Duplicate arrival rejected: ${cleaned} is already in the queue.`,
        'O(n)',
        `slots = ${state.queue.length}/${MAX_CAPACITY}`,
        cleaned
      );
      renderAll();
      return false;
    }

    const existing = state.carHistory[cleaned];
    const nextArrivals = (existing ? existing.arrivals : 0) + 1;
    const existingDepartures = existing ? existing.departures : 0;
    const chosenColor = colorOverride || (existing ? existing.colorVariant : state.selectedColor);

    const newCar = {
      plateNumber: cleaned,
      arrivals: nextArrivals,
      departures: existingDepartures,
      colorVariant: chosenColor,
    };

    const targetSlot = state.queue.length;
    state.queue.push(newCar);
    state.totalArrivals += 1;
    state.carHistory[cleaned] = {
      plateNumber: cleaned,
      arrivals: nextArrivals,
      departures: existingDepartures,
      colorVariant: chosenColor,
      currentlyParked: true,
      lastUpdated: formatTime(),
    };

    playSound('enqueue');
    setAlert(
      'success',
      'Arrival Enqueued',
      `${cleaned} driving into cement slot [${targetSlot}] (Total arrivals: ${nextArrivals}).`
    );
    appendTrace(
      'ENQUEUE',
      `ENQUEUE("${cleaned}") parked in cement slot [${targetSlot}].`,
      'O(1)',
      `front = 0 · rear = ${targetSlot} · slots = ${state.queue.length}/${MAX_CAPACITY}`,
      cleaned
    );

    const actor = spawnLaneActor(newCar, 104);
    renderAll();
    if (actor) {
      await moveActorTo(actor, targetSlot * 10, 'drive', signal);
    }
    if (state.resetSignal === signal) {
      renderHudAndControls();
    }
    return true;
  });
}

function dequeueFront() {
  return enqueueMotionTask(async (signal) => {
    if (state.queue.length === 0) {
      playSound('error');
      setAlert('warning', 'Lot Empty', 'Underflow prevented: no cars waiting at Front [0].');
      appendTrace(
        'ERROR',
        'Dequeue rejected: Queue is empty (isEmpty() === true).',
        'O(1)',
        'front = null · rear = null · slots = 0/10'
      );
      renderAll();
      return false;
    }

    const frontCar = state.queue.shift();
    const nextDepartures =
      (state.carHistory[frontCar.plateNumber]?.departures ?? frontCar.departures) + 1;

    state.totalDepartures += 1;
    state.carHistory[frontCar.plateNumber] = {
      plateNumber: frontCar.plateNumber,
      arrivals: state.carHistory[frontCar.plateNumber]?.arrivals ?? frontCar.arrivals,
      departures: nextDepartures,
      colorVariant: frontCar.colorVariant,
      currentlyParked: false,
      lastUpdated: formatTime(),
    };

    playSound('dequeue');
    setAlert(
      'info',
      'Front Departed',
      `${frontCar.plateNumber} exited slot [0]; remaining cars advance one at a time.`
    );
    appendTrace(
      'DEQUEUE',
      `DEQUEUE() removed Front car "${frontCar.plateNumber}"; ${state.queue.length} car(s) shifted forward.`,
      'O(1) Circular / O(n) Shift',
      state.queue.length > 0
        ? `front = 0 (${state.queue[0].plateNumber}) · rear = ${state.queue.length - 1} · slots = ${state.queue.length}/${MAX_CAPACITY}`
        : 'front = null · rear = null · slots = 0/10',
      frontCar.plateNumber
    );

    renderAll();

    const frontActor = laneActors.get(frontCar.plateNumber);
    if (frontActor) {
      frontActor.exiting = true;
      frontActor.el.style.pointerEvents = 'none';
      const okExit = await moveActorTo(frontActor, -14, 'exit', signal);
      if (!okExit) return false;
    }

    await shiftRemainingCarsOneByOne(signal);
    if (state.resetSignal === signal) {
      renderAll();
    }
    return true;
  });
}

function peekFront() {
  if (state.queue.length === 0) {
    playSound('error');
    setAlert('warning', 'Queue Empty', 'peek() returned null because no cars are parked.');
    return;
  }
  const frontCar = state.queue[0];
  playSound('peek');
  state.peekHighlighted = true;
  renderStalls();
  if (peekTimer) window.clearTimeout(peekTimer);
  peekTimer = window.setTimeout(() => {
    state.peekHighlighted = false;
    renderStalls();
  }, 1500);

  setAlert(
    'info',
    'Peek Front [0]',
    `Next to exit is ${frontCar.plateNumber} (In: ${frontCar.arrivals}, Out: ${frontCar.departures}).`
  );
  appendTrace(
    'PEEK',
    `PEEK() inspected Front car "${frontCar.plateNumber}" without modifying the queue.`,
    'O(1)',
    `front = 0 (${frontCar.plateNumber}) · rear = ${state.queue.length - 1} · slots = ${state.queue.length}/${MAX_CAPACITY}`,
    frontCar.plateNumber
  );
  renderLedgerAndTrace();
}

function departMiddleCar(targetIndex) {
  return enqueueMotionTask(async (signal) => {
    const targetCar = state.queue[targetIndex];
    if (!targetCar) return false;

    stopAutoSimulate();
    state.isAnimatingRequeue = true;
    state.departingTarget = targetCar.plateNumber;
    const displaced = [];

    setAlert(
      'info',
      'Bypass Loop Active',
      `Routing ${targetIndex} blocking car(s) one at a time onto the bypass lane so ${targetCar.plateNumber} can exit.`
    );
    renderAll();

    for (let i = 0; i < targetIndex; i++) {
      if (state.resetSignal !== signal) return false;
      const frontCar = state.queue.shift();
      const nextDep =
        (state.carHistory[frontCar.plateNumber]?.departures ?? frontCar.departures) + 1;
      const displacedCar = { ...frontCar, departures: nextDep };
      displaced.push(displacedCar);
      state.circlingCars = [...displaced];
      state.totalDepartures += 1;
      state.carHistory[frontCar.plateNumber] = {
        plateNumber: frontCar.plateNumber,
        arrivals: state.carHistory[frontCar.plateNumber]?.arrivals ?? frontCar.arrivals,
        departures: nextDep,
        colorVariant: frontCar.colorVariant,
        currentlyParked: false,
        lastUpdated: formatTime(),
      };

      playSound('requeue');
      appendTrace(
        'DEQUEUE',
        `Temporary exit for ${frontCar.plateNumber} onto bypass lane while clearing path for ${targetCar.plateNumber}.`,
        'O(1) step',
        `front = 0 · circling = ${displaced.length}`,
        frontCar.plateNumber
      );
      renderAll();

      const frontActor = laneActors.get(frontCar.plateNumber);
      if (frontActor) {
        frontActor.exiting = true;
        frontActor.el.style.pointerEvents = 'none';
        const okExit = await moveActorTo(frontActor, -14, 'exit', signal);
        if (!okExit) return false;
      }

      const detourActor = spawnDetourActor(displacedCar, -12);
      renderDetourStatus();
      if (detourActor) {
        const detourSpotX = Math.max(4, 80 - (displaced.length - 1) * 14);
        const okDetour = await moveActorTo(detourActor, detourSpotX, 'drive', signal);
        if (!okDetour) return false;
      }

      const okShift = await shiftRemainingCarsOneByOne(signal);
      if (!okShift) return false;
    }

    if (state.resetSignal !== signal) return false;

    state.queue.shift();
    const targetNextDep =
      (state.carHistory[targetCar.plateNumber]?.departures ?? targetCar.departures) + 1;
    state.totalDepartures += 1;
    state.carHistory[targetCar.plateNumber] = {
      plateNumber: targetCar.plateNumber,
      arrivals: state.carHistory[targetCar.plateNumber]?.arrivals ?? targetCar.arrivals,
      departures: targetNextDep,
      colorVariant: targetCar.colorVariant,
      currentlyParked: false,
      lastUpdated: formatTime(),
    };
    state.departingTarget = null;

    playSound('dequeue');
    appendTrace(
      'DEQUEUE',
      `Target car "${targetCar.plateNumber}" departed through the Exit Gate.`,
      'O(1) step',
      `remaining = ${state.queue.length} · circling = ${displaced.length}`,
      targetCar.plateNumber
    );
    renderAll();

    const targetActor = laneActors.get(targetCar.plateNumber);
    if (targetActor) {
      targetActor.exiting = true;
      targetActor.el.style.pointerEvents = 'none';
      const okTarget = await moveActorTo(targetActor, -14, 'exit', signal);
      if (!okTarget) return false;
    }

    const okTargetShift = await shiftRemainingCarsOneByOne(signal);
    if (!okTargetShift) return false;

    while (displaced.length > 0) {
      if (state.resetSignal !== signal) return false;
      const carToReenter = displaced.shift();

      const detourActor = detourActors.get(carToReenter.plateNumber);
      if (detourActor) {
        detourActor.exiting = true;
        const okLeaveDetour = await moveActorTo(detourActor, 104, 'drive', signal);
        if (!okLeaveDetour) return false;
      }

      const nextArr =
        (state.carHistory[carToReenter.plateNumber]?.arrivals ?? carToReenter.arrivals) + 1;
      const updatedCar = { ...carToReenter, arrivals: nextArr };
      const rearSlot = state.queue.length;

      state.queue.push(updatedCar);
      state.circlingCars = [...displaced];
      state.totalArrivals += 1;
      state.carHistory[carToReenter.plateNumber] = {
        plateNumber: carToReenter.plateNumber,
        arrivals: nextArr,
        departures:
          state.carHistory[carToReenter.plateNumber]?.departures ?? carToReenter.departures,
        colorVariant: carToReenter.colorVariant,
        currentlyParked: true,
        lastUpdated: formatTime(),
      };

      playSound('enqueue');
      appendTrace(
        'REQUEUE',
        `Re-enqueued ${carToReenter.plateNumber} into slot [${rearSlot}] after bypass loop.`,
        'O(1) step',
        `front = 0 · rear = ${rearSlot} · slots = ${state.queue.length}/${MAX_CAPACITY}`,
        carToReenter.plateNumber
      );

      const laneActor = spawnLaneActor(updatedCar, 104);
      renderAll();
      if (laneActor) {
        const okPark = await moveActorTo(laneActor, rearSlot * 10, 'drive', signal);
        if (!okPark) return false;
      }
    }

    if (state.resetSignal !== signal) return false;
    state.isAnimatingRequeue = false;
    setAlert(
      'success',
      'Middle Departure Complete',
      `${targetCar.plateNumber} exited; displaced cars returned to Rear slots one at a time.`
    );
    renderAll();
    return true;
  });
}

function handleCarClick(index, car) {
  if (state.isAnimatingRequeue || state.isMotionActive || state.autoSimulate) return;
  if (index === 0) {
    dequeueFront();
    return;
  }
  if (!state.requeueMode) {
    playSound('error');
    setAlert(
      'warning',
      'Strict FIFO Enforced',
      `${car.plateNumber} is in slot [${index}]. Only Front [0] (${state.queue[0]?.plateNumber}) can exit unless Re-queue is YES.`
    );
    appendTrace(
      'ERROR',
      `Strict FIFO blocked direct exit of ${car.plateNumber} in slot [${index}].`,
      'O(1)',
      `front = 0 (${state.queue[0]?.plateNumber}) · clicked = [${index}]`,
      car.plateNumber
    );
    renderAll();
    return;
  }
  departMiddleCar(index);
}

function stopAutoSimulate() {
  state.autoSimulate = false;
  if (autoSimTimer) {
    window.clearTimeout(autoSimTimer);
    autoSimTimer = null;
  }
}

function scheduleAutoSimStep() {
  if (!state.autoSimulate) return;
  const pauseMs = state.fastSpeed ? 280 : 650;
  autoSimTimer = window.setTimeout(async () => {
    if (!state.autoSimulate) return;
    if (!state.isAnimatingRequeue && !state.isMotionActive) {
      const len = state.queue.length;
      const shouldEnqueue =
        len === 0 || (len < MAX_CAPACITY && (len < 4 || Math.random() < 0.58));

      if (shouldEnqueue) {
        const sample = SAMPLE_PLATES.find(
          (s) => !state.queue.some((c) => c.plateNumber === s.plate)
        );
        if (sample) {
          await enqueuePlate(sample.plate, sample.color);
        } else {
          const colors = ['coral', 'pink', 'green', 'gold'];
          const color = colors[Math.floor(Math.random() * colors.length)];
          await enqueuePlate(`CAR-${Math.floor(10 + Math.random() * 89)}`, color);
        }
      } else {
        await dequeueFront();
      }
    }
    if (state.autoSimulate) {
      scheduleAutoSimStep();
    }
  }, pauseMs);
}

function startAutoSimulate() {
  stopAutoSimulate();
  state.autoSimulate = true;
  renderAll();
  scheduleAutoSimStep();
}

function resolvePendingActorCallbacks() {
  for (const actor of laneActors.values()) {
    if (actor.onDone) {
      const cb = actor.onDone;
      actor.onDone = null;
      cb();
    }
  }
  for (const actor of detourActors.values()) {
    if (actor.onDone) {
      const cb = actor.onDone;
      actor.onDone = null;
      cb();
    }
  }
}

function resetAll() {
  state.resetSignal += 1;
  stopAutoSimulate();
  resolvePendingActorCallbacks();
  state.isAnimatingRequeue = false;
  state.isMotionActive = false;
  state.circlingCars = [];
  state.departingTarget = null;
  state.peekHighlighted = false;

  if (detourLane) {
    detourLane.innerHTML = `
      <div class="detour-empty-hint">
        DETOUR BYPASS · DISPLACED CARS LOOP RIGHTWARDS BACK TO ENTRY GATE
      </div>
    `;
  }

  seedDefaultState();
  placeInitialCarsParked();
  if (plateInput) plateInput.value = '';
  setAlert('info', 'Garage Reset', 'Restored default queue with 3 starter cars in the parking station.');
  renderAll();
}

// --- Routing ---
function normalizeRoute(pathname, hash) {
  if (hash === '#/about' || pathname === '/about' || pathname.endsWith('/about')) {
    return '/about';
  }
  return '/';
}

function isStaticOrSubfolderHost() {
  const path = window.location.pathname;
  return path.endsWith('.html') || (path !== '/' && path !== '/about');
}

function navigateTo(route, pushHistory) {
  const clean = normalizeRoute(route, route === '/about' ? '#/about' : '');
  state.route = clean;
  if (pushHistory) {
    if (isStaticOrSubfolderHost()) {
      const targetHash = clean === '/about' ? '#/about' : '#/';
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    } else if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
    }
  }

  document.querySelectorAll('.view-section').forEach((v) => v.classList.remove('is-visible'));
  const targetId = clean === '/about' ? 'view-about' : 'view-simulator';
  const targetEl = document.getElementById(targetId);
  if (targetEl) targetEl.classList.add('is-visible');

  document.querySelectorAll('.nav-link').forEach((link) => {
    const isCurrent = link.getAttribute('data-route') === clean;
    link.classList.toggle('is-active', isCurrent);
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- Event Wiring ---
function wireEvents() {
  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.getAttribute('data-route') || '/';
      navigateTo(target, true);
    });
  });

  window.addEventListener('popstate', () => {
    navigateTo(normalizeRoute(window.location.pathname, window.location.hash), false);
  });
  window.addEventListener('hashchange', () => {
    navigateTo(normalizeRoute(window.location.pathname, window.location.hash), false);
  });

  if (btnSoundToggle) {
    btnSoundToggle.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      renderHudAndControls();
    });
  }

  if (btnResetAll) {
    btnResetAll.addEventListener('click', resetAll);
  }

  if (plateInput) {
    plateInput.addEventListener('input', () => {
      plateInput.value = plateInput.value.toUpperCase();
    });
  }

  if (btnRandomPlate) {
    btnRandomPlate.addEventListener('click', () => {
      const prefixes = ['CAR', 'LOT', 'BIT', 'PARK', 'ARC', 'STAR', 'SLOT'];
      const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
      const num = Math.floor(10 + Math.random() * 89);
      if (plateInput) plateInput.value = `${prefix}-${num}`;
    });
  }

  document.querySelectorAll('#color-swatches .swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const color = btn.getAttribute('data-color');
      if (!color) return;
      state.selectedColor = color;
      document
        .querySelectorAll('#color-swatches .swatch-btn')
        .forEach((b) => b.classList.toggle('is-selected', b === btn));
    });
  });

  if (enqueueForm) {
    enqueueForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.isAnimatingRequeue || !plateInput) return;
      const raw = plateInput.value;
      if (raw.trim()) {
        plateInput.value = '';
      }
      enqueuePlate(raw, state.selectedColor);
    });
  }

  if (btnDequeue) {
    btnDequeue.addEventListener('click', () => {
      if (!state.isAnimatingRequeue) dequeueFront();
    });
  }

  if (btnPeek) {
    btnPeek.addEventListener('click', peekFront);
  }

  if (btnSample) {
    btnSample.addEventListener('click', () => {
      if (state.isAnimatingRequeue || state.isMotionActive) return;
      const planned = [];
      for (const sample of SAMPLE_PLATES) {
        if (state.queue.length + planned.length >= MAX_CAPACITY || planned.length >= 3) break;
        if (!state.queue.some((c) => c.plateNumber === sample.plate)) {
          planned.push(sample);
        }
      }
      if (planned.length === 0 && state.queue.length < MAX_CAPACITY) {
        planned.push({
          plate: `CAR-${Math.floor(100 + Math.random() * 899)}`,
          color: 'pink',
        });
      }
      planned.forEach((item) => {
        enqueuePlate(item.plate, item.color);
      });
    });
  }

  if (btnAuto) {
    btnAuto.addEventListener('click', () => {
      if (state.autoSimulate) {
        stopAutoSimulate();
        renderAll();
      } else {
        startAutoSimulate();
      }
    });
  }

  if (btnClearLane) {
    btnClearLane.addEventListener('click', () => {
      if (state.isAnimatingRequeue || state.isMotionActive || state.queue.length === 0) return;
      enqueueMotionTask(async (signal) => {
        const cleared = state.queue.length;
        if (cleared === 0) return false;
        const toExit = [...state.queue];
        for (const car of toExit) {
          state.carHistory[car.plateNumber] = {
            plateNumber: car.plateNumber,
            arrivals: state.carHistory[car.plateNumber]?.arrivals ?? car.arrivals,
            departures: (state.carHistory[car.plateNumber]?.departures ?? car.departures) + 1,
            colorVariant: car.colorVariant,
            currentlyParked: false,
            lastUpdated: formatTime(),
          };
        }
        state.queue = [];
        state.totalDepartures += cleared;
        playSound('dequeue');
        setAlert('info', 'Lot Cleared', `Dispatching all ${cleared} parked car(s) one at a time.`);
        appendTrace(
          'RESET',
          `Cleared all ${cleared} parked cars from the queue.`,
          'O(n)',
          'front = null · rear = null · slots = 0/10'
        );
        renderAll();

        for (const car of toExit) {
          if (state.resetSignal !== signal) return false;
          const actor = laneActors.get(car.plateNumber);
          if (actor) {
            actor.exiting = true;
            actor.el.style.pointerEvents = 'none';
            const ok = await moveActorTo(actor, -14, 'exit', signal);
            if (!ok) return false;
          }
        }
        if (state.resetSignal === signal) {
          renderAll();
        }
        return true;
      });
    });
  }

  if (btnRequeueYes) {
    btnRequeueYes.addEventListener('click', () => {
      state.requeueMode = true;
      renderHudAndControls();
      syncLaneMetadata();
    });
  }

  if (btnRequeueNo) {
    btnRequeueNo.addEventListener('click', () => {
      state.requeueMode = false;
      renderHudAndControls();
      syncLaneMetadata();
    });
  }

  if (btnSpeedYes) {
    btnSpeedYes.addEventListener('click', () => {
      state.fastSpeed = true;
      renderHudAndControls();
    });
  }

  if (btnSpeedNo) {
    btnSpeedNo.addEventListener('click', () => {
      state.fastSpeed = false;
      renderHudAndControls();
    });
  }

  if (btnClearTrace) {
    btnClearTrace.addEventListener('click', () => {
      state.traceLog = [];
      renderLedgerAndTrace();
    });
  }

  if (ledgerTbody) {
    ledgerTbody.addEventListener('click', (e) => {
      const target = /** @type {HTMLElement} */ (e.target);
      const btn = target.closest('[data-reenter]');
      if (!btn || state.isAnimatingRequeue) return;
      const plate = btn.getAttribute('data-reenter');
      const color = btn.getAttribute('data-color');
      if (plate) enqueuePlate(plate, color);
    });
  }
}

// --- Boot ---
injectStaticSvgs();
seedDefaultState();
placeInitialCarsParked();
hideAlert();
wireEvents();
navigateTo(normalizeRoute(window.location.pathname, window.location.hash), false);
start2DAnimationLoop();
renderAll();
