// Temper & Tide, a Compass Digital concept.
// One file: contacts, the bottom dock, the scroll story, the kitchen pass,
// the table picker and the 3D plate. The 3D start call is the last line.

const CONFIG = {
  brand: 'Temper & Tide',
  whatsapp: '94763651998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  phoneHref: '+94763651998',
  address: 'Colombo, Sri Lanka',
  timeZone: 'Asia/Colombo',
  daysAhead: 12,
  maxGuests: 12,
};

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const motion = Boolean(gsap && ScrollTrigger) && !reduceMotion;
const can3d = motion && webglWorks();
const isPhone = () => window.matchMedia('(max-width: 767px)').matches;

// Shared state between the scroll story and the 3D plate.
const plateState = { explode: 0, focus: 0, story: false, visible: true };

if (motion) {
  root.classList.add('motion');
  gsap.registerPlugin(ScrollTrigger);
}
if (can3d) root.classList.add('has-3d');

function webglWorks() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
}

/* ---------------- Contacts from CONFIG ---------------- */
function applyContacts() {
  const wa = document.querySelector('[data-contact="whatsapp"]');
  const mail = document.querySelector('[data-contact="email"]');
  const tel = document.querySelector('[data-contact="phone"]');
  const addr = document.querySelector('[data-contact="address"]');
  if (wa) { wa.href = `https://wa.me/${CONFIG.whatsapp}`; wa.textContent = `WhatsApp ${CONFIG.phone}`; }
  if (mail) { mail.href = `mailto:${CONFIG.email}`; mail.textContent = CONFIG.email; }
  if (tel) { tel.href = `tel:${CONFIG.phoneHref}`; tel.textContent = CONFIG.phone; }
  if (addr) addr.textContent = CONFIG.address;
}

/* ---------------- Bottom dock ---------------- */
function initDock() {
  const links = [...document.querySelectorAll('[data-dock]')];
  const meter = document.querySelector('.dock__meter span');
  const byId = new Map(links.map((a) => [a.dataset.dock, a]));
  const sections = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const link = byId.get(entry.target.id);
      if (!link) return;
      if (entry.isIntersecting) {
        links.forEach((l) => { l.classList.remove('is-on'); l.removeAttribute('aria-current'); });
        link.classList.add('is-on');
        link.setAttribute('aria-current', 'location');
      } else if (link.classList.contains('is-on')) {
        link.classList.remove('is-on');
        link.removeAttribute('aria-current');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));

  let ticking = false;
  const paint = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (meter) meter.style.setProperty('--p', p.toFixed(4));
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(paint); }
  }, { passive: true });
  paint();
}

/* ---------------- Scroll story: the plate comes apart ---------------- */
function initStory() {
  if (!motion) return;
  const stage = document.querySelector('.story__stage');
  const chapters = [...document.querySelectorAll('.chapter')];
  const scene = document.querySelector('.scene');
  const tags = [...document.querySelectorAll('.scene__tags li')];
  const n = chapters.length; // 6: five parts and the plate put back

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${window.innerHeight * n * 1.1}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onToggle: (self) => {
        plateState.story = self.isActive;
        scene.classList.toggle('is-story', self.isActive);
      },
      onUpdate: (self) => {
        const seg = self.progress * n;
        // Apart through chapters 0 to 4, back together in chapter 5.
        const apart = smooth(clamp01(seg / 0.8));
        const together = smooth(clamp01((seg - 5) / 0.7));
        plateState.explode = apart * (1 - together);
        plateState.focus = Math.min(4, Math.max(0, seg - 0.5));
        const on = Math.round(plateState.focus);
        tags.forEach((t, i) => t.classList.toggle('is-on', plateState.explode > 0.4 && i === on));
      },
    },
  });

  chapters.forEach((ch, i) => {
    const text = ch.querySelector('.chapter__text');
    const card = ch.querySelector('.postcard__img');
    const img = card && card.querySelector('img');
    const at = i;
    // The first chapter is already on screen when the story pins.
    const firstIn = i === 0;
    if (firstIn) gsap.set(ch, { autoAlpha: 1 });
    else tl.set(ch, { autoAlpha: 1 }, at);
    tl.fromTo(text, { autoAlpha: firstIn ? 1 : 0, y: firstIn ? 0 : 40 }, { autoAlpha: 1, y: 0, duration: 0.25 }, at);
    if (card) {
      tl.fromTo(card,
        { rotateY: firstIn ? -10 : -28, rotateX: firstIn ? 3 : 8, z: firstIn ? -60 : -220, scale: firstIn ? 0.94 : 0.78, autoAlpha: firstIn ? 1 : 0 },
        { rotateY: 0, rotateX: 0, z: 0, scale: 1, autoAlpha: 1, duration: 0.35 }, at + 0.05);
      // Move into the photo: the card comes forward and the picture inside keeps growing.
      tl.to(card, { z: 90, scale: 1.08, duration: 0.45 }, at + 0.45);
      tl.fromTo(img, { scale: 1.06 }, { scale: 1.32, duration: 0.8 }, at + 0.15);
    }
    if (i < n - 1) {
      tl.to(text, { autoAlpha: 0, y: -30, duration: 0.15 }, at + 0.85);
      if (card) tl.to(card, { autoAlpha: 0, z: 200, duration: 0.15 }, at + 0.85);
      tl.set(ch, { autoAlpha: 0 }, at + 1);
    } else {
      tl.to({}, { duration: 0.3 }, at + 0.7);
    }
  });

  // The fixed 3D layer fades away once the story is over.
  ScrollTrigger.create({
    trigger: '.story',
    start: 'bottom bottom',
    onEnter: () => { scene.classList.add('is-away'); plateState.visible = false; },
    onLeaveBack: () => { scene.classList.remove('is-away'); plateState.visible = true; },
  });
}

/* ---------------- Kitchen: tickets on the pass ---------------- */
function initKitchen() {
  const tickets = [...document.querySelectorAll('.ticket')];
  const now = document.querySelector('.kitchen__now');
  if (!motion || !tickets.length) return;

  tickets.forEach((t, i) => {
    gsap.set(t, {
      zIndex: tickets.length - i,
      y: i * 30,
      scale: 1 - i * 0.04,
      rotation: (i % 2 ? 1 : -1) * Math.min(i, 3) * 0.8,
      transformPerspective: 1400,
    });
  });

  const steps = tickets.length - 1;
  const tl = gsap.timeline({
    defaults: { ease: 'power1.inOut' },
    scrollTrigger: {
      trigger: '.kitchen__pin',
      start: 'top top',
      end: () => `+=${window.innerHeight * steps * 0.7}`,
      pin: true,
      scrub: 0.5,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (now) now.textContent = String(Math.min(tickets.length, Math.floor(self.progress * steps + 0.5) + 1));
      },
    },
  });

  for (let i = 0; i < steps; i++) {
    // The top ticket flips up off the rail, the rest move up one place.
    tl.to(tickets[i], { rotateX: 105, yPercent: -18, autoAlpha: 0, duration: 1 }, i);
    for (let j = i + 1; j < tickets.length; j++) {
      const k = j - i - 1;
      tl.to(tickets[j], {
        y: k * 30,
        scale: 1 - k * 0.04,
        rotation: k === 0 ? 0 : (j % 2 ? 1 : -1) * Math.min(k, 3) * 0.8,
        duration: 1,
      }, i);
    }
  }
}

/* ---------------- Photo viewer ---------------- */
function initViewer() {
  const dialog = document.getElementById('viewer');
  const buttons = [...document.querySelectorAll('.ticket__btn')];
  if (!dialog || !buttons.length || typeof dialog.showModal !== 'function') return;
  const img = dialog.querySelector('img');
  const line = dialog.querySelector('.viewer__line');
  let index = 0;
  let opener = null;

  const show = (i) => {
    index = (i + buttons.length) % buttons.length;
    const btn = buttons[index];
    const thumb = btn.querySelector('img');
    img.src = btn.dataset.full;
    img.alt = thumb ? thumb.alt : '';
    const caption = btn.closest('.ticket').querySelector('.ticket__line');
    line.textContent = `${caption ? caption.textContent : ''} (${index + 1} of ${buttons.length})`;
  };

  buttons.forEach((btn, i) => btn.addEventListener('click', () => {
    opener = btn;
    show(i);
    dialog.showModal();
  }));
  dialog.querySelector('.viewer__prev').addEventListener('click', () => show(index - 1));
  dialog.querySelector('.viewer__next').addEventListener('click', () => show(index + 1));
  dialog.querySelector('.viewer__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });
}

/* ---------------- Room: step through the window ---------------- */
function initRoom() {
  if (!motion) return;
  const win = document.querySelector('.room__window');
  const img = win && win.querySelector('img');
  const line = document.querySelector('.room__line');
  if (!win) return;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.room', start: 'top top', end: () => `+=${window.innerHeight * 1.2}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
  });
  tl.fromTo(win,
    { clipPath: 'inset(22% 34% 18% 34% round 999px 999px 18px 18px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', duration: 1 }, 0);
  if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1 }, 0);
  if (line) tl.to(line, { autoAlpha: 0, y: -30, duration: 0.3 }, 0.7);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 641px)', () => {
    gsap.fromTo('.plan__floor', { '--tilt-x': '64deg', '--tilt-z': '-14deg' }, {
      '--tilt-x': '38deg', '--tilt-z': '-4deg', ease: 'none',
      scrollTrigger: { trigger: '.plan', start: 'top 95%', end: 'top 45%', scrub: 0.5 },
    });
  });
}

/* ---------------- Booking: table, day, time, guests ---------------- */
const booking = { table: null, seats: 0, day: null, dayLabel: '', time: null, guests: 0 };

function radioGroup(group, onPick) {
  const chips = () => [...group.querySelectorAll('[role="radio"]')];
  const syncTabs = () => {
    const list = chips();
    const on = list.find((c) => c.getAttribute('aria-checked') === 'true' && !c.disabled);
    const first = on || list.find((c) => !c.disabled);
    list.forEach((c) => { c.tabIndex = c === first ? 0 : -1; });
  };
  const pick = (chip) => {
    if (!chip || chip.disabled) return;
    chips().forEach((c) => c.setAttribute('aria-checked', String(c === chip)));
    syncTabs();
    onPick(chip);
  };
  group.addEventListener('click', (e) => {
    const chip = e.target.closest('[role="radio"]');
    if (chip && group.contains(chip)) pick(chip);
  });
  group.addEventListener('keydown', (e) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const list = chips().filter((c) => !c.disabled);
    const i = list.indexOf(document.activeElement);
    const next = list[(i + keys[e.key] + list.length) % list.length];
    if (next) { next.focus(); pick(next); }
  });
  syncTabs();
  return { syncTabs, clear: () => { chips().forEach((c) => c.setAttribute('aria-checked', 'false')); syncTabs(); } };
}

function initBooking() {
  const form = document.getElementById('booking');
  if (!form) return;
  const tables = [...form.querySelectorAll('.tbl')];
  const daysEl = document.getElementById('days');
  const timesEl = document.getElementById('times');
  const guestsEl = document.getElementById('guests');
  const name = document.getElementById('f-name');
  const phone = document.getElementById('f-phone');
  const note = document.getElementById('f-note');
  const status = document.getElementById('status');
  const card = form.querySelector('.card');
  const out = (key) => form.querySelector(`[data-out="${key}"]`);
  const steps = [...form.querySelectorAll('.step')];

  // Days: today and the next days, in Colombo time.
  const fmtDay = new Intl.DateTimeFormat('en-GB', { timeZone: CONFIG.timeZone, weekday: 'short', day: 'numeric', month: 'short' });
  const fmtLong = new Intl.DateTimeFormat('en-GB', { timeZone: CONFIG.timeZone, weekday: 'long', day: 'numeric', month: 'long' });
  const fmtParts = (d) => Object.fromEntries(fmtDay.formatToParts(d).map((p) => [p.type, p.value]));
  const start = new Date();
  for (let i = 0; i < CONFIG.daysAhead; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const p = fmtParts(d);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    b.dataset.index = String(i);
    b.dataset.label = `${p.weekday} ${p.day} ${p.month}`;
    b.setAttribute('aria-label', i === 0 ? `Today, ${fmtLong.format(d)}` : fmtLong.format(d));
    b.innerHTML = `<small>${i === 0 ? 'Today' : p.weekday}</small><b>${p.day}</b><small>${p.month}</small>`;
    daysEl.append(b);
  }

  // Guests 1 to 12.
  for (let g = 1; g <= CONFIG.maxGuests; g++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    b.dataset.guests = String(g);
    b.textContent = String(g);
    b.setAttribute('aria-label', g === 1 ? '1 guest' : `${g} guests`);
    guestsEl.append(b);
  }

  const nowInColombo = () => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: CONFIG.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map((p) => [p.type, p.value]));
    return Number(parts.hour) * 60 + Number(parts.minute);
  };

  let timeGroup;
  let guestGroup;

  const refreshTimes = () => {
    const today = booking.day === 0;
    const mins = nowInColombo();
    timesEl.querySelectorAll('.chip').forEach((c) => {
      const [h, m] = c.dataset.time.split(':').map(Number);
      const past = today && h * 60 + m <= mins + 30;
      c.disabled = past;
      if (past && c.getAttribute('aria-checked') === 'true') {
        c.setAttribute('aria-checked', 'false');
        booking.time = null;
      }
    });
    timeGroup.syncTabs();
  };

  const refreshFit = () => {
    tables.forEach((t) => {
      const tooSmall = booking.guests > Number(t.dataset.seats);
      t.disabled = tooSmall && t.getAttribute('aria-pressed') !== 'true';
    });
    guestsEl.querySelectorAll('.chip').forEach((c) => {
      c.disabled = booking.seats > 0 && Number(c.dataset.guests) > booking.seats;
    });
    guestGroup.syncTabs();
  };

  const setOut = (key, value, empty) => {
    const el = out(key);
    if (!el) return;
    el.textContent = value || empty;
    el.classList.toggle('is-empty', !value);
  };

  const render = () => {
    setOut('table', booking.table ? `${booking.table} (seats ${booking.seats})` : '', 'Not picked yet');
    setOut('day', booking.dayLabel, 'Not picked yet');
    setOut('time', booking.time, 'Not picked yet');
    setOut('guests', booking.guests ? String(booking.guests) : '', 'Not picked yet');
    setOut('name', name.value.trim(), 'Not added yet');
    const done = [Boolean(booking.table), booking.day !== null, Boolean(booking.time), booking.guests > 0, Boolean(name.value.trim() && phone.value.trim())];
    steps.forEach((s, i) => s.classList.toggle('is-done', done[i]));
    card.classList.toggle('is-ready', done.every(Boolean));
  };

  tables.forEach((t) => t.addEventListener('click', () => {
    const wasOn = t.getAttribute('aria-pressed') === 'true';
    tables.forEach((x) => x.setAttribute('aria-pressed', 'false'));
    if (wasOn) {
      booking.table = null;
      booking.seats = 0;
    } else {
      t.setAttribute('aria-pressed', 'true');
      booking.table = t.dataset.table;
      booking.seats = Number(t.dataset.seats);
    }
    refreshFit();
    render();
    clearStatus();
  }));

  radioGroup(daysEl, (chip) => {
    booking.day = Number(chip.dataset.index);
    booking.dayLabel = chip.dataset.label;
    refreshTimes();
    render();
    clearStatus();
  });
  timeGroup = radioGroup(timesEl, (chip) => { booking.time = chip.dataset.time; render(); clearStatus(); });
  guestGroup = radioGroup(guestsEl, (chip) => {
    booking.guests = Number(chip.dataset.guests);
    refreshFit();
    render();
    clearStatus();
  });

  [name, phone].forEach((input) => input.addEventListener('input', () => {
    if (input.value.trim()) {
      input.removeAttribute('aria-invalid');
      document.getElementById(input === name ? 'err-name' : 'err-phone').hidden = true;
    }
    render();
  }));

  function clearStatus() {
    status.textContent = '';
    status.classList.remove('is-err');
  }

  const check = () => {
    const missing = [];
    let firstBad = null;
    if (!booking.table) { missing.push('a table'); firstBad = firstBad || tables.find((t) => !t.disabled); }
    if (booking.day === null) { missing.push('a day'); firstBad = firstBad || daysEl.querySelector('.chip'); }
    if (!booking.time) { missing.push('a time'); firstBad = firstBad || timesEl.querySelector('.chip:not([disabled])'); }
    if (!booking.guests) { missing.push('the number of guests'); firstBad = firstBad || guestsEl.querySelector('.chip:not([disabled])'); }
    const fields = [[name, 'err-name'], [phone, 'err-phone']];
    fields.forEach(([input, errId]) => {
      const bad = !input.value.trim();
      if (bad) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      input.setAttribute('aria-describedby', errId);
      document.getElementById(errId).hidden = !bad;
      if (bad) firstBad = firstBad || input;
    });
    if (firstBad) {
      const list = missing.length ? `Pick ${joinList(missing)}` : 'Add your details';
      status.textContent = `${list} to finish the card.`;
      status.classList.add('is-err');
      firstBad.focus({ preventScroll: true });
      firstBad.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      return false;
    }
    return true;
  };

  const message = () => {
    const lines = [
      `Table request: ${CONFIG.brand} (Compass Digital concept)`,
      `Table: ${booking.table}`,
      `Day: ${booking.dayLabel}`,
      `Time: ${booking.time}`,
      `Guests: ${booking.guests}`,
      `Name: ${name.value.trim()}`,
      `Phone: ${phone.value.trim()}`,
    ];
    if (note.value.trim()) lines.push(`Note: ${note.value.trim()}`);
    lines.push('', 'This is a request, not a confirmed booking.');
    return lines.join('\n');
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!check()) return;
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message())}`;
    const win = window.open(url, '_blank', 'noopener');
    if (!win) window.location.href = url;
    status.textContent = 'WhatsApp is opening with your reservation card. Send it there, and Compass Digital will reply.';
  });

  document.getElementById('send-mail').addEventListener('click', () => {
    if (!check()) return;
    const subject = `Table request: ${CONFIG.brand}, ${booking.dayLabel} ${booking.time}`;
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message())}`;
    status.textContent = 'Your email app is opening with the reservation card filled in.';
  });

  refreshTimes();
  refreshFit();
  render();
}

function joinList(items) {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function clamp01(v) { return Math.min(1, Math.max(0, v)); }
function smooth(t) { return t * t * (3 - 2 * t); }

/* ---------------- The 3D plate ---------------- */
const LAYER_GAP = 1.25;
const COLORS = {
  clay: '#B5653A',
  leaf: '#4F7A2B',
  rib: '#86A94E',
  rice: ['#8E3B2C', '#A14C36', '#B0644A', '#C98A6C'],
  curry: '#D18A1C',
  chunk: ['#E8C27A', '#7A3B1E', '#F1D9A6'],
  curryLeaf: '#2F5A1E',
  seed: '#2A1A10',
  chilli: '#A3241A',
  coconut: ['#F6EFE2', '#F1E3CC', '#E9A17A', '#D9653F'],
};

async function start3D() {
  if (!can3d) return;
  const canvas = document.querySelector('.scene__canvas');
  let T;
  try {
    T = await import('three');
  } catch (e) {
    fallBack();
    return;
  }

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    fallBack();
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new T.PerspectiveCamera(30, 1, 0.1, 100);
  scene.add(new T.HemisphereLight(0xfff3df, 0x8a6a4a, 0.55));
  const sun = new T.DirectionalLight(0xffe0b0, 2.4);
  sun.position.set(4, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 });
  sun.shadow.bias = -0.0004;
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);

  const ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  ground.receiveShadow = true;
  scene.add(ground);

  const dish = new T.Group();
  scene.add(dish);
  const rand = mulberry32(7);
  const layers = buildDish(T, rand);
  layers.forEach((l) => dish.add(l.group));

  // Camera targets
  const camPos = new T.Vector3();
  const camLook = new T.Vector3();
  const wantPos = new T.Vector3();
  const wantLook = new T.Vector3();
  const pointer = new T.Vector2();
  const tilt = new T.Vector2();
  let first = true;
  let baseDist = 12;

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Distance that fits the plate (about 5.2 units wide) in its part of the screen.
    const span = 2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    const share = isPhone() ? { w: 0.9, h: 0.42 } : { w: 0.48, h: 0.8 };
    baseDist = Math.max(5.2 / (span * share.h), 5.2 / (span * camera.aspect * share.w));
    // Shift the picture: right of the copy on wide screens, above it on phones.
    if (isPhone()) camera.setViewOffset(w, h, 0, h * 0.2, w, h);
    else camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    pointer.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
  }, { passive: true });

  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) loop(); });

  let t0 = performance.now();
  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    if (!plateState.visible) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - t0) / 1000);
    t0 = now;
    const ex = plateState.explode;
    const focusY = plateState.focus * LAYER_GAP * ex;

    layers.forEach((l, i) => {
      l.group.position.set(
        l.home.x * (1 - ex * 0.75),
        l.home.y + i * LAYER_GAP * ex,
        l.home.z * (1 - ex * 0.75),
      );
      l.group.rotation.y = ex * (i % 2 ? 0.35 : -0.35) + l.spin * ex;
      l.group.rotation.x = ex * 0.12;
    });
    dish.rotation.y += dt * (0.05 + ex * 0.06);

    const dist = baseDist * (1 - ex * 0.2);
    const lift = dist * (0.55 - ex * 0.3);
    wantPos.set(0, lift + focusY, dist);
    wantLook.set(0, 0.25 + focusY, 0);
    if (!plateState.story) {
      tilt.lerp(pointer, 0.05);
      wantPos.x += tilt.x * dist * 0.12;
      wantPos.y -= tilt.y * dist * 0.08;
    }
    const k = first ? 1 : 1 - Math.pow(0.002, dt);
    camPos.lerp(wantPos, k);
    camLook.lerp(wantLook, k);
    first = false;
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    sun.position.set(4, 9 + focusY, 5);
    sun.target.position.set(0, focusY, 0);
    sun.target.updateMatrixWorld();
    renderer.render(scene, camera);
  }
  loop();

  function fallBack() {
    root.classList.remove('has-3d');
    if (ScrollTrigger) ScrollTrigger.refresh();
  }
}

function buildDish(T, rand) {
  const layers = [];
  const std = (color, rough, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
  const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  // 0: clay plate and banana leaf
  {
    const g = new T.Group();
    const profile = [[0, 0], [1.55, 0], [1.9, 0.05], [2.12, 0.17], [2.28, 0.3], [2.24, 0.34], [2.02, 0.24], [1.72, 0.15], [0, 0.14]]
      .map(([x, y]) => new T.Vector2(x, y));
    const plate = shadowed(new T.Mesh(new T.LatheGeometry(profile, 96), std(COLORS.clay, 0.85, { map: speckle(T, '#B5653A') })));
    g.add(plate);
    const leafShape = new T.Shape();
    leafShape.moveTo(-1.75, 0);
    leafShape.bezierCurveTo(-1.0, 1.05, 1.0, 1.1, 1.8, 0.05);
    leafShape.bezierCurveTo(1.0, -1.0, -1.0, -1.05, -1.75, 0);
    const leaf = shadowed(new T.Mesh(new T.ExtrudeGeometry(leafShape, { depth: 0.012, bevelEnabled: false, curveSegments: 40 }), std(COLORS.leaf, 0.42, { side: T.DoubleSide })));
    leaf.rotation.x = -Math.PI / 2;
    leaf.rotation.z = 0.5;
    leaf.position.y = 0.145;
    g.add(leaf);
    const rib = shadowed(new T.Mesh(new T.BoxGeometry(3.4, 0.012, 0.05), std(COLORS.rib, 0.5)));
    rib.rotation.y = -0.5;
    rib.position.y = 0.162;
    g.add(rib);
    layers.push({ group: g, home: new T.Vector3(0, 0, 0), spin: 0 });
  }

  // 1: red rice mound
  {
    const g = new T.Group();
    const count = 1400;
    const grains = new T.InstancedMesh(new T.CapsuleGeometry(0.032, 0.1, 2, 6), std('#ffffff', 0.55), count);
    const o = new T.Object3D();
    const c = new T.Color();
    const R = 0.9;
    const H = 0.6;
    for (let i = 0; i < count; i++) {
      const r = R * Math.sqrt(rand());
      const a = rand() * Math.PI * 2;
      const y = H * Math.pow(1 - (r / R) * (r / R), 0.75) * (0.82 + rand() * 0.18);
      o.position.set(Math.cos(a) * r, y + 0.03, Math.sin(a) * r);
      o.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      o.updateMatrix();
      grains.setMatrixAt(i, o.matrix);
      c.set(COLORS.rice[Math.floor(rand() * COLORS.rice.length)]);
      grains.setColorAt(i, c);
    }
    grains.castShadow = true;
    grains.receiveShadow = true;
    g.add(grains);
    layers.push({ group: g, home: new T.Vector3(-0.55, 0.16, 0.05), spin: 0.6 });
  }

  // 2: clay bowl of curry
  {
    const g = new T.Group();
    const bowlProfile = [[0, 0], [0.36, 0], [0.5, 0.08], [0.62, 0.26], [0.66, 0.36], [0.62, 0.36], [0.56, 0.26], [0.44, 0.12], [0, 0.08]]
      .map(([x, y]) => new T.Vector2(x, y));
    g.add(shadowed(new T.Mesh(new T.LatheGeometry(bowlProfile, 64), std('#9C4F2A', 0.8, { map: speckle(T, '#9C4F2A') }))));
    const curry = new T.Mesh(new T.CircleGeometry(0.58, 48), new T.MeshPhysicalMaterial({ color: COLORS.curry, roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.2 }));
    curry.rotation.x = -Math.PI / 2;
    curry.position.y = 0.28;
    curry.receiveShadow = true;
    g.add(curry);
    for (let i = 0; i < 9; i++) {
      const chunk = shadowed(new T.Mesh(new T.IcosahedronGeometry(0.07 + rand() * 0.05, 0), std(COLORS.chunk[i % 3], 0.5)));
      const a = rand() * Math.PI * 2;
      const r = rand() * 0.42;
      chunk.position.set(Math.cos(a) * r, 0.28, Math.sin(a) * r);
      chunk.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      g.add(chunk);
    }
    layers.push({ group: g, home: new T.Vector3(0.95, 0.15, -0.55), spin: -0.5 });
  }

  // 3: tempering: curry leaves, mustard seeds, dried chillies
  {
    const g = new T.Group();
    const s = new T.Shape();
    s.moveTo(0, -0.16);
    s.bezierCurveTo(0.09, -0.06, 0.08, 0.08, 0, 0.17);
    s.bezierCurveTo(-0.08, 0.08, -0.09, -0.06, 0, -0.16);
    const leafGeo = new T.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 12 });
    const leafMat = std(COLORS.curryLeaf, 0.35, { side: T.DoubleSide });
    for (let i = 0; i < 14; i++) {
      const lf = shadowed(new T.Mesh(leafGeo, leafMat));
      const a = rand() * Math.PI * 2;
      const r = 0.15 + rand() * 0.75;
      lf.position.set(Math.cos(a) * r, 0.05 + rand() * 0.25, Math.sin(a) * r);
      lf.rotation.set(-Math.PI / 2 + (rand() - 0.5) * 0.9, rand() * Math.PI * 2, (rand() - 0.5) * 0.6);
      g.add(lf);
    }
    const seeds = new T.InstancedMesh(new T.SphereGeometry(0.02, 8, 6), std(COLORS.seed, 0.3), 140);
    const o = new T.Object3D();
    for (let i = 0; i < 140; i++) {
      const a = rand() * Math.PI * 2;
      const r = rand() * 0.9;
      o.position.set(Math.cos(a) * r, 0.02 + rand() * 0.3, Math.sin(a) * r);
      o.updateMatrix();
      seeds.setMatrixAt(i, o.matrix);
    }
    seeds.castShadow = true;
    g.add(seeds);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const pts = [new T.Vector3(-0.22, 0, 0), new T.Vector3(-0.05, 0.03, 0.04), new T.Vector3(0.12, 0.02, 0.02), new T.Vector3(0.24, 0.06, -0.03)];
      const chilli = shadowed(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.035, 10, false), std(COLORS.chilli, 0.3)));
      chilli.position.set(Math.cos(a) * 0.55, 0.12, Math.sin(a) * 0.55);
      chilli.rotation.y = -a + 0.6;
      g.add(chilli);
    }
    layers.push({ group: g, home: new T.Vector3(0.35, 0.45, -0.2), spin: 0.8 });
  }

  // 4: coconut sambol
  {
    const g = new T.Group();
    const count = 650;
    const flakes = new T.InstancedMesh(new T.BoxGeometry(0.06, 0.012, 0.028), std('#ffffff', 0.7), count);
    const o = new T.Object3D();
    const c = new T.Color();
    const R = 0.46;
    for (let i = 0; i < count; i++) {
      const r = R * Math.sqrt(rand());
      const a = rand() * Math.PI * 2;
      const y = 0.3 * Math.pow(1 - (r / R) * (r / R), 0.7) * (0.75 + rand() * 0.25);
      o.position.set(Math.cos(a) * r, y + 0.01, Math.sin(a) * r);
      o.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      o.updateMatrix();
      flakes.setMatrixAt(i, o.matrix);
      const pick = rand();
      c.set(pick < 0.45 ? COLORS.coconut[0] : pick < 0.7 ? COLORS.coconut[1] : pick < 0.9 ? COLORS.coconut[2] : COLORS.coconut[3]);
      flakes.setColorAt(i, c);
    }
    flakes.castShadow = true;
    flakes.receiveShadow = true;
    g.add(flakes);
    layers.push({ group: g, home: new T.Vector3(0.55, 0.16, 0.95), spin: -0.7 });
  }

  return layers;
}

function speckle(T, base) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const r = mulberry32(3);
  for (let i = 0; i < 2600; i++) {
    const shade = r() < 0.5 ? 'rgba(60,25,10,' : 'rgba(255,225,190,';
    ctx.fillStyle = `${shade}${(0.05 + r() * 0.12).toFixed(3)})`;
    ctx.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function start() {
  applyContacts();
  initDock();
  initBooking();
  initViewer();
  initStory();
  initKitchen();
  initRoom();
  start3D();
}

start();
