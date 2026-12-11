LS.scene({
  id: 'winprep',
  name: LS.t('Windows準備中', 'Getting Windows ready'),
  cat: 'os',
  title: 'Windows',
  desc: LS.t('黑底轉圈「正在準備Windows」，接著背景色慢慢變換、訊息輪流淡入淡出', 'Black spinner "Getting Windows ready", then slowly shifting colors as messages fade in and out'),
  mount(el, eng) {
    LS.css('winprep', `
      .wp { background: #000; color: #fff; font-family: 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; font-weight: 300; }
      .wp.oobe { animation: wp-hue 90s linear infinite; }
      @keyframes wp-hue { 0% { background: #0e2a4d; } 25% { background: #2a1f52; } 50% { background: #10403e; } 75% { background: #3b1f3f; } 100% { background: #0e2a4d; } }
      .wp-box { position: absolute; left: 0; right: 0; top: 40%; text-align: center; }
      .wp-msg { margin-top: 42px; font-size: 26px; line-height: 1.5; transition: opacity 0.9s; }
      .wp-sub { margin-top: 10px; font-size: 20px; opacity: 0.85; transition: opacity 0.9s; }
      .wp.oobe .wp-box { top: 44%; }
      .wp.oobe .wspin { display: none; }
      .wp.oobe .wp-msg { font-size: 34px; }
      .wp-fade .wp-msg, .wp-fade .wp-sub { opacity: 0; }
      .wp-dev { position: absolute; left: 0; right: 0; bottom: 14%; text-align: center; font-size: 18px; opacity: 0.8; }
    `);
    el.classList.add('wp');
    el.innerHTML = `<div class="wp-box"><div class="wspin">${'<i></i>'.repeat(5)}</div><div class="wp-msg"></div><div class="wp-sub"></div></div><div class="wp-dev"></div>`;
    const msg = el.querySelector('.wp-msg');
    const sub = el.querySelector('.wp-sub');
    const dev = el.querySelector('.wp-dev');
    const r = eng.r;

    // 換字時先淡出再淡入
    // during：畫面淡出後、換字前要做的事（例如切換背景）
    function* say(a, b, hold, during) {
      el.classList.add('wp-fade');
      yield 900;
      if (during) during();
      msg.textContent = a;
      sub.textContent = b || '';
      el.classList.remove('wp-fade');
      yield hold;
    }

    eng.run(function* () {
      for (;;) {
        // 1. 正在準備Windows
        dev.textContent = '';
        yield* say(LS.t('正在準備Windows', 'Getting Windows ready'), LS.t('請勿關閉電腦', "Don't turn off your computer"), 1000, () => el.classList.remove('oobe'));
        let p = eng.track([480, 900]);
        while (!p.done) yield 1000;

        // 2. 正在準備裝置xx%
        yield* say(LS.t('正在準備裝置', 'Getting devices ready'), '', 500);
        p = eng.track([300, 600]);
        while (!p.done) {
          dev.textContent = `${Math.min(99, Math.floor(p.v * 100))}%`;
          yield 700;
        }
        dev.textContent = '';

        // 3. 背景色變換，訊息輪流出現
        const lines = LS.t([['嗨'], ['我們正在為您準備好一切'], ['這可能需要幾分鐘'], ['請勿關閉電腦'], ['正在處理一些事情'], ['快好了'], ['正在套用您的設定'], ['這比預期的久一些', '但應該很快就好了']],
          [['Hi'], ["We're getting everything ready for you"], ['This might take several minutes'], ["Don't turn off your PC"], ['Taking care of a few things'], ['Almost there'], ['Finalizing your settings'], ['This is taking a bit longer than expected', 'but it should be ready soon']]);
        p = eng.track([600, 1000], { tail: false });
        let i = 0;
        while (!p.done) {
          const [a, b] = lines[i++ % lines.length];
          yield* say(a, b, r.range(9, 18) * 1000, () => el.classList.add('oobe'));
        }
      }
    });
  },
});
