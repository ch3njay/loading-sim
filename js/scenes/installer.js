LS.scene({
  id: 'installer',
  name: LS.t('安裝精靈', 'Setup wizard'),
  cat: 'app',
  title: LS.t('安裝程式', 'Setup'),
  desc: LS.t('傳統安裝視窗：按鈕灰掉、元件一個一個裝、進度條每裝一個就重來', 'Classic installer: grayed-out buttons, components one by one, bar resets for each'),
  mount(el, eng) {
    LS.css('installer', `
      .ins { width: 540px; background: #f0f0f0; border: 1px solid #6b6b6b; box-shadow: 0 18px 50px rgba(0,0,0,0.5); font-size: 12.5px; }
      .ins-t { display: flex; align-items: center; height: 30px; padding-left: 10px; background: #fff; border-bottom: 1px solid #ddd; }
      .ins-t span { flex: 1; }
      .ins-t b { width: 44px; text-align: center; font-weight: 400; color: #999; }
      .ins-h { display: flex; justify-content: space-between; padding: 12px 16px; background: #fff; border-bottom: 1px solid #c8c8c8; }
      .ins-h strong { display: block; font-size: 13px; margin-bottom: 4px; }
      .ins-h p { margin: 0 0 0 14px; color: #333; max-width: 380px; }
      .ins-logo { width: 52px; height: 52px; border-radius: 6px; background: linear-gradient(135deg, #4e8fd8, #1f4f9a); position: relative; flex: none; }
      .ins-logo::after { content: ''; position: absolute; inset: 14px; border: 3px solid rgba(255,255,255,0.9); border-radius: 50%; border-right-color: transparent; }
      .ins-b { padding: 22px 30px 26px; min-height: 170px; }
      .ins-st { margin-bottom: 8px; }
      .ins-path { height: 18px; margin-bottom: 10px; color: #555; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .ins-pb { height: 20px; border: 1px solid #a5a5a5; background: #e6e6e6; overflow: hidden; }
      .ins-pb i { display: block; height: 100%; width: 0; background: linear-gradient(#5fd35f, #22b022 50%, #1a9a1a); transition: width 0.3s linear; position: relative; overflow: hidden; }
      .ins-pb i::after { content: ''; position: absolute; top: 0; bottom: 0; width: 60px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent); animation: ins-shine 2.2s linear infinite; }
      @keyframes ins-shine { from { left: -60px; } to { left: 100%; } }
      .ins-comp { margin-top: 14px; color: #555; }
      .ins-f { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 14px; border-top: 1px solid #c8c8c8; }
      .ins-f span { min-width: 84px; padding: 3px 10px; border: 1px solid #adadad; background: #e1e1e1; text-align: center; }
      .ins-f .dis { color: #a0a0a0; border-color: #cfcfcf; background: #ececec; }
      .ins-f .gap { margin-left: 10px; }
    `);
    const r = eng.r;
    const F = LS.fake;
    const win = LS.desktop(el, eng);
    win.innerHTML = `<div class="ins"><div class="ins-t"><span class="ttl"></span><b>—</b><b>✕</b></div>
      <div class="ins-h"><div><strong>${LS.t('正在安裝', 'Installing')}</strong><p class="sub"></p></div><div class="ins-logo"></div></div>
      <div class="ins-b"><div class="ins-st"></div><div class="ins-path"></div><div class="ins-pb"><i></i></div><div class="ins-comp"></div></div>
      <div class="ins-f"><span class="dis">${LS.t('&lt; 上一步(B)', '&lt; <u>B</u>ack')}</span><span class="dis">${LS.t('下一步(N) &gt;', '<u>N</u>ext &gt;')}</span><span class="gap">${LS.t('取消', 'Cancel')}</span></div></div>`;
    const $ = (s) => win.querySelector(s);
    const PRODUCTS = LS.t([['企業端點代理程式', '7.4.2'], ['文件管理用戶端', '12.1'], ['VPN用戶端', '5.0.3'], ['印表機驅動程式套件', '2026.11'], ['統計製程管制軟體', '9.6']],
      [['Enterprise Endpoint Agent', '7.4.2'], ['Document Management Client', '12.1'], ['VPN Client', '5.0.3'], ['Printer Driver Package', '2026.11'], ['SPC Software', '9.6']]);
    const COMPS = LS.t(['.NET桌面執行階段8.0', 'Visual C++可轉散發套件', '核心服務', '網路篩選驅動程式', '使用者介面元件', '更新模組', '語言套件（繁體中文）', '說明文件'],
      ['.NET Desktop Runtime 8.0', 'Visual C++ Redistributable', 'Core services', 'Network filter driver', 'User interface components', 'Update module', 'Language pack (English)', 'Documentation']);
    const STEPS = LS.t(['正在複製新檔案', '正在註冊模組', '正在寫入登錄值', '正在建立捷徑', '正在安裝服務', '正在設定防火牆規則', '正在驗證數位簽章'],
      ['Copying new files', 'Registering modules', 'Writing system registry values', 'Creating shortcuts', 'Installing new services', 'Configuring firewall rules', 'Verifying digital signatures']);

    eng.run(function* () {
      for (let n = 0; ; n++) {
        const [name, ver] = PRODUCTS[n % PRODUCTS.length];
        $('.ttl').textContent = LS.t(`${name}${ver}安裝程式`, `${name} ${ver} Setup`);
        $('.sub').textContent = LS.t(`請稍候，安裝精靈正在安裝${name}。這可能需要數分鐘。`, `Please wait while the Setup Wizard installs ${name}. This may take several minutes.`);
        const comps = COMPS.slice().sort(() => r() - 0.5).slice(0, r.int(4, 7));
        for (let c = 0; c < comps.length; c++) {
          $('.ins-comp').textContent = LS.t(`元件${c + 1}/${comps.length}：${comps[c]}`, `Component ${c + 1} of ${comps.length}: ${comps[c]}`);
          const p = eng.track([120, 360]);
          let st = r.pick(STEPS);
          while (!p.done) {
            if (r.chance(0.04)) st = r.pick(STEPS);
            $('.ins-st').textContent = LS.t(`狀態：${st}`, `Status: ${st}`);
            $('.ins-path').textContent = st === LS.t('正在寫入登錄值', 'Writing system registry values') ? `HKEY_LOCAL_MACHINE\\SOFTWARE\\Corp\\${name}\\${r.hex(8).toUpperCase()}` : `C:\\Program Files\\Corp\\${name}\\${r.pick(['bin', 'lib', 'plugins', LS.t('locale\\zh-TW', 'locale\\en-US'), 'drivers'])}\\${F.winComp(r)}.${r.pick(['dll', 'exe', 'sys', 'json', 'mui'])}`;
            $('.ins-pb i').style.width = p.v * 100 + '%';
            yield r.range(120, 600);
          }
        }
        $('.ins-st').textContent = LS.t('狀態：正在完成安裝…', 'Status: Finishing installation...');
        $('.ins-path').textContent = '';
        $('.ins-comp').textContent = '';
        $('.ins-pb i').style.width = '100%';
        const p = eng.track([60, 180]);
        while (!p.done) yield 1000;
        $('.ins-st').textContent = LS.t('狀態：正在檢查是否有更新…', 'Status: Checking for updates...');
        $('.ins-pb i').style.width = '0';
        yield r.range(10, 25) * 1000;
      }
    });
  },
});
