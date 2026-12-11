LS.scene({
  id: 'docker',
  name: 'docker pull',
  cat: 'dev',
  title: 'Windows PowerShell',
  desc: LS.t('映像檔多個layer同時下載、解壓，一個拉完接著拉下一個', 'Image layers download and extract in parallel; when one image is done, the next pull starts'),
  mount(el, eng) {
    const log = LS.shell(el);
    const r = eng.r;
    const F = LS.fake;
    const W = 50;
    const sz = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(2)}GB` : b >= 1e6 ? `${(b / 1e6).toFixed(2)}MB` : `${(b / 1e3).toFixed(1)}kB`);
    const gauge = (f) => {
      const n = Math.floor(f * W);
      return '[' + (n ? '='.repeat(n - 1) + '>' : '') + ' '.repeat(W - n) + ']';
    };

    eng.run(function* () {
      const ps = 'PS C:\\src\\infra&gt; ';
      for (let n = 0; ; n++) {
        const img = F.images[n % F.images.length];
        const [repo, tag] = img.split(/:(?=[^:]+$)/);
        if (n) log.add('');
        yield* LS.typeCmd(log.add(''), ps, `docker pull ${img}`, r);
        yield r.range(800, 2500);
        log.add(`${tag}: Pulling from ${repo.replace(/^[^/]+\.[^/]+\//, '')}`);

        // 每層：大小、狀態、下載與解壓進度
        const layers = [];
        const cnt = r.int(5, 12);
        for (let i = 0; i < cnt; i++) {
          const big = r.chance(0.3);
          layers.push({ id: r.hex(12), size: big ? r.range(80e6, 900e6) : r.range(30, 30e6), st: 'Pulling fs layer', line: log.add('') });
        }
        for (const L of layers) L.line.textContent = `${L.id}: Pulling fs layer`;
        yield r.range(500, 1500);
        layers.forEach((L, i) => {
          if (i >= 3) L.st = 'Waiting';
        });

        let ex = 0; // 解壓必須照順序
        while (ex < cnt) {
          // 同時最多3層在下載
          let active = layers.filter((L) => L.dl && !L.dl.done).length;
          for (const L of layers) {
            if (!L.dl && active < 3) {
              L.dl = eng.track(Math.max(2, L.size / r.range(2e6, 12e6)));
              active++;
            }
          }
          for (let i = 0; i < cnt; i++) {
            const L = layers[i];
            if (L.st === 'Pull complete') continue;
            if (i === ex && L.dl && L.dl.done) {
              if (!L.xt) L.xt = eng.track(Math.max(1.5, L.size / r.range(20e6, 80e6)));
              if (L.xt.done) {
                L.st = 'Pull complete';
                ex++;
              } else L.st = `Extracting  ${gauge(L.xt.v)}  ${sz(L.size * L.xt.v)}/${sz(L.size)}`;
            } else if (L.dl && L.dl.done) L.st = 'Download complete';
            else if (L.dl) L.st = L.dl.v > 0.995 ? 'Verifying Checksum' : `Downloading  ${gauge(L.dl.v)}  ${sz(L.size * L.dl.v)}/${sz(L.size)}`;
            else L.st = 'Waiting';
            L.line.textContent = `${L.id}: ${L.st}`;
          }
          yield 200;
        }
        for (const L of layers) L.line.textContent = `${L.id}: Pull complete`;
        log.add(`Digest: sha256:${r.hex(64)}`);
        log.add(`Status: Downloaded newer image for ${img}`);
        const reg = !img.includes('/') ? 'docker.io/library/' : img.split('/')[0].includes('.') ? '' : 'docker.io/';
        log.add(reg + img);
        log.add('');
        log.add('<span class="c-w">What\'s next:</span>');
        log.add(`    View a summary of image vulnerabilities and recommendations → <span class="c-c">docker scout quickview ${img}</span>`);
        yield r.range(3, 8) * 1000;
      }
    });
  },
});
