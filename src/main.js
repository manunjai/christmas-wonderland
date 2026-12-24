import './main.css';
import * as THREE from 'three';
import {
  createIcons,
  Music,
  Mail,
  Camera,
  ImagePlus,
  Share2,
  Sparkles,
  Frame,
  Heart,
  Flag,
  Sparkle,
  Flame,
  Sun,
  Snowflake,
  Star,
  Waves,
  Bell,
  CircleDot,
} from 'lucide';
import { DEFAULT_NAMES, LOVE_LETTER, EVENTS_LIST, MUSEUM_MEMORIES, getCeremonySteps } from './config.js';
import { FestiveAudio } from './audio.js';
import { createCouple } from './couple.js';
import { createVillage } from './village.js';
import { createMuseum } from './museum.js';
import { createChurch } from './church.js';

const APP_ICONS = {
  Music,
  Mail,
  Camera,
  ImagePlus,
  Share2,
  Sparkles,
  Frame,
  Heart,
  Flag,
  Sparkle,
  Flame,
  Sun,
  Snowflake,
  Star,
  Waves,
  Bell,
  CircleDot,
};

// Parse URL params (?a=Name&b=Name) for personalized social links
const urlParams = new URLSearchParams(window.location.search);
const state = {
  names: {
    partnerA: (urlParams.get('a') || DEFAULT_NAMES.partnerA).slice(0, 16),
    partnerB: (urlParams.get('b') || DEFAULT_NAMES.partnerB).slice(0, 16),
  },
  sceneMode: 'village', // 'village' | 'museum' | 'church'
  started: false,
  jog: false,
  completedEvents: new Set(),
  openedGifts: new Set(),
  autoTeleportedToChurch: false,
  ceremonyStep: 0,
  aisleWalking: false,
  activeGift: null,
  nearPrompt: null, // { type: 'gift' | 'museum' | 'exit' | 'church', payload }
  paintingUrls: MUSEUM_MEMORIES.map((m) => m.src),
};

// Render Lucide icons
function refreshIcons() {
  createIcons({ icons: APP_ICONS });
}
refreshIcons();

// DOM references
const canvas = document.getElementById('scene-canvas');
const skyFlashEl = document.getElementById('sky-flash');
const teleportVeil = document.getElementById('teleport-veil');
const toastEl = document.getElementById('toast');
const hudNamesEl = document.getElementById('hud-names');
const hudGiftsEl = document.getElementById('hud-gifts');
const hudEventsEl = document.getElementById('hud-events');
const hudCountdownEl = document.getElementById('hud-countdown');
const eventsBadgeEl = document.getElementById('events-badge');
const drawerProgressText = document.getElementById('drawer-progress-text');
const drawerProgressFill = document.getElementById('drawer-progress-fill');
const eventsDrawer = document.getElementById('events-drawer');
const eventsListEl = document.getElementById('events-list');
const hudBottom = document.getElementById('hud-bottom');
const promptChip = document.getElementById('prompt-chip');
const ceremonyCard = document.getElementById('ceremony-card');
const ceremonyEyebrow = document.getElementById('ceremony-eyebrow');
const ceremonyTitle = document.getElementById('ceremony-title');
const ceremonyText = document.getElementById('ceremony-text');
const btnCeremonyNext = document.getElementById('btn-ceremony-next');
const btnSceneMuseum = document.getElementById('btn-scene-museum');

// Sync input defaults
document.getElementById('input-name-a').value = state.names.partnerA;
document.getElementById('input-name-b').value = state.names.partnerB;

// Audio engine
const audio = new FestiveAudio();

// Three.js Setup
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 180);

// Create 3 distinct Three.js Scenes
const villageScene = new THREE.Scene();
villageScene.fog = new THREE.FogExp2(0x10213d, 0.015);
const village = createVillage();
villageScene.add(village.group);

const museumScene = new THREE.Scene();
museumScene.background = new THREE.Color(0x26121b);
museumScene.fog = new THREE.FogExp2(0x2b131d, 0.025);
const museum = createMuseum(state.names);
museumScene.add(museum.group);

const churchScene = new THREE.Scene();
churchScene.background = new THREE.Color(0x24161a);
churchScene.fog = new THREE.FogExp2(0x2a181c, 0.018);
const church = createChurch();
churchScene.add(church.group);

// Couple (reparented into whichever scene is active!)
const couple = createCouple(state.names);
couple.group.position.copy(village.spawnPos);
villageScene.add(couple.group);

function activeSceneObj() {
  if (state.sceneMode === 'museum') return { scene: museumScene, world: museum };
  if (state.sceneMode === 'church') return { scene: churchScene, world: church };
  return { scene: villageScene, world: village };
}

// Camera orbit / zoom state
const camState = {
  yaw: 0, // 0 = behind couple looking north (-Z)
  pitch: 0.28,
  distance: 10.6,
  minDist: 4.8,
  maxDist: 20,
  targetOffsetY: 1.55,
};

function flashSky() {
  skyFlashEl.style.opacity = '0.9';
  setTimeout(() => {
    skyFlashEl.style.opacity = '0';
  }, 190);
}

let toastTimer = null;
function showToast(msg, duration = 2600) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
}

function updateCountdown() {
  const target = new Date('2026-12-25T00:00:00');
  const diff = target - new Date();
  if (diff <= 0) {
    hudCountdownEl.textContent = 'Merry Christmas! 🎄';
    return;
  }
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hrs >= 24) {
    const days = Math.floor(hrs / 24);
    hudCountdownEl.textContent = `${days}d ${hrs % 24}h to Xmas`;
  } else {
    hudCountdownEl.textContent = `${hrs}h ${mins}m to Xmas`;
  }
}
updateCountdown();
setInterval(updateCountdown, 30000);

function syncNamesUI() {
  const label = `${state.names.partnerA} & ${state.names.partnerB}`;
  hudNamesEl.textContent = label;
  couple.setNames(state.names);
  museum.setNames(state.names);
  document.getElementById('polaroid-caption').textContent = `${label} · Dec 24, 2026`;
  document.getElementById('letter-sign').textContent = `${LOVE_LETTER.signoff} ${state.names.partnerA}`;
  renderLetterBody();
  if (state.sceneMode === 'church') renderCeremonyCard();
}

function renderLetterBody() {
  const bodyEl = document.getElementById('letter-body');
  document.getElementById('letter-date').textContent = LOVE_LETTER.date;
  document.getElementById('letter-title').textContent = LOVE_LETTER.title;
  bodyEl.innerHTML = LOVE_LETTER.body.map((p) => `<p style="margin-bottom:7px;">${p}</p>`).join('');
}
renderLetterBody();

function updateProgressUI() {
  const gCount = state.openedGifts.size;
  const eCount = state.completedEvents.size;
  const totalE = EVENTS_LIST.length;
  hudGiftsEl.textContent = `🎁 ${gCount}/14`;
  hudEventsEl.textContent = `✨ ${eCount}/${totalE}`;
  eventsBadgeEl.textContent = `${eCount}/${totalE}`;
  drawerProgressText.textContent = `${eCount} / ${totalE}`;
  drawerProgressFill.style.width = `${Math.round((eCount / totalE) * 100)}%`;

  // Update checklist checkmarks
  document.querySelectorAll('.event-item').forEach((btn) => {
    const id = btn.dataset.eventId;
    const done = state.completedEvents.has(id);
    btn.classList.toggle('done', done);
    btn.querySelector('.event-check').textContent = done ? '✓' : '';
  });

  // Unlock glowing church portal in village once all events completed
  if (eCount >= totalE) {
    village.revealChurchPortal();
  }
}

// Populate Events Drawer
function renderEventsDrawer() {
  eventsListEl.innerHTML = EVENTS_LIST.map(
    (ev) => `
      <button class="event-item ${state.completedEvents.has(ev.id) ? 'done' : ''}" data-event-id="${ev.id}">
        <div class="event-icon-wrap" style="color:${ev.color}">
          <i data-lucide="${ev.icon}"></i>
        </div>
        <div class="event-copy">
          <strong>${ev.label}</strong>
          <span>${ev.desc}</span>
        </div>
        <div class="event-check">${state.completedEvents.has(ev.id) ? '✓' : ''}</div>
      </button>
    `
  ).join('');
  eventsListEl.querySelectorAll('.event-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      runEvent(btn.dataset.eventId);
    });
  });
  refreshIcons();
}
renderEventsDrawer();

// Trigger any festive event and track completion!
function runEvent(eventId, fromGift = false) {
  if (state.sceneMode !== 'village' && !fromGift) {
    teleportTo('village', () => runEvent(eventId));
    return;
  }

  switch (eventId) {
    case 'bonfire':
      village.triggerBonfire();
      audio.playGiftChime();
      showToast('Warming the Hot Cocoa Bonfire! ☕🔥');
      break;
    case 'santa':
      village.triggerSanta();
      audio.playBellToll(2);
      showToast('Santa & Rudolph are swooping across the aurora! 🎅');
      break;
    case 'parade':
      village.triggerParade();
      audio.playParadeFanfare();
      showToast('Grand Christmas Parade marching with confetti! 🎺🎉');
      break;
    case 'lanterns':
      village.triggerLanterns();
      audio.playGiftChime();
      showToast('Releasing Wish Lanterns into the night sky! 🏮');
      break;
    case 'flurry':
      village.triggerFlurry();
      audio.playHeartPop();
      showToast('Golden Snow Flurry swirling around you both! ✨');
      break;
    case 'meteors':
      village.triggerMeteors();
      audio.playGiftChime();
      showToast('Make a wish—shooting stars overhead! 🌠');
      break;
    case 'aurora':
      village.triggerAuroraDance();
      audio.playBellToll(2);
      showToast('The emerald & rose aurora begins to dance! 🌌');
      break;
    case 'bells':
      village.triggerBells();
      audio.playBellToll(4);
      showToast('Golden Bell Tower ringing out carols! 🔔');
      break;
    case 'bubbles':
      village.triggerBubbles();
      audio.playHeartPop();
      showToast('Crystal Ice Bubbles drifting across the plaza! 🫧');
      break;
    case 'fireworks':
      village.triggerFireworksShow(6, () => {
        flashSky();
        audio.playFireworkBurst();
      });
      showToast('Lighting up the sky with fireworks! 🎆');
      break;
  }

  const isNew = !state.completedEvents.has(eventId);
  state.completedEvents.add(eventId);
  updateProgressUI();

  if (
    isNew &&
    state.completedEvents.size >= EVENTS_LIST.length &&
    !state.autoTeleportedToChurch
  ) {
    state.autoTeleportedToChurch = true;
    eventsDrawer.classList.remove('open');
    showToast('All 10 events complete! Teleporting to the Chapel… 💍', 3500);
    audio.playTeleportWhoosh();
    setTimeout(() => {
      teleportTo('church');
    }, 1700);
  }
}

// Smooth White-Gold Teleportation between Village, Museum & Church
function teleportTo(targetMode, onArrived = null) {
  teleportVeil.querySelector('h2').textContent =
    targetMode === 'church'
      ? 'Teleporting to the Candlelit Chapel…'
      : targetMode === 'museum'
      ? 'Entering the Museum of Us…'
      : 'Returning to Christmas Village…';
  teleportVeil.querySelector('p').textContent =
    targetMode === 'church'
      ? 'Every wish in the village has led us here.'
      : targetMode === 'museum'
      ? 'Six painted memories await on the velvet walls.'
      : 'Snow, aurora & fireworks await outside.';

  teleportVeil.classList.add('active');
  audio.playTeleportWhoosh();

  setTimeout(() => {
    state.sceneMode = targetMode;
    if (couple.group.parent) couple.group.parent.remove(couple.group);

    if (targetMode === 'museum') {
      museumScene.add(couple.group);
      couple.group.position.copy(museum.spawnPos);
      couple.group.rotation.y = Math.PI;
      couple.setWeddingAttire(false);
      camState.yaw = 0;
      camState.pitch = 0.14;
      camState.distance = 5.2;
      camState.maxDist = 7.4;
      camera.position.set(0, 2.2, 7.0);
      ceremonyCard.classList.add('hidden');
      hudBottom.classList.remove('hidden');
      audio.setMode('carol');
      btnSceneMuseum.querySelector('span').textContent = 'Return to Village';
    } else if (targetMode === 'church') {
      churchScene.add(couple.group);
      couple.group.position.copy(church.spawnPos);
      couple.group.rotation.y = Math.PI;
      couple.setWeddingAttire(true);
      church.resetCeremony();
      state.ceremonyStep = 0;
      state.aisleWalking = true;
      camState.yaw = 0;
      camState.pitch = 0.19;
      camState.distance = 8.4;
      camState.maxDist = 9.2;
      camera.position.set(0, 2.6, 4.2);
      hudBottom.classList.add('hidden');
      renderCeremonyCard();
      ceremonyCard.classList.remove('hidden');
      audio.setMode('church');
      btnSceneMuseum.querySelector('span').textContent = 'Enter Museum of Us';
    } else {
      villageScene.add(couple.group);
      couple.group.position.copy(village.spawnPos);
      couple.group.rotation.y = Math.PI;
      couple.setWeddingAttire(false);
      camState.yaw = 0;
      camState.pitch = 0.28;
      camState.distance = 10.6;
      camState.maxDist = 20;
      ceremonyCard.classList.add('hidden');
      hudBottom.classList.remove('hidden');
      audio.setMode('carol');
      btnSceneMuseum.querySelector('span').textContent = 'Enter Museum of Us';
    }

    eventsDrawer.classList.remove('open');
    if (onArrived) onArrived();

    setTimeout(() => {
      teleportVeil.classList.remove('active');
    }, 380);
  }, 620);
}

// Interactive Church Marriage Ceremony Steps
function renderCeremonyCard() {
  const steps = getCeremonySteps(state.names.partnerA, state.names.partnerB);
  const s = steps[Math.min(state.ceremonyStep, steps.length - 1)];
  ceremonyEyebrow.textContent = s.eyebrow;
  ceremonyTitle.textContent = s.title;
  ceremonyText.textContent = s.text;
  btnCeremonyNext.textContent = s.cta;
}

btnCeremonyNext.addEventListener('click', () => {
  const steps = getCeremonySteps(state.names.partnerA, state.names.partnerB);
  if (state.ceremonyStep === 0) {
    state.ceremonyStep = 1;
    state.aisleWalking = true;
    audio.playGiftChime();
  } else if (state.ceremonyStep === 1) {
    state.ceremonyStep = 2;
    church.showRings(true);
    audio.playGiftChime();
  } else if (state.ceremonyStep === 2) {
    state.ceremonyStep = 3;
    couple.triggerHeartHop();
    audio.playHeartPop();
  } else if (state.ceremonyStep === 3) {
    state.ceremonyStep = 4;
    church.triggerCelebration();
    couple.triggerHeartHop();
    flashSky();
    audio.playWeddingCelebration();
    showToast(`Forever yours, ${state.names.partnerA} & ${state.names.partnerB}! 💍❤️`, 4000);
  } else if (state.ceremonyStep >= steps.length - 1) {
    downloadMarriageCertificate();
    return;
  }
  renderCeremonyCard();
});

document.getElementById('btn-ceremony-exit').addEventListener('click', () => {
  teleportTo('village');
});

// Download personalized Marriage Keepsake Certificate PNG
function downloadMarriageCertificate() {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 840;
  const ctx = c.getContext('2d');

  // Ivory parchment gradient
  const grad = ctx.createLinearGradient(0, 0, 1200, 840);
  grad.addColorStop(0, '#fffaf0');
  grad.addColorStop(1, '#f3e1c3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 840);

  // Ornate double gold & crimson border
  ctx.strokeStyle = '#c99335';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, 1128, 768);
  ctx.strokeStyle = '#99203a';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, 1088, 728);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#99203a';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('CHRISTMAS WONDERLAND · CANDLELIT CHAPEL', 600, 160);

  ctx.fillStyle = '#c99335';
  ctx.font = '600 66px "Playfair Display", Georgia, serif';
  ctx.fillText('Promise of Forever', 600, 260);

  ctx.fillStyle = '#4b2d32';
  ctx.font = 'italic 30px "Playfair Display", Georgia, serif';
  ctx.fillText('This certifies that beneath the stained-glass rose window', 600, 340);

  ctx.fillStyle = '#7e1a30';
  ctx.font = '700 72px "Playfair Display", Georgia, serif';
  ctx.fillText(`${state.names.partnerA}  &  ${state.names.partnerB}`, 600, 460);

  ctx.fillStyle = '#4b2d32';
  ctx.font = '400 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('completed every snowy wish, exchanged golden rings, and said “Yes, I Do!”', 600, 540);
  ctx.fillText('on Christmas Eve · December 24, 2026', 600, 588);

  // Gold seal
  ctx.beginPath();
  ctx.arc(600, 690, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#c99335';
  ctx.fill();
  ctx.fillStyle = '#fff9ee';
  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('SEALED', 600, 686);
  ctx.fillText('❤ 2026', 600, 712);

  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = `christmas-promise-${state.names.partnerA}-${state.names.partnerB}.png`.toLowerCase();
  a.click();
  showToast('Marriage Certificate downloaded! 💍');
}

// Polaroid Keepsake capture
function capturePolaroid() {
  const { scene } = activeSceneObj();
  renderer.render(scene, camera);
  const srcCanvas = renderer.domElement;
  const p = document.createElement('canvas');
  const w = 960;
  const h = Math.round((srcCanvas.height / srcCanvas.width) * w);
  p.width = w + 64;
  p.height = h + 150;
  const ctx = p.getContext('2d');
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, p.width, p.height);
  ctx.drawImage(srcCanvas, 32, 32, w, h);
  ctx.fillStyle = '#7d1f32';
  ctx.font = 'italic 36px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  const place =
    state.sceneMode === 'church'
      ? 'Candlelit Chapel'
      : state.sceneMode === 'museum'
      ? 'Museum of Us'
      : 'Christmas Wonderland';
  ctx.fillText(`${state.names.partnerA} & ${state.names.partnerB} · ${place} · Dec 24, 2026`, p.width / 2, h + 100);
  const dataUrl = p.toDataURL('image/png');
  document.getElementById('polaroid-img').src = dataUrl;
  document.getElementById('polaroid-caption').textContent = `${state.names.partnerA} & ${state.names.partnerB} · ${place}`;
  document.getElementById('modal-polaroid').classList.remove('hidden');
  document.getElementById('btn-polaroid-download').onclick = () => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `polaroid-${state.sceneMode}-2026.png`;
    a.click();
  };
}

// Photo swap editor for Museum of Us
function renderPhotoEditor() {
  const grid = document.getElementById('photo-grid');
  grid.innerHTML = MUSEUM_MEMORIES.map(
    (mem, idx) => `
      <div class="photo-slot">
        <img id="slot-img-${idx}" src="${state.paintingUrls[idx]}" alt="${mem.title}" />
        <label>
          Replace #${idx + 1}
          <input type="file" accept="image/*" data-slot="${idx}" />
        </label>
      </div>
    `
  ).join('');
  grid.querySelectorAll('input[type="file"]').forEach((inp) => {
    inp.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const idx = Number(inp.dataset.slot);
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        state.paintingUrls[idx] = dataUrl;
        document.getElementById(`slot-img-${idx}`).src = dataUrl;
        museum.updatePainting(idx, dataUrl);
        showToast(`Updated painting #${idx + 1} in Museum of Us! 🖼️`);
      };
      reader.readAsDataURL(file);
    });
  });
}
renderPhotoEditor();

// ------------------------------------------------------------------
// INPUT: Touch Joystick, Drag Look, Pinch Zoom, WASD / Arrows
// ------------------------------------------------------------------
const moveVec = { x: 0, y: 0 };
const keys = new Set();

const joyBase = document.getElementById('joystick-base');
const joyKnob = document.getElementById('joystick-knob');
let joyPointerId = null;

function handleJoyMove(clientX, clientY) {
  const rect = joyBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = rect.width / 2 - 14;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  moveVec.x = dx / maxR;
  moveVec.y = dy / maxR;
}

joyBase.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  joyPointerId = e.pointerId;
  joyBase.setPointerCapture(e.pointerId);
  handleJoyMove(e.clientX, e.clientY);
});
joyBase.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  handleJoyMove(e.clientX, e.clientY);
});
function endJoy(e) {
  if (e.pointerId !== joyPointerId) return;
  joyPointerId = null;
  moveVec.x = 0;
  moveVec.y = 0;
  joyKnob.style.transform = 'translate(-50%, -50%)';
}
joyBase.addEventListener('pointerup', endJoy);
joyBase.addEventListener('pointercancel', endJoy);

// Orbit drag + Pinch zoom on canvas
const activePointers = new Map();
let lastPinchDist = 0;

canvas.addEventListener('pointerdown', (e) => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  const prev = activePointers.get(e.pointerId);
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size === 1) {
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    camState.yaw -= dx * 0.007;
    camState.pitch = Math.max(0.08, Math.min(0.85, camState.pitch + dy * 0.005));
  } else if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (lastPinchDist > 0) {
      camState.distance = Math.max(camState.minDist, Math.min(camState.maxDist, camState.distance - (dist - lastPinchDist) * 0.025));
    }
    lastPinchDist = dist;
  }
});

function removePointer(e) {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) lastPinchDist = 0;
}
canvas.addEventListener('pointerup', removePointer);
canvas.addEventListener('pointercancel', removePointer);

canvas.addEventListener(
  'wheel',
  (e) => {
    camState.distance = Math.max(camState.minDist, Math.min(camState.maxDist, camState.distance + e.deltaY * 0.008));
  },
  { passive: true }
);

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  keys.add(e.key.toLowerCase());
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
});

// UI Button wiring
document.getElementById('btn-begin').addEventListener('click', () => {
  const a = document.getElementById('input-name-a').value.trim() || DEFAULT_NAMES.partnerA;
  const b = document.getElementById('input-name-b').value.trim() || DEFAULT_NAMES.partnerB;
  state.names = { partnerA: a, partnerB: b };
  syncNamesUI();
  state.started = true;
  document.getElementById('modal-welcome').classList.add('hidden');
  audio.ensure();
  if (!audio.enabled) {
    audio.toggle();
    document.getElementById('btn-music').classList.add('active');
  }
  village.triggerSanta();
  couple.triggerHeartHop();
  showToast(`Welcome, ${a} & ${b}! Santa is flying above the tree 🎅`);
});

document.getElementById('btn-music').addEventListener('click', (e) => {
  const on = audio.toggle();
  e.currentTarget.classList.toggle('active', on);
  showToast(on ? 'Music Box playing 🎵' : 'Music paused');
});

document.getElementById('btn-letter').addEventListener('click', () => {
  document.getElementById('modal-letter').classList.remove('hidden');
  audio.playGiftChime();
});

document.getElementById('btn-polaroid').addEventListener('click', capturePolaroid);
document.getElementById('btn-photos').addEventListener('click', () => {
  document.getElementById('modal-photos').classList.remove('hidden');
});

document.getElementById('btn-share').addEventListener('click', () => {
  document.getElementById('modal-share').classList.remove('hidden');
});

function buildShareUrl() {
  const u = new URL(window.location.href);
  u.searchParams.set('a', state.names.partnerA);
  u.searchParams.set('b', state.names.partnerB);
  return u.toString();
}

document.getElementById('btn-copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(buildShareUrl());
    showToast('Personalized link copied! Paste on WhatsApp or IG 💌');
  } catch {
    showToast('Copy the URL from your browser address bar!');
  }
});

document.getElementById('btn-native-share').addEventListener('click', async () => {
  const shareData = {
    title: `Christmas Wonderland — ${state.names.partnerA} & ${state.names.partnerB}`,
    text: 'I made a little 3D Christmas Wonderland just for us. Open it on your phone!',
    url: buildShareUrl(),
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch {
      // dismissed
    }
  } else {
    showToast('Tap Copy Shareable Link to send on any app!');
  }
});

document.getElementById('btn-zoom-in').addEventListener('click', () => {
  camState.distance = Math.max(camState.minDist, camState.distance - 1.4);
});
document.getElementById('btn-zoom-out').addEventListener('click', () => {
  camState.distance = Math.min(camState.maxDist, camState.distance + 1.4);
});

document.getElementById('btn-events-toggle').addEventListener('click', () => {
  eventsDrawer.classList.toggle('open');
});
document.getElementById('btn-events-close').addEventListener('click', () => {
  eventsDrawer.classList.remove('open');
});

btnSceneMuseum.addEventListener('click', () => {
  teleportTo(state.sceneMode === 'museum' ? 'village' : 'museum');
});
document.getElementById('btn-scene-church').addEventListener('click', () => {
  teleportTo('church');
});

document.getElementById('btn-parade').addEventListener('click', () => runEvent('parade'));
document.getElementById('btn-crackers').addEventListener('click', () => runEvent('fireworks'));
document.getElementById('btn-jog').addEventListener('click', (e) => {
  state.jog = !state.jog;
  e.currentTarget.classList.toggle('active', state.jog);
  showToast(state.jog ? 'Jog 2× speed enabled!' : 'Cozy walk pace');
});
document.getElementById('btn-heart').addEventListener('click', () => {
  couple.triggerHeartHop();
  audio.playHeartPop();
});

// Close buttons on modals
document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.close).classList.add('hidden');
  });
});

// Gift love note trigger button
document.getElementById('btn-gift-event').addEventListener('click', () => {
  document.getElementById('modal-gift').classList.add('hidden');
  if (state.activeGift?.eventId) {
    runEvent(state.activeGift.eventId, true);
  }
});

// Proximity prompt chip click
promptChip.addEventListener('click', () => {
  const p = state.nearPrompt;
  if (!p) return;
  if (p.type === 'museum') {
    teleportTo('museum');
  } else if (p.type === 'exit') {
    teleportTo('village');
  } else if (p.type === 'church') {
    teleportTo('church');
  } else if (p.type === 'gift') {
    openGiftModal(p.payload);
  }
});

function openGiftModal(gift) {
  state.activeGift = gift;
  if (!gift.opened) {
    gift.opened = true;
    state.openedGifts.add(gift.id);
    updateProgressUI();
    audio.playGiftChime();
    couple.triggerHeartHop();
  }
  document.getElementById('gift-eyebrow').textContent = gift.isSecret
    ? 'Secret Floating Gift ✨'
    : 'Village Stop Gift Love Note';
  document.getElementById('gift-title').textContent = gift.title;
  document.getElementById('gift-note').textContent = gift.note;
  document.getElementById('modal-gift').classList.remove('hidden');
}

// Handle window resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Proximity detection
function updateProximity() {
  const pos = couple.group.position;
  let found = null;

  if (state.sceneMode === 'village') {
    if (village.isChurchPortalOpen() && pos.distanceTo(village.churchPortalPos) < 2.6) {
      found = { type: 'church', label: 'Enter Candlelit Chapel 💍' };
    } else if (pos.distanceTo(village.museumDoorPos) < 2.7) {
      found = { type: 'museum', label: 'Enter Museum of Us 🖼️' };
    } else {
      for (const g of village.giftItems) {
        if (pos.distanceTo(g.mesh.position) < 2.05) {
          found = { type: 'gift', payload: g, label: g.opened ? `Re-read: ${g.title}` : `Open Gift: ${g.title} 🎁` };
          break;
        }
      }
    }
  } else if (state.sceneMode === 'museum') {
    if (pos.distanceTo(museum.exitDoorPos) < 2.6) {
      found = { type: 'exit', label: 'Return to Village ❄️' };
    }
  }

  state.nearPrompt = found;
  if (found) {
    promptChip.textContent = found.label;
    promptChip.classList.remove('hidden');
  } else {
    promptChip.classList.add('hidden');
  }
}

// Animation Loop
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  const { scene, world } = activeSceneObj();

  // Compute movement input
  let ix = moveVec.x;
  let iy = moveVec.y;
  if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
  if (keys.has('d') || keys.has('arrowright')) ix += 1;
  if (keys.has('w') || keys.has('arrowup')) iy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) iy += 1;

  const mag = Math.hypot(ix, iy);
  let isMoving = false;
  const speed = state.jog ? 7.6 : 4.2;

  if (state.sceneMode === 'church' && state.aisleWalking) {
    const dir = church.altarPos.clone().sub(couple.group.position);
    const dist = dir.length();
    if (dist > 0.14) {
      dir.normalize();
      couple.group.position.addScaledVector(dir, dt * 2.1);
      couple.group.rotation.y = Math.PI;
      isMoving = true;
    } else {
      state.aisleWalking = false;
    }
  } else if (state.sceneMode !== 'church' && mag > 0.12 && state.started) {
    isMoving = true;
    const nx = ix / Math.max(1, mag);
    const ny = iy / Math.max(1, mag);
    const forward = new THREE.Vector3(-Math.sin(camState.yaw), 0, -Math.cos(camState.yaw));
    const right = new THREE.Vector3(Math.cos(camState.yaw), 0, -Math.sin(camState.yaw));
    const moveDir = forward.multiplyScalar(-ny).add(right.multiplyScalar(nx));
    couple.group.position.addScaledVector(moveDir, speed * dt);

    // Soft world bounds
    couple.group.position.x = Math.max(-world.bounds.x, Math.min(world.bounds.x, couple.group.position.x));
    couple.group.position.z = Math.max(-world.bounds.z, Math.min(world.bounds.z, couple.group.position.z));

    const targetYaw = Math.atan2(moveDir.x, moveDir.z);
    let deltaYaw = targetYaw - couple.group.rotation.y;
    while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
    while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
    couple.group.rotation.y += deltaYaw * Math.min(1, dt * 10);
  }

  // Update active world & couple
  couple.update(dt, elapsed, isMoving, state.jog ? 1.6 : 1, state.sceneMode === 'village' ? villageScene : null);
  if (state.sceneMode === 'village') {
    village.update(dt, elapsed, couple.group.position);
  } else if (state.sceneMode === 'museum') {
    museum.update(dt, elapsed);
  } else if (state.sceneMode === 'church') {
    church.update(dt, elapsed);
  }

  if (state.started) updateProximity();

  // Camera follow
  const target = new THREE.Vector3(
    couple.group.position.x,
    couple.group.position.y + camState.targetOffsetY,
    couple.group.position.z
  );
  if (state.sceneMode === 'village' && !state.started) {
    // Showcase angle showing couple + grand tree + Santa + aurora!
    target.set(0, 3.2, -3.2);
    camera.position.set(Math.sin(elapsed * 0.12) * 2.2, 4.8, 15.8);
    camera.lookAt(target);
  } else if (state.sceneMode === 'church') {
    const cx = target.x + Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    const cy = Math.max(1.9, target.y + Math.sin(camState.pitch) * camState.distance * 0.72);
    const cz = target.z + Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    const cb = church.camBounds;
    const clamped = new THREE.Vector3(
      Math.max(-cb.x, Math.min(cb.x, cx)),
      Math.min(cb.yMax, cy),
      Math.max(cb.zMin, Math.min(cb.zMax, cz))
    );
    camera.position.lerp(clamped, Math.min(1, dt * 6));
    // Lower lookAt.y shifts couple's full wedding attire cleanly ABOVE the bottom ceremony card!
    camera.lookAt(0, 1.05, -5.0);
  } else {
    let cx = target.x + Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    let cy = Math.max(1.3, target.y + Math.sin(camState.pitch) * camState.distance);
    let cz = target.z + Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    if (world.camBounds) {
      const cb = world.camBounds;
      cx = Math.max(-cb.x, Math.min(cb.x, cx));
      cy = Math.min(cb.yMax, cy);
      cz = Math.max(cb.zMin, Math.min(cb.zMax, cz));
    }
    camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 8));
    camera.lookAt(target);
  }

  renderer.render(scene, camera);
}

animate();
syncNamesUI();
updateProgressUI();

// Expose clean debug/test hook for verification
window.__wonderland = {
  state,
  runEvent,
  teleportTo,
  begin: () => document.getElementById('btn-begin').click(),
  advanceCeremony: () => btnCeremonyNext.click(),
};
