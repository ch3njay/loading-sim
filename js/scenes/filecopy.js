LS.scene({
  id: 'filecopy',
  name: LS.t('檔案複製', 'File copy'),
  cat: 'app',
  title: LS.t('檔案總管', 'File Explorer'),
  desc: LS.t('桌面上的複製對話框：速度曲線、剩餘時間忽長忽短、剩餘項目，複製完換下一批', 'Copy dialog: speed graph, jumpy time remaining, items left, then the next batch'),
  mount(el, eng) {
    LS.css('filecopy', `
      .fc { width: 520px; background: #f3f3f3; border: 1px solid rgba(0,0,0,0.25); border-radius: 8px; box-shadow: 0 24px 60px rgba(0,0,0,0.45); overflow: hidden; }
      .fc-t { display: flex; align-items: center; height: 32px; padding-left: 12px; background: #f3f3f3; font-size: 12px; }
      .fc-t span:first-child { flex: 1; }
      .fc-t b { width: 46px; text-align: center; font-weight: 400; font-size: 14px; color: #333; }
      .fc-b { padding: 6px 22px 16px; background: #fff; }
      .fc-from { font-size: 13px; color: #1b1b1b; }
      .fc-from a { color: #005fb8; text-decoration: none; }
      .fc-big { display: flex; align-items: center; margin: 10px 0 8px; font-size: 20px; color: #1b1b1b; }
      .fc-big span { flex: 1; }
      .fc-big i { width: 28px; height: 28px; margin-left: 8px; border-radius: 4px; border: 1px solid #ddd; font-style: normal; text-align: center; line-height: 26px; color: #444; font-size: 12px; }
      .fc-g { position: relative; height: 92px; border: 1px solid #cfcfcf; background: #fff; overflow: hidden; }
      .fc-g svg { position: absolute; inset: 0; width: 100%; height: 100%; }
      .fc-g .done { fill: #c9ecd2; }
      .fc-g .sp { fill: #73c48a; }
      .fc-g .ln { stroke: #1b1b1b; stroke-width: 1; stroke-dasharray: 3 2; }
      .fc-g .lb { position: absolute; right: 8px; font-size: 12px; color: #1b1b1b; background: rgba(255,255,255,0.85); padding: 0 4px; }
      .fc-d { margin-top: 12px; display: grid; grid-template-columns: ${LS.t('90px', '115px')} 1fr; gap: 3px 6px; font-size: 13px; }
      .fc-d span:nth-child(odd) { color: #555; }
      .fc-d span:nth-child(even) { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .fc-f { padding: 10px 22px; background: #f3f3f3; border-top: 1px solid #e5e5e5; font-size: 13px; color: #333; }
    `);
    const r = eng.r;
    const F = LS.fake;
    const win = LS.desktop(el, eng);
    win.innerHTML = `<div class="fc"><div class="fc-t"><span class="ttl"></span><b>—</b><b>□</b><b>✕</b></div>
      <div class="fc-b"><div class="fc-from"></div>
        <div class="fc-big"><span class="pct"></span><i>❚❚</i><i>✕</i></div>
        <div class="fc-g"><svg viewBox="0 0 400 92" preserveAspectRatio="none"><path class="done"/><path class="sp"/><line class="ln" x1="0" x2="400"/></svg><span class="lb"></span></div>
        <div class="fc-d"><span>${LS.t('名稱：', 'Name:')}</span><span class="nm"></span><span>${LS.t('剩餘時間：', 'Time remaining:')}</span><span class="eta"></span><span>${LS.t('剩餘項目：', 'Items remaining:')}</span><span class="left"></span></div>
      </div><div class="fc-f">${LS.t('⌃ 較少詳細資料', '⌃ Fewer details')}</div></div>`;
    const $ = (s) => win.querySelector(s);
    const JOBS = LS.t([['專案資料', '備份 (\\\\NAS01\\backup)'], ['教育訓練影片', '部門共用 (\\\\FS-TPE-02\\dept)'], ['DB_dump', 'D:\\Archive'], ['設計圖檔', 'OneDrive - 共用'], ['產線照片_2026Q4', '品保資料 (\\\\FS-TYN-05\\qa)']],
      [['Projects', 'Backup (\\\\NAS01\\backup)'], ['Training Videos', 'Dept Share (\\\\FS-TPE-02\\dept)'], ['DB_dump', 'D:\\Archive'], ['Design Drawings', 'OneDrive - Corp'], ['Line_Photos_2026Q4', 'QA Data (\\\\FS-TYN-05\\qa)']]);

    eng.run(function* () {
      for (let n = 0; ; n++) {
        const [from, to] = JOBS[n % JOBS.length];
        const items = r.int(2000, 60000);
        const gb = r.range(8, 180);
        $('.fc-from').innerHTML = LS.t(`正在將${LS.fmt(items)}個項目從<a>${from}</a>複製到<a>${LS.esc(to)}</a>`, `Copying ${LS.fmt(items)} items from <a>${from}</a> to <a>${LS.esc(to)}</a>`);
        const samples = [];
        let peak = 1;
        let lastB = 0;
        let lastT = 0;
        let sp = 0;
        let nm = F.fileName(r);
        const p = eng.track(gb * 1024 / r.range(25, 90)); // 以平均MB/s推算秒數
        while (!p.done) {
          const v = p.v;
          const b = gb * 1024 * v;
          const dt = p.elapsed - lastT;
          if (dt >= 0.5) {
            const inst = (b - lastB) / dt;
            sp = sp ? sp * 0.6 + inst * 0.4 : inst;
            lastB = b;
            lastT = p.elapsed;
            samples.push([v, sp]);
            peak = Math.max(peak, sp * 1.25);
          }
          const pct = Math.floor(v * 100);
          $('.ttl').textContent = LS.t(`已完成${pct}%`, `${pct}% complete`);
          $('.pct').textContent = LS.t(`已完成${pct}%`, `${pct}% complete`);
          // 曲線：x是進度，y是速度
          const pts = samples.map(([x, s]) => `${(x * 400).toFixed(1)},${(92 - (s / peak) * 88).toFixed(1)}`);
          if (pts.length) $('.sp').setAttribute('d', `M0,92 L${pts.join(' L')} L${(v * 400).toFixed(1)},92 Z`);
          $('.done').setAttribute('d', `M0,0 H${(v * 400).toFixed(1)} V92 H0 Z`);
          const y = 92 - (sp / peak) * 88;
          $('.ln').setAttribute('y1', y);
          $('.ln').setAttribute('y2', y);
          const lb = $('.lb');
          lb.style.top = `${Math.max(0, Math.min(72, y - 18))}px`;
          lb.textContent = LS.t(`速度：${sp.toFixed(1)} MB/秒`, `Speed: ${sp.toFixed(1)} MB/s`);
          if (r.chance(0.15)) nm = F.fileName(r);
          $('.nm').textContent = nm;
          $('.eta').textContent = LS.eta(p.eta);
          $('.left').textContent = LS.t(`${LS.fmt(LS.lerp(items, 0, v))}（${(gb * (1 - v)).toFixed(1)} GB）`, `${LS.fmt(LS.lerp(items, 0, v))} (${(gb * (1 - v)).toFixed(1)} GB)`);
          yield 250;
        }
        $('.ttl').textContent = LS.t('已完成100%', '100% complete');
        $('.pct').textContent = LS.t('已完成100%', '100% complete');
        yield r.range(3, 8) * 1000;
      }
    });
  },
});
