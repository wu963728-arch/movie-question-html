{
  const $ = id => document.getElementById(id), app = $('app');
  const KEY = 'titanic-ticket-v1';
  const TALK = ['您搭過船嗎？', '出遠門的時候，您一定會帶什麼？', '如果搭大船旅行，您想和誰一起去？'];
  const byId = id => TICKETS.find(t => t.id === id);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const take = (list, n) => shuffle(list).slice(0, n);

  // s 是整場遊戲的進度，存在這個分頁裡，重新整理後可以接著玩
  const fresh = () => ({ phase: 'home', ids: [], wait: 3, i: 0, step: 0, q: 0, end: 0, log: {} });
  let s = fresh(), quiz = null, shown = 0, tick = 0;
  try { s = { ...s, ...JSON.parse(sessionStorage.getItem(KEY)) }; } catch { }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { } };

  const FIELDS = t => t.adv ? ['name', 'cls', 'room', 'bags'] : ['name', 'cls', 'bags'];
  const LABEL = { name: '姓名', cls: '艙等', room: '房號', bags: '行李' };
  const bagText = t => t.bags.map(b => ITEMS[b].n).join('和');
  const SAY = {
    name: t => [`乘客叫`, t.name, portrait(t)],
    cls: t => [`${t.name}住在`, CLASSES[t.cls].n, classArt(t.cls)],
    bags: t => [`${t.name}帶了`, bagText(t), t.bags.map(itemArt).join('')],
  };
  const ASK = {
    name: () => '船票上的乘客是誰？',
    cls: t => `${t.name}住在哪一種船艙？`,
    room: t => `${t.name}的房號是幾號？`,
    bags: t => t.bags.length > 1 ? `${t.name}帶了哪兩件行李？` : `${t.name}帶了什麼行李？`,
  };
  const ANSWER = { name: t => t.name, cls: t => CLASSES[t.cls].n, room: t => t.room, bags: bagText };

  // 一般船票：一個正解配一個差異明顯的選項；進階船票：四個選項，行李是六選二
  function options(t, f) {
    if (f === 'name') {
      const other = TICKETS.filter(o => !!o.adv === !!t.adv && o.id !== t.id);
      const wrong = t.adv ? other : take(other.filter(o => o.lady !== t.lady), 1);
      return shuffle([t, ...wrong]).map(o => ({ ok: o === t, text: o.name, art: t.adv ? '' : portrait(o) }));
    }
    if (f === 'cls') {
      const wrong = take([1, 2, 3].filter(c => c !== t.cls), t.adv ? 2 : 1);
      return [t.cls, ...wrong].sort().map(c => ({ ok: c === t.cls, text: CLASSES[c].n, art: classArt(c) }));
    }
    if (f === 'room') return shuffle(TICKETS.filter(o => o.room)).map(o => ({ ok: o === t, text: o.room, art: '' }));
    const pool = [...new Set(TICKETS.flatMap(o => o.bags))].filter(b => !t.bags.includes(b));
    return shuffle([...t.bags, ...take(pool, t.adv ? 4 : 1)]).map(b => ({ ok: t.bags.includes(b), text: ITEMS[b].n, art: itemArt(b) }));
  }

  // ---------- 語音：裝置有中文語音才會唸 ----------
  const canSpeak = 'speechSynthesis' in window;
  const speakBtn = canSpeak ? '<button class="line" data-act="speak">唸給我聽</button>' : '';
  const hush = () => { if (canSpeak) speechSynthesis.cancel(); };
  function speak() {
    hush();
    const u = new SpeechSynthesisUtterance(app.querySelector('[data-say]')?.dataset.say || app.querySelector('h1').textContent);
    u.lang = 'zh-TW'; u.rate = .8;
    speechSynthesis.speak(u);
  }
  let ac;
  function chime() {
    try {
      ac ||= new AudioContext();
      [523, 659, 784].forEach((f, n) => {
        const o = ac.createOscillator(), v = ac.createGain(), at = ac.currentTime + n * .28;
        o.frequency.value = f; v.gain.setValueAtTime(.16, at); v.gain.exponentialRampToValueAtTime(.001, at + .7);
        o.connect(v).connect(ac.destination); o.start(at); o.stop(at + .7);
      });
    } catch { }
  }

  // ---------- 畫面 ----------
  const shell = (body, note = '') => `<div class="ship"><div class="bar"><b>${note}</b><button class="line" data-act="quit">離開</button></div><section class="scr">${body}</section></div>`;
  const h1 = (t, say) => `<h1 tabindex="-1"${say ? ` data-say="${say}"` : ''}>${t}</h1>`;

  const VIEW = {
    home() {
      const btn = t => `<button data-act="toggle" data-id="${t.id}" aria-pressed="${s.ids.includes(t.id)}">${t.id} 號</button>`;
      return `<header class="board"><a class="back topback" href="titanic.html">選別的遊戲</a><svg class="sea" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${SCENES[0].art()}</svg></header>
      <div class="title">${h1('登船記憶任務')}<p>拿一張船票，記住乘客的姓名、艙等和行李。聊聊天，等一下再回答。</p></div>
      <div class="wrap">
        <h2>選船票</h2>
        <p class="lead">一個人玩就選一張。大家輪流玩，就把每個人的號碼都點起來。</p>
        <h3>一般船票</h3><p class="lead">記三件事，圖片大，每題兩個選項。</p>
        <div class="pick">${TICKETS.filter(t => !t.adv).map(btn).join('')}</div>
        <h3 style="margin-top:22px">進階船票</h3><p class="lead">多記房號和第二件行李，選項也比較多。</p>
        <div class="pick">${TICKETS.filter(t => t.adv).map(btn).join('')}</div>
        <h2>隔多久再回答</h2>
        <fieldset class="waits" aria-label="隔多久再回答">${[1, 3, 5].map(m => `<label><input type="radio" name="wait" id="wait${m}" value="${m}"${s.wait === m ? ' checked' : ''}><span>${m} 分鐘</span></label>`).join('')}</fieldset>
        <div class="startrow"><button class="big" data-act="start"${s.ids.length ? '' : ' disabled'}>開始登船</button>
        <a class="line" href="print.html">列印紙本船票</a></div>
        <details><summary>給帶領者的說明</summary><ul>
          <li>一般船票為 Allen 3.6～4 設計：一次只看一件事，有圖有字，每題兩個選項。答錯會再看一次船票，最後都能答對。</li>
          <li>進階船票為 Allen 5 設計：一次看整張票，記五項內容，答錯時先自己再想想。</li>
          <li>難度是依認知層級的一般特性設計，請依您對參加者的了解換票。3.6 的參加者可先選 1 分鐘，並由您陪著唸一次。</li>
          <li>使用紙本時，發票後請大家唸出來，回答前先把票收回。</li>
          <li>人數多時，建議每人用自己的手機，或四、五人一組共用一台，輪流等待的時間比較短。</li>
          <li>等待時可以聊畫面上的話題，也可以隨時提早開始回答。</li>
        </ul></details>
      </div>`;
    },
    cover(t) {
      const quizTime = s.next === 'quiz';
      return shell(`${h1(`請 ${t.id} 號船票的乘客${quizTime ? '回答' : '看船票'}`)}<div class="row"><button class="big" data-act="go">我是 ${t.id} 號</button></div>`);
    },
    learn(t) {
      const f = t.adv ? null : FIELDS(t)[s.step];
      if (f) {
        const [a, b, art] = SAY[f](t);
        return shell(`${h1(a, a + b)}<div class="one"><div class="art">${art}</div><b>${b}</b></div><p>請唸一次，把它記住。</p><div class="row"><button class="big" data-act="learned">記住了</button>${speakBtn}</div>`, `${t.id} 號船票，第 ${s.step + 1} 件事，共 3 件`);
      }
      const all = `乘客叫${t.name}，住在${CLASSES[t.cls].n}，${t.room ? `房號 ${t.room}，` : ''}帶了${bagText(t)}`;
      return shell(`${h1(t.adv ? '請記住這張船票' : '再看一次整張船票', all)}${ticketCard(t)}<div class="row"><button class="big" data-act="stow">收好船票</button>${speakBtn}</div>`, `${t.id} 號船票`);
    },
    wait() {
      return shell(`${h1('船票收好了')}<div class="talk"><small>等一下再回答，先來聊聊</small><b id="talk"></b></div><div class="sail" aria-hidden="true"><i id="sail"></i></div><p id="left" role="status"></p><div class="row"><button id="ready" class="line" data-act="answer">現在就回答</button></div>`);
    },
    quiz(t) {
      const f = FIELDS(t)[s.q];
      quiz = { t, f, opts: options(t, f), need: f === 'bags' ? t.bags.length : 1, got: 0, help: false };
      return shell(`${h1(ASK[f](t))}<div class="${t.adv ? 'adv-q' : ''}"><div class="opts${quiz.opts.length === 6 || quiz.opts.length === 3 ? ' six' : ''}">${quiz.opts.map((o, i) => `<button class="opt" data-act="pick" data-i="${i}">${o.art ? `<div class="art">${o.art}</div>` : ''}${o.text}</button>`).join('')}</div></div><p class="msg" id="msg" role="status"></p><div class="row" id="after"><button class="line" data-act="peek">看一下船票</button>${speakBtn}</div>`, `${t.id} 號船票，第 ${s.q + 1} 題，共 ${FIELDS(t).length} 題`);
    },
    done(t) {
      const own = FIELDS(t).filter(f => s.log[t.id]?.[f] === 'self').length, last = s.i === s.ids.length - 1;
      return shell(`${h1('驗票完成，歡迎登船')}${ticketCard(t)}${t.adv ? `<p>自己想起來 ${own} 題，共 ${FIELDS(t).length} 題</p>` : ''}<div class="row"><button class="big" data-act="nextPlayer">${last ? '完成' : '換下一位'}</button></div>`);
    },
    end() {
      const rows = s.ids.map(byId).map(t => `<tr><th>${t.id} 號</th><td>${FIELDS(t).map(f => `${LABEL[f]}：${s.log[t.id]?.[f] === 'self' ? '自己想起' : '有提示'}`).join('<br>')}</td></tr>`).join('');
      return `<header class="board"><svg class="sea" viewBox="0 100 1600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENES[3].art()}</svg></header><section class="scr" style="justify-content:flex-start">${h1('大家都上船了')}<p>電影快開始了，請找個舒服的位子坐好。</p><div class="row"><button class="big" data-act="quit">再玩一次</button><a class="back" href="titanic.html" data-act="leave">選別的遊戲</a></div><details><summary>給帶領者：作答紀錄</summary><table>${rows}</table><p>紀錄不會儲存，回到開始後就會清除。</p></details></section>`;
    },
  };

  function render() {
    clearInterval(tick); hush();
    if ($('peek').open) $('peek').close();
    app.innerHTML = VIEW[s.phase](byId(s.ids[s.i]));
    shown = performance.now(); save();
    scrollTo(0, 0);
    if (s.phase !== 'home') app.querySelector('h1')?.focus({ preventScroll: true });
    if (s.phase === 'wait') { tick = setInterval(sail, 500); sail(); }
  }
  const to = (phase, more = {}) => { Object.assign(s, { phase }, more); render(); };
  // 輪到某一位：多人時先出現換人畫面，避免看到別人的票
  const turn = (next, i) => s.ids.length > 1 ? to('cover', { next, i }) : to(next, { i, step: 0, q: 0 });

  function sail() {
    const total = s.wait * 60000, left = Math.max(0, s.end - Date.now()), done = 1 - left / total;
    $('sail').style.width = done * 100 + '%';
    const talk = TALK[Math.min(TALK.length - 1, Math.floor(done * TALK.length))];
    if ($('talk').textContent !== talk) $('talk').textContent = talk;
    const text = left ? `大約還有 ${Math.ceil(left / 60000)} 分鐘` : '時間到了，可以開始回答';
    if ($('left').textContent !== text) $('left').textContent = text;
    if (!left) { clearInterval(tick); $('ready').className = 'big'; $('ready').textContent = '開始回答'; chime(); }
  }

  function solved() {
    const { t, f } = quiz;
    (s.log[t.id] ||= {})[f] = quiz.help ? 'help' : 'self'; save();
    app.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (!b.classList.contains('yes')) b.classList.add('no'); });
    $('msg').textContent = `對了，是${ANSWER[f](t)}。`;
    $('after').innerHTML = `<button class="big" data-act="nextQ">${s.q + 1 < FIELDS(t).length ? '下一題' : '完成'}</button>`;
    shown = performance.now();
    $('after').scrollIntoView({ block: 'nearest' });
  }
  function peek(msg) {
    quiz.help = true;
    $('peek').innerHTML = `<p id="peekMsg">${msg}</p>${ticketCard(quiz.t, quiz.f)}<button class="big" data-act="closePeek">回去回答</button>`;
    $('peek').showModal(); shown = performance.now();
  }

  const ACT = {
    toggle(b) { const id = +b.dataset.id; s.ids = s.ids.includes(id) ? s.ids.filter(x => x !== id) : [...s.ids, id].sort((a, z) => a - z); b.setAttribute('aria-pressed', s.ids.includes(id)); app.querySelector('[data-act=start]').disabled = !s.ids.length; save(); },
    start() { s.log = {}; try { ac ||= new AudioContext(); } catch { } turn('learn', 0); },
    go() { to(s.next, { step: 0, q: 0 }); },
    learned() { to('learn', { step: s.step + 1 }); },
    stow() { s.i + 1 < s.ids.length ? turn('learn', s.i + 1) : to('wait', { end: Date.now() + s.wait * 60000 }); },
    answer() { turn('quiz', 0); },
    pick(b) {
      const o = quiz.opts[+b.dataset.i];
      if (b.classList.contains('yes') || b.classList.contains('no')) return;
      if (o.ok) {
        b.classList.add('yes'); quiz.got++;
        if (quiz.got === quiz.need) solved(); else $('msg').textContent = '對了，還有一件。';
      } else {
        b.classList.add('no'); quiz.help = true;
        if (quiz.t.adv) $('msg').textContent = '不是這個，再想想。也可以看一下船票。';
        else peek('沒關係，我們再看一次');
      }
    },
    peek() { peek('看看黃色的地方'); },
    closePeek() { $('peek').close(); },
    nextQ() { s.q + 1 < FIELDS(quiz.t).length ? to('quiz', { q: s.q + 1 }) : to('done'); },
    nextPlayer() { s.i + 1 < s.ids.length ? turn('quiz', s.i + 1) : to('end'); },
    speak,
    leave() { s = fresh(); save(); },
    quit() { const { wait } = s; s = fresh(); s.wait = wait; render(); },
  };
  // 換畫面後 0.6 秒內不接受點按，避免連點時跳過內容
  const GUARD = new Set(['go', 'learned', 'stow', 'answer', 'pick', 'nextQ', 'nextPlayer', 'closePeek', 'quit']);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || (GUARD.has(b.dataset.act) && performance.now() - shown < 600)) return;
    ACT[b.dataset.act](b);
  });
  app.addEventListener('change', e => { if (e.target.name === 'wait') { s.wait = +e.target.value; save(); } });

  $('defs').innerHTML = `<svg aria-hidden="true">${DEFS}</svg>`;
  render();
}
