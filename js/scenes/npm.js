LS.scene({
  id: 'npm',
  name: 'npm install',
  cat: 'dev',
  title: 'Windows PowerShell',
  desc: LS.t('終端機安裝套件：進度條、deprecated警告、postinstall，裝完換下一個專案', 'Installs packages in a terminal: progress bar, deprecated warnings, postinstall, then the next project'),
  mount(el, eng) {
    const log = LS.shell(el);
    const r = eng.r;
    const F = LS.fake;
    const repos = ['portal-web', 'portal-admin', 'mes-dashboard', 'report-center', 'design-system', 'trace-frontend'];
    const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';

    eng.run(function* () {
      log.add('Windows PowerShell');
      log.add('Copyright (C) Microsoft Corporation. All rights reserved.');
      log.add('');
      log.add('Install the latest PowerShell for new features and improvements! https://aka.ms/PSWindows');
      log.add('');
      for (let n = 0; ; n++) {
        const repo = repos[n % repos.length];
        const ps = `PS C:\\src\\${repo}&gt; `;
        if (n) {
          yield* LS.typeCmd(log.add(''), ps, `cd ..\\${repo}`, r);
          yield 300;
        }
        const cmd = r.chance(0.5) ? 'npm install' : 'npm ci';
        yield* LS.typeCmd(log.add(''), ps, cmd, r);

        const gauge = log.add('');
        const total = r.int(900, 2400);
        let k = 0;
        const draw = (f, msg) => {
          const bar = LS.bar(f, 18, '#', '⠂');
          gauge.innerHTML = `<span class="c-w">(${bar})</span> ${SPIN[k++ % SPIN.length]} <span class="c-d">${LS.esc(msg)}</span>`;
        };

        // idealTree：解析相依
        let p = eng.track([40, 120]);
        while (!p.done) {
          draw(p.v * 0.25, `idealTree:${F.npm(r)}: sill placeDep ROOT ${F.npm(r)}@${F.ver(r)} OK for: ${repo}@${F.ver(r)} want: ^${F.ver(r)}`);
          if (r.chance(0.03)) log.add(`<span class="c-y">npm WARN</span> <span class="c-m">deprecated</span> ${LS.esc(r.pick(F.npmDeprecated))}`, '', gauge);
          yield r.range(80, 260);
        }
        // reify：下載與解壓
        p = eng.track([240, 600]);
        while (!p.done) {
          const pkg = F.npm(r);
          draw(0.25 + p.v * 0.75, r.chance(0.7) ? `reify:${pkg}: timing reifyNode:node_modules/${pkg} Completed in ${r.int(12, 2400)}ms` : `reify:${pkg}: http fetch GET 200 https://registry.npmjs.org/${pkg}/-/${pkg.split('/').pop()}-${F.ver(r)}.tgz ${r.int(40, 3800)}ms (cache miss)`);
          if (r.chance(0.01)) log.add(`<span class="c-y">npm WARN</span> <span class="c-m">deprecated</span> ${LS.esc(r.pick(F.npmDeprecated))}`, '', gauge);
          yield r.range(60, 300);
        }
        gauge.remove();

        // postinstall
        for (const s of ['esbuild', 'core-js', repo]) {
          log.add('');
          log.add(`&gt; ${s}@${F.ver(r)} postinstall`);
          log.add(`&gt; ${s === repo ? 'node scripts/postinstall.js' : 'node install.js'}`);
          yield r.range(2, 15) * 1000;
          if (s === 'core-js') log.add('<span class="c-d">Thank you for using core-js ( https://github.com/zloirock/core-js ) for polyfilling JavaScript standard library!</span>');
        }
        log.add('');
        const min = Math.round(p.elapsed / 60) + 1;
        log.add(`added ${total} packages, and audited ${total + 1} packages in ${min}m`);
        log.add('');
        log.add(`${r.int(120, 320)} packages are looking for funding`);
        log.add('  run `npm fund` for details');
        log.add('');
        const lo = r.int(0, 4);
        const mo = r.int(1, 9);
        log.add(`${lo + mo} vulnerabilities (${lo} low, <span class="c-y">${mo} moderate</span>)`);
        log.add('');
        log.add('To address all issues, run:');
        log.add('  npm audit fix');
        log.add('');
        log.add('Run `npm audit` for details.');
        yield r.range(4, 10) * 1000;
      }
    });
  },
});
