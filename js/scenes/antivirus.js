LS.scene({
  id: 'antivirus',
  name: LS.t('防毒全機掃描', 'Antivirus full scan'),
  cat: 'app',
  title: LS.t('端點安全中心', 'Endpoint Security'),
  desc: LS.t('安全中心正在完整掃描：環形進度、檔案路徑快速滾動、已掃描數量、威脅0', 'Full security scan: progress ring, file paths racing by, files scanned, 0 threats'),
  mount(el, eng) {
    LS.css('antivirus', `
      .av { background: #f3f3f3; color: #1b1b1b; font: 14px/1.5 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; display: grid; grid-template-columns: 300px 1fr; }
      .av-nav { padding: 14px 8px; background: #ebebeb; }
      .av-nav .app { display: flex; align-items: center; gap: 10px; padding: 6px 12px 18px; font-size: 13px; }
      .av-nav .app i { width: 18px; height: 20px; border-radius: 3px 3px 9px 9px; background: #2a6fdb; }
      .av-nav div.it { display: flex; align-items: center; gap: 14px; padding: 9px 14px; border-radius: 4px; color: #1b1b1b; }
      .av-nav div.it i { width: 16px; height: 16px; border: 1.5px solid #555; border-radius: 4px; }
      .av-nav div.on { background: #fff; position: relative; }
      .av-nav div.on::before { content: ''; position: absolute; left: 0; top: 10px; bottom: 10px; width: 3px; border-radius: 2px; background: #2a6fdb; }
      .av-main { padding: 34px 48px; overflow: hidden; }
      .av-main h1 { margin: 0 0 6px; font-size: 28px; font-weight: 600; }
      .av-main .lead { color: #555; margin-bottom: 30px; }
      .av-card { display: flex; gap: 34px; align-items: center; padding: 26px 30px; background: #fff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); max-width: 980px; }
      .av-ring { position: relative; width: 150px; height: 150px; flex: none; }
      .av-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
      .av-ring circle { fill: none; stroke-width: 10; }
      .av-ring .bg { stroke: #e6e6e6; }
      .av-ring .fg { stroke: #2a6fdb; stroke-linecap: round; transition: stroke-dashoffset 0.6s; }
      .av-ring b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 30px; font-weight: 600; }
      .av-info h2 { margin: 0 0 12px; font-size: 18px; font-weight: 600; }
      .av-stats { display: grid; grid-template-columns: ${LS.t('130px', '180px')} 1fr; gap: 4px 12px; color: #333; }
      .av-stats span:nth-child(odd) { color: #666; }
      .av-path { margin-top: 14px; width: 640px; color: #666; font: 12.5px/1.5 Consolas, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .av-btn { display: inline-block; margin-top: 18px; padding: 5px 22px; border: 1px solid #c4c4c4; border-radius: 4px; background: #fbfbfb; }
      .av-list { margin-top: 26px; max-width: 980px; }
      .av-list h3 { font-size: 15px; font-weight: 600; margin: 0 0 8px; }
      .av-list div { display: flex; justify-content: space-between; padding: 10px 16px; background: #fff; border-bottom: 1px solid #eee; color: #444; font-size: 13px; }
      .av-ok { color: #107c10; }
    `);
    const r = eng.r;
    const F = LS.fake;
    const C = 2 * Math.PI * 64;
    el.classList.add('av');
    el.innerHTML = `
      <div class="av-nav"><div class="app"><i></i>${LS.t('端點安全中心', 'Endpoint Security')}</div>
        ${LS.t(['首頁', '病毒與威脅防護', '帳戶防護', '防火牆與網路保護', '應用程式與瀏覽器控制', '裝置安全性', '裝置效能與健康情況', '保護歷程記錄'], ['Home', 'Virus &amp; threat protection', 'Account protection', 'Firewall &amp; network protection', 'App &amp; browser control', 'Device security', 'Device performance &amp; health', 'Protection history']).map((t, i) => `<div class="it${i === 1 ? ' on' : ''}"><i></i>${t}</div>`).join('')}</div>
      <div class="av-main"><h1>${LS.t('病毒與威脅防護', 'Virus &amp; threat protection')}</h1><div class="lead">${LS.t('保護您的裝置免於威脅。', 'Protection for your device against threats.')}</div>
        <div class="av-card"><div class="av-ring"><svg viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="64"/><circle class="fg" cx="75" cy="75" r="64" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><b></b></div>
          <div class="av-info"><h2 class="ttl"></h2><div class="av-stats"><span>${LS.t('預估剩餘時間', 'Estimated time remaining')}</span><span class="eta"></span><span>${LS.t('已掃描檔案', 'Files scanned')}</span><span class="cnt"></span><span>${LS.t('經過時間', 'Elapsed time')}</span><span class="el"></span><span>${LS.t('發現的威脅', 'Threats found')}</span><span class="av-ok">0</span></div>
            <div class="av-path"></div><span class="av-btn">${LS.t('取消', 'Cancel')}</span></div></div>
        <div class="av-list"><h3>${LS.t('最近的掃描', 'Recent scans')}</h3><div><span>${LS.t('快速掃描', 'Quick scan')}</span><span class="av-ok">${LS.t('未發現任何威脅', 'No threats found.')}</span></div><div><span>${LS.t('安全性情報更新', 'Security intelligence update')}</span><span>${LS.t('版本', 'Version ')}1.421.${r.int(1000, 1999)}.0</span></div><div><span>${LS.t('上次完整掃描', 'Last full scan')}</span><span>${r.int(12, 40)}${LS.t('天前', ' days ago')}</span></div></div>
      </div>`;
    const $ = (s) => el.querySelector(s);
    const SCANS = LS.t([['正在執行完整掃描…', [1500, 2400]], ['正在掃描開機磁區…', [240, 600]], ['正在掃描記憶體與執行中的程序…', [300, 720]], ['正在掃描可移除式磁碟…', [300, 900]]],
      [['Full scan in progress...', [1500, 2400]], ['Scanning boot sectors...', [240, 600]], ['Scanning memory and running processes...', [300, 720]], ['Scanning removable drives...', [300, 900]]]);

    eng.run(function* () {
      let files = r.int(20000, 90000);
      for (let n = 0; ; n++) {
        const [t, sec] = SCANS[n % SCANS.length];
        $('.ttl').textContent = t;
        const p = eng.track(sec);
        const add = r.int(300000, 900000);
        const base = files;
        while (!p.done) {
          $('.fg').setAttribute('stroke-dashoffset', C * (1 - p.v));
          $('.av-ring b').textContent = `${Math.floor(p.v * 100)}%`;
          $('.eta').textContent = isFinite(p.eta) ? LS.hms(p.eta) : LS.t('計算中…', 'Calculating...');
          files = base + LS.lerp(0, add, p.v);
          $('.cnt').textContent = LS.fmt(files);
          $('.el').textContent = LS.hms(p.elapsed);
          $('.av-path').textContent = F.winPath(r);
          yield r.range(40, 160);
        }
        $('.ttl').textContent = LS.t('掃描完成，正在準備下一項掃描…', 'Scan complete. Preparing the next scan...');
        yield r.range(6, 15) * 1000;
      }
    });
  },
});
