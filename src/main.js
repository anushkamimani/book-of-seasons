import { prepare, layoutNextLine } from '@chenglou/pretext';

const SEASONS = [
  {
    id: 'spring', emoji: '🌸', title: 'Spring', subtitle: 'the world begins',
    poem: `In the yard where robins nest,\nyou learned to name each weed,\ncalling dandelions gold\nbefore you knew to call them weeds.\nI watched you catch a spider,\ncup it like a secret,\nand let it go—\nbecause you said it had a family.`
  },
  {
    id: 'summer', emoji: '🌻', title: 'Summer', subtitle: 'long and golden',
    poem: `You smelled of sunscreen and creek water,\ncollecting smooth stones in your pockets\nuntil your shorts hung low\nand you waddled like a little duck.\nEvery summer felt like yours to keep—\nyou held the season open-palmed,\nnot knowing then\nhow fast the light would tilt.`
  },
  {
    id: 'autumn', emoji: '🍂', title: 'Autumn', subtitle: 'the world turns',
    poem: `The year you started school,\nthe maples turned early.\nYou pressed a leaf in your planner\nbetween September and October,\nas if you knew already\nthat the beautiful things\nare worth\nkeeping flat and still.`
  },
  {
    id: 'winter', emoji: '❄️', title: 'Winter', subtitle: 'still and knowing',
    poem: `You built a snow fort in December\nand named it after yourself.\nInside it smelled of ice and ambition.\nYou said: this is my kingdom.\nI almost corrected you—\nbut a kingdom it was,\nand you\nits sovereign queen.`
  },
  {
    id: 'all', emoji: '🌈', title: 'All Seasons, Still You', subtitle: 'always',
    poem: `Through every leaf and frost and bloom,\nyou remained the constant—\nthe one who cups the spider,\nwho names the weed gold,\nwho builds kingdoms in the snow.\nI have watched all your seasons.\nI will watch\nall the rest.`
  }
];

const GIRL_SVG = `<svg viewBox="0 0 90 200" xmlns="http://www.w3.org/2000/svg" fill="#2c1a0e">
  <ellipse cx="45" cy="22" rx="16" ry="19"/>
  <ellipse cx="45" cy="15" rx="18" ry="12"/>
  <path d="M27 18 Q18 40 22 70 Q30 60 35 50"/>
  <path d="M63 18 Q72 40 68 70 Q60 60 55 50"/>
  <rect x="40" y="38" width="10" height="10" rx="2"/>
  <path d="M25 48 Q45 44 65 48 L72 130 Q45 138 18 130 Z"/>
  <path d="M25 55 Q10 75 14 100 Q18 105 22 100 Q20 80 28 65" fill="#2c1a0e"/>
  <path d="M65 55 Q80 75 76 100 Q72 105 68 100 Q70 80 62 65" fill="#2c1a0e"/>
  <rect x="30" y="128" width="12" height="60" rx="5"/>
  <rect x="48" y="128" width="12" height="60" rx="5"/>
  <ellipse cx="36" cy="190" rx="10" ry="5"/>
  <ellipse cx="54" cy="190" rx="10" ry="5"/>
</svg>`;

let currentIdx = 0;
let girlX = 0, girlY = 0;
let dragging = false;
let dragOffsetX = 0, dragOffsetY = 0;

const leftPage = document.getElementById('left-page');
const rightPage = document.getElementById('right-page');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const seasonLabel = document.getElementById('season-label');
const book = document.getElementById('book');

function buildDOM() {
  const s = SEASONS[currentIdx];
  leftPage.innerHTML = `
    <div class="left-content">
      <div class="book-ornament">— ✦ —</div>
      <div class="book-season-emoji">${s.emoji}</div>
      <div class="book-season-title">${s.title}</div>
      <div class="book-season-subtitle">${s.subtitle}</div>
      <div class="book-ornament" style="margin-top:12px">— ✦ —</div>
    </div>
  `;

  rightPage.innerHTML = `
    <div id="poem-canvas-container">
      <div id="poem-lines"></div>
      <div id="girl-silhouette">${GIRL_SVG}</div>
    </div>
  `;

  const container = rightPage.querySelector('#poem-canvas-container');
  const girl = rightPage.querySelector('#girl-silhouette');
  const cw = container.clientWidth;
  const ch = container.clientHeight;
  girlX = cw - 110;
  girlY = ch / 2 - 100;
  girl.style.left = girlX + 'px';
  girl.style.top = girlY + 'px';

  setupDrag(girl, container);
  layoutPoem();
  seasonLabel.textContent = s.title;
}

async function layoutPoem() {
  await document.fonts.ready;

  const s = SEASONS[currentIdx];
  const container = rightPage.querySelector('#poem-canvas-container');
  const linesEl = rightPage.querySelector('#poem-lines');
  const girl = rightPage.querySelector('#girl-silhouette');

  if (!container || !linesEl || !girl) return;

  const cw = container.clientWidth;
  const ch = container.clientHeight;
  const fontSize = Math.max(13, Math.min(16, cw * 0.038));
  const lineHeight = fontSize * 1.85;
  const fontStr = `italic ${fontSize}px 'IM Fell English', Georgia, serif`;

  const gx = parseFloat(girl.style.left) || girlX;
  const gy = parseFloat(girl.style.top) || girlY;
  const gw = 90;
  const gh = 200;

  const prepared = prepare(s.poem, fontStr);

  linesEl.innerHTML = '';

  // Estimate start Y to center the poem block
  const lineCount = s.poem.split('\n').length;
  const totalH = lineCount * lineHeight;
  let lineY = (ch - totalH) / 2;
  linesEl.style.paddingTop = Math.max(0, lineY) + 'px';

  let done = false;
  let iLine = 0;

  while (!done && iLine < 30) {
    const lineTop = lineY;
    const lineBot = lineY + lineHeight;
    const overlapsGirl = lineTop < gy + gh && lineBot > gy;

    let maxW = cw - 8;
    let offsetX = 0;

    if (overlapsGirl) {
      if (gx > cw / 2) {
        maxW = Math.max(60, gx - 8);
      } else {
        offsetX = gx + gw + 8;
        maxW = Math.max(60, cw - offsetX - 8);
      }
    }

    const result = layoutNextLine(prepared, maxW, lineHeight);
    if (!result || result.done) { done = true; break; }

    const lineEl = document.createElement('span');
    lineEl.className = 'poem-book-line';
    lineEl.style.paddingLeft = offsetX + 'px';
    lineEl.textContent = result.text;
    linesEl.appendChild(lineEl);

    lineY += lineHeight;
    iLine++;
  }
}

function setupDrag(girl, container) {
  girl.addEventListener('pointerdown', e => {
    dragging = true;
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
    nx = Math.max(0, Math.min(rect.width - 90, nx));
    ny = Math.max(0, Math.min(rect.height - 200, ny));
    girlX = nx; girlY = ny;
    girl.style.left = nx + 'px';
    girl.style.top = ny + 'px';
    layoutPoem();
  });

  girl.addEventListener('pointerup', () => { dragging = false; });
}

function flipPage(direction) {
  const cls = direction === 'forward' ? 'flipping-forward' : 'flipping-back';
  book.classList.add(cls);
  setTimeout(() => {
    book.classList.remove(cls);
    currentIdx = direction === 'forward'
      ? (currentIdx + 1) % SEASONS.length
      : (currentIdx - 1 + SEASONS.length) % SEASONS.length;
    buildDOM();
  }, 400);
}

prevBtn.addEventListener('click', () => flipPage('back'));
nextBtn.addEventListener('click', () => flipPage('forward'));

buildDOM();
