LS.scene({
  id: 'render',
  name: LS.t('影片匯出', 'Video export'),
  cat: 'app',
  title: LS.t('影片剪輯 - 匯出中', 'Video Editor - Exporting'),
  desc: LS.t('剪輯軟體匯出影片：時間軸播放頭慢慢走、預覽畫面一頁頁換，影格數與剩餘時間一直跳', 'Video export: slow playhead, preview flipping slides, frame count and time left jumping'),
  mount(el, eng) {
    LS.css('render', `
      .vr { display: grid; grid-template-rows: 30px minmax(0, 1fr) 316px; gap: 3px; background: #111; color: #c8c8c8; font: 12px/1.4 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; }
      .vr-menu { display: flex; align-items: center; gap: 16px; padding: 0 12px; background: #1d1d1d; }
      .vr-menu .ws { display: flex; gap: 18px; margin-left: auto; color: #8a8a8a; }
      .vr-menu .ws .on { color: #4ea1ff; }
      .vr-top { display: grid; grid-template-columns: 1fr 1.35fr; gap: 3px; min-height: 0; }
      .vr-pn { display: flex; flex-direction: column; min-height: 0; background: #1e1e1e; }
      .vr-tab { padding: 6px 12px; border-bottom: 1px solid #2c2c2c; color: #ddd; }
      .vr-tab span { margin-left: 16px; color: #777; }
      .vr-bin { flex: 1; display: grid; grid-template-columns: repeat(auto-fill, 150px); gap: 12px; align-content: start; padding: 12px; overflow: hidden; }
      .vr-bin div { color: #aaa; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .vr-bin i { display: block; height: 84px; margin-bottom: 4px; border-radius: 3px; background: var(--g); }
      .vr-mon { flex: 1; display: grid; place-items: center; min-height: 0; padding: 10px; background: #0a0a0a; }
      .vr-frame { position: relative; height: 100%; max-width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: #fff; container-type: size; color: #1b2a3a; }
      .sl-hd { position: absolute; left: 0; right: 0; top: 0; height: 7%; background: #1e4e8c; }
      .sl-t { position: absolute; left: 6%; top: 13%; font-size: 7cqh; font-weight: 700; }
      .sl-b { position: absolute; left: 6%; top: 32%; width: 40%; }
      .sl-b i { display: block; height: 3.2cqh; margin-bottom: 4.5cqh; border-radius: 1cqh; background: #d5dbe3; }
      .sl-ch { position: absolute; left: 52%; right: 6%; top: 30%; bottom: 18%; display: flex; align-items: flex-end; gap: 4%; border-bottom: 2px solid #b7c0cc; }
      .sl-ch i { flex: 1; background: #3d7dd8; border-radius: 0.6cqh 0.6cqh 0 0; }
      .sl-ch i:nth-child(odd) { background: #8fb6ea; }
      .sl-pip { position: absolute; right: 2.5%; bottom: 4%; width: 20%; height: 22%; border-radius: 1cqh; overflow: hidden; background: linear-gradient(#3b4552, #262d36); border: 2px solid #fff; }
      .sl-pip::before { content: ''; position: absolute; left: 39%; top: 22%; width: 22%; height: 33%; border-radius: 50%; background: #8a95a3; }
      .sl-pip::after { content: ''; position: absolute; left: 22%; right: 22%; bottom: -20%; height: 48%; border-radius: 50% 50% 0 0; background: #6d7886; }
      .sl-no { position: absolute; left: 6%; bottom: 5%; color: #8a96a3; font-size: 3.2cqh; }
      .vr-tc { display: flex; justify-content: space-between; padding: 6px 12px; font-family: var(--mono); color: #4ea1ff; }
      .vr-tc span:last-child { color: #999; }
      .vr-tl { display: grid; grid-template-rows: 34px minmax(0, 1fr); background: #1e1e1e; }
      .vr-tlh { display: flex; align-items: center; gap: 18px; padding: 0 12px; border-bottom: 1px solid #2c2c2c; }
      .vr-tlh b { font: 18px var(--mono); color: #4ea1ff; font-weight: 400; }
      .vr-tw { position: relative; overflow: hidden; }
      .vr-ruler { position: relative; height: 24px; margin-left: 110px; border-bottom: 1px solid #333; }
      .vr-ruler span { position: absolute; top: 0; bottom: 0; padding: 2px 4px; border-left: 1px solid #555; color: #888; font: 10px var(--mono); }
      .vr-rb { position: relative; height: 5px; margin-left: 110px; background: #b33; }
      .vr-rb i { position: absolute; left: 0; top: 0; bottom: 0; background: #3b3; }
      .vr-trk { display: flex; height: 37px; border-bottom: 1px solid #262626; }
      .vr-trk b { width: 110px; flex: none; display: flex; align-items: center; padding: 0 10px; background: #252525; color: #aaa; font-weight: 400; }
      .vr-lane { position: relative; flex: 1; }
      .vr-clip { position: absolute; top: 3px; bottom: 3px; overflow: hidden; padding: 2px 6px; border: 1px solid rgba(255,255,255,0.22); border-radius: 3px; background: var(--c); color: #fff; font-size: 11px; white-space: nowrap; }
      .vr-clip svg { position: absolute; left: 0; bottom: 0; width: 100%; height: 62%; }
      .vr-ph { position: absolute; top: 0; bottom: 0; left: calc(110px + (100% - 110px) * var(--f, 0)); width: 1px; background: #4ea1ff; }
      .vr-ph::before { content: ''; position: absolute; left: -6px; top: 0; border: 6px solid transparent; border-top: 8px solid #4ea1ff; }
      .vr-dlg { position: absolute; left: 50%; top: 42%; width: 500px; transform: translate(-50%, -50%); background: #2a2a2a; border: 1px solid #3c3c3c; border-radius: 6px; box-shadow: 0 24px 70px rgba(0,0,0,0.6); color: #ddd; font-size: 13px; }
      .vr-dlg .dt { display: flex; justify-content: space-between; padding: 12px 18px; border-bottom: 1px solid #3a3a3a; font-weight: 600; }
      .vr-dlg .dt span { color: #999; font-weight: 400; }
      .vr-dlg .bd { padding: 16px 18px 18px; }
      .vr-dlg .fn { margin-bottom: 4px; color: #fff; font-size: 14px; }
      .vr-dlg .fmt { color: #888; font-size: 12px; }
      .vr-dlg .ph { display: flex; justify-content: space-between; margin-top: 16px; }
      .vr-pb { height: 8px; margin: 8px 0 14px; overflow: hidden; border-radius: 4px; background: #3d3d3d; }
      .vr-pb i { display: block; height: 100%; background: #2d8ceb; }
      .vr-dlg .grid { display: grid; grid-template-columns: 110px 1fr; gap: 4px 10px; font-size: 12px; }
      .vr-dlg .grid span:nth-child(odd) { color: #999; }
      .vr-dlg .btn { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
      .vr-dlg .btn span { padding: 5px 16px; border: 1px solid #555; border-radius: 4px; }
      .vr-toast { position: absolute; right: 24px; bottom: 340px; padding: 12px 18px; border-radius: 6px; background: #2a2a2a; border-left: 3px solid #3b3; color: #ddd; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    `);
    const r = eng.r;
    el.classList.add('vr');
    el.innerHTML = `<div class="vr-menu">${LS.t(['檔案', '編輯', '剪輯', '序列', '標記', '圖形', '檢視', '視窗', '說明'], ['File', 'Edit', 'Clip', 'Sequence', 'Markers', 'Graphics', 'View', 'Window', 'Help']).map((m) => `<span>${m}</span>`).join('')}
        <div class="ws">${LS.t(['組合', '編輯', '色彩', '效果', '音訊', '字幕', '匯出'], ['Assembly', 'Editing', 'Color', 'Effects', 'Audio', 'Captions', 'Export']).map((m, i) => `<span${i === 6 ? ' class="on"' : ''}>${m}</span>`).join('')}</div></div>
      <div class="vr-top"><div class="vr-pn"><div class="vr-tab">${LS.t('專案', 'Project')}<span>${LS.t('媒體瀏覽器', 'Media Browser')}</span><span>${LS.t('效果', 'Effects')}</span></div><div class="vr-bin"></div></div>
        <div class="vr-pn"><div class="vr-tab">${LS.t('節目', 'Program')}<span class="seqn"></span></div><div class="vr-mon"><div class="vr-frame"><div class="sl-hd"></div><div class="sl-t"></div><div class="sl-b"></div><div class="sl-ch"></div><div class="sl-pip"></div><div class="sl-no"></div></div></div><div class="vr-tc"><span class="tc1"></span><span class="tc2"></span></div></div></div>
      <div class="vr-tl"><div class="vr-tlh"><b class="tc3"></b><span class="seqn"></span></div><div class="vr-tw"><div class="vr-ruler"></div><div class="vr-rb"><i></i></div><div class="vr-tracks"></div><div class="vr-ph"></div></div></div>
      <div class="vr-dlg"></div><div class="vr-toast" hidden></div>`;
    const $ = (s) => el.querySelector(s);
    const tw = $('.vr-tw');
    const dlg = $('.vr-dlg');
    const toast = $('.vr-toast');
    const PROJ = LS.t(['教育訓練_第3堂', 'AI工具說明會_錄影', '產線導覽_2026', '季度業務會議_Q4', '新人訓練_資安篇'],
      ['Training_Session_3', 'AI_Tools_Briefing_Recording', 'Factory_Tour_2026', 'Quarterly_Business_Review_Q4', 'Onboarding_Security']);
    const TITLES = LS.t(['課程大綱', '系統架構說明', '操作流程示範', '權限申請方式', '資料查詢範例', '報表匯出', '常見問題', '注意事項', '實機練習', '問題與討論'],
      ['Course Outline', 'System Architecture', 'Workflow Demo', 'Requesting Access', 'Query Examples', 'Exporting Reports', 'FAQ', 'Things to Note', 'Hands-on Practice', 'Q&A and Discussion']);
    const BIN = [
      [LS.t('會議錄影_1125.mp4', 'Meeting_Recording_1125.mp4'), '#3c4a63,#1f2735'], [LS.t('螢幕錄製_01.mp4', 'Screen_Recording_01.mp4'), '#2e5a88,#18324f'],
      [LS.t('螢幕錄製_02.mp4', 'Screen_Recording_02.mp4'), '#2e6a6a,#173a3a'], [LS.t('講者鏡頭.mp4', 'Speaker_Cam.mp4'), '#5a4a3c,#2c241d'],
      [LS.t('片頭.mov', 'Intro.mov'), '#6a2e5a,#36172e'], [LS.t('字卡_標題.png', 'Title_Card.png'), '#ddd,#aaa'],
      [LS.t('背景音樂.wav', 'Background_Music.wav'), '#2f6b4f,#173626'], [LS.t('音效_轉場.wav', 'SFX_Transition.wav'), '#2f6b4f,#173626'],
    ];
    $('.vr-bin').innerHTML = BIN.map(([n, g]) => `<div><i style="--g:linear-gradient(135deg,${g})"></i>${n}</div>`).join('');
    const tc = (s) => {
      const f = Math.floor((s % 1) * 30);
      s = Math.floor(s);
      return `${LS.pad(Math.floor(s / 3600))}:${LS.pad(Math.floor((s % 3600) / 60))}:${LS.pad(s % 60)}:${LS.pad(f)}`;
    };
    const wave = () => {
      let d = '';
      for (let x = 0; x < 120; x++) {
        const h = r.range(1, 9) * (0.4 + 0.6 * Math.abs(Math.sin(x / r.range(3, 9))));
        d += `M${x + 0.5},${10 - h}V${10 + h}`;
      }
      return `<svg viewBox="0 0 120 20" preserveAspectRatio="none"><path d="${d}" stroke="rgba(255,255,255,0.5)" stroke-width="0.6"/></svg>`;
    };
    const clip = (l, w, c, label, wv) => `<div class="vr-clip" style="left:${l}%;width:${w}%;--c:${c}">${label}${wv ? wave() : ''}</div>`;

    // 每個專案重新排時間軸
    function build(name, dur) {
      $('.vr-ruler').innerHTML = Array.from({ length: 10 }, (_, i) => `<span style="left:${i * 10}%">${tc((dur * i) / 10).slice(0, 8)}</span>`).join('');
      const segs = [];
      let x = 0;
      while (x < 100) {
        const w = Math.min(100 - x, r.range(6, 18));
        segs.push([x, w, r.pick(BIN.slice(0, 4))[0]]);
        x += w;
      }
      const lane = (fn) => fn().join('');
      const tracks = [
        ['V3', () => [clip(r.range(2, 10), 4, '#8a5cc7', LS.t('浮水印', 'Watermark')), clip(r.range(60, 80), 5, '#8a5cc7', LS.t('浮水印', 'Watermark'))]],
        ['V2', () => [0, 1, 2, 3].map((i) => clip(i * 25 + r.range(0, 12), r.range(3, 7), '#b0447f', r.pick(LS.t(['標題卡', '重點字卡', '下方字幕'], ['Title Card', 'Key Point', 'Lower Third']))))],
        ['V1', () => segs.map(([l, w, n]) => clip(l, w - 0.15, '#4b57c8', n))],
        ['A1', () => segs.map(([l, w, n]) => clip(l, w - 0.15, '#2f8f5b', n, true))],
        ['A2', () => [clip(0, 48, '#2f7a8f', LS.t('背景音樂.wav', 'Background_Music.wav'), true), clip(52, 46, '#2f7a8f', LS.t('背景音樂.wav', 'Background_Music.wav'), true)]],
        ['A3', () => [0, 1, 2].map((i) => clip(i * 33 + r.range(5, 25), 2, '#2f7a8f', LS.t('音效', 'SFX')))],
      ];
      $('.vr-tracks').innerHTML = tracks.map(([n, fn]) => `<div class="vr-trk"><b>${n}</b><div class="vr-lane">${lane(fn)}</div></div>`).join('');
      el.querySelectorAll('.seqn').forEach((s) => (s.textContent = name));
    }
    // 預覽畫面：簡報錄影，依進度換頁
    let lastSlide = -1;
    const frame = (f, slides, seed) => {
      const k = Math.min(slides - 1, Math.floor(f * slides));
      if (k === lastSlide) return;
      lastSlide = k;
      const sr = LS.rng(seed * 977 + k);
      $('.sl-t').textContent = k === 0 ? LS.t('課程開始', 'Welcome') : TITLES[(seed + k) % TITLES.length];
      $('.sl-b').innerHTML = Array.from({ length: sr.int(3, 5) }, () => `<i style="width:${sr.int(55, 100)}%"></i>`).join('');
      $('.sl-ch').innerHTML = Array.from({ length: sr.int(4, 7) }, () => `<i style="height:${sr.int(20, 100)}%"></i>`).join('');
      $('.sl-no').textContent = `${k + 1} / ${slides}`;
    };

    eng.run(function* () {
      for (let n = 0; ; n++) {
        const name = PROJ[n % PROJ.length];
        const dur = r.int(25, 75) * 60 + r.range(0, 59);
        const frames = Math.round(dur * 29.97);
        const slides = r.int(18, 40);
        const out = `${name}_final.mp4`;
        build(name, dur);
        lastSlide = -1;
        frame(0, slides, n);
        tw.style.setProperty('--f', 0);
        $('.vr-rb i').style.width = '0%';
        $('.tc1').textContent = tc(0);
        $('.tc2').textContent = tc(dur);
        $('.tc3').textContent = tc(0);
        dlg.hidden = false;
        const paint = (phase, f, p, extra) => {
          dlg.innerHTML = `<div class="dt">${LS.t('匯出', 'Export')}<span>${LS.t(`佇列：第${(n % 4) + 1}項，共4項`, `Queue: item ${(n % 4) + 1} of 4`)}</span></div><div class="bd">
            <div class="fn">${out}</div><div class="fmt">${LS.t('H.264，1920×1080，29.97 fps，VBR 1次，目標12 Mbps', 'H.264, 1920×1080, 29.97 fps, VBR, 1 pass, Target 12 Mbps')}</div>
            <div class="ph"><span>${phase}</span><span>${Math.floor(f * 100)}%</span></div><div class="vr-pb"><i style="width:${(f * 100).toFixed(1)}%"></i></div>
            <div class="grid"><span>${LS.t('已經過時間', 'Elapsed time')}</span><span>${LS.hms(p ? p.elapsed : 0)}</span><span>${LS.t('剩餘時間', 'Time remaining')}</span><span>${p && isFinite(p.eta) ? LS.hms(p.eta) : LS.t('正在計算…', 'Calculating...')}</span>${extra || ''}</div>
            <div class="btn"><span>${LS.t('在背景執行', 'Run in Background')}</span><span>${LS.t('取消', 'Cancel')}</span></div></div>`;
        };
        let p = eng.track([10, 40], { stall: false, tail: false });
        while (!p.done) {
          paint(LS.t('正在分析素材…', 'Analyzing media...'), 0, null);
          yield 500;
        }
        p = eng.track([120, 300]);
        while (!p.done) {
          $('.vr-rb i').style.width = `${(p.v * 100).toFixed(1)}%`;
          paint(LS.t('正在算繪預覽檔案…', 'Rendering preview files...'), p.v, p, LS.t(`<span>片段</span><span>${Math.floor(p.v * 46)}／46</span>`, `<span>Segments</span><span>${Math.floor(p.v * 46)} of 46</span>`));
          yield 500;
        }
        $('.vr-rb i').style.width = '100%';
        p = eng.track([900, 1800]);
        while (!p.done) {
          const f = p.v;
          tw.style.setProperty('--f', f);
          frame(f, slides, n);
          $('.tc1').textContent = tc(f * dur);
          $('.tc3').textContent = tc(f * dur);
          paint(LS.t('正在編碼影片…', 'Encoding video...'), f, p, LS.t(`<span>目前影格</span><span>${LS.fmt(Math.floor(f * frames))}／${LS.fmt(frames)}</span><span>預估檔案大小</span><span>${((dur * 12) / 8 / 1024).toFixed(2)} GB</span>`, `<span>Frame</span><span>${LS.fmt(Math.floor(f * frames))} of ${LS.fmt(frames)}</span><span>Estimated file size</span><span>${((dur * 12) / 8 / 1024).toFixed(2)} GB</span>`));
          yield 500;
        }
        p = eng.track([10, 40], { stall: false, tail: false });
        while (!p.done) {
          paint(LS.t('正在寫入檔案…', 'Writing file...'), 1, null);
          yield 500;
        }
        dlg.hidden = true;
        toast.hidden = false;
        toast.textContent = LS.t(`匯出完成：${out}`, `Export complete: ${out}`);
        yield r.range(6, 12) * 1000;
        toast.hidden = true;
        yield r.range(3, 8) * 1000;
      }
    });
  },
});
