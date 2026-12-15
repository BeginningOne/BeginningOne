'use strict';

const root = document.documentElement;
const mode = document.getElementById('mode');
const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function labelTheme() {
  const next = root.dataset.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式';
  mode.setAttribute('aria-label', next);
  mode.title = next;
}

mode.hidden = false;
labelTheme();
mode.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  labelTheme();
  try {
    localStorage.setItem('beginningone-theme', root.dataset.theme);
  } catch {
    // Theme switching still works when local storage is disabled.
  }
});

menu.hidden = false;
const menuOpen = () => menu.getAttribute('aria-expanded') === 'true';
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(!menuOpen()));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuOpen()) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.top')) setMenu(false);
});
matchMedia('(max-width: 700px)').addEventListener('change', () => setMenu(false));

function syncNavigation() {
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  const marker = window.innerHeight * .33;
  let current = 0;
  sections.forEach((section, position) => {
    if (section.getBoundingClientRect().top <= marker) current = position;
  });
  if (atBottom) {
    const notesTop = document.getElementById('notes').getBoundingClientRect().top;
    current = location.hash === '#notes' && notesTop >= 0 ? 2 : 3;
  }
  links.forEach((link, position) => {
    if (position === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

for (const event of ['scroll', 'resize', 'hashchange', 'pageshow']) {
  window.addEventListener(event, syncNavigation, { passive: true });
}
document.querySelectorAll('details').forEach(note => note.addEventListener('toggle', syncNavigation));
syncNavigation();

// Same input pairs and full-batch update as BeginningOne/ML, 单变量线性回归.py.
const samples = [
  [4, 8], [3, 6], [3, 6], [4, 7], [2, 4],
  [2, 4], [0, 2], [1, 4], [2, 5], [5, 9],
  [1, 3], [2, 4], [5, 8], [1, 3], [3, 6]
];
const step = document.getElementById('step');
const fit = document.getElementById('fit');
const points = document.getElementById('points');
const yPixel = y => 175 - 16 * y;

for (const [x, y] of samples) {
  const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  point.setAttribute('cx', 32 + 64 * x);
  point.setAttribute('cy', yPixel(y));
  point.setAttribute('r', 4.5);
  points.append(point);
}

function renderFit() {
  let slope = 0;
  let intercept = 0;
  for (let i = 0; i < step.valueAsNumber; i++) {
    let slopeGradient = 0;
    let interceptGradient = 0;
    for (const [x, y] of samples) {
      const error = slope * x + intercept - y;
      slopeGradient += x * error;
      interceptGradient += error;
    }
    slope -= .1 * slopeGradient / samples.length;
    intercept -= .1 * interceptGradient / samples.length;
  }

  const sumSquares = samples.reduce((sum, [x, y]) => sum + (slope * x + intercept - y) ** 2, 0);
  fit.setAttribute('y1', yPixel(intercept));
  fit.setAttribute('y2', yPixel(5 * slope + intercept));
  document.getElementById('round').value = step.value;
  document.getElementById('loss').value = (sumSquares / (2 * samples.length)).toFixed(4);
  document.getElementById('equation').value = 'y = ' + slope.toFixed(3) + 'x + ' + intercept.toFixed(3);
}

step.addEventListener('input', renderFit);
renderFit();
document.getElementById('experiment').hidden = false;
