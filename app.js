(() => {
  const DATA = window.LINEMAN_DATA;
  const STORAGE_KEY = 'big-ugly-recent-linemen-v1';
  const MAX_HISTORY = 10;

  const form = document.getElementById('generator-form');
  const themeSelect = document.getElementById('theme-select');
  const regionSelect = document.getElementById('region-select');
  const randomizeAllBtn = document.getElementById('randomize-all-btn');

  const cardOriginTag = document.getElementById('card-origin-tag');
  const linemanNumberEl = document.getElementById('lineman-number');
  const linemanNameEl = document.getElementById('lineman-name');
  const linemanPositionEl = document.getElementById('lineman-position');
  const linemanSizeEl = document.getElementById('lineman-size');
  const linemanHometownEl = document.getElementById('lineman-hometown');
  const linemanFortyEl = document.getElementById('lineman-forty');
  const linemanNoteEl = document.getElementById('lineman-note');

  const historyList = document.getElementById('history-list');
  const historyEmpty = document.getElementById('history-empty');
  const clearHistoryBtn = document.getElementById('clear-history-btn');

  const themeKeys = Object.keys(DATA.themes);
  const regionKeys = Object.keys(DATA.regions);

  let lastGeneratedName = linemanNameEl.textContent.trim();
  let recentLinemen = loadHistory();

  function pickRandom(items, exclude) {
    if (items.length <= 1) return items[0];
    const pool = exclude === undefined ? items : items.filter((item) => item !== exclude);
    const list = pool.length > 0 ? pool : items;
    return list[Math.floor(Math.random() * list.length)];
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function buildLineman(selectedThemeKey, selectedRegionKey) {
    const resolvedThemeKey =
      selectedThemeKey === 'all' ? pickRandom(themeKeys) : selectedThemeKey;
    const resolvedRegionKey =
      selectedRegionKey === 'all' ? pickRandom(regionKeys) : selectedRegionKey;

    const theme = DATA.themes[resolvedThemeKey];
    const region = DATA.regions[resolvedRegionKey];

    // Pick a first + last name combination that avoids repeating the exact current name
    let firstName = pickRandom(theme.firstNames);
    let lastName = pickRandom(region.lastNames);
    let fullName = `${firstName} ${lastName}`;
    for (let i = 0; i < 4 && fullName === lastGeneratedName; i += 1) {
      firstName = pickRandom(theme.firstNames);
      lastName = pickRandom(region.lastNames);
      fullName = `${firstName} ${lastName}`;
    }

    const pos = pickRandom(DATA.positions);
    const number = pickRandom(pos.numbers);
    const feet = 6;
    const inches = randomInt(2, 7);
    const weight = randomInt(312, 378);
    const forty = (5.05 + Math.random() * 0.65).toFixed(2);
    const hometown = pickRandom(region.hometowns);
    const note = pickRandom(DATA.scoutingNotes, linemanNoteEl.textContent.trim());

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: fullName,
      number,
      position: `${pos.title} • ${pos.unit}`,
      shortPosition: pos.title,
      size: `${feet}'${inches}" • ${weight} lbs`,
      hometown,
      forty: `${forty} sec`,
      note,
      themeLabel: theme.label,
      regionLabel: region.label
    };
  }

  function renderSpotlight(lineman) {
    lastGeneratedName = lineman.name;
    cardOriginTag.textContent = `${lineman.themeLabel} • ${lineman.regionLabel}`;
    linemanNumberEl.textContent = String(lineman.number);
    linemanNameEl.textContent = lineman.name;
    linemanPositionEl.textContent = lineman.position;
    linemanSizeEl.textContent = lineman.size;
    linemanHometownEl.textContent = lineman.hometown;
    linemanFortyEl.textContent = lineman.forty;
    linemanNoteEl.textContent = lineman.note;
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
    } catch {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function createCopyIcon(className) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', className);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.1');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');

    if (className === 'icon-copy') {
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', '9');
      rect.setAttribute('y', '9');
      rect.setAttribute('width', '13');
      rect.setAttribute('height', '13');
      rect.setAttribute('rx', '2');
      rect.setAttribute('ry', '2');
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1');
      svg.append(rect, path);
    } else {
      const polyline = document.createElementNS(svgNS, 'polyline');
      polyline.setAttribute('points', '20 6 9 17 4 12');
      svg.append(polyline);
    }
    return svg;
  }

  function renderHistory() {
    const hasItems = recentLinemen.length > 0;
    historyEmpty.hidden = hasItems;
    clearHistoryBtn.hidden = !hasItems;

    const nodes = recentLinemen.map((entry) => {
      const li = document.createElement('li');
      li.className = 'history-item';

      const info = document.createElement('div');
      info.className = 'history-info';

      const nameEl = document.createElement('span');
      nameEl.className = 'history-name';
      const targetId = `history-name-${entry.id}`;
      nameEl.id = targetId;
      nameEl.textContent = entry.name;

      const metaEl = document.createElement('span');
      metaEl.className = 'history-meta';
      metaEl.textContent = `#${entry.number} ${entry.shortPosition} • ${entry.themeLabel} • ${entry.regionLabel}`;

      info.append(nameEl, metaEl);

      const copyWrap = document.createElement('span');
      copyWrap.className = 'copy-wrap';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-copy-btn';
      btn.setAttribute('command', '--copy');
      btn.setAttribute('commandfor', targetId);
      btn.setAttribute('aria-label', `Copy ${entry.name}`);

      const btnLabel = document.createElement('span');
      btnLabel.textContent = 'Copy';

      btn.append(createCopyIcon('icon-copy'), createCopyIcon('icon-check'), btnLabel);

      const tip = document.createElement('span');
      tip.className = 'tip';
      tip.setAttribute('role', 'status');

      copyWrap.append(btn, tip);
      li.append(info, copyWrap);
      return li;
    });

    historyList.replaceChildren(...nodes);
  }

  function generateAndRecord() {
    const lineman = buildLineman(themeSelect.value, regionSelect.value);
    renderSpotlight(lineman);
    recentLinemen = [lineman, ...recentLinemen.filter((item) => item.name !== lineman.name)].slice(
      0,
      MAX_HISTORY
    );
    saveHistory(recentLinemen);
    renderHistory();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    generateAndRecord();
  });

  randomizeAllBtn.addEventListener('click', () => {
    themeSelect.value = pickRandom(themeKeys);
    regionSelect.value = pickRandom(regionKeys);
    generateAndRecord();
  });

  clearHistoryBtn.addEventListener('click', () => {
    recentLinemen = [];
    saveHistory(recentLinemen);
    renderHistory();
  });

  // --------------------------------------------------------------------------
  // Accessible Copy Button (Invoker Commands + click fallback & legacy copy)
  // --------------------------------------------------------------------------
  const timers = new WeakMap();
  let lastMessage = '';

  function legacyCopy(text) {
    const previousFocus = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    if (!tip) return;
    clearTimeout(timers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');

    let message = ok ? 'Copied' : 'Copy failed';
    if (message === lastMessage) message += '\u00A0';
    lastMessage = message;

    tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => {
      tip.textContent = message;
    });

    timers.set(
      button,
      setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        tip.textContent = '';
      }, 2000)
    );
  }

  async function copyFromTarget(button, target) {
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(text);
      reportCopy(button, true);
    } catch {
      if (legacyCopy(text)) {
        reportCopy(button, true);
      } else {
        reportCopy(button, false);
      }
    }
  }

  document.addEventListener(
    'command',
    (event) => {
      if (event.command === '--copy' && event.target) {
        copyFromTarget(event.source, event.target);
      }
    },
    true
  );

  if (!('CommandEvent' in window)) {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copyFromTarget(button, target);
    });
  }

  // Initial render
  renderHistory();
  if (recentLinemen.length > 0) {
    renderSpotlight(recentLinemen[0]);
  }
})();
