LS.scene({
  id: 'sso',
  name: LS.t('SSO登入轉址', 'SSO sign-in redirect'),
  cat: 'ent',
  title: LS.t('登入中…', 'Signing in...'),
  desc: LS.t('單一登入頁：驗證身分、檢查裝置、轉址，最後工作階段過期又從頭再來', 'Single sign-on page: verify identity, check the device, redirect; then the session expires and it starts over'),
  mount(el, eng) {
    LS.css('sso', `
      .sso { background: linear-gradient(160deg, #eef2f7, #e3e9f1); color: #1f2937; font: 14px/1.6 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; }
      .sso-card { position: absolute; left: 50%; top: 45%; transform: translate(-50%, -50%); width: 440px; padding: 40px 44px 30px; background: #fff; border-radius: 10px; box-shadow: 0 2px 6px rgba(15,23,42,0.06), 0 24px 60px -30px rgba(15,23,42,0.35); overflow: hidden; }
      .sso-pb { position: absolute; left: 0; right: 0; top: 0; height: 3px; overflow: hidden; }
      .sso-pb i { position: absolute; top: 0; bottom: 0; width: 30%; background: #2563eb; animation: sso-mq 1.5s cubic-bezier(0.4,0,0.2,1) infinite; }
      @keyframes sso-mq { from { left: -30%; } to { left: 100%; } }
      .sso-brand { display: flex; align-items: center; gap: 10px; margin-bottom: 28px; font-weight: 600; font-size: 15px; color: #334155; }
      .sso-st { display: flex; align-items: center; gap: 14px; min-height: 44px; }
      .sso-ring { width: 28px; height: 28px; flex: none; border: 3px solid #dbe3ee; border-top-color: #2563eb; border-radius: 50%; animation: sso-rot 0.9s linear infinite; }
      @keyframes sso-rot { to { transform: rotate(360deg); } }
      .sso-msg { font-size: 18px; color: #0f172a; }
      .sso-sub { margin: 10px 0 0 42px; color: #64748b; font-size: 13px; min-height: 21px; }
      .sso-url { margin-top: 26px; padding: 8px 10px; border-radius: 6px; background: #f1f5f9; color: #64748b; font: 12px/1.5 Consolas, monospace; word-break: break-all; min-height: 40px; }
      .sso-foot { margin-top: 24px; padding-top: 14px; border-top: 1px solid #eef2f7; color: #94a3b8; font-size: 12px; display: flex; justify-content: space-between; }
      .sso.blank .sso-card { display: none; }
      .sso.blank { background: #fff; }
      .sso-wait { position: absolute; left: 50%; top: 45%; width: 30px; height: 30px; margin: -15px; border: 3px solid #e5e7eb; border-top-color: #9ca3af; border-radius: 50%; animation: sso-rot 0.9s linear infinite; display: none; }
      .sso.blank .sso-wait { display: block; }
    `);
    const r = eng.r;
    const F = LS.fake;
    el.classList.add('sso');
    el.innerHTML = `
      <div class="sso-card"><div class="sso-pb"><i></i></div>
        <div class="sso-brand"><svg width="26" height="26" viewBox="0 0 26 26"><path d="M13 2 4 6v6c0 6 4 10 9 12 5-2 9-6 9-12V6z" fill="#2563eb"/><path d="m9 13 3 3 5-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${LS.t('企業單一登入', 'Corporate Single Sign-On')}</div>
        <div class="sso-st"><div class="sso-ring"></div><div class="sso-msg"></div></div>
        <div class="sso-sub"></div>
        <div class="sso-url"></div>
        <div class="sso-foot"><span>${LS.t('需要協助請聯絡IT服務台', 'Need help? Contact the IT Service Desk')}</span><span>v4.12.3</span></div>
      </div><div class="sso-wait"></div>`;
    const $ = (s) => el.querySelector(s);
    const msg = $('.sso-msg');
    const sub = $('.sso-sub');
    const url = $('.sso-url');
    const apps = LS.t([['電子簽核系統', 'eflow'], ['人資入口網站', 'hr'], ['製造執行系統', 'mes'], ['報表中心', 'report'], ['文件管理系統', 'dms']], [['E-Approval System', 'eflow'], ['HR Portal', 'hr'], ['MES', 'mes'], ['Report Center', 'report'], ['Document Center', 'dms']]);
    const state = () => r.hex(32);

    function* step(m, s, u, sec) {
      msg.textContent = m;
      sub.textContent = s;
      if (u) url.textContent = u;
      const p = eng.track(sec, { tail: false });
      while (!p.done) yield 500;
    }

    eng.run(function* () {
      for (let n = 0; ; n++) {
        const [app, code] = apps[n % apps.length];
        el.classList.remove('blank');
        yield* step(LS.t('正在驗證您的身分…', 'Verifying your identity...'), LS.t('使用Windows整合式驗證', 'Using Windows Integrated Authentication'), `https://sso.corp.local/adfs/ls/?client-request-id=${F.guid(r).toLowerCase()}&wa=wsignin1.0`, [40, 120]);
        yield* step(LS.t('正在確認裝置合規性…', 'Checking device compliance...'), LS.t('檢查裝置憑證與端點防護狀態', 'Checking certificate and endpoint protection'), '', [30, 90]);
        yield* step(LS.t('正在檢查多重要素驗證…', 'Checking MFA requirements...'), LS.t('已使用記住的裝置，略過驗證碼', 'Remembered device, skipping verification code'), '', [20, 60]);
        yield* step(LS.t(`正在轉址至${app}…`, `Redirecting to ${app}...`), LS.t('請勿關閉此視窗', 'Please do not close this window'), `https://${code}.corp.local/oauth2/callback?code=${r.hex(48)}&state=${state()}&session_state=${F.guid(r).toLowerCase()}`, [30, 90]);
        // 轉址中：一片白加小轉圈
        el.classList.add('blank');
        const p = eng.track([20, 60], { tail: false });
        while (!p.done) yield 500;
        el.classList.remove('blank');
        yield* step(LS.t('工作階段已過期，正在重新驗證…', 'Session expired. Signing in again...'), `${LS.t('錯誤代碼：', 'Error code: ')}AADSTS${r.int(50000, 70000)}${LS.t('，系統將自動重試', '. Retrying automatically.')}`, `https://sso.corp.local/oauth2/authorize?client_id=${F.guid(r).toLowerCase()}&response_type=code&redirect_uri=https%3A%2F%2F${code}.corp.local%2Foauth2%2Fcallback&prompt=none`, [15, 40]);
      }
    });
  },
});
