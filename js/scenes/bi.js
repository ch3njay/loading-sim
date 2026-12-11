LS.scene({
  id: 'bi',
  name: LS.t('BI報表查詢', 'BI report'),
  cat: 'ent',
  title: LS.t('營運週報 - 報表', 'Weekly Operations Review - Report'),
  desc: LS.t('報表頁面每個圖表都在轉圈，中央大字「正在查詢資料」筆數往上跳，逾時後自動重試', 'Every chart spins while a big row counter climbs; timed-out queries retry automatically'),
  mount(el, eng) {
    LS.css('bi', `
      .bi2 { background: #f3f2f1; color: #252423; font: 13px/1.5 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; display: grid; grid-template-rows: 48px 40px 1fr; }
      .bi2-top { display: flex; align-items: center; gap: 14px; padding: 0 16px; background: #1f2a37; color: #fff; }
      .bi2-top b { font-weight: 600; font-size: 14px; }
      .bi2-top span { opacity: 0.7; }
      .bi2-top em { margin-left: auto; font-style: normal; padding: 4px 12px; border-radius: 4px; background: rgba(255,255,255,0.12); font-size: 12px; }
      .bi2-bar { display: flex; align-items: center; gap: 18px; padding: 0 16px; background: #fff; border-bottom: 1px solid #e1dfdd; color: #605e5c; }
      .bi2-bar .upd { margin-left: auto; font-size: 12px; }
      .bi2-main { display: grid; grid-template-columns: 1fr 240px; min-height: 0; }
      .bi2-canvas { position: relative; padding: 16px; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: 110px 1fr 1fr; gap: 12px; min-height: 0; }
      .bi2-tile { position: relative; background: #fff; border: 1px solid #edebe9; box-shadow: 0 1px 2px rgba(0,0,0,0.06); padding: 10px 12px; overflow: hidden; }
      .bi2-tile h5 { margin: 0; font-size: 13px; font-weight: 600; color: #252423; }
      .bi2-big { grid-column: span 2; }
      .bi2-wide { grid-column: span 4; }
      .bi2-ld { position: absolute; inset: 34px 0 0; display: grid; place-items: center; align-content: center; gap: 10px; color: #605e5c; font-size: 12px; }
      .bi2-dots { display: flex; gap: 5px; }
      .bi2-dots i { width: 6px; height: 6px; border-radius: 50%; background: #118dff; animation: bi2-dot 1.2s ease-in-out infinite; }
      .bi2-dots i:nth-child(2) { animation-delay: 0.15s; } .bi2-dots i:nth-child(3) { animation-delay: 0.3s; }
      @keyframes bi2-dot { 0%, 80%, 100% { transform: scale(0.5); opacity: 0.4; } 40% { transform: scale(1); opacity: 1; } }
      .bi2-v { position: absolute; inset: 34px 12px 10px; display: none; }
      .bi2-done .bi2-ld { display: none; }
      .bi2-done .bi2-v { display: block; }
      .bi2-num { font-size: 30px; font-weight: 600; color: #252423; }
      .bi2-bars { display: flex; align-items: flex-end; gap: 6px; height: 100%; }
      .bi2-bars i { flex: 1; background: #118dff; }
      .bi2-bars i:nth-child(3n) { background: #12239e; }
      .bi2-side { background: #fff; border-left: 1px solid #e1dfdd; padding: 14px; }
      .bi2-side h4 { margin: 0 0 14px; font-size: 14px; font-weight: 600; }
      .bi2-f { margin-bottom: 14px; }
      .bi2-f div:first-child { color: #605e5c; font-size: 12px; margin-bottom: 4px; }
      .bi2-f div:last-child { padding: 6px 8px; border: 1px solid #c8c6c4; font-size: 12.5px; }
      .bi2-ov { position: absolute; left: 50%; top: 46%; transform: translate(-50%, -50%); width: 460px; padding: 26px 30px; background: #fff; border: 1px solid #e1dfdd; box-shadow: 0 12px 40px rgba(0,0,0,0.18); text-align: center; transition: opacity 0.4s; }
      .bi2-ov h3 { margin: 0 0 6px; font-size: 16px; font-weight: 600; }
      .bi2-ov .n { margin: 10px 0 4px; font-size: 40px; font-weight: 600; color: #118dff; font-variant-numeric: tabular-nums; }
      .bi2-ov .s { color: #605e5c; font-size: 12.5px; }
      .bi2-ov .pb { margin: 16px 0 14px; height: 3px; background: #edebe9; overflow: hidden; position: relative; }
      .bi2-ov .pb i { position: absolute; top: 0; bottom: 0; width: 25%; background: #118dff; animation: bi2-mq 1.4s ease-in-out infinite; }
      @keyframes bi2-mq { from { left: -25%; } to { left: 100%; } }
      .bi2-ov .btn { display: inline-block; padding: 5px 20px; border: 1px solid #8a8886; font-size: 13px; }
      .bi2-ov.err h3 { color: #a4262c; }
      .bi2-hide .bi2-ov { opacity: 0; }
    `);
    const r = eng.r;
    const TILES = [[LS.t('本週出貨金額', 'Shipments This Week'), ''], [LS.t('訂單數', 'Orders'), ''], [LS.t('平均交期(天)', 'Avg Lead Time (Days)'), ''], [LS.t('退貨率', 'Return Rate'), ''], [LS.t('各廠出貨趨勢', 'Shipment Trend by Plant'), 'bi2-big'], [LS.t('產品線營收占比', 'Revenue Share by Product Line'), 'bi2-big'], [LS.t('客戶別出貨明細', 'Shipment Details by Customer'), 'bi2-wide']];
    const ymd = (y, m, d) => LS.t(`${y}/${m}/${d}`, `${m}/${d}/${y}`);
    // 億元在英文改寫成百萬（M），1億＝100M
    const yi = (v) => LS.t(`${v}億`, `${(v * 100).toFixed(0)}M`);
    el.classList.add('bi2');
    el.innerHTML = `
      <div class="bi2-top"><b>${LS.t('營運週報', 'Weekly Operations Review')}</b><span>${LS.t('｜ 營運分析工作區', '| Operations Analytics')}</span><em>${LS.t('編輯', 'Edit')}</em></div>
      <div class="bi2-bar"><span>${LS.t('檔案', 'File')}</span><span>${LS.t('匯出', 'Export')}</span><span>${LS.t('共用', 'Share')}</span><span>${LS.t('重新整理', 'Refresh')}</span><span>${LS.t('書籤', 'Bookmarks')}</span><span class="upd"></span></div>
      <div class="bi2-main">
        <div class="bi2-canvas">${TILES.map(([t, c]) => `<div class="bi2-tile ${c}"><h5>${t}</h5><div class="bi2-ld"><div class="bi2-dots"><i></i><i></i><i></i></div><span>${LS.t('正在載入視覺效果…', 'Loading visual...')}</span></div><div class="bi2-v"></div></div>`).join('')}
          <div class="bi2-ov"><h3></h3><div class="s msg"></div><div class="n"></div><div class="s el"></div><div class="pb"><i></i></div><span class="btn">${LS.t('取消查詢', 'Cancel query')}</span></div></div>
        <div class="bi2-side"><h4>${LS.t('篩選', 'Filters')}</h4>
          <div class="bi2-f"><div>${LS.t('日期區間', 'Date range')}</div><div>${ymd(2026, 11, '02')} - ${ymd(2026, 12, '06')}</div></div>
          <div class="bi2-f"><div>${LS.t('廠區', 'Plant')}</div><div>${LS.t('全部（6）', 'All (6)')}</div></div>
          <div class="bi2-f"><div>${LS.t('產品線', 'Product line')}</div><div>${LS.t('全部', 'All')}</div></div>
          <div class="bi2-f"><div>${LS.t('客戶群組', 'Customer group')}</div><div>${LS.t('全部（128）', 'All (128)')}</div></div>
          <div class="bi2-f"><div>${LS.t('幣別', 'Currency')}</div><div>TWD</div></div></div>
      </div>`;
    const $ = (s) => el.querySelector(s);
    const tiles = el.querySelectorAll('.bi2-tile');
    const ov = $('.bi2-ov');
    const [h3, m1, num, elp] = [ov.querySelector('h3'), ov.querySelector('.msg'), ov.querySelector('.n'), ov.querySelector('.el')];
    const upd = $('.upd');

    const show = (t, i) => {
      const v = t.querySelector('.bi2-v');
      if (i < 4) v.innerHTML = `<div class="bi2-num">${[yi(r.range(1.2, 9.8).toFixed(2)), LS.fmt(r.int(800, 4200)), r.range(8, 21).toFixed(1), `${r.range(0.2, 1.8).toFixed(2)}%`][i]}</div>`;
      else v.innerHTML = `<div class="bi2-bars">${Array.from({ length: i === 6 ? 28 : 12 }, () => `<i style="height:${r.int(15, 100)}%"></i>`).join('')}</div>`;
      t.classList.add('bi2-done');
    };

    eng.run(function* () {
      for (;;) {
        tiles.forEach((t) => t.classList.remove('bi2-done'));
        el.classList.remove('bi2-hide');
        upd.textContent = LS.t('資料重新整理中…', 'Refreshing data...');
        // 前幾次逾時，最後一次成功
        const tries = r.int(1, 3);
        for (let a = 1; a <= tries; a++) {
          ov.classList.remove('err');
          h3.textContent = LS.t('正在查詢資料', 'Querying data...');
          m1.textContent = a > 1 ? LS.t(`第${a}次嘗試，資料來源：DW_SALES`, `Attempt ${a} · Data source: DW_SALES`) : LS.t('資料來源：DW_SALES', 'Data source: DW_SALES');
          const total = r.int(1.2e6, 9e6);
          const p = eng.track([300, 720]);
          while (!p.done) {
            num.textContent = LS.t(`${LS.fmt(LS.lerp(0, total, p.v))}筆`, `${LS.fmt(LS.lerp(0, total, p.v))} rows`);
            elp.textContent = LS.t(`已經過${LS.hms(p.elapsed)}`, `Elapsed time: ${LS.hms(p.elapsed)}`);
            if (a === tries && r.chance(0.02)) {
              const pend = [...tiles].filter((t) => !t.classList.contains('bi2-done'));
              if (pend.length > 2) show(pend[0], [...tiles].indexOf(pend[0]));
            }
            yield 300;
          }
          if (a < tries) {
            ov.classList.add('err');
            h3.textContent = LS.t('查詢逾時', 'Query timed out');
            const lim = r.pick([120, 180, 300]);
            m1.textContent = LS.t(`已超過${lim}秒限制，正在重新嘗試（第${a + 1}次）`, `Exceeded the ${lim}-second limit. Retrying (attempt ${a + 1})...`);
            yield r.range(4, 9) * 1000;
          }
        }
        el.classList.add('bi2-hide');
        tiles.forEach((t, i) => show(t, i));
        upd.textContent = LS.t(`資料更新時間：${new Date().toLocaleString('zh-TW', { hour12: false })}`, `Data updated ${new Date().toLocaleString('en-US')}`);
        yield r.range(30, 90) * 1000;
      }
    });
  },
});
