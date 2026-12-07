const MAX_SLOTS = 10;
const CAR_COLORS = ['#d65a47', '#ecc34b', '#5b8c5a', '#e8a5b8', '#4a90e2', '#e67e22', '#9b59b6'];

let stack = [];
let records = [];
let usedPlates = new Set();
let score = 0;
let level = 1;
let lives = 3;
let isAnimating = false;
let autoStackTimer = null;
let isAutoRunning = false;

const laneTrack = document.getElementById('lane');
const slotsRow = document.getElementById('slotsRow');
const carsLayer = document.getElementById('carsLayer');
const barrierIn = document.getElementById('barrierIn');
const barrierOut = document.getElementById('barrierOut');
const signalIn = document.getElementById('signalIn');
const signalOut = document.getElementById('signalOut');
const barFillEl = document.getElementById('barFill');
const slotCounter = document.getElementById('slotCounter');
const btnArrive = document.getElementById('btnArrive');
const btnDepart = document.getElementById('btnDepart');
const resetBtn = document.getElementById('reset');
const incomingPlateDisplay = document.getElementById('incomingPlateDisplay');
const topPlateDisplay = document.getElementById('topPlateDisplay');
const stackListEl = document.getElementById('stackList');
const recordsEl = document.getElementById('records');
const scoreDisplay = document.getElementById('scoreDisplay');
const levelDisplay = document.getElementById('levelDisplay');
const heartsDisplay = document.getElementById('heartsDisplay');

let btnAutoLoopEl = null;

function mountAutoLoopUI() {
  const logHeader = Array.from(document.querySelectorAll('div, p, h3, span')).find((el) =>
    el.textContent && el.textContent.trim() === 'SYSTEM LOG // TERMINAL'
  );
  const terminalContainer =
    document.querySelector('.handheld-screen, .auto-stack-box, .auto-stack-box-container') ||
    logHeader?.parentElement ||
    null;

  if (terminalContainer) {
    terminalContainer.remove();
  }

  const controlsParent =
    document.querySelector('.buttons')?.parentElement ||
    document.querySelector('.garage-wrap') ||
    null;

  if (!controlsParent) return;

  let loopWrap = document.getElementById('autoLoopOnlyWrap');
  if (!loopWrap) {
    loopWrap = document.createElement('div');
    loopWrap.id = 'autoLoopOnlyWrap';
    loopWrap.className = 'auto-loop-box';
    controlsParent.appendChild(loopWrap);
  }

  loopWrap.innerHTML = `
    <button type="button" id="btnAutoLoop" class="btn-auto-loop-single">AUTO LOOP: OFF</button>
  `;

  btnAutoLoopEl = document.getElementById('btnAutoLoop');
  btnAutoLoopEl?.addEventListener('click', () => {
    toggleAutoLoop();
  });
}

function stopAutoLoop() {
  isAutoRunning = false;
  if (autoStackTimer) {
    clearInterval(autoStackTimer);
    autoStackTimer = null;
  }
  if (btnAutoLoopEl) {
    btnAutoLoopEl.textContent = 'AUTO LOOP: OFF';
    btnAutoLoopEl.classList.remove('is-active');
  }
}

function toggleAutoLoop() {
  if (isAutoRunning) {
    stopAutoLoop();
    return;
  }

  isAutoRunning = true;
  if (btnAutoLoopEl) {
    btnAutoLoopEl.textContent = 'AUTO LOOP: ON';
    btnAutoLoopEl.classList.add('is-active');
  }

  autoStackTimer = setInterval(async () => {
    if (isAnimating || lives === 0) return;
    if (stack.length < 4) {
      await handleArrival();
    } else if (stack.length >= MAX_SLOTS) {
      await handleDeparture();
    } else {
      Math.random() < 0.65 ? await handleArrival() : await handleDeparture();
    }
  }, 4200);
}

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

function generateUniquePlate() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let plate = '';
  do {
    let prefix = '';
    for (let i = 0; i < 3; i++) {
      prefix += letters[Math.floor(Math.random() * letters.length)];
    }
    const nums = String(Math.floor(1000 + Math.random() * 9000));
    plate = `${prefix} ${nums}`;
  } while (usedPlates.has(plate));

  usedPlates.add(plate);
  return plate;
}

function initGarageSlots() {
  if (!slotsRow) return;
  slotsRow.innerHTML = '';

  for (let i = 0; i < MAX_SLOTS; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot-box';
    slot.dataset.slotIndex = i;
    slot.innerHTML = `<span class="slot-number">P</span>`;
    slotsRow.appendChild(slot);
  }
}

function getSlotLeftPosition(slotIndex) {
  const slotEl = document.querySelector(`.slot-box[data-slot-index="${slotIndex}"]`);
  if (!slotEl || !slotsRow) return 120 + slotIndex * 82;
  const carWidth = 82;
  return slotsRow.offsetLeft + slotEl.offsetLeft + (slotEl.offsetWidth - carWidth) / 2;
}

function create3DCarElement(carObj) {
  if (!carsLayer) return null;
  const car = document.createElement('div');
  car.className = 'car-3d is-moving';
  car.id = `car-${carObj.id}`;
  car.style.left = '-92px';
  car.style.setProperty('--car-color', carObj.color);

  car.innerHTML = `
    <div class="car-shadow"></div>
    <div class="car-roof-modern"></div>
    <div class="car-glass-group">
      <div class="car-window-pane rear"></div>
      <div class="car-window-pane front"></div>
    </div>
    <div class="car-body-modern">
      <div class="car-crease-line"></div>
      <div class="car-led-taillight"></div>
      <div class="car-door-handle"></div>
      <div class="car-led-headlight"></div>
    </div>
    <div class="car-body-plate">${carObj.plate}</div>
    <div class="tire tire-rl"></div>
    <div class="tire tire-fl"></div>
  `;
  carsLayer.appendChild(car);
  return car;
}

function updateStats(pointsDelta = 0, loseLife = false) {
  score = Math.max(0, score + pointsDelta);
  level = Math.floor(score / 500) + 1;
  if (loseLife && lives > 0) lives--;

  if (scoreDisplay) scoreDisplay.textContent = String(score).padStart(5, '0');
  if (levelDisplay) levelDisplay.textContent = String(level).padStart(2, '0');

  if (heartsDisplay) {
    heartsDisplay.querySelectorAll('.heart').forEach((h, idx) => {
      h.classList.toggle('lost', idx >= lives);
    });
  }
}

function renderUI() {
  if (slotCounter) slotCounter.textContent = `OCCUPIED: ${stack.length} / ${MAX_SLOTS}`;
  if (incomingPlateDisplay) incomingPlateDisplay.textContent = '---';
  if (topPlateDisplay) {
    topPlateDisplay.textContent = stack.length > 0
      ? `${stack[stack.length - 1].plate} (P${stack.length})`
      : 'NONE (EMPTY)';
  }

  if (stackListEl) {
    stackListEl.innerHTML = '';
    if (stack.length === 0) {
      stackListEl.innerHTML = '<li style="background:#e6dcc6;">Garage is empty (LIFO Stack Ready)</li>';
    } else {
      for (let i = stack.length - 1; i >= 0; i--) {
        const item = stack[i];
        const isTop = i === stack.length - 1;
        const li = document.createElement('li');
        li.style.background = isTop ? '#ecc34b' : '#e8a5b8';
        li.innerHTML = `<span>${item.plate}</span><span>${isTop ? '★ TOP (EXIT NEXT)' : `Slot P${i + 1}`}</span>`;
        stackListEl.appendChild(li);
      }
    }
  }

  if (recordsEl) {
    recordsEl.innerHTML = '';
    records.slice().reverse().forEach((rec) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><b>${rec.plate}</b></td>
        <td>${rec.arrived}</td>
        <td>${rec.departed || '---'}</td>
        <td>${rec.status}</td>
      `;
      recordsEl.appendChild(tr);
    });
  }
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

async function handleArrival() {
  if (stack.length >= MAX_SLOTS) {
    updateStats(0, true);
    return;
  }

  isAnimating = true;
  try {
    const plate = generateUniquePlate();
    if (incomingPlateDisplay) incomingPlateDisplay.textContent = plate;

    const targetSlotIndex = stack.length;
    const color = CAR_COLORS[records.length % CAR_COLORS.length];
    const carObj = { id: Date.now(), plate, color };

    const carEl = create3DCarElement(carObj);
    await wait(80);
    if (carEl) carEl.style.left = '12px';
    await wait(750);
    if (carEl) carEl.classList.remove('is-moving');

    barrierIn?.classList.add('open');
    signalIn?.classList.add('light-green');
    await wait(550);

    const targetLeft = getSlotLeftPosition(targetSlotIndex);
    if (carEl) {
      carEl.classList.add('is-moving');
      carEl.style.left = `${targetLeft}px`;
    }
    await wait(1250);

    if (carEl) carEl.classList.remove('is-moving');
    barrierIn?.classList.remove('open');
    signalIn?.classList.remove('light-green');

    stack.push(carObj);
    records.push({
      plate,
      arrived: formatTime(),
      departed: null,
      status: `PARKED (P${targetSlotIndex + 1})`
    });

    updateStats(100, false);
    renderUI();
  } finally {
    isAnimating = false;
  }
}

async function handleDeparture() {
  if (stack.length === 0) {
    updateStats(0, true);
    return;
  }

  isAnimating = true;
  try {
    const exitSlotIndex = stack.length - 1;
    const topCar = stack[exitSlotIndex];

    barrierOut?.classList.add('open');
    signalOut?.classList.add('light-red');
    await wait(600);

    const targetEl = document.getElementById(`car-${topCar.id}`);
    if (targetEl && laneTrack) {
      targetEl.classList.add('is-moving');
      targetEl.style.transition = 'left 3.4s linear';
      targetEl.style.left = `${laneTrack.clientWidth + 95}px`;
      await wait(3450);
      targetEl.remove();
    }

    barrierOut?.classList.remove('open');
    signalOut?.classList.remove('light-red');

    stack.pop();

    const rec = [...records].reverse().find((r) => r.plate === topCar.plate && !r.departed);
    if (rec) {
      rec.departed = formatTime();
      rec.status = 'EXITED (LIFO)';
    }

    updateStats(150, false);
    renderUI();
  } finally {
    isAnimating = false;
  }
}

btnArrive?.addEventListener('click', () => {
  if (isAnimating || lives === 0) return;
  handleArrival();
});

btnDepart?.addEventListener('click', () => {
  if (isAnimating || lives === 0) return;
  handleDeparture();
});

resetBtn?.addEventListener('click', () => {
  if (isAnimating) return;
  stopAutoLoop();
  stack = [];
  records = [];
  usedPlates.clear();
  score = 0;
  level = 1;
  lives = 3;
  if (carsLayer) carsLayer.innerHTML = '';
  if (barFillEl) barFillEl.style.width = '0%';
  barrierIn?.classList.remove('open');
  barrierOut?.classList.remove('open');
  signalIn?.classList.remove('light-green');
  signalOut?.classList.remove('light-red');
  updateStats(0, false);
  renderUI();
});

// Boot
initGarageSlots();
mountAutoLoopUI();
renderUI();