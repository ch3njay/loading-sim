LS.scene({
  id: 'winupdate',
  name: LS.t('Windows更新', 'Windows Update'),
  cat: 'os',
  title: 'Windows Update',
  desc: LS.t('藍底轉圈、正在處理更新、請勿關閉電腦；到100%後重新啟動再進下一輪', `Blue spinner, "Working on updates" and "Don't turn off your PC"; restarts at 100% and starts over`),
  mount(el, eng) {
    LS.css('winupdate', `
      .wu { background: #0063b1; color: #fff; font-family: 'Segoe UI', 'Microsoft JhengHei UI', sans-serif; font-weight: 300; transition: background 0.4s; }
      .wu.black { background: #000; }
      .wu-box { position: absolute; left: 0; right: 0; top: 38%; text-align: center; }
      .wu-box .wspin { margin-bottom: 38px; }
      .wu-t1 { font-size: 26px; line-height: 1.5; }
      .wu-t1 span { margin-left: 0.35em; }
      .wu-t2 { font-size: 26px; line-height: 1.5; }
      .wu-t3 { margin-top: 26px; font-size: 18px; opacity: 0.85; }
      .wu.black .wu-txt { display: none; }
      .wu.off .wu-box { display: none; }
    `);
    el.classList.add('wu');
    el.innerHTML = `<div class="wu-box"><div class="wspin">${'<i></i>'.repeat(5)}</div>
      <div class="wu-txt"><div class="wu-t1"></div><div class="wu-t2"></div><div class="wu-t3"></div></div></div>`;
    const [t1, t2, t3] = el.querySelectorAll('.wu-t1, .wu-t2, .wu-t3');
    const r = eng.r;
    const TITLES = LS.t(['正在處理更新', '正在安裝功能和驅動程式', '正在設定Windows更新'], ['Working on updates', 'Installing features and drivers', 'Configuring Windows updates']);

    eng.run(function* () {
      for (let round = 0; ; round++) {
        el.classList.remove('black', 'off');
        const title = TITLES[round % TITLES.length];
        t2.textContent = LS.t('請勿關閉電腦', "Don't turn off your PC");
        t3.textContent = LS.t('這需要一段時間，電腦可能會重新啟動數次', 'This will take a while. Your PC will restart several times');
        const p = eng.track([1200, 1800]);
        while (!p.done) {
          t1.innerHTML = `${title}<span>${Math.min(99, Math.floor(p.v * 100))}%</span>`;
          yield 500;
        }
        t1.innerHTML = `${title}<span>100%</span>`;
        yield r.range(3, 8) * 1000;

        // 重新啟動：藍底轉圈 → 全黑 → 黑底轉圈 → 回到下一輪
        t1.textContent = LS.t('正在重新啟動', 'Restarting');
        t2.textContent = '';
        t3.textContent = '';
        yield r.range(8, 20) * 1000;
        el.classList.add('black', 'off');
        yield r.range(3, 8) * 1000;
        el.classList.remove('off');
        yield r.range(8, 16) * 1000;
      }
    });
  },
});
