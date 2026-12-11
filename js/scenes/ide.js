LS.scene({
  id: 'ide',
  name: LS.t('IDE建置', 'IDE build'),
  cat: 'dev',
  title: 'TraceSuite',
  desc: LS.t('深色IDE：程式碼、方案總管、輸出窗格滾動建置記錄，底部狀態列顯示建置進度', 'Dark IDE: code, Solution Explorer, build log scrolling in the Output pane, build progress in the status bar'),
  mount(el, eng) {
    LS.css('ide', `
      .ide { background: #1e1e1e; color: #d4d4d4; font: 13px/1.4 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; display: grid; grid-template-rows: 30px 34px 1fr 26px; }
      .ide-menu { display: flex; align-items: center; gap: 2px; padding: 0 8px; background: #1f1f1f; border-bottom: 1px solid #2b2b2b; }
      .ide-menu span { padding: 4px 8px; color: #cccccc; }
      .ide-menu .ttl { margin-left: auto; padding: 3px 12px; border-radius: 4px; background: #2d2d30; color: #9d9d9d; }
      .ide-tool { display: flex; align-items: center; gap: 6px; padding: 0 10px; background: #1f1f1f; border-bottom: 1px solid #2b2b2b; }
      .ide-tool i { width: 18px; height: 18px; border-radius: 3px; background: #3a3a3c; }
      .ide-tool .sel { width: 110px; height: 22px; padding: 2px 8px; border: 1px solid #3f3f46; background: #2d2d30; color: #ccc; font-size: 12px; }
      .ide-main { display: grid; grid-template-columns: 1fr 300px; grid-template-rows: 1fr 300px; min-height: 0; }
      .ide-ed { grid-column: 1; grid-row: 1; display: grid; grid-template-rows: 32px 1fr; min-height: 0; border-right: 1px solid #2b2b2b; }
      .ide-tabs { display: flex; background: #252526; }
      .ide-tabs span { padding: 7px 16px; color: #969696; border-right: 1px solid #1e1e1e; }
      .ide-tabs .on { background: #1e1e1e; color: #fff; border-top: 2px solid #0e70c0; }
      .ide-code { overflow: hidden; padding: 6px 0; font: 14px/20px Consolas, 'Cascadia Mono', monospace; white-space: pre; }
      .ide-code div { display: flex; }
      .ide-code b { width: 56px; padding-right: 18px; color: #6e7681; font-weight: 400; text-align: right; flex: none; }
      .ide .k { color: #569cd6; } .ide .t { color: #4ec9b0; } .ide .s { color: #ce9178; } .ide .c { color: #6a9955; } .ide .m { color: #dcdcaa; } .ide .v { color: #9cdcfe; }
      .ide-sol { grid-column: 2; grid-row: 1 / 3; background: #1f1f1f; padding: 8px 0; overflow: hidden; }
      .ide-sol h4 { margin: 0 0 6px; padding: 0 12px; font-size: 12px; font-weight: 400; color: #ccc; }
      .ide-sol div { padding: 2px 12px; white-space: nowrap; color: #ccc; }
      .ide-out { grid-column: 1; grid-row: 2; display: grid; grid-template-rows: 30px 1fr; border-top: 1px solid #2b2b2b; border-right: 1px solid #2b2b2b; min-height: 0; }
      .ide-out-h { display: flex; align-items: center; gap: 12px; padding: 0 10px; background: #252526; color: #ccc; }
      .ide-out-h span { padding: 2px 8px; border: 1px solid #3f3f46; background: #2d2d30; font-size: 12px; }
      .ide-log { overflow: hidden; padding: 4px 10px; font: 13px/18px Consolas, monospace; white-space: pre; color: #d4d4d4; }
      .ide-log .w { color: #dcdcaa; }
      .ide-st { display: flex; align-items: center; gap: 18px; padding: 0 12px; background: #007acc; color: #fff; font-size: 12px; }
      .ide-st .pb { width: 160px; height: 4px; background: rgba(255,255,255,0.3); }
      .ide-st .pb i { display: block; height: 100%; width: 0; background: #fff; transition: width 0.3s; }
      .ide-st .rt { margin-left: auto; display: flex; gap: 18px; }
    `);
    const r = eng.r;
    const PROJ = ['Platform.Common', 'Platform.Data', 'Platform.Security', 'Trace.Domain', 'Trace.Services', 'Trace.Api', 'Trace.Worker', 'Trace.Web', 'Report.Engine', 'Report.Web', 'Integration.Erp', 'Integration.Mes', 'Tests.Unit', 'Tests.Integration'];
    const CODE = [
      '<span class="k">using</span> System.Data;',
      '<span class="k">using</span> Microsoft.EntityFrameworkCore;',
      '<span class="k">using</span> Platform.Data;',
      '',
      '<span class="k">namespace</span> Trace.Services;',
      '',
      LS.t('<span class="c">/// &lt;summary&gt;批號追溯查詢服務&lt;/summary&gt;</span>', '<span class="c">/// &lt;summary&gt;Lot traceability query service&lt;/summary&gt;</span>'),
      '<span class="k">public sealed class</span> <span class="t">LotTraceService</span> : <span class="t">ILotTraceService</span>',
      '{',
      '    <span class="k">private readonly</span> <span class="t">TraceDbContext</span> <span class="v">_db</span>;',
      '    <span class="k">private readonly</span> <span class="t">ILogger</span>&lt;<span class="t">LotTraceService</span>&gt; <span class="v">_log</span>;',
      '',
      '    <span class="k">public</span> <span class="m">LotTraceService</span>(<span class="t">TraceDbContext</span> <span class="v">db</span>, <span class="t">ILogger</span>&lt;<span class="t">LotTraceService</span>&gt; <span class="v">log</span>)',
      '    {',
      '        <span class="v">_db</span> = <span class="v">db</span>;',
      '        <span class="v">_log</span> = <span class="v">log</span>;',
      '    }',
      '',
      '    <span class="k">public async</span> <span class="t">Task</span>&lt;<span class="t">IReadOnlyList</span>&lt;<span class="t">LotStep</span>&gt;&gt; <span class="m">GetHistoryAsync</span>(<span class="k">string</span> <span class="v">lotNo</span>, <span class="t">CancellationToken</span> <span class="v">ct</span>)',
      '    {',
      '        <span class="k">var</span> <span class="v">steps</span> = <span class="k">await</span> <span class="v">_db</span>.<span class="v">LotSteps</span>',
      '            .<span class="m">AsNoTracking</span>()',
      '            .<span class="m">Where</span>(<span class="v">x</span> =&gt; <span class="v">x</span>.<span class="v">LotNo</span> == <span class="v">lotNo</span>)',
      '            .<span class="m">OrderBy</span>(<span class="v">x</span> =&gt; <span class="v">x</span>.<span class="v">TrackInTime</span>)',
      '            .<span class="m">ToListAsync</span>(<span class="v">ct</span>);',
      '',
      '        <span class="v">_log</span>.<span class="m">LogInformation</span>(<span class="s">"Lot {LotNo} has {Count} steps"</span>, <span class="v">lotNo</span>, <span class="v">steps</span>.<span class="v">Count</span>);',
      '        <span class="k">return</span> <span class="v">steps</span>;',
      '    }',
      '',
      '    <span class="k">public async</span> <span class="t">Task</span>&lt;<span class="k">int</span>&gt; <span class="m">RebuildIndexAsync</span>(<span class="t">DateOnly</span> <span class="v">from</span>, <span class="t">DateOnly</span> <span class="v">to</span>, <span class="t">CancellationToken</span> <span class="v">ct</span>)',
      '    {',
      '        <span class="k">var</span> <span class="v">sql</span> = <span class="s">"EXEC dbo.usp_RebuildLotIndex @From, @To"</span>;',
      '        <span class="k">return await</span> <span class="v">_db</span>.<span class="v">Database</span>.<span class="m">ExecuteSqlRawAsync</span>(<span class="v">sql</span>, <span class="m">P</span>(<span class="s">"@From"</span>, <span class="v">from</span>), <span class="m">P</span>(<span class="s">"@To"</span>, <span class="v">to</span>));',
      '    }',
      '}',
    ];
    el.classList.add('ide');
    el.innerHTML = `
      <div class="ide-menu">${LS.t(['檔案(F)', '編輯(E)', '檢視(V)', 'Git(G)', '專案(P)', '建置(B)', '偵錯(D)', '測試(S)', '分析(N)', '工具(T)', '延伸模組(X)', '視窗(W)', '說明(H)'], ['File', 'Edit', 'View', 'Git', 'Project', 'Build', 'Debug', 'Test', 'Analyze', 'Tools', 'Extensions', 'Window', 'Help']).map((m) => `<span>${m}</span>`).join('')}<span class="ttl">TraceSuite</span></div>
      <div class="ide-tool"><i></i><i></i><i></i><i></i><span class="sel">Release</span><span class="sel">x64</span><i></i><i></i></div>
      <div class="ide-main">
        <div class="ide-ed"><div class="ide-tabs"><span class="on">LotTraceService.cs</span><span>TraceDbContext.cs</span><span>appsettings.json</span></div>
          <div class="ide-code">${CODE.map((c, i) => `<div><b>${i + 1}</b><span>${c || ' '}</span></div>`).join('')}</div></div>
        <div class="ide-sol"><h4>${LS.t('方案總管', 'Solution Explorer')}</h4><div>${LS.t(`方案'TraceSuite'（${PROJ.length}個專案，共${PROJ.length}個）`, `Solution 'TraceSuite' (${PROJ.length} of ${PROJ.length} projects)`)}</div>${PROJ.map((p) => `<div>　▸ ${p}</div>`).join('')}</div>
        <div class="ide-out"><div class="ide-out-h">${LS.t('輸出', 'Output')}<span>${LS.t('顯示輸出來源：建置', 'Show output from: Build')}</span></div><div class="ide-log"></div></div>
      </div>
      <div class="ide-st"><span class="msg">${LS.t('就緒', 'Ready')}</span><span class="pb"><i></i></span><span class="rt"><span>${LS.t('行27', 'Ln: 27')}</span><span>${LS.t('字元9', 'Ch: 9')}</span><span>${LS.t('空格', 'SPC')}</span><span>CRLF</span></span></div>`;
    const log = LS.term(el.querySelector('.ide-log'), 400);
    const msg = el.querySelector('.ide-st .msg');
    const pb = el.querySelector('.ide-st .pb i');
    const WARN = [
      ['CS8618', "Non-nullable property 'LotNo' must contain a non-null value when exiting constructor. Consider adding the 'required' modifier or declaring the property as nullable."],
      ['CS1998', "This async method lacks 'await' operators and will run synchronously. Consider using the 'await' operator to await non-blocking API calls."],
      ['CS0168', "The variable 'ex' is declared but never used"],
      ['CS8602', 'Dereference of a possibly null reference.'],
      ['NU1603', "Microsoft.Extensions.Http.Polly 8.0.10 depends on Polly (>= 7.2.4) but Polly 7.2.4 was not found. An approximate best match of Polly 7.2.5 was resolved."],
      ['CA2254', "The logging message template should not vary between calls to 'LoggerExtensions.LogWarning(ILogger, string?, params object?[])'"],
    ];

    eng.run(function* () {
      for (let round = 0; ; round++) {
        log.clear();
        const rebuild = round % 2 === 1;
        log.add(rebuild ? 'Rebuild started at ' + new Date().toLocaleTimeString('en-US') + '...' : 'Build started at ' + new Date().toLocaleTimeString('en-US') + '...');
        msg.textContent = rebuild ? LS.t('重建已開始...', 'Rebuild All started...') : LS.t('建置已開始...', 'Build started...');
        let warns = 0;
        const all = eng.track([1200, 1800]);
        for (let i = 0; i < PROJ.length; i++) {
          const n = i + 1;
          const p = PROJ[i];
          log.add(`${n}>------ ${rebuild ? 'Rebuild All' : 'Build'} started: Project: ${p}, Configuration: Release x64 ------`);
          if (rebuild) log.add(`${n}>Restored C:\\src\\trace\\src\\${p}\\${p}.csproj (in ${r.int(80, 900)} ms).`);
          // 每個專案分到總時間的一段，裡面再亂數吐警告
          const goal = (i + 1) / PROJ.length;
          while (all.v < goal && !all.done) {
            if (r.chance(0.25)) {
              const [code, text] = r.pick(WARN);
              const file = `C:\\src\\trace\\src\\${p}\\${r.pick(['Services', 'Models', 'Controllers', 'Jobs', 'Data'])}\\${r.pick(['LotTrace', 'Equipment', 'Recipe', 'Shipment', 'Spc', 'Audit'])}${r.pick(['Service', 'Controller', 'Repository', 'Job', 'Dto'])}.cs`;
              log.add(`${n}>${file}(${r.int(10, 600)},${r.int(5, 60)},${r.int(10, 600)},${r.int(5, 60)}): <span class="w">warning ${code}</span>: ${LS.esc(text)}`);
              warns++;
            }
            msg.textContent = LS.t(`正在建置${p}...（${n}/${PROJ.length}）`, `Building ${p}... (${n} of ${PROJ.length})`);
            pb.style.width = all.v * 100 + '%';
            yield r.range(400, 2500);
          }
          log.add(`${n}>${p} -&gt; C:\\src\\trace\\src\\${p}\\bin\\Release\\net8.0\\${p}.dll`);
        }
        while (!all.done) yield 500;
        pb.style.width = '100%';
        const secs = all.elapsed;
        log.add(`========== ${rebuild ? 'Rebuild All' : 'Build'}: ${PROJ.length} succeeded, 0 failed, 0 up-to-date, 0 skipped ==========`);
        log.add(`========== ${rebuild ? 'Rebuild' : 'Build'} completed at ${new Date().toLocaleTimeString('en-US')} and took ${LS.pad(Math.floor(secs / 60))}:${(secs % 60).toFixed(3).padStart(6, '0')} minutes ==========`);
        msg.textContent = LS.t(`建置成功　警告${warns}個`, `Build succeeded (${warns} warning${warns === 1 ? '' : 's'})`);
        yield r.range(8, 20) * 1000;
        pb.style.width = '0';
      }
    });
  },
});
