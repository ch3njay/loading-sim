LS.scene({
  id: 'cleanmgr',
  name: LS.t('磁碟清理', 'Disk Cleanup'),
  cat: 'app',
  title: LS.t('磁碟清理', 'Disk Cleanup'),
  desc: LS.t('老式磁碟清理對話框：計算可釋放空間時卡在Windows Update清理，清完再算一次系統檔案', 'Classic Disk Cleanup: stuck on Windows Update Cleanup, then cleans and rescans system files'),
  mount(el, eng) {
    LS.css('cleanmgr', `
      .cm { width: 430px; background: #f0f0f0; border: 1px solid #7a7a7a; box-shadow: 0 18px 50px rgba(0,0,0,0.45); color: #000; font: 12px/1.5 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; }
      .cm-t { display: flex; align-items: center; gap: 8px; height: 30px; padding-left: 10px; background: #fff; }
      .cm-t span { flex: 1; }
      .cm-t b { width: 44px; text-align: center; font-weight: 400; font-size: 13px; color: #333; }
      .cm-b { padding: 12px 16px 14px; }
      .cm-row { display: flex; gap: 14px; }
      .cm-ic { position: relative; width: 34px; height: 22px; flex: none; margin-top: 4px; border: 1px solid #8a8a8a; border-radius: 3px; background: linear-gradient(#f2f2f2, #bdbdbd); }
      .cm-ic::after { content: ''; position: absolute; right: 4px; bottom: 4px; width: 5px; height: 3px; background: #2fbf2f; }
      .cm-pb { position: relative; height: 16px; margin: 10px 0 6px; overflow: hidden; border: 1px solid #bcbcbc; background: #e6e6e6; }
      .cm-pb i { position: relative; display: block; height: 100%; overflow: hidden; background: #06b025; }
      .cm-pb i::after { content: ''; position: absolute; top: 0; bottom: 0; width: 70px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent); animation: cm-glow 2.4s linear infinite; }
      @keyframes cm-glow { from { left: -70px; } to { left: 100%; } }
      .cm-btns { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
      .cm-btns.l { justify-content: space-between; }
      .cm-btn { min-width: 78px; padding: 3px 10px; border: 1px solid #adadad; background: #e1e1e1; text-align: center; }
      .cm-btn.def { border-color: #0078d7; box-shadow: inset 0 0 0 1px #0078d7; }
      .cm-btn.on { background: #cce4f7; border-color: #005499; }
      .cm-tabs { display: flex; gap: 2px; padding: 8px 10px 0; }
      .cm-tabs span { padding: 3px 10px; border: 1px solid #d9d9d9; border-bottom: 0; background: #f0f0f0; }
      .cm-tabs .on { position: relative; top: 1px; background: #fff; }
      .cm-page { margin: 0 10px; padding: 12px 14px; border: 1px solid #d9d9d9; background: #fff; }
      .cm-lv { height: 142px; margin: 4px 0 8px; overflow: hidden; border: 1px solid #828790; background: #fff; }
      .cm-lv div { display: flex; align-items: center; gap: 6px; padding: 1px 4px; }
      .cm-lv div.sel { background: #cce8ff; }
      .cm-lv u { width: 13px; height: 13px; flex: none; border: 1px solid #333; background: #fff; text-decoration: none; font-size: 10px; line-height: 11px; text-align: center; }
      .cm-lv em { width: 14px; height: 14px; flex: none; border-radius: 2px; background: var(--c); }
      .cm-lv span { flex: 1; }
      .cm-tot { display: flex; justify-content: space-between; margin-bottom: 8px; }
      .cm-desc { padding: 6px 8px 8px; border: 1px solid #d9d9d9; color: #333; min-height: 64px; }
      .cm-desc legend { padding: 0 4px; }
      .cm-msg { width: 360px; }
    `);
    const r = eng.r;
    const win = LS.desktop(el, eng);
    // [名稱, MB, 只在清理系統檔案出現, 掃描權重]
    const ITEMS = [
      [LS.t('Windows Update清理', 'Windows Update Cleanup'), 4820, true, 30], [LS.t('Microsoft Defender防毒軟體', 'Microsoft Defender Antivirus'), 2.1, false, 1],
      [LS.t('Windows升級記錄檔', 'Windows upgrade log files'), 312, true, 2], [LS.t('已下載的程式檔', 'Downloaded Program Files'), 0, false, 1],
      [LS.t('暫存網際網路檔案', 'Temporary Internet Files'), 214, false, 2], [LS.t('系統錯誤記憶體傾印檔案', 'System error memory dump files'), 812, true, 2],
      [LS.t('Windows錯誤報告檔案', 'Windows Error Reporting Files'), 48.2, false, 1], [LS.t('傳遞最佳化檔案', 'Delivery Optimization Files'), 1630, false, 2],
      [LS.t('裝置驅動程式套件', 'Device driver packages'), 96.4, true, 2], [LS.t('資源回收筒', 'Recycle Bin'), 2310, false, 1],
      [LS.t('暫存檔案', 'Temporary files'), 3120, false, 3], [LS.t('縮圖', 'Thumbnails'), 122, false, 1],
    ];
    const COLORS = ['#3a96dd', '#5c9e31', '#c19c00', '#8764b8', '#0078d4', '#ca5010'];
    const sz = (mb) => (mb === 0 ? LS.t('0位元組', '0 bytes') :mb < 1 ? `${Math.round(mb * 1024)} KB` : mb < 1024 ? `${mb.toPrecision(3)} MB` : `${(mb / 1024).toPrecision(3)} GB`);
    const title = (t) => `<div class="cm-t"><span>${t}</span><b>✕</b></div>`;
    // 依權重判斷進度落在哪個項目
    const at = (list, f, w) => {
      const tot = list.reduce((a, x) => a + w(x), 0);
      let acc = 0;
      for (const x of list) {
        acc += w(x);
        if (f * tot < acc) return x;
      }
      return list[list.length - 1];
    };
    const progressBox = (t, lines, f, item, label) => `<div class="cm">${title(t)}<div class="cm-b"><div class="cm-row"><div class="cm-ic"></div><div style="flex:1">${lines}${label}
      <div class="cm-pb"><i style="width:${(f * 100).toFixed(1)}%"></i></div>${item}</div></div>
      <div class="cm-btns"><span class="cm-btn">${LS.t('取消', 'Cancel')}</span></div></div></div>`;

    eng.run(function* () {
      for (let n = 0; ; n++) {
        const sys = n % 2 === 1;
        const list = ITEMS.filter((x) => sys || !x[2]);
        // 1. 計算可釋放空間
        let p = eng.track(sys ? [400, 1100] : [150, 420]);
        while (!p.done) {
          const x = at(list, p.v, (x) => (sys ? x[3] : Math.min(x[3], 3)));
          win.innerHTML = progressBox(LS.t('磁碟清理', 'Disk Cleanup'), LS.t('磁碟清理正在計算您可以在(C:)上釋放多少空間。這可能需要幾分鐘才能完成。', 'Disk Cleanup is calculating how much space you will be able to free on (C:). This may take a few minutes to complete.'), p.v, LS.t(`正在掃描：${x[0]}`, `Scanning: ${x[0]}`), LS.t('<div style="margin-top:8px">正在計算...</div>', '<div style="margin-top:8px">Calculating...</div>'));
          yield 400;
        }
        // 2. 勾選要刪除的檔案
        const total = list.reduce((a, x) => a + x[1], 0);
        const checked = new Set(list.filter((x) => r.chance(0.4)).map((x) => x[0]));
        const lv = (selName) => list.map((x, i) => `<div${x[0] === selName ? ' class="sel"' : ''}><u>${checked.has(x[0]) ? '✓' : ''}</u><em style="--c:${COLORS[i % COLORS.length]}"></em><span>${x[0]}</span>${sz(x[1])}</div>`).join('');
        const main = (selName, okOn) => {
          const sel = list.filter((x) => checked.has(x[0])).reduce((a, x) => a + x[1], 0);
          win.innerHTML = `<div class="cm">${title(LS.t('(C:)的磁碟清理', 'Disk Cleanup for (C:)'))}<div class="cm-tabs"><span class="on">${LS.t('磁碟清理', 'Disk Cleanup')}</span>${sys ? LS.t('<span>其他選項</span>', '<span>More Options</span>') : ''}</div>
            <div class="cm-page"><div class="cm-row"><div class="cm-ic"></div><div>${LS.t(`您可以使用磁碟清理在(C:)上釋放最多${sz(total)}的磁碟空間。`, `You can use Disk Cleanup to free up to ${sz(total)} of disk space on (C:).`)}</div></div>
              <div style="margin-top:10px">${LS.t('要刪除的檔案：', 'Files to delete:')}</div><div class="cm-lv">${lv(selName)}</div>
              <div class="cm-tot"><span>${LS.t('可取得的磁碟空間總計：', 'Total amount of disk space you gain:')}</span><span>${sz(sel)}</span></div>
              <fieldset class="cm-desc"><legend>${LS.t('描述', 'Description')}</legend>${selName ? LS.t(`${selName}會刪除電腦上不再需要的檔案，刪除後無法復原。`, `${selName}: files that are no longer needed on this computer. Once deleted, they cannot be recovered.`) : ''}</fieldset>
              <div class="cm-btns l"><span class="cm-btn">${LS.t('清理系統檔案', 'Clean up system files')}</span><span class="cm-btn">${LS.t('檢視檔案', 'View Files')}</span></div></div>
            <div class="cm-b"><div class="cm-btns"><span class="cm-btn def${okOn ? ' on' : ''}">${LS.t('確定', 'OK')}</span><span class="cm-btn">${LS.t('取消', 'Cancel')}</span></div></div></div>`;
        };
        for (const x of list) {
          if (r.chance(0.6)) checked.add(x[0]);
          main(x[0]);
          yield r.range(500, 1400);
        }
        main(list[0][0], true);
        yield r.range(800, 1600);
        win.innerHTML = `<div class="cm cm-msg">${title(LS.t('磁碟清理', 'Disk Cleanup'))}<div class="cm-b"><div class="cm-row"><div class="cm-ic"></div><div>${LS.t('您確定要永久刪除這些檔案嗎？', 'Are you sure you want to permanently delete these files?')}</div></div>
          <div class="cm-btns"><span class="cm-btn def on">${LS.t('刪除檔案', 'Delete Files')}</span><span class="cm-btn">${LS.t('取消', 'Cancel')}</span></div></div></div>`;
        yield r.range(1500, 3500);
        // 3. 清理
        const del = list.filter((x) => checked.has(x[0]));
        p = eng.track(sys ? [500, 1300] : [200, 600]);
        while (!p.done) {
          const x = at(del, p.v, (x) => x[1] + 20);
          win.innerHTML = progressBox(LS.t('磁碟清理', 'Disk Cleanup'), LS.t('磁碟清理公用程式正在清理您電腦上不需要的檔案。', 'The Disk Cleanup utility is cleaning up unnecessary files on your machine.'), p.v, LS.t(`正在清理：${x[0]}`, `Cleaning: ${x[0]}`), LS.t('<div style="margin-top:8px">正在清理磁碟機(C:)。</div>', '<div style="margin-top:8px">Cleaning up drive (C:).</div>'));
          yield 400;
        }
        win.innerHTML = '';
        yield r.range(4, 10) * 1000;
      }
    });
  },
});
