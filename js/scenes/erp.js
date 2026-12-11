LS.scene({
  id: 'erp',
  name: LS.t('ERP資料載入', 'ERP data load'),
  cat: 'ent',
  title: LS.t('INV0510庫存異動明細查詢', 'INV0510 Inventory Movement Details'),
  desc: LS.t('灰色傳統系統畫面，中央「資料載入中，請稍候…」視窗與筆數，查完接著匯出再查下一筆', 'Gray legacy ERP with a "Loading data, please wait..." dialog; query, export, repeat'),
  mount(el, eng) {
    LS.css('erp', `
      .erp { background: #dfe3e8; color: #1b1b1b; font: 13px/1.4 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; display: grid; grid-template-rows: 30px 26px 38px 1fr 24px; }
      .erp-title { display: flex; align-items: center; padding: 0 12px; background: #2f4256; color: #fff; font-size: 13px; }
      .erp-title span:last-child { margin-left: auto; opacity: 0.8; }
      .erp-menu { display: flex; align-items: center; gap: 18px; padding: 0 12px; background: #eef0f3; border-bottom: 1px solid #b9c0c8; }
      .erp-tool { display: flex; align-items: center; gap: 6px; padding: 0 10px; background: #e4e8ec; border-bottom: 1px solid #b9c0c8; }
      .erp-tool input { width: 180px; height: 24px; border: 1px solid #8d97a3; padding: 0 6px; font: 13px Consolas, monospace; background: #fff; }
      .erp-tool i { width: 24px; height: 24px; border: 1px solid #b4bcc6; border-radius: 3px; background: linear-gradient(#fbfbfc, #dfe4ea); }
      .erp-tool .sep { width: 1px; height: 22px; background: #b9c0c8; border: 0; margin: 0 4px; }
      .erp-body { padding: 10px 14px; display: grid; grid-template-rows: auto 1fr; gap: 10px; min-height: 0; }
      .erp-h { font-size: 17px; font-weight: 600; color: #2f4256; margin-bottom: 6px; }
      .erp-form { border: 1px solid #b9c0c8; background: #f4f6f8; padding: 10px 14px; display: grid; grid-template-columns: 120px 160px 40px 160px 1fr; gap: 6px 10px; align-items: center; }
      .erp-form label { color: #333; }
      .erp-form b { height: 22px; border: 1px solid #8d97a3; background: #fffde8; padding: 1px 6px; font: 13px Consolas, 'Microsoft JhengHei', monospace; font-weight: 400; }
      .erp-form em { font-style: normal; color: #555; text-align: center; }
      .erp-grid { border: 1px solid #9aa4af; background: #fff; overflow: hidden; }
      .erp-grid table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
      .erp-grid th { position: sticky; top: 0; background: #d5dbe2; border: 1px solid #aab3bd; padding: 4px 6px; font-weight: 500; text-align: left; }
      .erp-grid td { border: 1px solid #e1e5ea; padding: 3px 6px; height: 22px; white-space: nowrap; }
      .erp-grid tr:nth-child(even) td { background: #f5f8fb; }
      .erp-st { display: flex; align-items: center; gap: 16px; padding: 0 10px; background: #eef0f3; border-top: 1px solid #b9c0c8; font-size: 12px; color: #333; }
      .erp-st span:nth-child(2) { margin-left: auto; }
      .erp-st span + span { border-left: 1px solid #b9c0c8; padding-left: 12px; }
      .erp-mask { position: absolute; inset: 0; background: rgba(60, 70, 80, 0.18); display: grid; place-items: center; }
      .erp-dlg { width: 440px; border: 1px solid #5d6b79; background: #f4f6f8; box-shadow: 0 10px 30px rgba(0,0,0,0.35); }
      .erp-dlg-t { padding: 6px 10px; background: #2f4256; color: #fff; font-size: 13px; }
      .erp-dlg-b { display: grid; grid-template-columns: 48px 1fr; gap: 14px; padding: 18px 18px 8px; }
      .erp-hg { width: 40px; height: 40px; border: 4px solid #c9d1da; border-top-color: #2f6db5; border-radius: 50%; animation: erp-rot 1s linear infinite; }
      @keyframes erp-rot { to { transform: rotate(360deg); } }
      .erp-msg { font-size: 14px; }
      .erp-cnt { margin-top: 6px; color: #444; font-size: 12.5px; }
      .erp-pb { margin: 4px 18px 0; height: 16px; border: 1px solid #8d97a3; background: #fff; overflow: hidden; position: relative; }
      .erp-pb i { position: absolute; top: 0; bottom: 0; width: 30%; background: repeating-linear-gradient(90deg, #3a7bd5 0 9px, transparent 9px 11px); animation: erp-mq 1.6s linear infinite; }
      .erp-pb.det i { animation: none; left: 0; width: 0; transition: width 0.4s; }
      @keyframes erp-mq { from { left: -30%; } to { left: 100%; } }
      .erp-dlg-f { display: flex; justify-content: flex-end; padding: 12px 18px 14px; }
      .erp-dlg-f span { padding: 3px 18px; border: 1px solid #8d97a3; background: linear-gradient(#fbfbfc, #dfe4ea); }
    `);
    const r = eng.r;
    const F = LS.fake;
    const ymd = (y, m, d) => LS.t(`${y}/${m}/${d}`, `${m}/${d}/${y}`);
    const COLS = LS.t(['物料', '物料說明', '工廠', '儲存地點', '異動類型', '過帳日期', '數量', '單位', '金額(TWD)', '使用者'], ['Material', 'Description', 'Plant', 'SLoc', 'MvT', 'Posting Date', 'Quantity', 'Unit', 'Amount (TWD)', 'User']);
    el.classList.add('erp');
    el.innerHTML = `
      <div class="erp-title"><span>${LS.t('INV0510庫存異動明細查詢', 'INV0510 Inventory Movement Details')}</span><span>PRD (800)</span></div>
      <div class="erp-menu">${LS.t(['清單(L)', '編輯(E)', '跳至(G)', '設定(S)', '系統(Y)', '說明(H)'], ['List', 'Edit', 'Goto', 'Settings', 'System', 'Help']).map((m) => `<span>${m}</span>`).join('')}</div>
      <div class="erp-tool"><input value="/nINV0510"><i></i><span class="sep"></span><i></i><i></i><i></i><span class="sep"></span><i></i><i></i><i></i><i></i></div>
      <div class="erp-body">
        <div><div class="erp-h">${LS.t('庫存異動明細查詢', 'Inventory Movement Details')}</div><div class="erp-form"></div></div>
        <div class="erp-grid"><table><thead><tr>${COLS.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
      </div>
      <div class="erp-st"><span class="erp-stmsg"></span><span>ERPPRD01 (1) 800</span><span>INS</span><span class="erp-clock"></span></div>
      <div class="erp-mask"><div class="erp-dlg"><div class="erp-dlg-t">${LS.t('資訊', 'Information')}</div>
        <div class="erp-dlg-b"><div class="erp-hg"></div><div><div class="erp-msg"></div><div class="erp-cnt"></div></div></div>
        <div class="erp-pb"><i></i></div><div class="erp-dlg-f"><span>${LS.t('取消', 'Cancel')}</span></div></div></div>`;
    const $ = (s) => el.querySelector(s);
    const form = $('.erp-form');
    const tbody = $('tbody');
    const mask = $('.erp-mask');
    const msg = $('.erp-msg');
    const cnt = $('.erp-cnt');
    const pb = $('.erp-pb');
    const stmsg = $('.erp-stmsg');
    const clock = () => ($('.erp-clock').textContent = new Date().toLocaleTimeString(LS.t('zh-TW', 'en-US'), { hour: '2-digit', minute: '2-digit', hour12: false }));
    clock();
    eng.every(15000, clock);

    const row = () => {
      const q = r.int(1, 5000);
      return `<tr><td>${r.int(10, 99)}${r.int(100000, 999999)}</td><td>${r.pick(LS.t(['銅箔基板0.8mm', '防焊油墨 綠', '乾膜40um', '鑽針0.25', '金鹽', '載板半成品', '包材 鋁箔袋', '化學銅藥水'], ['CCL 0.8mm', 'Solder Mask Ink GRN', 'Dry Film 40um', 'Drill Bit 0.25', 'Gold Salt', 'Substrate WIP', 'Al Foil Bag', 'Electroless Cu Bath']))}</td><td>${r.pick(['1100', '1200', '1300'])}</td><td>${r.pick(['A001', 'A010', 'B020', 'W100'])}</td><td>${r.pick(['101', '201', '261', '311', '601'])}</td><td>${ymd(2026, 11, LS.pad(r.int(1, 30)))}</td><td style="text-align:right">${LS.fmt(q)}</td><td>${r.pick(['PCS', 'KG', 'SHT', 'ROL'])}</td><td style="text-align:right">${LS.fmt(q * r.range(3, 900), 2)}</td><td>USR${r.int(1000, 9999)}</td></tr>`;
    };

    eng.run(function* () {
      for (;;) {
        const plant = r.pick(['1100', '1200', '1300']);
        const m = r.int(1, 11);
        form.innerHTML = `
          <label>${LS.t('工廠', 'Plant')}</label><b>${plant}</b><em></em><b></b><span></span>
          <label>${LS.t('物料', 'Material')}</label><b>${r.int(10, 40)}000000</b><em>${LS.t('至', 'to')}</em><b>${r.int(50, 99)}999999</b><span></span>
          <label>${LS.t('儲存地點', 'Storage Location')}</label><b>*</b><em>${LS.t('至', 'to')}</em><b></b><span></span>
          <label>${LS.t('異動類型', 'Movement Type')}</label><b>101</b><em>${LS.t('至', 'to')}</em><b>999</b><span></span>
          <label>${LS.t('過帳日期', 'Posting Date')}</label><b>${ymd(2026, LS.pad(m), '01')}</b><em>${LS.t('至', 'to')}</em><b>${ymd(2026, LS.pad(m), m === 2 ? 28 : 30)}</b><span></span>`;
        tbody.innerHTML = '';
        stmsg.textContent = LS.t('正在執行查詢…', 'Selecting data...');
        mask.hidden = false;
        pb.classList.remove('det');
        pb.firstChild.style.width = '';
        msg.textContent = LS.t('資料載入中，請稍候…', 'Loading data, please wait...');

        // 第1段：送出查詢，只有跑馬燈，還不知道筆數
        let p = eng.track([120, 300]);
        while (!p.done) {
          cnt.textContent = LS.t(`已經過${LS.hms(p.elapsed)}`, `Elapsed time: ${LS.hms(p.elapsed)}`);
          yield 1000;
        }
        // 第2段：開始讀取，顯示筆數
        const total = r.int(80000, 900000);
        p = eng.track([600, 1200]);
        while (!p.done) {
          cnt.textContent = LS.t(`已讀取${LS.fmt(LS.lerp(0, total, p.v))}/${LS.fmt(total)}筆`, `Records read: ${LS.fmt(LS.lerp(0, total, p.v))} of ${LS.fmt(total)}`);
          if (tbody.childElementCount < 30 && r.chance(0.3)) tbody.insertAdjacentHTML('beforeend', row());
          yield 700;
        }
        while (tbody.childElementCount < 30) tbody.insertAdjacentHTML('beforeend', row());
        mask.hidden = true;
        stmsg.textContent = LS.t(`已選取${LS.fmt(total)}筆資料`, `${LS.fmt(total)} records selected`);
        yield r.range(8, 20) * 1000;

        // 第3段：匯出Excel
        mask.hidden = false;
        msg.textContent = LS.t('正在匯出至試算表…', 'Exporting to spreadsheet...');
        pb.classList.add('det');
        p = eng.track([300, 600]);
        while (!p.done) {
          cnt.textContent = LS.t(`${Math.floor(p.v * 100)}%（${LS.fmt(LS.lerp(0, total, p.v))}/${LS.fmt(total)}筆）`, `${Math.floor(p.v * 100)}% (${LS.fmt(LS.lerp(0, total, p.v))} of ${LS.fmt(total)} records)`);
          pb.firstChild.style.width = p.v * 100 + '%';
          yield 800;
        }
        mask.hidden = true;
        stmsg.textContent = LS.t('檔案已儲存：C:\\Users\\Public\\Documents\\INV0510_export.xlsx', 'File saved: C:\\Users\\Public\\Documents\\INV0510_export.xlsx');
        yield r.range(5, 12) * 1000;
      }
    });
  },
});
