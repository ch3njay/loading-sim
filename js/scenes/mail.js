LS.scene({
  id: 'mail',
  name: LS.t('郵件同步', 'Mail sync'),
  cat: 'ent',
  title: LS.t('收件匣 - 工作信箱 - 郵件', 'Inbox - Work - Outlook'),
  desc: LS.t('郵件程式同步資料夾：狀態列一封一封數、新信陸續進來，讀取窗格一直在下載郵件內容', 'Mail client syncing folders: status bar counts item by item, new mail trickles in, reading pane keeps downloading'),
  mount(el, eng) {
    LS.css('mail', `
      .ml { display: grid; grid-template-rows: 30px 34px 46px minmax(0, 1fr) 24px; background: #f3f2f1; color: #201f1e; font: 13px/1.45 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; }
      .ml-ttl { position: relative; display: flex; align-items: center; justify-content: center; background: #1e5f9e; color: #fff; font-size: 12px; }
      .ml-ttl .wb { position: absolute; right: 0; top: 0; display: flex; }
      .ml-ttl .wb b { width: 46px; height: 30px; display: grid; place-items: center; font-weight: 400; }
      .ml-tabs { display: flex; align-items: flex-end; gap: 4px; padding: 0 10px; background: #fff; }
      .ml-tabs span { padding: 6px 12px; color: #424242; }
      .ml-tabs .on { color: #1e5f9e; font-weight: 600; box-shadow: inset 0 -2px #1e5f9e; }
      .ml-tool { display: flex; align-items: center; gap: 4px; padding: 0 10px; background: #fff; border-top: 1px solid #edebe9; border-bottom: 1px solid #e1dfdd; }
      .ml-tool span { display: flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 4px; color: #323130; }
      .ml-tool span i { width: 16px; height: 16px; border-radius: 3px; background: var(--c); }
      .ml-tool .new { background: #1e5f9e; color: #fff; }
      .ml-tool .new i { background: #fff; opacity: 0.85; }
      .ml-tool .sep { width: 1px; height: 24px; margin: 0 4px; padding: 0; background: #e1dfdd; }
      .ml-main { display: grid; grid-template-columns: 250px 440px 1fr; min-height: 0; }
      .ml-fold { padding: 8px 0; overflow: hidden; background: #fff; border-right: 1px solid #e1dfdd; }
      .ml-fold div { display: flex; justify-content: space-between; padding: 4px 14px 4px 30px; color: #323130; }
      .ml-fold .h { margin-top: 8px; padding-left: 12px; font-weight: 600; }
      .ml-fold .on { background: #cfe4fa; }
      .ml-fold b { color: #1e5f9e; }
      .ml-fold span { color: #605e5c; }
      .ml-list { display: flex; flex-direction: column; min-height: 0; background: #fff; border-right: 1px solid #e1dfdd; }
      .ml-lh { padding: 10px 14px 0; }
      .ml-search { padding: 6px 10px; border: 1px solid #d1d1d1; border-radius: 4px; color: #8a8886; }
      .ml-filt { display: flex; gap: 18px; margin-top: 10px; color: #605e5c; }
      .ml-filt span { padding-bottom: 6px; }
      .ml-filt .on { color: #1e5f9e; font-weight: 600; box-shadow: inset 0 -2px #1e5f9e; }
      .ml-filt .sort { margin-left: auto; }
      .ml-rows { flex: 1; overflow: hidden; border-top: 1px solid #edebe9; }
      .ml-g { padding: 6px 14px; background: #faf9f8; color: #605e5c; font-size: 12px; font-weight: 600; }
      .ml-row { position: relative; padding: 8px 14px 9px 22px; border-bottom: 1px solid #f3f2f1; }
      .ml-row .a { display: flex; justify-content: space-between; gap: 10px; }
      .ml-row .s, .ml-row .p { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .ml-row .p, .ml-row .t { color: #605e5c; font-size: 12px; }
      .ml-row.u::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: #1e5f9e; }
      .ml-row.u b, .ml-row.u .s { font-weight: 600; }
      .ml-row.u .s, .ml-row.u .t { color: #1e5f9e; }
      .ml-row.sel { background: #cfe4fa; }
      .ml-row.new { animation: ml-in 0.5s ease-out; }
      @keyframes ml-in { from { opacity: 0; transform: translateY(-8px); } }
      .ml-read { padding: 22px 30px; overflow: hidden; background: #fff; }
      .ml-read h2 { margin: 0 0 16px; font-size: 20px; font-weight: 600; }
      .ml-from { display: flex; align-items: center; gap: 12px; }
      .ml-av { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--c); color: #fff; font-weight: 600; }
      .ml-from small { display: block; color: #605e5c; font-size: 12px; }
      .ml-bar { display: flex; align-items: center; gap: 10px; margin: 18px 0; padding: 8px 12px; border-radius: 4px; background: #f3f2f1; }
      .ml-spin { width: 16px; height: 16px; flex: none; border: 2px solid #c8c6c4; border-top-color: #1e5f9e; border-radius: 50%; animation: ml-rot 0.9s linear infinite; }
      @keyframes ml-rot { to { transform: rotate(360deg); } }
      .ml-sk div { height: 12px; margin: 14px 0; border-radius: 6px; background: linear-gradient(90deg, #f0f0f0 25%, #e2e2e2 50%, #f0f0f0 75%); background-size: 200% 100%; animation: ml-sh 1.4s linear infinite; }
      @keyframes ml-sh { from { background-position: 200% 0; } to { background-position: -200% 0; } }
      .ml-att { display: inline-flex; align-items: center; gap: 8px; margin: 18px 0 6px; padding: 8px 12px; border: 1px solid #e1dfdd; border-radius: 4px; }
      .ml-att i { width: 18px; height: 22px; border-radius: 2px; background: #217346; }
      .ml-body p { margin: 0 0 12px; line-height: 1.8; }
      .ml-st { display: flex; align-items: center; gap: 22px; padding: 0 12px; background: #f3f2f1; border-top: 1px solid #e1dfdd; font-size: 12px; color: #323130; white-space: nowrap; }
      .ml-st .grow { flex: 1; display: flex; align-items: center; gap: 10px; }
      .ml-pb { width: 120px; height: 6px; overflow: hidden; border-radius: 3px; background: #e1dfdd; }
      .ml-pb i { display: block; height: 100%; background: #1e5f9e; }
      .ml-dlg { position: absolute; left: 50%; top: 46%; display: none; width: 580px; transform: translate(-50%, -50%); background: #fff; border: 1px solid #c8c6c4; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28); }
      .ml.dlg .ml-dlg { display: block; }
      .ml-dlg .dt { display: flex; justify-content: space-between; padding: 8px 14px; font-size: 12px; }
      .ml-dlg .bd { padding: 6px 20px 18px; }
      .ml-dlg .ml-pb { width: 100%; height: 14px; margin: 8px 0 12px; border-radius: 0; }
      .ml-dlg .btns { display: flex; justify-content: flex-end; gap: 8px; }
      .ml-dlg .btns span { padding: 4px 16px; border: 1px solid #8a8886; border-radius: 2px; }
      .ml-dlg .tbl { margin-top: 14px; border: 1px solid #e1dfdd; }
      .ml-dlg .tbl div { display: grid; grid-template-columns: 1.4fr 1fr 0.8fr; padding: 4px 10px; }
      .ml-dlg .tbl .th { background: #f3f2f1; color: #605e5c; }
    `);
    const r = eng.r;
    const F = LS.fake;
    el.classList.add('ml');
    const tool = [[LS.t('新增郵件', 'New Email'), '#fff', 'new'], [LS.t('刪除', 'Delete'), '#a4262c'], [LS.t('封存', 'Archive'), '#8a8886'], 0, [LS.t('回覆', 'Reply'), '#0f6cbd'], [LS.t('全部回覆', 'Reply All'), '#0f6cbd'], [LS.t('轉寄', 'Forward'), '#0f6cbd'], 0, [LS.t('移動', 'Move'), '#c19c00'], [LS.t('規則', 'Rules'), '#8764b8'], 0, [LS.t('傳送/接收所有資料夾', 'Send/Receive All Folders'), '#038387']];
    el.innerHTML = `<div class="ml-ttl">${LS.t('收件匣 - 工作信箱 - 郵件', 'Inbox - Work - Outlook')}<div class="wb"><b>—</b><b>□</b><b>✕</b></div></div>
      <div class="ml-tabs">${LS.t(['檔案', '常用', '傳送/接收', '資料夾', '檢視', '說明'], ['File', 'Home', 'Send / Receive', 'Folder', 'View', 'Help']).map((t, i) => `<span${i === 1 ? ' class="on"' : ''}>${t}</span>`).join('')}</div>
      <div class="ml-tool">${tool.map((t) => (t ? `<span${t[2] ? ` class="${t[2]}"` : ''}><i style="--c:${t[1]}"></i>${t[0]}</span>` : '<span class="sep"></span>')).join('')}</div>
      <div class="ml-main">
        <div class="ml-fold"><div class="h">▾ ${LS.t('我的最愛', 'Favorites')}</div><div class="on">${LS.t('收件匣', 'Inbox')}<b class="ub"></b></div><div>${LS.t('寄件備份', 'Sent Items')}</div><div>${LS.t('刪除的郵件', 'Deleted Items')}<span>14</span></div>
          <div class="h">▾ ${LS.t('工作信箱', 'Work')}</div><div>${LS.t('收件匣', 'Inbox')}<b class="ub"></b></div><div>${LS.t('草稿', 'Drafts')}<span>[3]</span></div><div>${LS.t('寄件備份', 'Sent Items')}</div><div>${LS.t('刪除的郵件', 'Deleted Items')}<span>14</span></div><div>${LS.t('封存', 'Archive')}</div><div>▸ ${LS.t('專案', 'Projects')}</div><div>${LS.t('系統通知', 'Notifications')}<b>87</b></div><div>${LS.t('垃圾郵件', 'Junk Email')}</div><div>${LS.t('RSS摘要', 'RSS Feeds')}</div><div>${LS.t('搜尋資料夾', 'Search Folders')}</div></div>
        <div class="ml-list"><div class="ml-lh"><div class="ml-search">${LS.t('搜尋目前信箱', 'Search Current Mailbox')}</div><div class="ml-filt"><span class="on">${LS.t('全部', 'All')}</span><span>${LS.t('未讀', 'Unread')}</span><span class="sort">${LS.t('依日期 ↓', 'By Date ↓')}</span></div></div><div class="ml-rows"></div></div>
        <div class="ml-read"></div>
      </div>
      <div class="ml-st"><span class="cnt"></span><span class="grow"><span class="msg"></span><span class="ml-pb"><i></i></span></span><span class="conn"></span><span>100%</span></div>
      <div class="ml-dlg"><div class="dt">${LS.t('郵件傳送/接收進度', 'Outlook Send/Receive Progress')}<span>✕</span></div><div class="bd"><div class="dl"></div><div class="ml-pb"><i></i></div>
        <div class="btns"><span>${LS.t('取消全部', 'Cancel All')}</span><span>${LS.t('&lt;&lt;詳細資料', '&lt;&lt; Details')}</span></div><div class="tbl"></div></div></div>`;
    const $ = (s) => el.querySelector(s);
    const rowsEl = $('.ml-rows');
    const read = $('.ml-read');
    const stMsg = $('.ml-st .msg');
    const stPb = $('.ml-st .ml-pb');
    const stBar = $('.ml-st .ml-pb i');

    const SUR = LS.t('陳林黃張李王吳劉蔡楊許鄭謝郭洪曾'.split(''), ['Chen', 'Miller', 'Huang', 'Johnson', 'Lee', 'Wang', 'Garcia', 'Liu', 'Smith', 'Nguyen', 'Brown', 'Davis', 'Patel', 'Kim', 'Wilson', 'Taylor']);
    const GIV = LS.t(['怡君', '志明', '雅婷', '家豪', '淑芬', '建宏', '佳穎', '俊傑', '美玲', '冠廷', '詩涵', '宗翰', '郁婷', '承恩'], ['Emily', 'Michael', 'Sarah', 'David', 'Jessica', 'Kevin', 'Amanda', 'Jason', 'Michelle', 'Ryan', 'Rachel', 'Brian', 'Lauren', 'Daniel']);
    const SYS = LS.t(['電子簽核系統', 'IT服務台', '報表中心', '人資部', '資安中心', '行政部'], ['E-Approval System', 'IT Service Desk', 'Report Center', 'HR', 'Information Security', 'Administration']);
    const SUBJ = LS.t(['RE: 11月出貨排程確認', 'FW: 品質週報W49', '【電子簽核】請購單PR-2026-11873待您簽核', '【系統通知】您的密碼將於7天後到期', '會議邀請：專案週會（週四14:00）', 'RE: RE: 客戶抱怨回覆草稿', '產能日報_20261209', '【資安宣導】年底釣魚郵件增加，請提高警覺', '請協助確認採購明細', 'RE: 設備保養排程調整', '【教育訓練】AI工具使用說明會報名', 'FW: 年度預算第3版', '測試環境維護公告（12/12 22:00起）', 'RE: 樣品寄送進度', '專案文件已更新，請參閱共用資料夾', 'RE: 報表欄位調整需求', '12月值班表', 'RE: 伺服器擴充評估', '【電子簽核】出差申請單待您簽核', 'FW: 供應商稽核結果', 'RE: 系統上線檢核表'],
      ['RE: November shipment schedule confirmation', 'FW: Quality Weekly Report W49', '[E-Approval] Purchase requisition PR-2026-11873 awaits your approval', '[System Notice] Your password will expire in 7 days', 'Invitation: Weekly Project Meeting (Thu 2:00 PM)', 'RE: RE: Draft reply to customer complaint', 'Daily Capacity Report_20261209', '[Security Awareness] Year-end phishing is on the rise, stay alert', 'Please help confirm the purchase details', 'RE: Equipment maintenance schedule change', '[Training] Register for the AI tools briefing', 'FW: Annual budget, version 3', 'Test environment maintenance (from 12/12 10:00 PM)', 'RE: Sample shipment status', 'Project documents updated, see the shared folder', 'RE: Report field change request', 'December on-call schedule', 'RE: Server expansion assessment', '[E-Approval] Business trip request awaits your approval', 'FW: Supplier audit results', 'RE: Go-live checklist']);
    const PREV = LS.t(['附件為更新後的版本，請協助於週五前確認，謝謝。', '收到，我這邊會再跟產線確認時間。', '請於期限內完成簽核，逾期系統將自動退回。', '提醒您，近期有偽冒IT服務台的郵件，請勿點擊不明連結。', '大家好，本週會議改到3樓會議室，議程如附件。', '這部分我們已經修正，麻煩再幫忙看一次。', '系統自動寄送，請勿直接回覆此郵件。', '我先整理一版給你，有問題再討論。', '想請教一下這個欄位的定義，是否包含退貨？', '詳細資料如下表，再請協助轉知相關同仁。'],
      ['Attached is the updated version. Please confirm by Friday. Thanks.', "Got it. I'll double-check the timing with the production line.", 'Please approve before the deadline. Overdue requests are returned automatically.', 'Reminder: phishing emails impersonating the IT Service Desk are going around. Do not click unknown links.', "Hi all, this week's meeting moves to the 3rd floor conference room. Agenda attached.", "We've fixed this part. Could you take another look?", 'This message was sent automatically. Please do not reply to this email.', "I'll put together a first draft, and we can discuss any questions.", 'Quick question about this field: does it include returns?', 'Details are in the table below. Please pass this on to the relevant colleagues.']);
    const COLORS = ['#c239b3', '#0078d4', '#038387', '#ca5010', '#8764b8', '#498205', '#986f0b', '#d13438'];
    const clock = (d) => LS.t(`${d.getHours() < 12 ? '上午' : '下午'}${LS.pad(d.getHours() % 12 || 12)}:${LS.pad(d.getMinutes())}`, `${d.getHours() % 12 || 12}:${LS.pad(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}`);
    const person = () => {
      const s = r.pick(SUR);
      const g = r.pick(GIV);
      return LS.t(s + g, `${g} ${s}`);
    };
    const mk = (t, u) => ({ from: r.chance(0.3) ? r.pick(SYS) : person(), subj: r.pick(SUBJ), prev: r.pick(PREV), t, u, c: r.pick(COLORS), att: r.chance(0.4) ? F.fileName(r) : '' });
    const rowHtml = (m) => `<div class="a"><b>${m.from}</b><span class="t">${m.t}</span></div><div class="s">${LS.esc(m.subj)}</div><div class="p">${m.prev}</div>`;
    const addRow = (m, before) => {
      m.el = LS.h('div', 'ml-row' + (m.u ? ' u' : ''), rowHtml(m));
      rowsEl.insertBefore(m.el, before || null);
      return m;
    };

    // 初始清單：今天、昨天、上週
    let unread = r.int(120, 400);
    const items = r.int(15000, 22000);
    const mails = [];
    const now = new Date();
    let t = now.getTime();
    rowsEl.appendChild(LS.h('div', 'ml-g', LS.t('今天', 'Today')));
    const todayHead = rowsEl.lastChild;
    for (let i = 0; i < 6; i++) mails.push(addRow(mk(clock(new Date((t -= r.int(5, 50) * 60000))), r.chance(0.5))));
    rowsEl.appendChild(LS.h('div', 'ml-g', LS.t('昨天', 'Yesterday')));
    for (let i = 0; i < 8; i++) mails.push(addRow(mk(clock(new Date(now.getTime() - 86400000 - r.int(0, 9) * 3600000)), r.chance(0.15))));
    rowsEl.appendChild(LS.h('div', 'ml-g', LS.t('上週', 'Last Week')));
    for (let i = 0; i < 10; i++) {
      const d = new Date(now.getTime() - r.int(2, 8) * 86400000);
      mails.push(addRow(mk(LS.t(`${d.getMonth() + 1}/${d.getDate()}`, `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}`), false)));
    }
    const paintCount = () => {
      $('.ml-st .cnt').textContent = LS.t(`項目：${LS.fmt(items)}　未讀：${unread}`, `Items: ${LS.fmt(items)}　Unread: ${unread}`);
      el.querySelectorAll('.ub').forEach((b) => (b.textContent = unread));
    };
    paintCount();

    // 新信進來：插在「今天」最上面，清單最多留30封
    const arrive = () => {
      const m = mk(clock(new Date()), true);
      addRow(m, todayHead.nextSibling).el.classList.add('new');
      mails.unshift(m);
      unread++;
      while (mails.length > 30) mails.pop().el.remove();
      paintCount();
    };

    // 讀取窗格
    const showMail = (m, loading) => {
      mails.forEach((x) => x.el.classList.toggle('sel', x === m));
      const head = `<h2>${LS.esc(m.subj)}</h2><div class="ml-from"><div class="ml-av" style="--c:${m.c}">${m.from[0]}</div><div>${m.from}<small>${LS.t('收件者：', 'To: ')}${r.pick(F.dept)}${LS.t('；副本：', '　Cc: ')}${r.pick(F.dept)}　${m.t}</small></div></div>`;
      if (loading) {
        read.innerHTML = `${head}<div class="ml-bar"><span class="ml-spin"></span>${LS.t('正在從伺服器下載此郵件的其餘部分…', 'Downloading the rest of this message from the server...')}</div><div class="ml-sk">${['92%', '80%', '86%', '60%', '0', '88%', '74%'].map((w) => `<div style="width:${w}"></div>`).join('')}</div>`;
      } else {
        read.innerHTML = `${head}${m.att ? `<div class="ml-att"><i></i>${m.att}<span class="ml-spin"></span></div>` : ''}<div class="ml-body"><p>${LS.t('各位好，', 'Hi all,')}</p><p>${m.prev}</p><p>${LS.t('如有任何問題，請直接與我聯絡。', 'If you have any questions, please contact me directly.')}</p><p>${LS.t('謝謝', 'Thanks,')}<br>${m.from}</p></div>`;
      }
    };
    eng.run(function* () {
      for (;;) {
        const m = mails.find((x) => x.u) || mails[r.int(0, 5)];
        showMail(m, true);
        const p = eng.track([20, 120], { tail: false });
        while (!p.done) yield 500;
        if (m.u) {
          m.u = false;
          m.el.classList.remove('u');
          unread = Math.max(0, unread - 1);
          paintCount();
        }
        showMail(m, false);
        yield r.range(20, 60) * 1000;
      }
    });

    // 同步：一個資料夾一個資料夾數
    const FOLD = [[LS.t('收件匣', 'Inbox'), 18432], [LS.t('寄件備份', 'Sent Items'), 9211], [LS.t('封存', 'Archive'), 64230], [LS.t('專案', 'Projects'), 7321], [LS.t('系統通知', 'Notifications'), 22104], [LS.t('刪除的郵件', 'Deleted Items'), 3120]];
    const status = (msg, f, conn) => {
      stMsg.textContent = msg;
      stPb.style.display = f == null ? 'none' : '';
      if (f != null) stBar.style.width = `${(f * 100).toFixed(1)}%`;
      $('.ml-st .conn').textContent = conn;
    };
    const dlgPaint = (cur, pct, eta) => {
      $('.ml-dlg .dl').textContent = LS.t(`已順利完成${cur}項工作，共${FOLD.length}項`, `${cur} of ${FOLD.length} tasks have completed successfully`);
      $('.ml-dlg .ml-pb i').style.width = `${(((cur + pct) / FOLD.length) * 100).toFixed(1)}%`;
      $('.ml-dlg .tbl').innerHTML = `<div class="th"><span>${LS.t('名稱', 'Name')}</span><span>${LS.t('進度', 'Progress')}</span><span>${LS.t('剩餘時間', 'Remaining Time')}</span></div>` + FOLD.map(([f], i) => `<div><span>${LS.t('工作信箱', 'Work')} - ${f}</span><span>${i < cur ? LS.t('已完成', 'Completed') : i === cur ? LS.t(`正在同步${Math.floor(pct * 100)}%`, `Synchronizing ${Math.floor(pct * 100)}%`) : LS.t('等待中', 'Waiting')}</span><span>${i === cur ? LS.eta(eta) : ''}</span></div>`).join('');
    };
    eng.run(function* () {
      for (let n = 0; ; n++) {
        if (n === 0 || r.chance(0.3)) {
          status(LS.t('正在嘗試連線…', 'Trying to connect...'), null, LS.t('已中斷連線', 'Disconnected'));
          const c = eng.track([15, 60], { tail: false });
          while (!c.done) yield 500;
        }
        el.classList.toggle('dlg', r.chance(0.5));
        for (let i = 0; i < FOLD.length; i++) {
          const [f, total] = FOLD[i];
          const need = r.int(Math.floor(total * 0.05), Math.floor(total * 0.3));
          const p = eng.track(need / r.range(8, 25));
          while (!p.done) {
            status(LS.t(`正在同步「${f}」：第${LS.fmt(Math.floor(p.v * need))}封，共${LS.fmt(need)}封`, `Updating ${f}: ${LS.fmt(Math.floor(p.v * need))} of ${LS.fmt(need)}`), p.v, LS.t('所有資料夾都在更新中。　已連線到：郵件伺服器', 'Updating all folders.　Connected to: Microsoft Exchange'));
            dlgPaint(i, p.v, p.eta);
            if (i === 0 && r.chance(0.012)) arrive();
            yield 400;
          }
        }
        el.classList.remove('dlg');
        status(LS.t('所有資料夾都已更新。', 'All folders are up to date.'), null, LS.t('已連線到：郵件伺服器', 'Connected to: Microsoft Exchange'));
        const q = eng.track([40, 140], { tail: false });
        while (!q.done) {
          if (r.chance(0.01)) arrive();
          yield 500;
        }
      }
    });
  },
});
