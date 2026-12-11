LS.scene({
  id: 'train',
  name: LS.t('模型訓練', 'Model training'),
  cat: 'dev',
  title: 'mluser@gpu-node-03: ~/defect-cls',
  desc: LS.t('tmux分割視窗：左邊tqdm進度條與loss慢慢下降，右邊4張GPU使用率；跑完一組換下一組參數', 'tmux split: tqdm bars and slowly falling loss on the left, utilization of 4 GPUs on the right; then the next config'),
  mount(el, eng) {
    LS.css('train', `
      .tr { background: #1a1a1a; font-size: 15px; }
      .tr-l { position: absolute; left: 10px; top: 6px; bottom: 30px; right: 616px; overflow: hidden; white-space: pre-wrap; word-break: break-all; }
      .tr-div { position: absolute; top: 0; bottom: 24px; right: 604px; border-left: 1px solid #5faf00; }
      .tr-r { position: absolute; right: 8px; top: 6px; bottom: 30px; width: 588px; overflow: hidden; white-space: pre; }
      .tr-s { position: absolute; left: 0; right: 0; bottom: 0; height: 24px; padding: 0 8px; background: #5faf00; color: #000; display: flex; justify-content: space-between; line-height: 24px; white-space: pre; }
    `);
    el.classList.add('sh', 'tr');
    el.innerHTML = '<div class="tr-l"></div><div class="tr-div"></div><div class="tr-r"></div><div class="tr-s"><span>[train] 0:python3*  1:bash-</span><span class="clk"></span></div>';
    const log = LS.term(el.querySelector('.tr-l'), 400);
    const gpuEl = el.querySelector('.tr-r');
    const clk = el.querySelector('.clk');
    const r = eng.r;
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const hhmmss = (d) => `${LS.pad(d.getHours())}:${LS.pad(d.getMinutes())}:${LS.pad(d.getSeconds())}`;
    // 記錄時間用虛擬時鐘推算：縮圖預跑時時間也會往前走
    const base = Date.now();
    const ts = () => {
      const d = new Date(base + eng.now);
      return `${d.getFullYear()}-${LS.pad(d.getMonth() + 1)}-${LS.pad(d.getDate())} ${hhmmss(d)},${LS.pad(d.getMilliseconds(), 3)}`;
    };
    const info = (s) => log.add(`<span class="c-d">${ts()}</span> | <span class="c-g">INFO</span> | ${s}`);
    const pyExp = (x) => x.toExponential(2).replace(/e([+-])(\d)$/, 'e$10$2');
    const mmss = (s) => {
      s = Math.max(0, Math.round(s));
      const h = Math.floor(s / 3600);
      return (h ? h + ':' : '') + LS.pad(Math.floor((s % 3600) / 60)) + ':' + LS.pad(s % 60);
    };
    // tqdm的進度條：整格加八分之一格
    const BL = ' ▏▎▍▌▋▊▉';
    const tq = (f, w) => {
      const x = Math.min(1, f) * w;
      const full = Math.floor(x);
      return full >= w ? '█'.repeat(w) : '█'.repeat(full) + BL[Math.floor((x - full) * 8)] + ' '.repeat(w - full - 1);
    };
    // 跟tqdm一樣依窗格寬度調整進度條長度，整行剛好不換行
    const left = el.querySelector('.tr-l');
    let cw = 0;
    const cols = () => {
      if (!cw) {
        const s = LS.h('span', '', 'x'.repeat(50));
        left.appendChild(s);
        cw = s.offsetWidth / 50;
        s.remove();
      }
      return cw ? Math.floor(left.clientWidth / cw) - 1 : 100;
    };
    const tqLine = (desc, n, N, el, eta, post) => {
      const rate = n / Math.max(0.001, el);
      const rs = n === 0 ? '?it/s' : rate >= 1 ? `${rate.toFixed(2)}it/s` : `${(1 / rate).toFixed(2)}s/it`;
      const rem = n >= N ? '00:00' : isFinite(eta) ? mmss(eta) : '?';
      const pre = `${desc}: ${String(Math.floor((n / N) * 100)).padStart(3)}%|`;
      const suf = `| ${n}/${N} [${mmss(el)}<${rem}, ${rs}${post ? ', ' + post : ''}]`;
      return pre + tq(n / N, Math.max(4, Math.min(60, cols() - pre.length - suf.length))) + suf;
    };

    // ---------- 右邊：GPU監看，每秒重畫 ----------
    let phase = 'idle';
    let memTarget = 0.5;
    let cmd = '';
    const G = [0, 1, 2, 3].map((i) => ({ util: 0, mem: 0.5, temp: 33 + i, hist: [] }));
    const SPK = '▁▂▃▄▅▆▇█';
    const hb = (f, w, cls) => {
      const n = Math.max(0, Math.min(w, Math.round(f * w)));
      return `<span class="${cls}">${'█'.repeat(n)}</span><span class="c-k">${'█'.repeat(w - n)}</span>`;
    };
    const drawGpu = () => {
      const d = new Date();
      clk.textContent = `"gpu-node-03" ${LS.pad(d.getHours())}:${LS.pad(d.getMinutes())} ${LS.pad(d.getDate())}-${MON[d.getMonth()]}-${String(d.getFullYear()).slice(2)}`;
      const L = [`Every 1.0s: gpu-mon                         ${hhmmss(d)}`, '', `<span class="c-w">gpu-node-03</span>   Driver 550.127.08   CUDA 12.4`, ''];
      let cpu = 0;
      G.forEach((g, i) => {
        const tu = phase === 'train' ? r.range(91, 100) : phase === 'val' ? r.range(42, 71) : r.range(0, 5);
        g.util = g.util * 0.4 + tu * 0.6;
        g.mem += (memTarget - g.mem) * 0.3;
        g.temp += (34 + g.util * 0.42 - g.temp) * 0.08;
        g.hist.push(g.util);
        if (g.hist.length > 16) g.hist.shift();
        cpu += g.util;
        const pw = Math.round(68 + g.util * 6.1 + r.range(-10, 10));
        const tc = g.temp > 72 ? 'c-y' : 'c-w';
        L.push(`<span class="c-c">[${i}]</span> H100 80GB HBM3   <span class="${tc}">${Math.round(g.temp)}°C</span>   ${String(pw).padStart(3)} / 700 W   P0`);
        L.push(` util ${hb(g.util / 100, 22, 'c-g')} ${String(Math.round(g.util)).padStart(3)}%  <span class="c-g">${g.hist.map((u) => SPK[Math.min(7, Math.floor(u / 12.5))]).join('')}</span>`);
        L.push(` mem  ${hb(g.mem / 80, 22, 'c-c')} ${g.mem.toFixed(1).padStart(4)}/80.0 GiB`);
        L.push('');
      });
      const c = Math.min(100, (cpu / 4) * 0.42 + r.range(2, 8));
      L.push(` CPU  ${hb(c / 100, 22, 'c-b')} ${String(Math.round(c)).padStart(3)}%   RAM 212.4/503.6 GiB`);
      L.push('');
      L.push('<span class="c-d"> PID    USER    GPU  GPU MEM    COMMAND</span>');
      if (cmd) L.push(` 48213  mluser  0-3  ${(G[0].mem * 4).toFixed(1).padStart(5)} GiB  ${LS.esc(cmd).slice(0, 34)}`);
      gpuEl.innerHTML = L.join('\n');
    };
    drawGpu();
    eng.every(1000, drawGpu);

    // ---------- 左邊：訓練 ----------
    const RUNS = [
      ['vit_b16', 'vit_base_patch16_224', '85.8M', 2e-5],
      ['convnext_s', 'convnext_small', '49.5M', 1e-4],
      ['effnet_b4', 'efficientnet_b4', '17.6M', 3e-4],
      ['swin_t', 'swin_tiny_patch4_window7_224', '27.5M', 5e-5],
    ];
    const E = 30;
    const N = 834;
    const NV = 93;
    const prompt = '(.venv) <span class="c-g">mluser@gpu-node-03</span>:<span class="c-b">~/defect-cls</span>$ ';

    eng.run(function* () {
      for (let run = 0; ; run++) {
        const [tag, model, params, lr0] = RUNS[run % RUNS.length];
        const cfg = `configs/${tag}_${r.pick(['aug_v3', 'focal', 'mixup', 'ls0.1', 'lr_sweep'])}.yaml`;
        const rid = `run-${LS.pad(run + 17, 3)}_${tag}`;
        phase = 'idle';
        memTarget = 0.5;
        cmd = '';
        if (run) log.add('');
        const c = `torchrun --nproc_per_node=4 train.py --config ${cfg}`;
        yield* LS.typeCmd(log.add(''), prompt, c, r);
        cmd = `python3 train.py --config ${cfg}`;
        yield r.range(3000, 8000);
        info(`loading config ${cfg}`);
        yield r.range(300, 900);
        info('dataset /data/defect-images/v7: train 213,440 | val 23,716 | 12 classes');
        yield r.range(2000, 6000);
        if (r.chance(0.6)) log.add('<span class="c-y">/home/mluser/defect-cls/.venv/lib/python3.11/site-packages/torch/utils/data/dataloader.py:617: UserWarning: This DataLoader will create 16 worker processes in total. Our suggested max number of worker in current system is 12, which is smaller than what this DataLoader is going to create. Please be aware that excessive worker creation might get DataLoader running slow or even freeze.</span>');
        info(`model ${model} (${params} params), pretrained=True`);
        yield r.range(1000, 4000);
        info(`DDP world_size=4 | batch 64x4 | AMP bf16 | AdamW lr=${pyExp(lr0)} | cosine, warmup 1 epoch`);
        info(`output dir runs/${rid}`);
        memTarget = r.range(68, 74);
        const floor = r.range(0.08, 0.16);
        const A = r.range(1.6, 2.1);
        const tau = r.range(4, 7);
        const cap = r.range(93, 96.5);
        let best = 0;
        for (let ep = 1; ep <= E; ep++) {
          phase = 'train';
          const line = log.add('');
          const p = eng.track([480, 900]);
          let ema = 0;
          let lr = 0;
          const show = (n) => {
            const e = ep - 1 + n / N;
            const noisy = (floor + A * Math.exp(-e / tau)) * r.range(0.85, 1.18);
            ema = ema ? ema * 0.9 + noisy * 0.1 : noisy;
            lr = e < 1 ? lr0 * Math.max(0.01, e) : lr0 * 0.5 * (1 + Math.cos((Math.PI * (e - 1)) / (E - 1)));
            line.textContent = tqLine(`Epoch ${ep}/${E}`, n, N, p.elapsed, p.eta, `loss=${ema.toFixed(4)}, lr=${pyExp(lr)}`);
          };
          while (!p.done) {
            show(Math.floor(p.v * N));
            yield r.range(250, 600);
          }
          show(N);

          phase = 'val';
          const vline = log.add('');
          const q = eng.track([30, 80], { tail: false });
          while (!q.done) {
            vline.textContent = tqLine('Validating', Math.floor(q.v * NV), NV, q.elapsed, q.eta);
            yield 300;
          }
          vline.textContent = tqLine('Validating', NV, NV, q.elapsed, 0);

          phase = 'idle';
          const acc = cap - (cap - 40) * Math.exp(-ep / (tau * 0.8)) + r.range(-0.6, 0.6);
          const t = p.elapsed + q.elapsed;
          info(`epoch ${ep}/${E} | train_loss ${ema.toFixed(4)} | val_loss ${(ema * r.range(1.05, 1.25)).toFixed(4)} | val_acc ${acc.toFixed(2)}% | val_f1 ${(acc / 100 - r.range(0.005, 0.02)).toFixed(4)} | ${Math.floor(t / 60)}m${LS.pad(Math.round(t % 60))}s`);
          yield r.range(800, 2500);
          info(`saved checkpoint runs/${rid}/epoch_${LS.pad(ep, 3)}.pt`);
          if (acc > best) {
            best = acc;
            info(`new best val_acc=${acc.toFixed(2)}%, saved runs/${rid}/best.pt`);
          }
          yield r.range(2000, 6000);
        }
        info(`training finished | best val_acc=${best.toFixed(2)}% | artifacts in runs/${rid}`);
        yield r.range(10000, 20000);
      }
    });
  },
});
