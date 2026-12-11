// 共用：命名空間、小工具、種子亂數、假進度引擎
(function () {
  'use strict';
  const LS = (window.LS = { scenes: [] });

  // ---------- 語言 ----------
  // 順序：網址的lang=（只限這次開啟）→場景選單存的設定→瀏覽器語言。中文一律用繁體，其他語言用英文
  // 要在場景註冊前決定，場景的name、desc與假資料在載入時就取字串
  const saved = (() => { try { return JSON.parse(localStorage.getItem('loading-sim') || '{}').lang; } catch (e) { return ''; } })();
  const urlLang = (/[?&#]lang=([\w-]+)/.exec(location.search + location.hash) || [])[1];
  LS.lang = /^zh/i.test(urlLang || saved || navigator.language || '') ? 'zh' : 'en';
  document.documentElement.lang = LS.lang === 'zh' ? 'zh-Hant-TW' : 'en';
  // 畫面文字一律寫成LS.t(中文, 英文)；陣列與物件也可以
  LS.t = (zh, en) => (LS.lang === 'zh' ? zh : en);

  LS.scene = (def) => LS.scenes.push(def);

  // ---------- 小工具 ----------
  LS.h = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const injected = new Set();
  LS.css = (id, text) => {
    if (injected.has(id)) return;
    injected.add(id);
    const s = document.createElement('style');
    s.textContent = text;
    document.head.appendChild(s);
  };
  LS.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  LS.fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  LS.pad = (n, w = 2) => String(n).padStart(w, '0');
  LS.hms = (s) => {
    s = Math.max(0, Math.round(s));
    return LS.pad(Math.floor(s / 3600)) + ':' + LS.pad(Math.floor((s % 3600) / 60)) + ':' + LS.pad(s % 60);
  };
  LS.bar = (f, w, on = '#', off = '.') => {
    const n = Math.max(0, Math.min(w, Math.round(f * w)));
    return on.repeat(n) + off.repeat(w - n);
  };
  // 依進度在a到b之間取整數，給「已處理N筆」這類計數用
  LS.lerp = (a, b, f) => Math.round(a + (b - a) * f);
  // 剩餘時間的說法（英文同Windows複製對話框：About 5 minutes）
  LS.eta = (s) => {
    const zh = LS.lang === 'zh';
    if (!isFinite(s)) return zh ? '正在計算…' : 'Calculating...';
    if (s < 10) return zh ? '約剩幾秒' : 'A few seconds';
    if (s < 60) return zh ? `約剩${Math.ceil(s / 5) * 5}秒` : `About ${Math.ceil(s / 5) * 5} seconds`;
    if (s < 3600) {
      const m = Math.ceil(s / 60);
      return zh ? `約剩${m}分鐘` : `About ${m} minute${m > 1 ? 's' : ''}`;
    }
    const h = Math.floor(s / 3600);
    const m = Math.ceil((s % 3600) / 60);
    return zh ? `約剩${h}小時${m}分鐘` : `About ${h} hour${h > 1 ? 's' : ''} ${m} minute${m > 1 ? 's' : ''}`;
  };

  // ---------- 種子亂數（mulberry32） ----------
  LS.rng = (seed) => {
    let a = seed >>> 0;
    const r = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (lo, hi) => lo + r() * (hi - lo);
    r.int = (lo, hi) => Math.floor(lo + r() * (hi - lo + 1));
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    r.hex = (n) => {
      let s = '';
      while (s.length < n) s += Math.floor(r() * 16).toString(16);
      return s;
    };
    return r;
  };

  // ---------- 記錄畫面：只保留最後max行，避免長時間執行吃記憶體 ----------
  LS.term = (el, max = 500) => {
    // ref有給就插在ref前面（例如進度條上方插警告），沒給就加在最後
    const add = (html, cls, ref) => {
      const d = LS.h('div', cls, html === '' ? '&nbsp;' : html);
      el.insertBefore(d, ref || null);
      while (el.childElementCount > max) el.firstElementChild.remove();
      el.scrollTop = el.scrollHeight;
      return d;
    };
    return { add, clear: () => (el.textContent = '') };
  };

  // ---------- 假進度引擎 ----------
  // 速度倍率只套用在進度條的長度；記錄滾動等外觀節奏不受影響
  LS.MULT = { slow: 3, mid: 1, fast: 0.2, test: 0.02 };

  LS.engine = (opts = {}) => {
    const r = LS.rng(opts.seed ?? (Date.now() ^ (Math.random() * 1e9)));
    const mult = opts.mult ?? LS.MULT[opts.speed] ?? 1;
    let vt = 0; // 虛擬時鐘（毫秒），暫停時不走
    let last = performance.now();
    let paused = false;
    let timer = 0;
    let dead = false;
    let tasks = [];

    const at = (delay, fn) => tasks.push({ due: vt + Math.max(1, delay), fn });

    // 依到期順序執行；分頁被節流後回來時會一次補跑，上限避免卡住
    const runDue = () => {
      for (let n = 0; n < 4000; n++) {
        let best = -1;
        for (let i = 0; i < tasks.length; i++) {
          if (tasks[i].due <= vt && (best < 0 || tasks[i].due < tasks[best].due)) best = i;
        }
        if (best < 0) return;
        const t = tasks.splice(best, 1)[0];
        t.fn();
        if (dead) return;
      }
    };

    const tick = () => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (!paused) {
        vt += dt;
        runDue();
      }
    };

    const eng = {
      r,
      mult,
      thumb: !!opts.thumb,
      get now() {
        return vt;
      },
      after: (ms, fn) => at(ms, fn),
      // ms可給函式，每次重新取間隔；fn回傳false就停
      every(ms, fn) {
        const next = () => (typeof ms === 'function' ? ms() : ms);
        const loop = () => {
          if (fn() !== false) at(next(), loop);
        };
        at(next(), loop);
      },
      // 腳本式流程：yield數字＝等待毫秒
      run(gen) {
        const it = gen();
        const step = () => {
          const { value, done } = it.next();
          if (!done) at(typeof value === 'number' ? value : 16, step);
        };
        at(1, step);
      },
      track: (sec, o) => makeTrack(eng, sec, o),
      start() {
        last = performance.now();
        timer = setInterval(tick, 50);
      },
      warm(ms) {
        for (let t = 0; t < ms; t += 50) {
          vt += 50;
          runDue();
          if (dead) return;
        }
      },
      pause(v = !paused) {
        paused = v;
        last = performance.now();
        return paused;
      },
      get paused() {
        return paused;
      },
      destroy() {
        dead = true;
        clearInterval(timer);
        tasks = [];
      },
    };
    return eng;
  };

  // 一段進度：快慢不均、隨機停頓、尾端卡在99%，時間到才100%
  // sec：中速下的秒數（數字或[最短, 最長]）
  function makeTrack(eng, sec, o = {}) {
    const r = eng.r;
    const base = Array.isArray(sec) ? r.range(sec[0], sec[1]) : sec;
    const T = Math.max(1.5, base * eng.mult) * 1000;
    const stallK = Math.min(1.5, Math.max(0.15, eng.mult));
    const useTail = o.tail !== false;
    const tail = useTail ? T * r.range(0.04, 0.1) : 0;

    const stalls = [];
    if (o.stall !== false) {
      const cnt = r.int(2, 5);
      for (let i = 0; i < cnt; i++) stalls.push(r.range(2, 40) * 1000 * stallK);
    }
    let stallSum = stalls.reduce((a, b) => a + b, 0);
    if (stallSum > T * 0.35) {
      const k = (T * 0.35) / stallSum;
      stalls.forEach((s, i) => (stalls[i] = s * k));
      stallSum = T * 0.35;
    }

    const moveT = T - tail - stallSum;
    const n = r.int(6, 14);
    const dv = [];
    const dt = [];
    for (let i = 0; i < n; i++) {
      dv.push(Math.pow(r(), 1.6) + 0.05);
      dt.push(r.range(0.3, 2));
    }
    const sv = dv.reduce((a, b) => a + b, 0);
    const st = dt.reduce((a, b) => a + b, 0);
    const vEnd = useTail ? r.range(0.97, 0.995) : 1;
    const stallAt = new Map();
    stalls.forEach((s) => {
      const i = r.int(0, n - 2);
      stallAt.set(i, (stallAt.get(i) || 0) + s);
    });

    const knots = [[0, 0]];
    let t = 0;
    let v = 0;
    for (let i = 0; i < n; i++) {
      t += (dt[i] / st) * moveT;
      v += (dv[i] / sv) * vEnd;
      knots.push([t, Math.min(v, vEnd)]);
      if (stallAt.has(i)) {
        t += stallAt.get(i);
        knots.push([t, Math.min(v, vEnd)]);
      }
    }
    knots.push([T, 1]);

    const t0 = eng.now;
    const val = () => {
      const e = eng.now - t0;
      if (e >= T) return 1;
      for (let i = 1; i < knots.length; i++) {
        const [t1, v1] = knots[i];
        if (e <= t1) {
          const [ta, va] = knots[i - 1];
          return t1 === ta ? v1 : va + ((v1 - va) * (e - ta)) / (t1 - ta);
        }
      }
      return 1;
    };

    return {
      total: T / 1000,
      get v() {
        return val();
      },
      get done() {
        return eng.now - t0 >= T;
      },
      get elapsed() {
        return (eng.now - t0) / 1000;
      },
      // 估計剩餘秒數：用平均速度推算，停頓時會變長，跟真的一樣不準
      get eta() {
        const p = val();
        const e = (eng.now - t0) / 1000;
        return p > 0.01 ? (e * (1 - p)) / p : NaN;
      },
    };
  }
})();

// 終端機場景共用：提示字元與逐字打指令
(function () {
  'use strict';
  LS.shell = (el, max = 600) => {
    el.classList.add('sh');
    el.innerHTML = '<div class="sh-log"></div>';
    return LS.term(el.firstChild, max);
  };
  // 在node後面逐字打出text，最後游標消失（等同按Enter）
  LS.typeCmd = function* (node, prefix, text, r) {
    node.innerHTML = prefix + '<span class="cur"></span>';
    yield r.range(600, 1800);
    for (let i = 1; i <= text.length; i++) {
      node.innerHTML = prefix + LS.esc(text.slice(0, i)) + '<span class="cur"></span>';
      yield r.chance(0.08) ? r.range(200, 500) : r.range(35, 130);
    }
    yield r.range(200, 600);
    node.innerHTML = prefix + LS.esc(text);
  };
})();

// 假桌面：桌布＋工作列（時鐘是真的時間），檔案複製與安裝精靈共用
(function () {
  'use strict';
  LS.desktop = (el, eng) => {
    LS.css('desktop', `
      .dk { background: radial-gradient(1100px 700px at 75% 115%, #2f62a8 0%, transparent 60%), radial-gradient(900px 600px at 15% -10%, #26406b 0%, transparent 60%), linear-gradient(160deg, #0f1f36, #12294a); font: 13px/1.5 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; color: #1b1b1b; }
      .dk-icons { position: absolute; left: 14px; top: 12px; display: grid; gap: 18px; }
      .dk-icons div { width: 76px; text-align: center; color: #fff; font-size: 12px; text-shadow: 0 1px 2px rgba(0,0,0,0.6); }
      .dk-icons i { display: block; width: 40px; height: 34px; margin: 0 auto 4px; border-radius: 4px; background: linear-gradient(#ffd66b, #f0b429); }
      .dk-icons div:first-child i { background: linear-gradient(#cfe3ff, #8fb6ea); }
      .dk-bar { position: absolute; left: 0; right: 0; bottom: 0; height: 48px; background: rgba(28, 32, 40, 0.86); -webkit-backdrop-filter: blur(24px); backdrop-filter: blur(24px); border-top: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center; gap: 6px; }
      .dk-bar > i { width: 40px; height: 40px; border-radius: 6px; display: grid; place-items: center; }
      .dk-bar > i::after { content: ''; width: 22px; height: 22px; border-radius: 5px; background: var(--c); }
      .dk-bar > i.on { background: rgba(255,255,255,0.08); position: relative; }
      .dk-bar > i.on::before { content: ''; position: absolute; bottom: 2px; width: 16px; height: 3px; border-radius: 2px; background: #7fb6ff; }
      .dk-tray { position: absolute; right: 12px; top: 0; bottom: 0; display: flex; align-items: center; gap: 14px; color: #fff; font-size: 12px; }
      .dk-tray .clk { text-align: right; line-height: 1.35; }
      .dk-win { position: absolute; inset: 0 0 48px; display: grid; place-items: center; }
    `);
    el.classList.add('dk');
    el.innerHTML = `<div class="dk-icons">${LS.t(['本機', '專案資料', '共用文件'], ['This PC', 'Projects', 'Shared Docs']).map((n) => `<div><i></i>${n}</div>`).join('')}</div>
      <div class="dk-win"></div>
      <div class="dk-bar">${['#9ec5ff', '#ffd66b', '#3aa0ff', '#2fb36b', '#e9744a', '#8a7dff', '#5ac8fa'].map((c, i) => `<i style="--c:${c}"${i === 2 ? ' class="on"' : ''}></i>`).join('')}
        <div class="dk-tray"><span>${LS.t('中', 'ENG')}</span><span>⌁</span><div class="clk"></div></div></div>`;
    const clk = el.querySelector('.clk');
    const tick = () => {
      const d = new Date();
      const h = d.getHours();
      clk.innerHTML = LS.t(
        `${h < 12 ? '上午' : '下午'}${LS.pad(h % 12 || 12)}:${LS.pad(d.getMinutes())}<br>${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`,
        `${h % 12 || 12}:${LS.pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}<br>${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`
      );
    };
    tick();
    eng.every(10000, tick);
    return el.querySelector('.dk-win');
  };
})();
