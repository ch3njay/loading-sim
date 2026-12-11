LS.scene({
  id: 'cicd',
  name: LS.t('CI/CD流水線', 'CI/CD pipeline'),
  cat: 'ent',
  title: LS.t('流水線｜platform/portal-web', 'Pipeline · platform/portal-web'),
  desc: LS.t('深色流水線網頁：建置、測試、掃描、部署一關一關跑，記錄即時滾動，e2e失敗會自動重試', 'Dark pipeline page: build, test, scan and deploy stages run in turn, the job log scrolls live, failed e2e jobs retry'),
  mount(el, eng) {
    LS.css('cicd', `
      .ci { --bg: #0d1117; --pn: #161b22; --ln: #30363d; --tx: #e6edf3; --mu: #7d8590; --gr: #3fb950; --am: #d29922; --rd: #f85149; --bl: #2f81f7;
        display: grid; grid-template-rows: 52px 92px minmax(0, 1fr); background: var(--bg); color: var(--tx); font: 14px/1.5 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; }
      .ci-top { display: flex; align-items: center; gap: 28px; padding: 0 22px; background: var(--pn); border-bottom: 1px solid var(--ln); }
      .ci-top b { font-weight: 600; }
      .ci-top nav { display: flex; gap: 20px; color: var(--mu); }
      .ci-top nav .on { color: var(--tx); box-shadow: 0 15px 0 -13px #f78166; }
      .ci-head { padding: 16px 24px; border-bottom: 1px solid var(--ln); }
      .ci-h1 { display: flex; align-items: center; gap: 12px; font-size: 20px; }
      .ci-h1 small { color: var(--mu); font-size: 20px; }
      .ci-meta { margin-top: 6px; color: var(--mu); font-size: 13px; }
      .ci-pill { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border-radius: 999px; font-size: 13px; border: 1px solid; }
      .ci-pill.run { color: var(--am); } .ci-pill.ok { color: var(--gr); }
      .ci-body { display: grid; grid-template-columns: 320px 1fr; min-height: 0; }
      .ci-jobs { padding: 14px 14px; overflow: hidden; border-right: 1px solid var(--ln); }
      .ci-stg { margin: 6px 4px 6px; color: var(--mu); font-size: 12px; font-weight: 600; }
      .ci-job { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border-radius: 6px; }
      .ci-job.sel { background: rgba(177, 186, 196, 0.12); }
      .ci-job span { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .ci-job small { color: var(--mu); font-size: 12px; }
      .ci-ic { width: 16px; height: 16px; flex: none; border-radius: 50%; display: grid; place-items: center; font-size: 10px; font-style: normal; color: var(--bg); font-weight: 700; }
      .ci-ic.ok { background: var(--gr); }
      .ci-ic.fail { background: var(--rd); }
      .ci-ic.run { border: 2px solid rgba(210, 153, 34, 0.3); border-top-color: var(--am); animation: ci-rot 0.8s linear infinite; }
      .ci-ic.q { border: 2px solid var(--mu); }
      .ci-ic.man { border: 2px solid var(--bl); }
      @keyframes ci-rot { to { transform: rotate(360deg); } }
      .ci-right { display: flex; flex-direction: column; min-height: 0; padding: 16px 20px; gap: 14px; }
      .ci-strip { display: flex; align-items: center; gap: 10px; color: var(--mu); font-size: 13px; }
      .ci-strip i { flex: 0 0 26px; height: 1px; background: var(--ln); }
      .ci-strip span { display: flex; align-items: center; gap: 6px; }
      .ci-card { flex: 1; display: flex; flex-direction: column; min-height: 0; background: var(--pn); border: 1px solid var(--ln); border-radius: 6px; }
      .ci-ch { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--ln); }
      .ci-ch b { font-weight: 600; }
      .ci-ch small { margin-left: auto; color: var(--mu); font-size: 12px; }
      .ci-log { flex: 1; padding: 8px 0; overflow: hidden; font: 13px/1.6 var(--mono); white-space: pre-wrap; word-break: break-all; color: #c9d1d9; }
      .ci-log div { padding: 0 16px 0 64px; text-indent: -48px; }
      .ci-log i { display: inline-block; width: 40px; margin-right: 8px; text-indent: 0; text-align: right; color: #484f58; font-style: normal; }
      .ci-log .sec { color: #79c0ff; font-weight: 600; }
      .ci-log .cmd { color: #d2a8ff; }
      .ci-log .ok { color: var(--gr); } .ci-log .wn { color: var(--am); } .ci-log .er { color: var(--rd); } .ci-log .mu { color: var(--mu); }
    `);
    const r = eng.r;
    const F = LS.fake;
    el.classList.add('ci');
    el.innerHTML = `<div class="ci-top"><b>platform / portal-web</b><nav><span>${LS.t('程式碼', 'Code')}</span><span>${LS.t('合併請求', 'Merge requests')}</span><span class="on">${LS.t('流水線', 'Pipelines')}</span><span>${LS.t('環境', 'Environments')}</span><span>${LS.t('設定', 'Settings')}</span></nav></div>
      <div class="ci-head"><div class="ci-h1"></div><div class="ci-meta"></div></div>
      <div class="ci-body"><div class="ci-jobs"></div>
        <div class="ci-right"><div class="ci-strip"></div><div class="ci-card"><div class="ci-ch"></div><div class="ci-log"></div></div></div></div>`;
    const $ = (s) => el.querySelector(s);
    const logEl = $('.ci-log');
    const log = LS.term(logEl, 300);

    const STAGES = [
      [LS.t('建置', 'build'), false, [['build-frontend', [120, 300], 'fe'], ['build-backend', [150, 360], 'be'], ['build-image', [90, 240], 'img']]],
      [LS.t('測試', 'test'), false, [['unit-test', [180, 480], 'jest'], ['api-test', [240, 600], 'dotnet'], ['e2e-test 1/3', [300, 700], 'e2e'], ['e2e-test 2/3', [300, 700], 'e2e'], ['e2e-test 3/3', [300, 700], 'e2e']]],
      [LS.t('掃描', 'scan'), false, [['sast', [120, 360], 'sast'], ['dependency-scan', [60, 200], 'dep'], ['container-scan', [90, 240], 'img-scan']]],
      [LS.t('部署', 'deploy'), true, [['deploy-staging', [120, 300], 'deploy'], ['smoke-test', [60, 180], 'smoke'], ['deploy-production', [150, 360], 'deploy']]],
    ];
    const COMMITS = [[LS.t('feat: 報表匯出改為非同步', 'feat: make report export asynchronous'), 'feature/async-export'], [LS.t('fix: 修正權限頁分頁錯誤', 'fix: correct paging on the permissions page'), 'fix/perm-paging'], [LS.t('chore: 升級相依套件', 'chore: upgrade dependencies'), 'chore/deps-2026-12'], [LS.t('refactor: 拆分訂單服務', 'refactor: split up the order service'), 'refactor/order-svc'], [LS.t('feat: 新增設備保養排程頁', 'feat: add equipment maintenance schedule page'), 'feature/maint-schedule']];
    const SRC = ['components/DataTable', 'pages/ReportCenter', 'hooks/useExportJob', 'services/orderApi', 'utils/dateRange', 'components/ApprovalFlow', 'pages/MaintSchedule', 'store/authSlice', 'components/FilterBar', 'pages/Dashboard'];
    const SPEC = LS.t(['報表匯出', '登入流程', '權限設定', '訂單查詢', '保養排程', '簽核流程', '首頁儀表板'], ['Report export', 'Login flow', 'Permission settings', 'Order search', 'Maintenance schedule', 'Approval flow', 'Home dashboard']);
    const dur = (s) => LS.t((s < 60 ? `${Math.round(s)}秒` : `${Math.floor(s / 60)}分${LS.pad(Math.round(s % 60))}秒`), (s < 60 ? `${Math.round(s)}s` : `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`));

    // 各種工作的記錄內容
    const body = {
      fe: () => r.pick([`vite v5.4.11 building for production...`, `transforming (${r.int(200, 2800)}) src/${r.pick(SRC)}.tsx`, `dist/assets/${r.pick(['index', 'vendor', 'report', 'charts'])}-${r.hex(8)}.js  ${(r.range(40, 900)).toFixed(2)} kB │ gzip: ${r.range(10, 260).toFixed(2)} kB`]),
      be: () => r.pick([`  ${r.pick(['Order', 'Report', 'Auth', 'Maint', 'Common'])}.${r.pick(['Api', 'Domain', 'Infra', 'Contracts'])} -> /builds/portal-web/src/bin/Release/net8.0/${r.pick(['Order', 'Report', 'Auth'])}.dll`, `  Restored /builds/portal-web/src/${r.pick(['Order', 'Report', 'Auth'])}.Api/${r.pick(['Order', 'Report', 'Auth'])}.Api.csproj (in ${r.int(200, 4000)} ms).`, `<span class="wn">warning CS8618: Non-nullable property '${r.pick(['Name', 'Code', 'Remark', 'Owner'])}' must contain a non-null value when exiting constructor.</span>`]),
      img: () => r.pick([`#${r.int(5, 18)} [${r.pick(['build', 'runtime'])} ${r.int(2, 9)}/${r.int(9, 12)}] RUN ${r.pick(['npm ci --omit=dev', 'dotnet publish -c Release -o /app', 'apk add --no-cache tzdata'])}`, `#${r.int(5, 18)} DONE ${r.range(0.1, 40).toFixed(1)}s`, `#${r.int(18, 24)} pushing layer sha256:${r.hex(12)} ${r.range(1, 180).toFixed(1)}MB`]),
      jest: () => r.chance(0.9) ? `<span class="ok">PASS</span> src/${r.pick(SRC)}.test.tsx (${r.range(0.4, 14).toFixed(2)} s)` : `<span class="wn">console.warn</span>  Warning: An update to ${r.pick(['DataTable', 'FilterBar'])} inside a test was not wrapped in act(...).`,
      dotnet: () => r.chance(0.85) ? `  <span class="ok">Passed</span> ${r.pick(['Order', 'Report', 'Auth', 'Maint'])}.Api.Tests.${r.pick(['Controllers', 'Services', 'Repositories'])}.${r.pick(['Get', 'Create', 'Update', 'Export', 'Approve'])}${r.pick(['Order', 'Report', 'Schedule', 'User'])}_${r.pick(['Returns200', 'ValidInput_Succeeds', 'Unauthorized_Returns401', 'Paging_Works'])} [${r.int(1, 900)} ms]` : `  Test run for /builds/portal-web/tests/${r.pick(['Order', 'Report', 'Auth'])}.Api.Tests/bin/Release/net8.0/${r.pick(['Order', 'Report', 'Auth'])}.Api.Tests.dll (.NETCoreApp,Version=v8.0)`,
      e2e: () => r.chance(0.8) ? `  <span class="ok">✓</span> ${r.pick(SPEC)}${LS.t('›', ' › ')}${r.pick(LS.t(['可以正常開啟頁面', '篩選後筆數正確', '匯出檔案可下載', '權限不足顯示提示', '送出後狀態更新'], ['page opens normally', 'row count is correct after filtering', 'exported file can be downloaded', 'shows notice when permission is missing', 'status updates after submit']))}${LS.t('', ' ')}(${r.range(1, 28).toFixed(1)}s)` : `<span class="mu">  Running ${r.int(2, 9)} tests using 4 workers</span>`,
      sast: () => `[INFO] Scanning ${r.pick(SRC)}.tsx ... ${r.int(0, 2) ? 'no findings' : `<span class="wn">1 low severity finding</span>`}`,
      dep: () => `[INFO] ${r.pick(F.pipAll)[0]}@${F.ver(r)} ... ok`,
      'img-scan': () => `${r.pick(['libssl3', 'zlib', 'busybox', 'libcrypto3', 'musl', 'icu-libs'])} ${F.ver(r)} ${r.chance(0.8) ? '<span class="ok">no vulnerabilities</span>' : '<span class="wn">LOW: 1</span>'}`,
      deploy: () => r.pick([`Waiting for deployment "portal-web" rollout to finish: ${r.int(0, 2)} of 3 updated replicas are available...`, `Waiting for deployment "portal-web" rollout to finish: 1 old replicas are pending termination...`]),
      smoke: () => `GET https://portal-stg.corp.local/${r.pick(['healthz', 'api/version', 'api/reports?page=1', 'login'])} -> <span class="ok">200</span> (${r.int(30, 900)} ms)`,
    };
    const CMD = {
      fe: () => 'npm ci && npm run build',
      be: () => 'dotnet build -c Release',
      img: () => `docker build -t registry.corp.local/platform/portal-web:${r.hex(8)} .`,
      jest: () => 'npm test -- --ci --coverage',
      dotnet: () => 'dotnet test -c Release --no-build',
      e2e: (j) => `npx playwright test --shard=${j.name.split(' ')[1]}`,
      sast: () => 'sast-scan --config .sast.yml src/',
      dep: () => 'dependency-check --project portal-web --scan .',
      'img-scan': () => 'image-scan registry.corp.local/platform/portal-web:latest',
      deploy: (j) => `helm upgrade --install portal-web ./chart -n ${j.name.includes('production') ? 'production' : 'staging'} --wait --timeout 10m`,
      smoke: () => './scripts/smoke-test.sh https://portal-stg.corp.local',
    };
    const setup = (job) => [
      `<span class="mu">Running with ci-runner 17.5.2 (on runner-k8s-${LS.pad(r.int(1, 12))})</span>`,
      '<span class="sec">Preparing the "kubernetes" executor</span>',
      `Using Kubernetes executor with image registry.corp.local/ci/${job.kind === 'be' || job.kind === 'dotnet' ? 'dotnet-sdk:8.0' : 'node:22'} ...`,
      `Waiting for pod ci-jobs/runner-${r.hex(8)}-project-412-concurrent-0-${r.hex(8)} to be running, status is Pending`,
      '<span class="sec">Getting source from Git repository</span>',
      'Fetching changes with git depth set to 20...',
      `Checking out ${r.hex(8)} as detached HEAD (ref is refs/merge-requests/${r.int(1100, 1400)}/head)...`,
      '<span class="sec">Restoring cache</span>',
      `Checking cache for ${job.kind}-main-protected...`,
      '<span class="sec">Executing "step_script" stage of the job script</span>',
      `<span class="cmd">$ ${CMD[job.kind](job)}</span>`,
    ];

    let pipe = 4800 + r.int(10, 60);
    let jobs = [];
    let sel = null;
    let lineNo = 0;
    let t0 = 0;
    let tEnd = 0;
    let commit = COMMITS[0];
    const add = (html) => log.add(`<i>${++lineNo}</i>${html}`);
    const select = (j) => {
      if (sel === j) return;
      sel = j;
      log.clear();
      lineNo = 0;
      if (!j) return;
      setup(j).forEach(add);
      if (j.p) {
        const n = Math.min(80, Math.floor(j.p.elapsed / 3));
        for (let i = 0; i < n; i++) add(body[j.kind]());
      }
    };
    const icon = (s) => `<em class="ci-ic ${s}">${s === 'ok' ? '✓' : s === 'fail' ? '✕' : ''}</em>`;
    const paint = () => {
      const running = jobs.some((j) => j.st === 'run' || j.st === 'q' || j.st === 'man');
      $('.ci-h1').innerHTML = `<span class="ci-pill ${running ? 'run' : 'ok'}">${icon(running ? 'run' : 'ok')}${running ? LS.t('執行中', 'Running') : LS.t('成功', 'Passed')}</span>${LS.t('流水線', 'Pipeline')} #${pipe}<small>${commit[0]}</small>`;
      $('.ci-meta').textContent = LS.t(`由合併請求!${1200 + (pipe % 200)}觸發，main ← ${commit[1]}，已執行${dur(((tEnd || eng.now) - t0) / 1000)}`, `Triggered by merge request !${1200 + (pipe % 200)}, main ← ${commit[1]}, duration ${dur(((tEnd || eng.now) - t0) / 1000)}`);
      $('.ci-jobs').innerHTML = STAGES.map(([name], si) => `<div class="ci-stg">${name}</div>` + jobs.filter((j) => j.si === si).map((j) => `<div class="ci-job${j === sel ? ' sel' : ''}">${icon(j.st)}<span>${j.name}</span><small>${j.st === 'man' ? LS.t('等待核准', 'Waiting for approval') : j.retry ? LS.t(`重試第${j.retry}次`, `Retry #${j.retry}`) : j.p ? dur(j.p.elapsed) : ''}</small></div>`).join('')).join('');
      $('.ci-strip').innerHTML = STAGES.map(([name], si) => {
        const js = jobs.filter((j) => j.si === si);
        const st = js.every((j) => j.st === 'ok') ? 'ok' : js.some((j) => j.st !== 'q') ? 'run' : 'q';
        return `<span>${icon(st)}${name}</span>`;
      }).join('<i></i>');
      if (sel) $('.ci-ch').innerHTML = `${icon(sel.st)}<b>${sel.name}</b><small>${sel.st === 'man' ? LS.t('等待核准：需要部署核准者同意', 'Waiting for approval from a deployment approver') : LS.t(`在runner-k8s-${LS.pad((sel.name.length * 7) % 12 + 1)}上執行，${sel.p ? dur(sel.p.elapsed) : '等待中'}`, `Runner: runner-k8s-${LS.pad((sel.name.length * 7) % 12 + 1)} · ${sel.p ? dur(sel.p.elapsed) : 'pending'}`)}</small>`;
    };
    eng.every(500, paint);

    function* runJob(j) {
      for (;;) {
        j.st = 'run';
        j.p = eng.track(j.sec);
        const fail = j.kind === 'e2e' && !j.retry && r.chance(0.3);
        while (!j.p.done && !(fail && j.p.v > 0.85)) {
          if (sel === j) add(body[j.kind]());
          yield r.range(300, 1600);
        }
        if (fail) {
          j.st = 'fail';
          if (sel === j) {
            add(`<span class="er">  ✕ ${r.pick(SPEC)}${LS.t('›送出後狀態更新(30.0s)', ' › status updates after submit (30.0s)')}</span>`);
            add('<span class="er">    TimeoutError: locator.click: Timeout 30000ms exceeded.</span>');
            add('<span class="er">ERROR: Job failed: exit code 1</span>');
          }
          yield r.range(4, 10) * 1000;
          j.retry = (j.retry || 0) + 1;
          if (sel === j) {
            sel = null;
            select(j);
          }
          continue;
        }
        if (sel === j) {
          if (j.kind === 'deploy') add('deployment "portal-web" successfully rolled out');
          add('<span class="sec">Saving cache for successful job</span>');
          add('<span class="sec">Uploading artifacts for successful job</span>');
          add('<span class="ok">Job succeeded</span>');
        }
        j.st = 'ok';
        return;
      }
    }

    eng.run(function* () {
      for (;;) {
        commit = COMMITS[pipe % COMMITS.length];
        t0 = eng.now;
        tEnd = 0;
        jobs = [];
        STAGES.forEach(([, , list], si) => list.forEach(([name, sec, kind]) => jobs.push({ name, sec, kind, si, st: 'q' })));
        select(null);
        for (let si = 0; si < STAGES.length; si++) {
          const [, serial] = STAGES[si];
          const js = jobs.filter((j) => j.si === si);
          if (serial) {
            for (const j of js) {
              if (j.name === 'deploy-production') {
                j.st = 'man';
                select(j);
                add('<span class="mu">This job requires manual approval before it can run.</span>');
                const w = eng.track([90, 400], { tail: false });
                while (!w.done) yield 500;
                add(`<span class="mu">Approved by deploy-approver at ${new Date().toTimeString().slice(0, 8)}</span>`);
              }
              sel = null;
              j.st = 'run';
              select(j);
              yield* runJob(j);
            }
          } else {
            // 同一關的工作同時跑，最多4個runner
            const live = new Set();
            let i = 0;
            while (i < js.length || live.size) {
              while (i < js.length && live.size < 4) {
                const j = js[i++];
                j.st = 'run';
                live.add(j);
                eng.run(function* () {
                  yield* runJob(j);
                  live.delete(j);
                });
              }
              if (!sel || sel.st === 'ok' || !live.has(sel)) select([...live].find((j) => j.st === 'run') || sel);
              yield 500;
            }
          }
        }
        tEnd = eng.now;
        paint();
        yield r.range(10, 25) * 1000;
        pipe++;
      }
    });
  },
});
