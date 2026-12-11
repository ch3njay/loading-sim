LS.scene({
  id: 'pip',
  name: 'pip install',
  cat: 'dev',
  title: 'Windows PowerShell',
  desc: LS.t('Python套件逐一下載，彩色進度條、下載速度與eta，大型套件慢慢爬', 'Python packages download one by one with colored bars, speed and eta; big wheels crawl'),
  mount(el, eng) {
    const log = LS.shell(el);
    const r = eng.r;
    const F = LS.fake;
    const projects = ['ml-pipeline', 'yield-forecast', 'spc-analytics', 'ocr-service', 'log-anomaly'];
    const W = 40;
    const mb = (x) => (x >= 1 ? `${x.toFixed(1)} MB` : `${Math.round(x * 1024)} kB`);

    eng.run(function* () {
      for (let n = 0; ; n++) {
        const proj = projects[n % projects.length];
        const ps = `<span class="c-g">(.venv)</span> PS C:\\src\\${proj}&gt; `;
        if (n) log.add('');
        yield* LS.typeCmd(log.add(''), `PS C:\\src\\${proj}&gt; `, '.\\.venv\\Scripts\\activate', r);
        yield 800;
        yield* LS.typeCmd(log.add(''), ps, r.chance(0.6) ? 'pip install -r requirements.txt' : 'pip install -r requirements.txt --upgrade', r);
        yield 1200;

        // 隨機挑一批套件
        const pkgs = F.pipAll.slice().sort(() => r() - 0.5).slice(0, r.int(14, 24));
        const names = [];
        for (let i = 0; i < pkgs.length; i++) {
          const [name, ver, size] = pkgs[i];
          names.push(`${name}-${ver}`);
          log.add(`Collecting ${name}${i < 8 ? `==${ver} (from -r requirements.txt (line ${i + 3}))` : `>=${ver.split('.')[0]}.0 (from ${pkgs[r.int(0, Math.max(0, i - 1))][0]})`}`);
          yield r.range(200, 1500);
          const whl = `${name.replace(/-/g, '_')}-${ver}-${size > 1 ? 'cp312-cp312-win_amd64' : 'py3-none-any'}.whl`;
          if (size < 0.3) {
            log.add(`  Using cached ${whl} (${mb(size)})`);
            continue;
          }
          log.add(`  Downloading ${whl} (${mb(size)})`);
          const bar = log.add('');
          const speed = r.range(0.4, 6); // MB/s，公司網路
          const p = eng.track(Math.max(3, size / speed));
          while (!p.done) {
            const got = size * p.v;
            const nOn = Math.round(p.v * W);
            const eta = isFinite(p.eta) ? p.eta : size / speed;
            const sp = got / Math.max(0.5, p.elapsed);
            bar.innerHTML = `     <span class="c-p">${'━'.repeat(nOn)}</span><span class="c-k">${'━'.repeat(W - nOn)}</span> <span class="c-g">${got.toFixed(1)}/${size.toFixed(1)} MB</span> <span class="c-r">${sp.toFixed(1)} MB/s</span> eta <span class="c-c">${LS.hms(eta).replace(/^00:/, '0:')}</span>`;
            yield 250;
          }
          bar.innerHTML = `     <span class="c-l">${'━'.repeat(W)}</span> <span class="c-g">${size.toFixed(1)}/${size.toFixed(1)} MB</span> <span class="c-r">${(size / Math.max(1, p.elapsed)).toFixed(1)} MB/s</span> eta <span class="c-c">0:00:00</span>`;
        }

        // 安裝時pip不顯示進度，就這樣停很久
        log.add(`Installing collected packages: ${pkgs.map((x) => x[0]).join(', ')}`);
        const p = eng.track([120, 480]);
        while (!p.done) yield 1000;
        log.add(`Successfully installed ${names.join(' ')}`);
        log.add('');
        log.add('<span class="c-c">[notice]</span> A new release of pip is available: <span class="c-r">24.2</span> -&gt; <span class="c-g">24.3.1</span>');
        log.add('<span class="c-c">[notice]</span> To update, run: <span class="c-g">python.exe -m pip install --upgrade pip</span>');
        yield r.range(5, 12) * 1000;
        yield* LS.typeCmd(log.add(''), ps, 'deactivate', r);
      }
    });
  },
});
