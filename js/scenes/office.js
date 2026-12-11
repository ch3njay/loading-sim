LS.scene({
  id: 'office',
  name: LS.t('Office式啟動', 'Office-style startup'),
  cat: 'app',
  title: 'Excel',
  desc: LS.t('試算表軟體啟動畫面，接著從共用網站下載大檔、計算公式、重新整理資料連線', 'Spreadsheet splash, then a big download from a shared site, formulas, data refresh'),
  mount(el, eng) {
    LS.css('office', `
      .of { background: #fff; font: 13px/1.5 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; color: #242424; }
      .of-splash { position: absolute; inset: 0; display: grid; place-items: center; background: #1b2b3f; }
      .of-sp { width: 560px; height: 330px; background: #107c41; color: #fff; position: relative; box-shadow: 0 20px 60px rgba(0,0,0,0.5); }
      .of-sp b { position: absolute; left: 40px; top: 110px; font-size: 54px; font-weight: 300; }
      .of-sp span { position: absolute; left: 42px; bottom: 34px; font-size: 14px; opacity: 0.9; }
      .of-dots { position: absolute; left: 40px; right: 40px; bottom: 70px; height: 4px; overflow: hidden; }
      .of-dots i { position: absolute; top: 0; width: 4px; height: 4px; border-radius: 50%; background: #fff; animation: of-dot 2.6s infinite; opacity: 0; }
      .of-dots i:nth-child(2) { animation-delay: 0.15s; } .of-dots i:nth-child(3) { animation-delay: 0.3s; } .of-dots i:nth-child(4) { animation-delay: 0.45s; } .of-dots i:nth-child(5) { animation-delay: 0.6s; }
      @keyframes of-dot { 0% { left: 0; opacity: 0; } 10% { opacity: 1; } 35% { left: 45%; } 65% { left: 55%; } 90% { opacity: 1; } 100% { left: 100%; opacity: 0; } }
      .of-app { position: absolute; inset: 0; display: grid; grid-template-rows: 40px 30px 92px 28px 1fr 26px 24px; }
      .of-ttl { display: flex; align-items: center; justify-content: center; background: #107c41; color: #fff; font-size: 12.5px; position: relative; }
      .of-ttl em { position: absolute; left: 14px; font-style: normal; font-weight: 600; }
      .of-tabs { display: flex; gap: 2px; padding: 0 10px; background: #f3f3f3; align-items: flex-end; }
      .of-tabs span { padding: 5px 12px; color: #424242; }
      .of-tabs .on { background: #fff; border: 1px solid #e0e0e0; border-bottom: 0; border-radius: 4px 4px 0 0; color: #107c41; font-weight: 600; }
      .of-rib { display: flex; gap: 14px; padding: 8px 12px; background: #fff; border-bottom: 1px solid #e0e0e0; }
      .of-grp { display: grid; grid-template-columns: repeat(4, 22px); grid-auto-rows: 22px; gap: 4px; padding-right: 14px; border-right: 1px solid #eee; }
      .of-grp i { border-radius: 3px; background: #ececec; }
      .of-fx { display: flex; align-items: center; gap: 10px; padding: 0 8px; border-bottom: 1px solid #e0e0e0; font-size: 12.5px; }
      .of-fx b { width: 80px; padding: 2px 6px; border: 1px solid #d0d0d0; font-weight: 400; }
      .of-grid { position: relative; overflow: hidden; background: #fff; }
      .of-grid table { border-collapse: collapse; font-size: 12px; }
      .of-grid th { background: #f3f3f3; border: 1px solid #d9d9d9; font-weight: 400; color: #555; width: 92px; height: 20px; }
      .of-grid th:first-child { width: 40px; }
      .of-grid td { border: 1px solid #e6e6e6; height: 20px; padding: 0 4px; text-align: right; white-space: nowrap; }
      .of-grid td:first-child { background: #f3f3f3; color: #555; text-align: center; }
      .of-sheets { display: flex; align-items: center; gap: 2px; padding: 0 10px; background: #f3f3f3; border-top: 1px solid #ddd; font-size: 12px; }
      .of-sheets span { padding: 2px 14px; }
      .of-sheets .on { background: #fff; color: #107c41; font-weight: 600; border-bottom: 2px solid #107c41; }
      .of-st { display: flex; align-items: center; gap: 16px; padding: 0 12px; background: #f3f3f3; border-top: 1px solid #ddd; font-size: 12px; color: #424242; }
      .of-st .rt { margin-left: auto; }
      .of-dlg { position: absolute; left: 50%; top: 45%; transform: translate(-50%, -50%); width: 460px; padding: 22px 24px 18px; background: #fff; border: 1px solid #c8c8c8; box-shadow: 0 12px 40px rgba(0,0,0,0.25); }
      .of-dlg h4 { margin: 0 0 6px; font-size: 15px; font-weight: 600; }
      .of-dlg p { margin: 0 0 14px; color: #555; font-size: 12.5px; word-break: break-all; }
      .of-pb { height: 4px; background: #e6e6e6; overflow: hidden; }
      .of-pb i { display: block; height: 100%; width: 0; background: #107c41; transition: width 0.4s; }
      .of-dlg .ft { display: flex; justify-content: space-between; margin-top: 10px; color: #555; font-size: 12px; }
    `);
    const r = eng.r;
    const COLS = 'ABCDEFGHIJKLMNO'.split('');
    el.classList.add('of');
    el.innerHTML = `
      <div class="of-splash"><div class="of-sp"><b>Excel</b><div class="of-dots"><i></i><i></i><i></i><i></i><i></i></div><span>${LS.t('正在啟動…', 'Starting...')}</span></div></div>
      <div class="of-app" hidden>
        <div class="of-ttl"><em>${LS.t('自動儲存', 'AutoSave')}</em><span class="fn"></span></div>
        <div class="of-tabs">${LS.t(['檔案', '常用', '插入', '繪圖', '頁面配置', '公式', '資料', '校閱', '檢視', '說明'], ['File', 'Home', 'Insert', 'Draw', 'Page Layout', 'Formulas', 'Data', 'Review', 'View', 'Help']).map((t, i) => `<span${i === 1 ? ' class="on"' : ''}>${t}</span>`).join('')}</div>
        <div class="of-rib">${Array.from({ length: 7 }, () => `<div class="of-grp">${'<i></i>'.repeat(8)}</div>`).join('')}</div>
        <div class="of-fx"><b>A1</b><span>fx</span></div>
        <div class="of-grid"><table><thead><tr><th></th>${COLS.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody></tbody></table><div class="of-dlg"><h4></h4><p></p><div class="of-pb"><i></i></div><div class="ft"><span class="a"></span><span>${LS.t('取消', 'Cancel')}</span></div></div></div>
        <div class="of-sheets"><span class="on">${LS.t('彙總', 'Summary')}</span><span>${LS.t('明細', 'Details')}</span><span>${LS.t('樞紐', 'Pivot')}</span><span>${LS.t('參數', 'Parameters')}</span><span>${LS.t('＋', '+')}</span></div>
        <div class="of-st"><span class="msg">${LS.t('就緒', 'Ready')}</span><span class="rt">100%</span></div>
      </div>`;
    const $ = (s) => el.querySelector(s);
    const splash = $('.of-splash');
    const app = $('.of-app');
    const dlg = $('.of-dlg');
    const tbody = $('tbody');
    const msg = $('.msg');
    const FILES = LS.t(['財務月報_1130.xlsx', '產能規劃_2027H1.xlsx', '良率追蹤_W49.xlsm', '採購預算總表.xlsx', '設備稼動分析.xlsx'],
      ['Finance_Monthly_1130.xlsx', 'Capacity_Plan_2027H1.xlsx', 'Yield_Tracking_W49.xlsm', 'Procurement_Budget.xlsx', 'Equipment_Utilization.xlsx']);
    const SITES = ['finance', 'planning', 'quality', 'procurement', 'facility'];

    const fillGrid = (rows) => {
      tbody.innerHTML = Array.from({ length: rows }, (_, i) => `<tr><td>${i + 1}</td>${COLS.map((c, j) => `<td>${i === 0 ? LS.t(['項目', '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月', '合計', '占比'], ['Item', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Total', '% of Total'])[j] : j === 0 ? `${LS.t('科目', 'Account ')}${LS.pad(i, 3)}` :r.chance(0.08) ? '#N/A' : LS.fmt(r.int(1000, 9e6))}</td>`).join('')}</tr>`).join('');
    };

    eng.run(function* () {
      for (let n = 0; ; n++) {
        const fn = FILES[n % FILES.length];
        // 1. 啟動畫面
        splash.hidden = false;
        app.hidden = true;
        let p = eng.track([60, 180]);
        while (!p.done) yield 1000;
        splash.hidden = true;
        app.hidden = false;
        tbody.innerHTML = '';
        $('.fn').textContent = LS.t(`${fn} - 正在開啟…`, `${fn} - Opening...`);

        // 2. 從共用網站下載
        const mb = r.range(30, 240);
        dlg.hidden = false;
        dlg.querySelector('h4').textContent = LS.t(`正在開啟${fn}`, `Opening ${fn}`);
        dlg.querySelector('p').textContent = `https://share.corp.local/sites/${SITES[n % SITES.length]}/Shared Documents/${fn}`;
        p = eng.track(mb / r.range(0.3, 1.5));
        while (!p.done) {
          dlg.querySelector('.of-pb i').style.width = p.v * 100 + '%';
          dlg.querySelector('.a').textContent = LS.t(`正在下載（${(mb * p.v).toFixed(1)} MB／${mb.toFixed(1)} MB）`, `Downloading (${(mb * p.v).toFixed(1)} MB of ${mb.toFixed(1)} MB)`);
          msg.textContent = LS.t('正在下載…', 'Downloading...');
          yield 500;
        }
        dlg.hidden = true;
        fillGrid(36);
        $('.fn').textContent = LS.t(`${fn} - 唯讀`, `${fn} - Read-Only`);

        // 3. 計算公式
        const cpu = r.pick([4, 8, 12, 16]);
        p = eng.track([300, 900]);
        while (!p.done) {
          msg.textContent = LS.t(`計算（${cpu}個處理器）：${Math.floor(p.v * 100)}%`, `Calculating (${cpu} Threads): ${Math.floor(p.v * 100)}%`);
          yield 600;
        }

        // 4. 重新整理資料連線
        p = eng.track([300, 720]);
        while (!p.done) {
          const rows = LS.lerp(0, 480000, p.v);
          msg.textContent = LS.t(`正在執行背景查詢…（按一下這裡以取消）　已擷取${LS.fmt(LS.lerp(0, 480000, p.v))}列`, `Running background query... (Click here to cancel) ${LS.fmt(rows)} row${rows === 1 ? '' : 's'} retrieved`);
          yield 800;
        }
        msg.textContent = LS.t('就緒', 'Ready');
        $('.fn').textContent = fn;
        yield r.range(15, 40) * 1000;
      }
    });
  },
});
