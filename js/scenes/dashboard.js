// 後台骨架載入：暖白底、浮動頂列、KPI卡，純CSS骨架載入
LS.scene({
  id: 'dashboard',
  name: LS.t('後台骨架載入', 'Admin dashboard'),
  cat: 'ent',
  title: LS.t('營運管理平台', 'Operations Hub'),
  desc: LS.t('後台頁面骨架閃爍、頂部細進度條，區塊陸續載入後又重新整理，偶爾跳出重試提示', 'Shimmering skeletons under a thin top progress bar; panels load, refresh, and sometimes retry'),
  mount(el, eng) {
    LS.css('dashboard', `
      .db { --page: #f3f3ef; --card: #fff; --soft: #f5f5f1; --line: #e8e8e2; --ink: #0f0f0e; --ink2: #3a3a37; --muted: #8a8a83; --blue: #3567e8; --green: #17955a; --greenbg: #e2f5e9; --red: #dc4349; --redbg: #fdeaea;
        --ease: cubic-bezier(0.22, 1, 0.36, 1); --shadow: 0 1px 0 rgba(15,15,14,0.02), 0 12px 32px -22px rgba(15,15,14,0.2);
        background: var(--page); color: var(--ink); font: 14px/1.5 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; overflow: hidden; }
      .db-bar { position: absolute; left: 0; top: 0; height: 3px; width: 0; background: var(--blue); box-shadow: 0 0 8px rgba(53,103,232,0.6); transition: width 0.4s var(--ease), opacity 0.4s; z-index: 5; }
      .db-shell { width: calc(100% - 48px); max-width: 1500px; margin: 0 auto; padding: 14px 0; display: flex; flex-direction: column; gap: 18px; height: 100%; }
      .db-island { border: 1px solid var(--line); border-radius: 24px; background: rgba(255,255,255,0.9); box-shadow: 0 18px 40px -30px rgba(15,15,14,0.4); flex: none; }
      .db-top { display: flex; align-items: center; gap: 12px; height: 62px; padding: 0 14px; }
      .db-mark { width: 34px; height: 34px; border-radius: 10px; background: var(--ink); display: grid; place-items: center; }
      .db-brand b { font-size: 16px; font-weight: 600; }
      .db-ws { padding: 5px 12px; border: 1px solid var(--line); border-radius: 999px; color: var(--ink2); font-size: 13px; }
      .db-search { flex: 1; max-width: 420px; margin: 0 auto; padding: 9px 16px; border-radius: 999px; background: var(--soft); color: var(--muted); font-size: 13px; }
      .db-live { display: flex; align-items: center; gap: 7px; padding: 6px 12px; border: 1px solid var(--line); border-radius: 999px; font-size: 12px; color: var(--ink2); }
      .db-live i { width: 7px; height: 7px; border-radius: 50%; background: #e3a008; animation: db-pulse 1.2s ease-in-out infinite; }
      .db-ok .db-live i { background: var(--green); animation: none; }
      @keyframes db-pulse { 50% { opacity: 0.25; } }
      .db-av { width: 36px; height: 36px; border-radius: 50%; background: #dfe5ee; display: grid; place-items: center; font-size: 13px; font-weight: 600; color: #46566e; }
      .db-nav { display: flex; gap: 4px; height: 50px; align-items: center; padding: 0 10px; border-top: 1px solid var(--line); }
      .db-nav span { padding: 7px 14px; border-radius: 999px; color: var(--muted); font-size: 13.5px; transition: background 0.3s, color 0.3s; }
      .db-nav span.on { background: var(--ink); color: #fff; }
      .db-head { display: flex; align-items: flex-end; justify-content: space-between; flex: none; }
      .db-date { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 12.5px; }
      .db-date i { width: 7px; height: 7px; border-radius: 50%; background: var(--blue); animation: db-pulse 1.2s infinite; }
      .db-h1 { margin: 6px 0 2px; font-size: 34px; font-weight: 600; }
      .db-sub { color: var(--muted); font-size: 13.5px; }
      .db-seg { display: flex; gap: 2px; padding: 3px; border: 1px solid var(--line); border-radius: 999px; background: #fff; }
      .db-seg span { padding: 5px 12px; border-radius: 999px; font-size: 12.5px; color: var(--muted); }
      .db-seg span.on { background: var(--ink); color: #fff; }
      .db-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; flex: none; }
      .db-card { position: relative; border: 1px solid var(--line); border-radius: 22px; background: var(--card); box-shadow: var(--shadow); padding: 18px; overflow: hidden; }
      .db-k-l { font-size: 13.5px; font-weight: 500; color: var(--ink2); }
      .db-k-v { margin: 14px 0 8px; font-size: 32px; font-weight: 600; line-height: 1; }
      .db-k-n { font-size: 12.5px; color: var(--muted); }
      .db-chip { display: inline-block; margin-left: 8px; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; }
      .db-up { background: var(--greenbg); color: var(--green); }
      .db-dn { background: var(--redbg); color: var(--red); }
      .db-main { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; flex: 1; min-height: 280px; }
      .db-ct { margin: 0 0 4px; font-size: 15px; font-weight: 600; }
      .db-chart svg { position: absolute; left: 18px; right: 18px; bottom: 18px; width: calc(100% - 36px); height: calc(100% - 90px); }
      .db-chart path.ln { fill: none; stroke: var(--ink); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-dasharray: 3000; stroke-dashoffset: 3000; transition: stroke-dashoffset 2.4s var(--ease); }
      .db-chart path.ar { fill: rgba(53,103,232,0.10); opacity: 0; transition: opacity 1.2s 0.8s; }
      .db-ready.db-chart path.ln { stroke-dashoffset: 0; }
      .db-ready.db-chart path.ar { opacity: 1; }
      .db-side { background: #121212; color: #f2f2f2; border-color: #121212; }
      .db-side .db-k-n { color: #9a9a92; }
      .db-row { display: flex; align-items: center; gap: 10px; margin-top: 12px; font-size: 13px; }
      .db-row span:first-child { width: 72px; color: #bdbdb5; }
      .db-row em { flex: 1; height: 6px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; }
      .db-row em i { display: block; height: 100%; background: #c9d4e8; border-radius: 999px; }
      .db-row b { width: 46px; text-align: right; font-weight: 600; }
      .db-tbl { flex: none; }
      .db-tbl table { width: 100%; border-collapse: collapse; font-size: 13px; }
      .db-tbl th { text-align: left; font-weight: 500; color: var(--muted); padding: 6px 8px; border-bottom: 1px solid var(--line); }
      .db-tbl td { padding: 9px 8px; border-bottom: 1px solid var(--line); }
      .db-tag { padding: 2px 8px; border-radius: 999px; font-size: 12px; background: var(--soft); color: var(--ink2); }
      /* 骨架與內容切換 */
      .db-c { opacity: 0; transition: opacity 0.5s var(--ease); }
      .db-ready .db-c { opacity: 1; }
      .db-sk { position: absolute; inset: 18px; display: flex; flex-direction: column; gap: 12px; transition: opacity 0.3s; }
      .db-ready .db-sk { opacity: 0; pointer-events: none; }
      .db-sk i { display: block; height: 14px; border-radius: 8px; background: linear-gradient(90deg, #ececE6 25%, #f7f7f3 37%, #ececE6 63%); background-size: 400% 100%; animation: db-sk 1.4s ease infinite; }
      .db-side .db-sk i { background: linear-gradient(90deg, #262626 25%, #323232 37%, #262626 63%); background-size: 400% 100%; }
      @keyframes db-sk { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
      .db-spin { position: absolute; inset: 0; display: none; place-items: center; align-content: center; gap: 12px; background: rgba(255,255,255,0.7); color: var(--muted); font-size: 13px; }
      .db-busy .db-spin { display: grid; }
      .db-spin i { width: 26px; height: 26px; border: 3px solid #dcdcd5; border-top-color: var(--ink); border-radius: 50%; animation: db-rot 0.8s linear infinite; }
      .db-side .db-spin { background: rgba(18,18,18,0.75); }
      @keyframes db-rot { to { transform: rotate(360deg); } }
      .db-toast { position: absolute; right: 28px; bottom: 28px; padding: 12px 18px; border-radius: 14px; background: var(--ink); color: #fff; font-size: 13.5px; box-shadow: 0 30px 70px -24px rgba(15,15,14,0.5); transform: translateY(20px); opacity: 0; transition: transform 0.45s var(--ease), opacity 0.3s; }
      .db-toast.on { transform: none; opacity: 1; }
    `);
    const r = eng.r;
    const F = LS.fake;
    const TABS = LS.t(['總覽', '工單', '庫存', '品質', '出貨', '報表', '設定'], ['Overview', 'Work Orders', 'Inventory', 'Quality', 'Shipping', 'Reports', 'Settings']);
    const sk = (n, wide) => `<div class="db-sk">${Array.from({ length: n }, (_, i) => `<i style="width:${i === 0 ? 40 : wide ? r.int(55, 100) : r.int(40, 90)}%;${i === 1 ? 'height:30px' : ''}"></i>`).join('')}</div>`;
    const spin = (t) => `<div class="db-spin"><i></i><span>${t}</span></div>`;

    el.classList.add('db');
    el.innerHTML = `<div class="db-bar"></div>
      <div class="db-shell">
        <div class="db-island">
          <div class="db-top">
            <div class="db-mark"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 14V4l6 5 6-5v10" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg></div>
            <div class="db-brand"><b>${LS.t('營運管理平台', 'Operations Hub')}</b></div><span class="db-ws">${r.pick(F.dept)}</span>
            <div class="db-search">${LS.t('搜尋工單、料號、批號…', 'Search work orders, part numbers, lots...')}</div>
            <div class="db-live"><i></i><span>${LS.t('同步中', 'Syncing')}</span></div>
            <div class="db-av">${r.pick(LS.t(['陳', '林', '張', '王', '李'], ['JC', 'KL', 'MW', 'AL', 'SC']))}</div>
          </div>
          <div class="db-nav">${TABS.map((t) => `<span>${t}</span>`).join('')}</div>
        </div>
        <div class="db-head"><div><div class="db-date"><i></i><span class="db-dtxt"></span></div><div class="db-h1"></div><div class="db-sub">${LS.t('過去30天的生產與出貨概況', 'Production and shipping overview for the last 30 days')}</div></div>
          <div class="db-seg"><span>${LS.t('7天', '7D')}</span><span class="on">${LS.t('30天', '30D')}</span><span>${LS.t('90天', '90D')}</span><span>${LS.t('12個月', '12M')}</span></div></div>
        <div class="db-kpis">${[0, 1, 2, 3].map(() => `<div class="db-card db-kpi">${sk(3)}<div class="db-c"></div></div>`).join('')}</div>
        <div class="db-main">
          <div class="db-card db-chart">${sk(6, true)}<div class="db-c"><div class="db-ct">${LS.t('每日產出', 'Daily Output')}</div><div class="db-k-n">${LS.t('與前30天比較', 'vs. previous 30 days')}</div></div><svg preserveAspectRatio="none" viewBox="0 0 1000 300"><path class="ar"/><path class="ln"/></svg>${spin(LS.t('正在載入圖表資料…', 'Loading chart data...'))}</div>
          <div class="db-card db-side">${sk(6, true)}<div class="db-c"></div>${spin(LS.t('重新連線中…', 'Reconnecting...'))}</div>
        </div>
        <div class="db-card db-tbl">${sk(5, true)}<div class="db-c"><table><thead><tr><th>${LS.t('工單號', 'Work Order')}</th><th>${LS.t('料號', 'Part No.')}</th><th>${LS.t('站別', 'Station')}</th><th>${LS.t('數量', 'Qty')}</th><th>${LS.t('預計完工', 'Due Date')}</th><th>${LS.t('狀態', 'Status')}</th></tr></thead><tbody></tbody></table></div></div>
      </div>
      <div class="db-toast"></div>`;

    const $ = (s) => el.querySelector(s);
    const bar = $('.db-bar');
    const nav = el.querySelectorAll('.db-nav span');
    const kpis = el.querySelectorAll('.db-kpi');
    const chart = $('.db-chart');
    const side = $('.db-side');
    const tbl = $('.db-tbl');
    const toast = $('.db-toast');
    const cards = [...kpis, chart, side, tbl];

    const live = $('.db-live span');
    const dtxt = $('.db-dtxt');
    const today = new Date().toLocaleDateString(LS.t('zh-TW', 'en-US'), { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
    const h = new Date().getHours();
    $('.db-h1').textContent = h < 11 ? LS.t('早安', 'Good morning') : h < 18 ? LS.t('午安', 'Good afternoon') : LS.t('晚安', 'Good evening');

    function fill() {
      const K = [
        [LS.t('本月產出', 'Output This Month'), `${LS.fmt(r.int(900000, 1600000))}`, 'pcs'],
        [LS.t('綜合良率', 'Overall Yield'), `${r.range(93, 98.5).toFixed(1)}%`, ''],
        [LS.t('在製批數', 'WIP Lots'), LS.fmt(r.int(1200, 3600)), LS.t('批', 'lots')],
        [LS.t('準時交貨率', 'On-Time Delivery'), `${r.range(86, 97).toFixed(1)}%`, ''],
      ];
      kpis.forEach((k, i) => {
        const up = r.chance(0.7);
        k.querySelector('.db-c').innerHTML = `<div class="db-k-l">${K[i][0]}</div><div class="db-k-v">${K[i][1]}<span class="db-chip ${up ? 'db-up' : 'db-dn'}">${up ? '↑' : '↓'}${r.range(0.3, 9).toFixed(1)}%</span></div><div class="db-k-n">${LS.t('與前30天比較', 'vs. previous 30 days')}${K[i][2] ? LS.t('，單位' + K[i][2], ` (${K[i][2]})`) : ''}</div>`;
      });
      let y = 160;
      const pts = Array.from({ length: 31 }, (_, i) => {
        y = Math.max(40, Math.min(260, y + r.range(-38, 38)));
        return [(i / 30) * 1000, y];
      });
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(0)},${p[1].toFixed(0)}`).join(' ');
      chart.querySelector('.ln').setAttribute('d', d);
      chart.querySelector('.ar').setAttribute('d', `${d} L1000,300 L0,300 Z`);
      side.querySelector('.db-c').innerHTML = `<div class="db-ct">${LS.t('即時稼動', 'Live Utilization')}</div><div class="db-k-v">${r.int(180, 260)}<span style="font-size:14px;font-weight:400;color:#9a9a92;margin-left:8px">${LS.t('台設備運轉中', 'machines running')}</span></div>` +
        LS.t(['一廠', '二廠', '三廠', '四廠', '五廠', '六廠'], ['Plant 1', 'Plant 2', 'Plant 3', 'Plant 4', 'Plant 5', 'Plant 6']).map((n) => {
          const v = r.int(55, 98);
          return `<div class="db-row"><span>${n}</span><em><i style="width:${v}%"></i></em><b>${v}%</b></div>`;
        }).join('');
      tbl.querySelector('tbody').innerHTML = Array.from({ length: 4 }, () => {
        const st = r.pick([[LS.t('生產中', 'In Production'), ''], [LS.t('待料', 'Awaiting Material'), 'db-dn'], [LS.t('已完工', 'Completed'), 'db-up'], [LS.t('品檢中', 'In QC'), '']]);
        return `<tr><td>WO${2611}${r.int(10000, 99999)}</td><td>${r.pick(['PCB', 'SUB', 'FCB'])}-${r.int(1000, 9999)}-${r.hex(2).toUpperCase()}</td><td>${r.pick(LS.t(['壓合', '鑽孔', '電鍍', '防焊', '成型', '測試'], ['Lamination', 'Drilling', 'Plating', 'Solder Mask', 'Routing', 'Testing']))}</td><td>${LS.fmt(r.int(500, 40000))}</td><td>12/${LS.pad(r.int(9, 30))}</td><td><span class="db-tag ${st[1]}">${st[0]}</span></td></tr>`;
      }).join('');
    }

    function* say(t) {
      toast.textContent = t;
      toast.classList.add('on');
      yield r.range(3500, 6000);
      toast.classList.remove('on');
    }

    eng.run(function* () {
      for (let round = 0; ; round++) {
        nav.forEach((n, i) => n.classList.toggle('on', i === round % 3));
        el.classList.remove('db-ok');
        live.textContent = LS.t('同步中', 'Syncing');
        dtxt.textContent = LS.t(`${today}，資料同步中`, `${today} · Syncing data...`);
        cards.forEach((c) => c.classList.remove('db-ready', 'db-busy'));
        bar.style.opacity = 1;
        bar.style.width = '0';
        fill();
        // 骨架期間進度條慢慢爬，卡片依序出現；圖表與即時區塊會卡住轉圈
        const p = eng.track([300, 720]);
        const order = [0, 1, 2, 3, 5, 4, 6].map((i) => cards[i]);
        const at = order.map((_, i) => 0.15 + i * 0.11 + r.range(-0.04, 0.04));
        let retry = 0;
        while (!p.done) {
          bar.style.width = `${8 + p.v * 88}%`;
          order.forEach((c, i) => {
            if (p.v >= at[i] && !c.classList.contains('db-ready')) {
              c.classList.add('db-ready');
              if ((c === chart || c === side) && r.chance(0.7)) c.classList.add('db-busy');
            }
          });
          if (r.chance(0.006) && retry < 5) {
            retry++;
            yield* say(LS.t(`連線逾時，正在重試（${retry}/5）`, `Connection timed out. Retrying (${retry}/5)...`));
          }
          yield 400;
        }
        bar.style.width = '100%';
        cards.forEach((c) => c.classList.add('db-ready'));
        cards.forEach((c) => c.classList.remove('db-busy'));
        el.classList.add('db-ok');
        live.textContent = LS.t('已連線', 'Connected');
        dtxt.textContent = LS.t(`${today}，${new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}更新`, `${today} · Last updated ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`);
        yield 500;
        bar.style.opacity = 0;
        yield r.range(20, 60) * 1000;
        yield* say(LS.t('偵測到新資料，正在重新整理頁面', 'New data available. Refreshing page...'));
      }
    });
  },
});
