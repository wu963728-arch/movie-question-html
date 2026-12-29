{
  const $ = id => document.getElementById(id);
  const W = 1600, H = 900, PICK = 10, LIMIT = 180, MISS = 5, HINTS = 3;
  const KEY = 'titanic-seek-v1';
  const sprite = k => `<svg viewBox="-48 -48 96 96" aria-hidden="true">${ITEMS[k].d}</svg>`;
  const frame = (inner, box = `0 0 ${W} ${H}`, fit = 'xMidYMid slice') => `<svg viewBox="${box}" preserveAspectRatio="${fit}">${inner}</svg>`;
  const starRow = (n, off) => `<div class="stars" role="img" aria-label="${n} 顆星，滿分 3 顆">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5 1.3-7.2-5.2-5 7.1-.9z" fill="${i < n ? '#e0a62e' : off}"/></svg>`).join('')}</div>`;
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 最佳星數只存在玩家自己的瀏覽器，存不了也能玩
  let best = {}, soundOn = true;
  try { best = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(best)); } catch { } };

  const art = SCENES.map(s => s.art());
  let g = null, zoom = 1, base = 1, cur = { x: W / 2, y: H / 2 };

  // ---------- 首頁 ----------
  $('defs').innerHTML = `<svg aria-hidden="true">${DEFS}</svg>`;
  $('heroArt').innerHTML = frame(art[0], '0 0 1600 900', 'xMidYMin slice');
  function home() {
    clearInterval(g?.tick); g = null;
    $('game').hidden = true; $('home').hidden = false;
    $('cards').innerHTML = SCENES.map((s, i) => `<button class="card" id="scene-${s.id}" data-i="${i}">${frame(art[i])}<div><b>${s.name}</b><small>${s.sub}</small>${starRow(best[s.id] || 0, '#28506f')}</div></button>`).join('');
  }
  $('cards').onclick = e => { const b = e.target.closest('.card'); if (b) start(+b.dataset.i); };

  // ---------- 開局 ----------
  function start(i) {
    const s = SCENES[i];
    const placed = s.spots.map(([k, ...v]) => ({ k, p: v[Math.floor(Math.random() * v.length)] }));
    const targets = shuffle(placed.slice()).slice(0, PICK);
    clearInterval(g?.tick);
    g = { i, s, targets, found: new Set(), miss: 0, hints: 0, timed: $('modeTimed').checked, used: 0, last: performance.now(), over: false };
    $('home').hidden = true; $('game').hidden = false;
    $('sceneName').textContent = s.name;
    $('pane').innerHTML = frame(art[i] + placed.map(o => G(o.p[0], o.p[1], o.p[2], ITEMS[o.k].d, o.p[3] || 0)).join('') + '<g id="marks"></g><g id="cross"></g>');
    zoom = 1; cur = { x: W / 2, y: H / 2 };
    list(); hintLabel(); clock(); fit(true);
    g.tick = setInterval(tick, 200);
    $('stage').focus({ preventScroll: true });
  }
  function list() {
    $('list').innerHTML = g.targets.map(t => `<li class="${g.found.has(t) ? 'got' : ''}">${sprite(t.k)}${ITEMS[t.k].n}</li>`).join('');
  }
  function hintLabel() {
    const left = HINTS - g.hints;
    $('hint').textContent = g.timed ? `提示（${left}）` : '提示';
    $('hint').disabled = g.timed && left <= 0;
  }

  // ---------- 計時：切到別的分頁時暫停 ----------
  function tick() {
    const now = performance.now(), d = (now - g.last) / 1000;
    g.last = now;
    if (g.over || document.hidden) return;
    g.used += Math.min(d, 1);
    clock();
    if (g.timed && g.used >= LIMIT) finish(false);
  }
  function clock() {
    const left = Math.max(0, LIMIT - g.used);
    $('clock').textContent = g.timed ? mmss(Math.ceil(left)) : `${g.found.size} / ${PICK}`;
    $('clock').classList.toggle('low', g.timed && left <= 30);
  }

  // ---------- 畫面縮放 ----------
  function fit(center) {
    if (!g) return;
    const st = $('stage'), w = st.clientWidth, h = st.clientHeight;
    const fx = (st.scrollLeft + w / 2) / ($('pane').offsetWidth || 1), fy = (st.scrollTop + h / 2) / ($('pane').offsetHeight || 1);
    // 橫式畫面看得到全景；直式手機則填滿高度，左右滑動探索
    base = h > w * .75 ? Math.max(w / W, h / H) : Math.min(w / W, h / H);
    const k = base * zoom;
    $('pane').style.width = W * k + 'px'; $('pane').style.height = H * k + 'px';
    st.scrollLeft = (center ? .5 : fx) * W * k - w / 2; st.scrollTop = (center ? .5 : fy) * H * k - h / 2;
    $('zoomOut').disabled = zoom <= 1; $('zoomIn').disabled = zoom >= 3;
  }
  $('zoomIn').onclick = () => { zoom = Math.min(3, zoom + .5); fit(); };
  $('zoomOut').onclick = () => { zoom = Math.max(1, zoom - .5); fit(); };
  new ResizeObserver(() => fit()).observe($('stage'));

  // ---------- 點選 ----------
  function tryAt(x, y) {
    if (!g || g.over) return;
    const slack = 22 / (base * zoom); // 觸控容錯：至少 22 個螢幕像素
    let hit = null, near = 1e9;
    for (const t of g.targets) {
      const d = Math.hypot(t.p[0] - x, t.p[1] - y);
      if (d < Math.max(44 * t.p[2], slack) && d < near) { near = d; hit = t; }
    }
    if (hit && g.found.has(hit)) return;
    if (!hit) {
      g.miss++;
      if (g.timed) g.used += MISS;
      say(g.timed ? `不是這裡，扣 ${MISS} 秒` : '不是這裡，再找找'); beep(170, .16);
      $('stage').classList.remove('shake'); void $('stage').offsetWidth; $('stage').classList.add('shake');
      return clock();
    }
    g.found.add(hit);
    $('marks').querySelector('.glow')?.remove();
    $('marks').insertAdjacentHTML('beforeend', `<g class="mark"><circle class="ring" style="stroke:#04111f;stroke-width:10" cx="${hit.p[0]}" cy="${hit.p[1]}" r="${46 * hit.p[2] + 8}"/><circle class="ring" cx="${hit.p[0]}" cy="${hit.p[1]}" r="${46 * hit.p[2] + 8}"/></g>`);
    say(`找到${ITEMS[hit.k].n}`); beep(660, .1); beep(990, .16, .09);
    list(); clock();
    if (g.found.size === PICK) finish(true);
  }
  const toScene = e => { const r = $('pane').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };

  // 滑鼠可拖曳移動畫面；觸控使用原生捲動
  let drag = null, moved = false;
  $('stage').onpointerdown = e => { moved = false; if (e.pointerType === 'mouse') drag = { x: e.clientX, y: e.clientY, l: $('stage').scrollLeft, t: $('stage').scrollTop }; };
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) moved = true;
    if (moved) { $('stage').scrollLeft = drag.l - dx; $('stage').scrollTop = drag.t - dy; }
  });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointercancel', () => { drag = null; });
  $('pane').onclick = e => { if (!moved) tryAt(...toScene(e)); };

  $('stage').onkeydown = e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      const n = e.shiftKey ? 60 : 20;
      cur = { x: Math.min(W, Math.max(0, cur.x + step[0] * n)), y: Math.min(H, Math.max(0, cur.y + step[1] * n)) };
      const d = `M${cur.x - 26} ${cur.y}h52M${cur.x} ${cur.y - 26}v52`;
      $('cross').innerHTML = L(d, '#04111f', 9) + L(d, '#fff', 4);
      const k = base * zoom, st = $('stage');
      st.scrollLeft = cur.x * k - st.clientWidth / 2; st.scrollTop = cur.y * k - st.clientHeight / 2;
    } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryAt(cur.x, cur.y); }
  };

  $('hint').onclick = () => {
    if (g.over) return;
    const rest = g.targets.filter(t => !g.found.has(t)), t = rest[Math.floor(Math.random() * rest.length)];
    if (!t) return;
    g.hints++; hintLabel();
    // 圈出大概範圍，物品不一定在正中央
    const x = t.p[0] + (Math.random() - .5) * 90, y = t.p[1] + (Math.random() - .5) * 90, k = base * zoom, st = $('stage');
    $('marks').querySelector('.glow')?.remove();
    $('marks').insertAdjacentHTML('afterbegin', `<circle class="glow" cx="${x}" cy="${y}" r="110"/>`);
    const el = $('marks').firstChild;
    setTimeout(() => el.remove(), 4000);
    st.scrollTo({ left: x * k - st.clientWidth / 2, top: y * k - st.clientHeight / 2 });
    say(`${ITEMS[t.k].n}就在圈圈裡`);
  };

  // ---------- 音效與訊息 ----------
  let ac, toastT;
  function beep(f, len, at = 0) {
    if (!soundOn) return;
    try {
      ac ||= new AudioContext(); ac.resume();
      const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at;
      o.frequency.value = f; o.type = 'triangle';
      v.gain.setValueAtTime(.14, t); v.gain.exponentialRampToValueAtTime(.001, t + len);
      o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len);
    } catch { }
  }
  $('sound').onclick = () => { soundOn = !soundOn; $('sound').textContent = soundOn ? '音效開' : '音效關'; $('sound').setAttribute('aria-pressed', soundOn); };
  function say(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 1500); }

  // ---------- 結算 ----------
  function finish(win) {
    g.over = true; clearInterval(g.tick);
    const { s, i } = g, next = SCENES[i + 1];
    const stars = win ? 1 + (g.hints === 0) + (g.miss <= 5) : 0;
    if (stars > (best[s.id] || 0)) { best[s.id] = stars; save(); }
    const total = SCENES.reduce((n, x) => n + (best[x.id] || 0), 0), all = SCENES.every(x => best[x.id]);
    $('resBody').innerHTML = win
      ? `<h2 id="resTitle">全部找齊</h2>${starRow(stars, '#d3c6a8')}<p>${s.name}：用時 ${mmss(g.used)}，點錯 ${g.miss} 次，提示 ${g.hints} 次。</p>
         ${all ? `<p><b>四個場景都完成了，累計 ${total} / 12 顆星。可以準備看電影了。</b></p>` : ''}
         <h3>看電影前先知道</h3><ul>${s.facts.map(f => `<li>${f}</li>`).join('')}</ul>
         <div class="btns">${next ? `<button id="goNext">下一站：${next.name}</button>` : ''}<button id="again" class="line">再玩一次</button><button id="back" class="line">選別的場景</button></div>`
      : `<h2 id="resTitle">時間到</h2><p>找到 ${g.found.size} / ${PICK} 件，還差 ${g.targets.filter(t => !g.found.has(t)).map(t => ITEMS[t.k].n).join('、')}。</p><p>物品每次都會換位置，可以再試一次，或改用悠閒模式慢慢找。</p>
         <div class="btns"><button id="again">再試一次</button><button id="back" class="line">選別的場景</button></div>`;
    const go = f => () => { $('result').close(); f(); };
    if (win && next) $('goNext').onclick = go(() => start(i + 1));
    $('again').onclick = go(() => start(i)); $('back').onclick = go(home);
    if (win) [523, 659, 784, 1047].forEach((f, n) => beep(f, .25, .2 + n * .13));
    setTimeout(() => { if (g?.over && !$('result').open) $('result').showModal(); }, win ? 900 : 200);
  }
  $('result').oncancel = e => { e.preventDefault(); $('result').close(); home(); };
  $('quit').onclick = home;

  home();
}
