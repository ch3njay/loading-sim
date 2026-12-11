LS.scene({
  id: 'gpo',
  name: LS.t('登入套用原則', 'Sign-in policies'),
  cat: 'os',
  title: 'Windows',
  desc: LS.t('公司電腦登入畫面：歡迎、請等候群組原則用戶端、一條一條套用原則，登出後又重來', 'Work PC sign-in: Welcome, wait for the Group Policy Client, policies one by one, then sign out and repeat'),
  mount(el, eng) {
    LS.css('gpo', `
      .gp { background: radial-gradient(900px 640px at 22% 28%, #2f5d84 0%, transparent 70%), radial-gradient(820px 700px at 82% 78%, #4a3f78 0%, transparent 70%), radial-gradient(700px 500px at 60% 10%, #1f6b6b 0%, transparent 70%), linear-gradient(135deg, #18222f, #1a2636); color: #fff; font-family: 'Segoe UI Variable Display', 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; transition: background 0.6s; }
      .gp::before { content: ''; position: absolute; inset: 0; background: rgba(10, 14, 22, 0.28); }
      .gp-c { position: absolute; left: 0; right: 0; top: 50%; z-index: 1; transform: translateY(-50%); text-align: center; }
      .gp-av { width: 192px; height: 192px; margin: 0 auto 30px; border-radius: 50%; background: rgba(255, 255, 255, 0.16); display: grid; place-items: center; }
      .gp-av svg { width: 100px; height: 100px; }
      .gp-ring { width: 40px; height: 40px; margin: 0 auto 20px; }
      .gp-ring svg { display: block; width: 100%; height: 100%; animation: gp-rot 2s linear infinite; }
      .gp-ring circle { fill: none; stroke: #fff; stroke-width: 3; stroke-linecap: round; animation: gp-dash 1.6s ease-in-out infinite; }
      @keyframes gp-rot { to { transform: rotate(360deg); } }
      @keyframes gp-dash { 0% { stroke-dasharray: 1 120; stroke-dashoffset: 0; } 50% { stroke-dasharray: 70 120; stroke-dashoffset: -18; } 100% { stroke-dasharray: 1 120; stroke-dashoffset: -112; } }
      .gp-msg { font-size: 22px; line-height: 1.5; }
      .gp-icons { position: absolute; right: 30px; bottom: 28px; z-index: 1; display: flex; gap: 26px; }
      .gp-icons svg { width: 22px; height: 22px; fill: none; stroke: #fff; stroke-width: 1.5; stroke-linecap: round; }
      .gp.noav .gp-av { display: none; }
      .gp.black { background: #000; }
      .gp.black::before, .gp.black > * { display: none; }
    `);
    const r = eng.r;
    el.classList.add('gp');
    el.innerHTML = `<div class="gp-c">
        <div class="gp-av"><svg viewBox="0 0 100 100"><circle cx="50" cy="36" r="18" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M16 88c4-18 18-28 34-28s30 10 34 28" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg></div>
        <div class="gp-ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/></svg></div>
        <div class="gp-msg"></div></div>
      <div class="gp-icons">
        <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/></svg>
        <svg viewBox="0 0 24 24"><circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3 6M12 15l3 6"/></svg>
        <svg viewBox="0 0 24 24"><path d="M12 3v8"/><path d="M7.2 6.2a8 8 0 1 0 9.6 0"/></svg></div>`;
    const msg = el.querySelector('.gp-msg');
    const POL = LS.t(['登錄', '磁碟機對應', '印表機', '排定的工作', '資料夾重新導向', '網際網路設定', '電源選項', '本機使用者和群組', '安全性', '軟體安裝', '服務', '檔案', '環境', '區域選項'],
      ['Registry', 'Drive Maps', 'Printers', 'Scheduled Tasks', 'Folders', 'Internet Settings', 'Power Options', 'Local Users and Groups', 'Devices', 'Applications', 'Services', 'Files', 'Environment', 'Regional Options']);
    const WAITS = LS.t(['請等候群組原則用戶端', '請等候使用者設定檔服務', '請等候本機工作階段管理員', '正在執行登入指令碼'], ['Please wait for the Group Policy Client', 'Please wait for the User Profile Service', 'Please wait for the Local Session Manager', 'Running logon scripts']);

    function* say(text, sec) {
      msg.textContent = text;
      const p = eng.track(sec, { stall: false, tail: false });
      while (!p.done) yield 500;
    }

    eng.run(function* () {
      for (let n = 0; ; n++) {
        el.classList.remove('noav', 'black');
        yield* say(LS.t('歡迎', 'Welcome'), [15, 50]);
        el.classList.add('noav');
        yield* say(WAITS[n % WAITS.length], [40, 150]);
        yield* say(LS.t('正在套用使用者設定…', 'Applying user settings...'), [20, 60]);
        // 每輪挑幾條原則，順序打亂
        const list = POL.slice().sort(() => r() - 0.5).slice(0, r.int(4, 8));
        for (const p of list) yield* say(LS.t(`正在套用群組原則${p}原則…`, `Applying Group Policy ${p} policy...`), [15, 90]);
        yield* say(LS.t('正在準備Windows', 'Preparing Windows'), [40, 150]);
        el.classList.add('black');
        yield r.range(3, 8) * 1000;
        el.classList.remove('black');
        yield* say(LS.t('正在登出', 'Signing out'), [20, 60]);
        yield* say(LS.t('正在套用電腦設定…', 'Applying computer settings...'), [30, 120]);
      }
    });
  },
});
