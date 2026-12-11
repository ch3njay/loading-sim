// 啟動頁、路由（#場景代號）、快捷鍵、全螢幕、游標隱藏、自動輪播
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const launcher = $('#launcher');
  const stage = $('#stage');
  const help = $('#help');
  const KEY = 'loading-sim';
  const t = LS.t;
  const CATS = [['os', t('作業系統', 'Operating system')], ['dev', t('開發工具', 'Developer tools')], ['ent', t('企業系統與網頁', 'Business systems & web')], ['app', t('一般程式', 'Desktop apps')]];
  const LANGS = [['zh', '繁體中文'], ['en', 'English']];
  const HOME_TITLE = t('讀取中', 'Loading');
  help.innerHTML = t(
    `<kbd>F</kbd>全螢幕<br>
    <kbd>Esc</kbd>退出全螢幕（kiosk模式下回場景選單）<br>
    <kbd>Q</kbd>回場景選單<br>
    <kbd>N</kbd>下一個　<kbd>P</kbd>上一個<br>
    <kbd>R</kbd>隨機場景<br>
    <kbd>Space</kbd>暫停或繼續<br>
    <kbd>B</kbd>老闆鍵<br>
    <kbd>Alt+F4</kbd>關閉kiosk視窗`,
    `<kbd>F</kbd> Full screen<br>
    <kbd>Esc</kbd> Exit full screen (back to the menu in kiosk mode)<br>
    <kbd>Q</kbd> Back to the scene menu<br>
    <kbd>N</kbd> Next　<kbd>P</kbd> Previous<br>
    <kbd>R</kbd> Random scene<br>
    <kbd>Space</kbd> Pause or resume<br>
    <kbd>B</kbd> Boss key<br>
    <kbd>Alt+F4</kbd> Close the kiosk window`
  );

  const S = Object.assign({ speed: 'mid', rotate: 0, boss: 'winupdate', fsOnStart: true }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));
  const byId = (id) => LS.scenes.find((s) => s.id === id);

  let eng = null;
  let thumbs = [];
  let rotTimer = 0;

  // ---------- 全螢幕 ----------
  let fsExitAt = 0;
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) fsExitAt = performance.now();
  });
  const enterFs = () => document.fullscreenElement || document.documentElement.requestFullscreen().catch(() => {});
  const toggleFs = () => (document.fullscreenElement ? document.exitFullscreen() : enterFs());

  // ---------- 路由 ----------
  const parse = () => {
    const [id, ...rest] = decodeURIComponent(location.hash.slice(1)).split('&');
    return { id, q: Object.fromEntries(rest.map((kv) => kv.split('='))) };
  };
  const go = (id) => {
    if (location.hash.slice(1) === id) route();
    else location.hash = id;
  };
  const home = () => {
    if (location.hash) history.pushState(null, '', location.pathname + location.search);
    route();
  };

  function stopAll() {
    if (eng) eng.destroy();
    eng = null;
    thumbs.forEach((t) => t.destroy());
    thumbs = [];
    clearTimeout(rotTimer);
    stage.textContent = '';
  }

  function route() {
    const { id, q } = parse();
    // 網址改了語言：重新載入，讓場景用新語言註冊
    if (q.lang && (/^zh/i.test(q.lang) ? 'zh' : 'en') !== LS.lang) return location.reload();
    const sc = byId(id);
    stopAll();
    if (!sc && q.speed in LS.MULT) S.speed = q.speed;
    if (!sc) return showLauncher();
    launcher.hidden = true;
    launcher.querySelectorAll('.lx-tv').forEach((tv) => (tv.textContent = ''));
    stage.hidden = false;
    document.body.classList.add('playing');
    const root = LS.h('div', 'scene');
    stage.appendChild(root);
    eng = LS.engine({ speed: q.speed || S.speed });
    sc.mount(root, eng);
    eng.start();
    document.title = sc.title;
    if (S.rotate > 0) {
      rotTimer = setTimeout(() => {
        const others = LS.scenes.filter((s) => s.id !== sc.id);
        go(others[Math.floor(Math.random() * others.length)].id);
      }, S.rotate * 60000);
    }
  }

  // ---------- 啟動頁 ----------
  function buildLauncher() {
    const opt = (v, t, cur) => `<option value="${v}"${String(cur) === String(v) ? ' selected' : ''}>${t}</option>`;
    const cards = (cat) =>
      LS.scenes
        .filter((s) => s.cat === cat)
        .map(
          (s) => `<button class="lx-card glass" data-id="${s.id}">
            <div class="lx-thumb" aria-hidden="true"><div class="lx-tv"></div></div>
            <div class="lx-meta"><b>${s.name}</b><code>#${s.id}</code></div>
            <p>${s.desc}</p></button>`
        )
        .join('');
    launcher.innerHTML = `<div class="lx-bg"><i></i><i></i><i></i></div>
      <div class="lx-wrap">
        <header class="lx-head">
          <div><h1>${t('選一個讀取畫面', 'Pick a loading screen')}</h1><p>${t('點卡片就開始。按Q或Esc回到這裡，按?看全部快捷鍵。', 'Click a card to start. Press Q or Esc to come back here, ? for all shortcuts.')}</p></div>
          <div class="lx-ctl glass">
            <label>${t('速度', 'Speed')}<span class="lx-seg" data-k="speed">
              <button data-v="slow">${t('慢', 'Slow')}</button><button data-v="mid">${t('中', 'Medium')}</button><button data-v="fast">${t('快', 'Fast')}</button></span></label>
            <label>${t('自動輪播', 'Auto rotate')}<select data-k="rotate">${[0, 10, 20, 30, 60].map((m) => opt(m, m ? t(`每${m}分鐘`, `Every ${m} min`) : t('不輪播', 'Off'), S.rotate)).join('')}</select></label>
            <label>${t('老闆鍵B', 'Boss key (B)')}<select data-k="boss">${LS.scenes.map((s) => opt(s.id, s.name, S.boss)).join('')}</select></label>
            <label><input type="checkbox" data-k="fsOnStart"${S.fsOnStart ? ' checked' : ''}>${t('開始時全螢幕', 'Full screen on start')}</label>
            <label>${t('語言', 'Language')}<select data-k="lang">${LANGS.map(([v, n]) => opt(v, n, LS.lang)).join('')}</select></label>
          </div>
        </header>
        ${CATS.map(([c, n]) => `<section class="lx-sec"><h2>${n}<small>${t(`${LS.scenes.filter((s) => s.cat === c).length}個`, LS.scenes.filter((s) => s.cat === c).length)}</small></h2><div class="lx-grid">${cards(c)}</div></section>`).join('')}
        <div class="lx-keys">${t(
          `<kbd>F</kbd>全螢幕 <kbd>Esc</kbd>退出全螢幕 <kbd>Q</kbd>回場景選單 <kbd>N</kbd><kbd>P</kbd>下一個／上一個
          <kbd>R</kbd>隨機 <kbd>Space</kbd>暫停 <kbd>B</kbd>老闆鍵 <kbd>?</kbd>快捷鍵說明
          <br>Edge全螢幕捷徑：<code>start.bat 場景代號</code>，例如<code>start.bat winupdate</code>，按Alt+F4關閉。`,
          `<kbd>F</kbd> full screen <kbd>Esc</kbd> exit full screen <kbd>Q</kbd> scene menu <kbd>N</kbd><kbd>P</kbd> next / previous
          <kbd>R</kbd> random <kbd>Space</kbd> pause <kbd>B</kbd> boss key <kbd>?</kbd> shortcuts
          <br>Edge full-screen launcher: <code>start.bat scene-id</code>, e.g. <code>start.bat winupdate</code>. Alt+F4 closes it.`
        )}</div>
      </div>`;

    const seg = launcher.querySelector('.lx-seg');
    const paintSeg = () => seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === S.speed));
    paintSeg();
    seg.addEventListener('click', (e) => {
      if (!e.target.dataset.v) return;
      S.speed = e.target.dataset.v;
      save();
      paintSeg();
    });
    launcher.querySelectorAll('select').forEach((el) =>
      el.addEventListener('change', () => {
        S[el.dataset.k] = el.dataset.k === 'rotate' ? Number(el.value) : el.value;
        save();
        // 換語言：拿掉網址裡的lang=（不然會蓋過剛存的設定）再重新載入
        if (el.dataset.k === 'lang') location.href = location.pathname;
      })
    );
    launcher.querySelector('input[data-k=fsOnStart]').addEventListener('change', (e) => {
      S.fsOnStart = e.target.checked;
      save();
    });
    launcher.addEventListener('click', (e) => {
      const card = e.target.closest('.lx-card');
      if (!card) return;
      if (S.fsOnStart) enterFs();
      go(card.dataset.id);
    });
  }

  const fitThumbs = () => {
    const t = launcher.querySelector('.lx-thumb');
    if (t) launcher.style.setProperty('--s', t.clientWidth / 1600);
  };

  function showLauncher() {
    document.body.classList.remove('playing', 'idle');
    document.title = HOME_TITLE;
    stage.hidden = true;
    launcher.hidden = false;
    launcher.querySelectorAll('.lx-seg button').forEach((b) => b.classList.toggle('on', b.dataset.v === S.speed));
    fitThumbs();
    // 縮圖是真的場景，以極快速度先跑一段，讓畫面有內容
    launcher.querySelectorAll('.lx-card').forEach((card) => {
      const tv = card.querySelector('.lx-tv');
      const root = LS.h('div', 'scene');
      tv.appendChild(root);
      const e = LS.engine({ mult: 0.05, thumb: true });
      byId(card.dataset.id).mount(root, e);
      e.warm(20000);
      e.start();
      thumbs.push(e);
    });
  }

  // ---------- 快捷鍵 ----------
  let helpTimer = 0;
  const showHelp = () => {
    help.hidden = false;
    clearTimeout(helpTimer);
    helpTimer = setTimeout(() => (help.hidden = true), 3000);
  };
  const step = (d) => {
    const i = LS.scenes.findIndex((s) => s.id === parse().id);
    go(LS.scenes[(i + d + LS.scenes.length) % LS.scenes.length].id);
  };

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('select, input')) return;
    const playing = !stage.hidden;
    // 依實體按鍵判斷：注音等輸入法開著時e.key會變成Process，e.code不受影響
    const CODES = { KeyF: 'f', KeyQ: 'q', KeyN: 'n', KeyP: 'p', KeyR: 'r', KeyB: 'b', Space: ' ', Slash: '?' };
    const k = CODES[e.code] || (e.key.length === 1 ? e.key.toLowerCase() : e.key);
    switch (k) {
      case 'f':
        toggleFs();
        break;
      case 'Escape':
        // Esc剛結束全螢幕就不再回啟動頁；kiosk模式沒有全螢幕API，Esc直接回啟動頁
        if (playing && !document.fullscreenElement && performance.now() - fsExitAt > 400) home();
        break;
      case 'q':
        if (playing) home();
        break;
      case 'n':
      case 'ArrowRight':
        if (playing) step(1);
        break;
      case 'p':
      case 'ArrowLeft':
        if (playing) step(-1);
        break;
      case 'r':
        go(LS.scenes[Math.floor(Math.random() * LS.scenes.length)].id);
        break;
      case ' ':
        if (playing && eng) eng.pause();
        break;
      case 'b':
        enterFs();
        go(S.boss);
        break;
      case '?':
      case '/':
        showHelp();
        break;
      default:
        return;
    }
    e.preventDefault();
  });

  // 滑鼠2秒不動就隱藏游標
  let idleTimer = 0;
  addEventListener('mousemove', () => {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => document.body.classList.add('idle'), 2000);
  });

  addEventListener('resize', fitThumbs);
  addEventListener('hashchange', route);

  buildLauncher();
  route();
})();
