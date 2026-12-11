LS.scene({
  id: 'bsod',
  name: LS.t('藍色當機畫面', 'Blue screen'),
  cat: 'os',
  title: 'Windows',
  desc: LS.t('藍底哭臉收集錯誤資訊，先卡在0%很久；重新啟動後自動修復、掃描磁碟，接著又當一次', 'Sad face collecting error info, stuck at 0% for ages; then Automatic Repair, a disk scan, and another crash'),
  mount(el, eng) {
    LS.css('bsod', `
      .bs { background: #0078d7; color: #fff; font-family: 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; font-weight: 300; }
      .bs-box { position: absolute; left: 10.5%; right: 8%; top: 14%; }
      .bs-face { margin: 0 0 40px -8px; font-size: 168px; line-height: 1; }
      .bs-t1 { max-width: 940px; font-size: 28px; line-height: 1.55; }
      .bs-pct { margin-top: 34px; font-size: 28px; }
      .bs-row { display: flex; gap: 24px; margin-top: 48px; }
      .bs-qr { width: 112px; height: 112px; flex: none; padding: 6px; background: #fff; }
      .bs-qr svg { display: block; width: 100%; height: 100%; shape-rendering: crispEdges; }
      .bs-info { font-size: 15px; line-height: 1.75; }
      .bs-info p { margin: 0 0 12px; }
      .bs-rep { position: absolute; left: 0; right: 0; top: 40%; display: none; text-align: center; font-size: 22px; line-height: 1.6; }
      .bs-rep .wspin { margin-bottom: 34px; }
      .bs-rep small { display: block; margin-top: 6px; font-size: 18px; opacity: 0.85; }
      .bs.dark { background: #000; }
      .bs.dark .bs-box { display: none; }
      .bs.rep .bs-rep { display: block; }
    `);
    const r = eng.r;
    // 假QR碼：三個定位框加亂數方塊，掃不出東西
    const N = 25;
    let d = '';
    for (const [x, y] of [[0, 0], [N - 7, 0], [0, N - 7]]) d += `M${x},${y}h7v7h-7zM${x + 1},${y + 1}v5h5v-5zM${x + 2},${y + 2}h3v3h-3z`;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const inFinder = (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
        if (!inFinder && r.chance(0.5)) d += `M${x},${y}h1v1h-1z`;
      }
    }
    el.classList.add('bs');
    el.innerHTML = `<div class="bs-box"><div class="bs-face">:(</div>
      <div class="bs-t1">${LS.t('您的電腦發生問題，因此必須重新啟動。我們只會收集一些錯誤資訊，然後就會為您重新啟動。', "Your PC ran into a problem and needs to restart. We're just collecting some error info, and then we'll restart for you.")}</div>
      <div class="bs-pct"></div>
      <div class="bs-row"><div class="bs-qr"><svg viewBox="0 0 ${N} ${N}"><path d="${d}" fill="#000" fill-rule="evenodd"/></svg></div>
        <div class="bs-info"></div></div></div>
      <div class="bs-rep"><div class="wspin">${'<i></i>'.repeat(5)}</div><div class="bs-msg"></div></div>`;
    const pct = el.querySelector('.bs-pct');
    const info = el.querySelector('.bs-info');
    const msg = el.querySelector('.bs-msg');
    const STOPS = ['CRITICAL_PROCESS_DIED', 'IRQL_NOT_LESS_OR_EQUAL', 'PAGE_FAULT_IN_NONPAGED_AREA', 'SYSTEM_SERVICE_EXCEPTION', 'KMODE_EXCEPTION_NOT_HANDLED', 'DPC_WATCHDOG_VIOLATION', 'MEMORY_MANAGEMENT', 'UNEXPECTED_STORE_EXCEPTION', 'VIDEO_TDR_FAILURE', 'NTFS_FILE_SYSTEM'];
    const MODS = ['ntfs.sys', 'ndis.sys', 'storport.sys', 'dxgkrnl.sys', 'tcpip.sys', 'win32kfull.sys', 'Wdf01000.sys'];

    const mode = (cls) => {
      el.classList.remove('dark', 'rep');
      if (cls) cls.split(' ').forEach((c) => el.classList.add(c));
    };
    function* wait(m, sec) {
      msg.innerHTML = m;
      const p = eng.track(sec, { stall: false, tail: false });
      while (!p.done) yield 500;
    }

    eng.run(function* () {
      for (let n = 0; ; n++) {
        mode('');
        const mod = r.chance(0.5) ? LS.t('<br>失敗的項目：', '<br>What failed: ') + r.pick(MODS) : '';
        info.innerHTML = LS.t(`<p>如需此問題的詳細資訊及可能的修正，請瀏覽https://www.windows.com/stopcode</p>
          <p>如果您要連絡支援人員，請提供下列資訊：<br>停止代碼：${STOPS[n % STOPS.length]}${mod}</p>`, `<p>For more information about this issue and possible fixes, visit https://www.windows.com/stopcode</p>
          <p>If you call a support person, give them this info:<br>Stop code: ${STOPS[n % STOPS.length]}${mod}</p>`);
        // 真的當機畫面常在0%停很久，之後一段一段跳
        pct.textContent = LS.t('已完成0%', '0% complete');
        // 縮圖只預跑20秒，拉長0%停留，讓卡片顯示藍底畫面
        const hold = eng.track(eng.thumb && !n ? [600, 900] : [40, 150], { stall: false, tail: false });
        while (!hold.done) yield 500;
        const p = eng.track([180, 420]);
        while (!p.done) {
          pct.textContent = LS.t(`已完成${Math.floor(p.v * 20) * 5}%`, `${Math.floor(p.v * 20) * 5}% complete`);
          yield 500;
        }
        pct.textContent = LS.t('已完成100%', '100% complete');
        yield r.range(2, 5) * 1000;

        // 重新啟動後進自動修復
        mode('dark');
        yield r.range(4, 10) * 1000;
        mode('dark rep');
        yield* wait(LS.t('正在準備自動修復', 'Preparing Automatic Repair'), [60, 200]);
        yield* wait(LS.t('正在診斷您的電腦', 'Diagnosing your PC'), [90, 300]);
        if (r.chance(0.6)) {
          const q = eng.track([600, 1500]);
          while (!q.done) {
            msg.innerHTML = LS.t(`正在掃描及修復磁碟機(C:)：已完成${Math.floor(q.v * 100)}%<small>這可能需要超過一小時才能完成。</small>`, `Scanning and repairing drive (C:): ${Math.floor(q.v * 100)}% complete<small>This might take over an hour to complete.</small>`);
            yield 1000;
          }
        }
        yield* wait(LS.t('正在重新啟動', 'Restarting'), [15, 40]);
        mode('dark');
        yield r.range(3, 8) * 1000;
      }
    });
  },
});
