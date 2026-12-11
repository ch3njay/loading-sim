LS.scene({
  id: 'git',
  name: 'git clone',
  cat: 'dev',
  title: 'Windows PowerShell',
  desc: LS.t('複製大型儲存庫：Receiving objects、Resolving deltas、LFS與子模組，一個接一個', 'Clones large repositories: Receiving objects, Resolving deltas, LFS and submodules, one after another'),
  mount(el, eng) {
    const log = LS.shell(el);
    const r = eng.r;
    // [路徑, 物件數, 大小GiB, 檔案數, LFS檔案數, 子模組]
    const REPOS = [
      ['platform/monorepo', 1843921, 3.4, 76523, 0, ['third_party/protobuf', 'third_party/grpc', 'libs/ui-kit']],
      ['data/defect-datasets', 412233, 0.9, 210344, 3336, []],
      ['mes/trace-service', 284112, 0.62, 18233, 0, ['shared/proto']],
      ['firmware/aoi-controller', 931245, 2.2, 41022, 412, ['vendor/hal', 'vendor/rtos']],
      ['infra/k8s-manifests', 61234, 0.08, 4211, 0, []],
    ];
    const size = (mib) => (mib >= 1024 ? `${(mib / 1024).toFixed(2)} GiB` : mib >= 1 ? `${mib.toFixed(2)} MiB` : `${(mib * 1024).toFixed(2)} KiB`);
    const pc = (f) => String(Math.floor(f * 100)).padStart(3) + '%';

    // 同一行持續更新；mib有給就加上大小與速度
    function* progress(label, total, sec, mib) {
      const line = log.add('');
      const p = eng.track(sec);
      let lastB = 0;
      let lastT = 0;
      let sp = 0;
      const tail = (b) => (mib ? `, ${size(b)} | ${size(sp)}/s` : '');
      while (!p.done) {
        const b = (mib || 0) * p.v;
        const dt = p.elapsed - lastT;
        if (mib && dt >= 0.5) {
          const inst = (b - lastB) / dt;
          sp = sp ? sp * 0.7 + inst * 0.3 : inst;
          lastB = b;
          lastT = p.elapsed;
        }
        line.textContent = `${label}: ${pc(p.v)} (${Math.floor(p.v * total)}/${total})${tail(b)}`;
        yield 250;
      }
      if (mib && !sp) sp = mib / p.total;
      line.textContent = `${label}: 100% (${total}/${total})${tail(mib || 0)}, done.`;
    }

    function* clone(dir, objs, gib, files, lfs) {
      log.add(`Cloning into '${dir}'...`);
      yield r.range(1500, 5000);
      const en = log.add('');
      const p = eng.track([5, 25], { stall: false, tail: false });
      while (!p.done) {
        en.textContent = `remote: Enumerating objects: ${Math.floor(p.v * objs)}`;
        yield 120;
      }
      en.textContent = `remote: Enumerating objects: ${objs}, done.`;
      const cnt = r.int(800, 9000);
      yield* progress('remote: Counting objects', cnt, [3, 12]);
      yield* progress('remote: Compressing objects', Math.floor(cnt * r.range(0.3, 0.6)), [5, 30]);
      log.add(`remote: Total ${objs} (delta ${r.int(1000, 6000)}), reused ${cnt - r.int(100, 700)} (delta ${r.int(500, 4000)}), pack-reused ${objs - cnt} (from 1)`);
      const mib = gib * 1024;
      yield* progress('Receiving objects', objs, mib / r.range(6, 22), mib);
      yield* progress('Resolving deltas', Math.floor(objs * r.range(0.55, 0.7)), [60, 240]);
      yield* progress('Updating files', files, [30, 180]);
      if (lfs) {
        const lm = lfs * r.range(2, 9);
        yield* progress('Filtering content', lfs, lm / r.range(8, 25), lm);
      }
    }

    eng.run(function* () {
      log.add('Windows PowerShell');
      log.add('Copyright (C) Microsoft Corporation. All rights reserved.');
      log.add('');
      log.add('Install the latest PowerShell for new features and improvements! https://aka.ms/PSWindows');
      log.add('');
      const ps = 'PS C:\\src&gt; ';
      for (let n = 0; ; n++) {
        const [path, objs, gib, files, lfs, subs] = REPOS[n % REPOS.length];
        const name = path.split('/')[1];
        yield* LS.typeCmd(log.add(''), ps, `git clone https://git.corp.local/${path}.git`, r);
        yield* clone(name, objs, gib, files, lfs);
        if (subs.length) {
          const ps2 = `PS C:\\src\\${name}&gt; `;
          yield* LS.typeCmd(log.add(''), ps, `cd ${name}`, r);
          yield* LS.typeCmd(log.add(''), ps2, 'git submodule update --init --recursive', r);
          for (const s of subs) log.add(`Submodule '${s}' (https://git.corp.local/mirror/${s.split('/').pop()}.git) registered for path '${s}'`);
          for (const s of subs) {
            yield* clone(`C:/src/${name}/${s}`, r.int(20000, 400000), r.range(0.05, 0.6), r.int(800, 9000), 0);
            log.add(`Submodule path '${s}': checked out '${r.hex(40)}'`);
          }
          yield* LS.typeCmd(log.add(''), ps2, 'cd ..', r);
        }
        yield r.range(3000, 8000);
      }
    });
  },
});
