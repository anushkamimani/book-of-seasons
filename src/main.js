import { prepareWithSegments, layoutWithLines } from '@chenglou/pretext';

// ── Poem data ────────────────────────────────────────────────────────────────

const SEASONS = [
  {
    id: 'spring', emoji: '🌸', title: 'Spring', subtitle: 'the world begins',
    pageNum: 'I',
    poem: [
      'In the yard where robins nest,',
      'you learned to name each weed,',
      'calling dandelions gold',
      'before you knew to call them weeds.',
      'I watched you catch a spider,',
      'cup it like a secret,',
      'and let it go—',
      'because you said it had a family.',
    ]
  },
  {
    id: 'summer', emoji: '🌻', title: 'Summer', subtitle: 'long and golden',
    pageNum: 'II',
    poem: [
      'You smelled of sunscreen and creek water,',
      'collecting smooth stones in your pockets',
      'until your shorts hung low',
      'and you waddled like a little duck.',
      'Every summer felt like yours to keep—',
      'you held the season open-palmed,',
      'not knowing then',
      'how fast the light would tilt.',
    ]
  },
  {
    id: 'autumn', emoji: '🍂', title: 'Autumn', subtitle: 'the world turns',
    pageNum: 'III',
    poem: [
      'The year you started school,',
      'the maples turned early.',
      'You pressed a leaf in your planner',
      'between September and October,',
      'as if you knew already',
      'that the beautiful things',
      'are worth',
      'keeping flat and still.',
    ]
  },
  {
    id: 'winter', emoji: '❄️', title: 'Winter', subtitle: 'still and knowing',
    pageNum: 'IV',
    poem: [
      'You built a snow fort in December',
      'and named it after yourself.',
      'Inside it smelled of ice and ambition.',
      'You said: this is my kingdom.',
      'I almost corrected you—',
      'but a kingdom it was,',
      'and you',
      'its sovereign queen.',
    ]
  },
  {
    id: 'all', emoji: '🌈', title: 'All Seasons, Still You', subtitle: 'always',
    pageNum: 'V',
    poem: [
      'Through every leaf and frost and bloom,',
      'you remained the constant—',
      'the one who cups the spider,',
      'who names the weed gold,',
      'who builds kingdoms in the snow.',
      'I have watched all your seasons.',
      'I will watch',
      'all the rest.',
    ]
  }
];

// ── Elegant girl silhouette SVG ───────────────────────────────────────────────
// A simple ink-style reading girl silhouette

const GIRL_SVG = `<svg viewBox="0 0 80 200" xmlns="http://www.w3.org/2000/svg">
  <g fill="#1e0e04">
    <!-- Head -->
    <ellipse cx="40" cy="20" rx="13" ry="15"/>
    <!-- Hair — swept to one side -->
    <path d="M27 14 Q24 2 36 4 Q50 2 54 12 Q58 22 55 30 Q62 18 58 8 Q52 -2 40 1 Q26 0 24 12 Z"/>
    <path d="M53 20 Q62 30 60 50 Q55 42 50 36"/>
    <!-- Neck -->
    <rect x="36" y="33" width="8" height="9" rx="2"/>
    <!-- Torso / dress -->
    <path d="M22 42 Q40 38 58 42 L63 118 Q40 126 17 118 Z"/>
    <!-- Collar detail -->
    <path d="M33 42 Q40 50 47 42" fill="none" stroke="#f7ead5" stroke-width="1.2"/>
    <!-- Left arm — bent, hand resting -->
    <path d="M23 50 Q10 68 12 90 Q16 98 20 93 Q18 74 26 60"/>
    <!-- Right arm — slightly raised -->
    <path d="M57 50 Q70 65 68 86 Q64 94 60 89 Q63 70 54 58"/>
    <!-- Dress skirt flare -->
    <path d="M17 118 Q10 150 14 175 Q20 175 22 145 L22 118"/>
    <path d="M63 118 Q70 150 66 175 Q60 175 58 145 L58 118"/>
    <!-- Legs -->
    <rect x="28" y="122" width="10" height="64" rx="5"/>
    <rect x="42" y="122" width="10" height="64" rx="5"/>
    <!-- Shoes -->
    <ellipse cx="33" cy="188" rx="9" ry="5"/>
    <ellipse cx="47" cy="188" rx="9" ry="5"/>
  </g>
</svg>`;

// ── State ─────────────────────────────────────────────────────────────────────

let currentIdx = 0;
let girlX = 0, girlY = 0;
let dragging = false;
let dragOffsetX = 0, dragOffsetY = 0;

const leftPage   = document.getElementById('left-page');
const rightPage  = document.getElementById('right-page');
const prevBtn    = document.getElementById('prev-btn');
const nextBtn    = document.getElementById('next-btn');
const seasonLabel = document.getElementById('season-label');
const book       = document.getElementById('book');

// ── Build DOM ─────────────────────────────────────────────────────────────────

function buildDOM() {
  const s = SEASONS[currentIdx];

  leftPage.innerHTML = `
    <div class="left-content">
      <div class="book-ornament">&#8212; &#10022; &#8212;</div>
      <div class="book-season-emoji">${s.emoji}</div>
      <div class="book-season-title">${s.title}</div>
      <div class="book-season-subtitle">${s.subtitle}</div>
      <div class="book-ornament" style="margin-top:10px">&#8212; &#10022; &#8212;</div>
    </div>
    <div class="page-number-left">${s.pageNum}</div>
  `;

  rightPage.innerHTML = `
    <div id="poem-canvas-container">
      <div id="poem-lines"></div>
      <div id="girl-silhouette">${GIRL_SVG}</div>
    </div>
  `;

  const container = rightPage.querySelector('#poem-canvas-container');
  const girl      = rightPage.querySelector('#girl-silhouette');
  const cw = container.clientWidth;
  const ch = container.clientHeight;

  // Default silhouette position: right-center
  girlX = cw - 100;
  girlY = (ch - 200) / 2;
  girl.style.left = girlX + 'px';
  girl.style.top  = girlY + 'px';

  setupDrag(girl, container);
  layoutPoem();
  seasonLabel.textContent = s.title;
}

// ── Poem layout with pretext ──────────────────────────────────────────────────

async function layoutPoem() {
  await document.fonts.ready;

  const s          = SEASONS[currentIdx];
  const container  = rightPage.querySelector('#poem-canvas-container');
  const linesEl    = rightPage.querySelector('#poem-lines');
  const girl       = rightPage.querySelector('#girl-silhouette');

  if (!container || !linesEl || !girl) return;

  const cw       = container.clientWidth;
  const ch       = container.clientHeight;
  const fontSize = Math.max(13, Math.min(16.5, cw * 0.04));
  const lh       = fontSize * 1.9;
  const fontStr  = `italic ${fontSize}px 'IM Fell English', Georgia, serif`;

  // Current silhouette bounding box
  const gx = parseFloat(girl.style.left) || girlX;
  const gy = parseFloat(girl.style.top)  || girlY;
  const GW = 80;   // silhouette pixel width
  const GH = 200;  // silhouette pixel height

  // Vertical centering: total poem block height
  const totalH   = s.poem.length * lh;
  const startY   = Math.max(0, (ch - totalH) / 2);

  linesEl.innerHTML = '';
  linesEl.style.paddingTop = startY + 'px';

  for (let i = 0; i < s.poem.length; i++) {
    const lineText = s.poem[i];
    const lineTopY = startY + i * lh;
    const lineBotY = lineTopY + lh;

    // Does this line's vertical band overlap the silhouette?
    const overlaps = lineBotY > gy && lineTopY < gy + GH;

    let displayText = lineText;
    let offsetX     = 0;

    if (overlaps) {
      const girlMidX  = gx + GW / 2;
      const girlRight = gx + GW;

      if (girlMidX > cw / 2) {
        // Silhouette on RIGHT half — truncate line to fit left of the figure
        const maxW = Math.max(40, gx - 10);
        const ps   = prepareWithSegments(lineText, fontStr);
        const laid = layoutWithLines(ps, maxW, lh);
        // Take the first line that fits; if nothing fits, show empty
        displayText = laid.lines.length > 0 ? laid.lines[0].text : '';
      } else {
        // Silhouette on LEFT half — indent text to start after the figure
        offsetX     = girlRight + 10;
        const maxW  = Math.max(40, cw - offsetX - 4);
        const ps    = prepareWithSegments(lineText, fontStr);
        const laid  = layoutWithLines(ps, maxW, lh);
        displayText = laid.lines.length > 0 ? laid.lines[0].text : '';
      }
    }

    const lineEl = document.createElement('span');
    lineEl.className  = 'poem-book-line';
    lineEl.style.paddingLeft = offsetX + 'px';
    lineEl.textContent = displayText;
    linesEl.appendChild(lineEl);
  }
}

// ── Drag silhouette ───────────────────────────────────────────────────────────

function setupDrag(girl, container) {
  girl.addEventListener('pointerdown', e => {
    dragging    = true;
    dragOffsetX = e.clientX - parseFloat(girl.style.left);
    dragOffsetY = e.clientY - parseFloat(girl.style.top);
    girl.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  girl.addEventListener('pointermove', e => {
    if (!dragging) return;
    const rect = container.getBoundingClientRect();
    let nx = e.clientX - dragOffsetX;
    let ny = e.clientY - dragOffsetY;
    nx = Math.max(0, Math.min(rect.width - 80, nx));
    ny = Math.max(0, Math.min(rect.height - 200, ny));
    girlX = nx;
    girlY = ny;
    girl.style.left = nx + 'px';
    girl.style.top  = ny + 'px';
    layoutPoem();
  });

  girl.addEventListener('pointerup',    () => { dragging = false; });
  girl.addEventListener('pointercancel',() => { dragging = false; });
}

// ── Page flip ────────────────────────────────────────────────────────────────

function flipPage(direction) {
  if (book.classList.contains('flipping-forward') ||
      book.classList.contains('flipping-back')) return; // debounce

  const cls = direction === 'forward' ? 'flipping-forward' : 'flipping-back';
  book.classList.add(cls);

  setTimeout(() => {
    book.classList.remove(cls);
    currentIdx = direction === 'forward'
      ? (currentIdx + 1) % SEASONS.length
      : (currentIdx - 1 + SEASONS.length) % SEASONS.length;
    buildDOM();
  }, 370);
}

// ── Keyboard navigation ───────────────────────────────────────────────────────

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') flipPage('forward');
  if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   flipPage('back');
});

// ── Init ──────────────────────────────────────────────────────────────────────

prevBtn.addEventListener('click', () => flipPage('back'));
nextBtn.addEventListener('click', () => flipPage('forward'));

buildDOM();
