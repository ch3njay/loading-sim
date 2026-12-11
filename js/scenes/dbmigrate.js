LS.scene({
  id: 'dbmigrate',
  name: LS.t('資料庫遷移', 'DB migration'),
  cat: 'dev',
  title: 'Windows PowerShell',
  desc: LS.t('資料庫migration逐版執行：建索引、分批回填資料，顯示筆數與耗時', 'Database migrations run version by version: index builds and batched backfills with row counts and timings'),
  mount(el, eng) {
    const log = LS.shell(el);
    const r = eng.r;
    const F = LS.fake;
    const host = F.host(r).replace(/^[A-Z]+/, 'DB');
    let ver = [2026, 11, r.int(1, 20), 1];
    const verStr = () => `${ver[0]}.${LS.pad(ver[1])}.${LS.pad(ver[2])}.${ver[3]}`;
    const bump = () => {
      if (r.chance(0.6)) ver[3]++;
      else {
        ver[2]++;
        ver[3] = 1;
        if (ver[2] > 28) {
          ver[2] = 1;
          ver[1] = ver[1] % 12 + 1;
        }
      }
    };

    const STEPS = [
      (t) => ({ desc: `add index ${t.split('.')[1].toLowerCase()} lot`, sql: `CREATE NONCLUSTERED INDEX IX_${t.split('.')[1]}_LotNo ON ${t} (LotNo) INCLUDE (StepId, EqpId, TrackInTime) WITH (ONLINE = ON, SORT_IN_TEMPDB = ON);`, kind: 'index' }),
      (t) => ({ desc: `backfill ${t.split('.')[1].toLowerCase()} site code`, sql: `UPDATE TOP (50000) ${t} SET SiteCode = s.Code FROM ${t} x JOIN dbo.Site s ON s.Id = x.SiteId WHERE x.SiteCode IS NULL;`, kind: 'batch' }),
      (t) => ({ desc: `add column ${t.split('.')[1].toLowerCase()} updated by`, sql: `ALTER TABLE ${t} ADD UpdatedBy NVARCHAR(64) NULL;`, kind: 'quick' }),
      (t) => ({ desc: `rebuild ${t.split('.')[1].toLowerCase()} clustered`, sql: `ALTER INDEX PK_${t.split('.')[1]} ON ${t} REBUILD WITH (ONLINE = ON, MAXDOP = 4);`, kind: 'index' }),
      (t) => ({ desc: `archive ${t.split('.')[1].toLowerCase()} before 2023`, sql: `INSERT INTO archive.${t.split('.')[1]} SELECT * FROM ${t} WHERE CreatedAt < '2023-01-01'; DELETE TOP (50000) FROM ${t} WHERE CreatedAt < '2023-01-01';`, kind: 'batch' }),
    ];

    eng.run(function* () {
      const ps = 'PS C:\\src\\trace-db&gt; ';
      for (;;) {
        yield* LS.typeCmd(log.add(''), ps, '.\\migrate.ps1 -Env PRD -Target latest', r);
        yield 1500;
        log.add(`Database: jdbc:sqlserver://${host}:1433;databaseName=TRACE (Microsoft SQL Server 16.0)`);
        yield r.range(1000, 4000);
        log.add(`Successfully validated ${r.int(380, 460)} migrations (execution time 00:${LS.pad(r.int(1, 4))}.${r.int(100, 999)}s)`);
        log.add(`Current version of schema [dbo]: ${verStr()}`);
        for (let m = 0, total = r.int(5, 9); m < total; m++) {
          bump();
          const st = r.pick(STEPS)(F.table(r));
          log.add(`Migrating schema [dbo] to version "${verStr()} - ${st.desc}"`);
          log.add(`  <span class="c-d">Executing: ${LS.esc(st.sql)}</span>`);
          const rows = r.int(2e6, 180e6);
          if (st.kind === 'quick') {
            yield r.range(800, 4000);
            log.add('  Command completed successfully.');
            continue;
          }
          const line = log.add('');
          const p = eng.track(st.kind === 'index' ? [300, 900] : [240, 720]);
          let batch = 0;
          while (!p.done) {
            if (st.kind === 'index') {
              line.innerHTML = `  Progress: <span class="c-y">${Math.floor(p.v * 100)}%</span> (${LS.fmt(LS.lerp(0, rows, p.v))} / ${LS.fmt(rows)} rows)  elapsed ${LS.hms(p.elapsed)}`;
              yield 1000;
            } else {
              batch++;
              log.add(`  Batch ${batch} committed (50,000 rows)  ${(r.range(1.5, 9)).toFixed(1)}s  total ${LS.fmt(Math.min(rows, batch * 50000))}`, '', line);
              line.innerHTML = `  Progress: <span class="c-y">${Math.floor(p.v * 100)}%</span>  elapsed ${LS.hms(p.elapsed)}`;
              yield r.range(1500, 9000);
            }
          }
          line.innerHTML = `  (${LS.fmt(st.kind === 'index' ? rows : Math.min(rows, batch * 50000))} rows affected)  elapsed ${LS.hms(p.elapsed)}`;
        }
        log.add(`Successfully applied migrations to schema [dbo], now at version v${verStr()} (execution time ${LS.hms(r.range(3600, 9000))})`);
        log.add('');
        yield r.range(5, 15) * 1000;
      }
    });
  },
});
