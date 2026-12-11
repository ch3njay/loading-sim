LS.scene({
  id: 'sfc',
  name: LS.t('系統檔案檢查', 'System File Checker'),
  cat: 'os',
  title: LS.t('系統管理員: 命令提示字元', 'Administrator: Command Prompt'),
  desc: LS.t('系統管理員命令提示字元執行sfc與DISM：驗證百分比慢慢爬，DISM卡在62.3%，修完再掃一次', 'sfc and DISM in an admin Command Prompt: verification creeps up, DISM sticks at 62.3%, then it scans again'),
  mount(el, eng) {
    const log = LS.shell(el, 400);
    const r = eng.r;
    const P = 'C:\\Windows\\System32&gt;';

    function* sfc() {
      yield* LS.typeCmd(log.add(''), P, 'sfc /scannow', r);
      log.add('');
      log.add(LS.t('開始系統掃描。這個程序將會花費一些時間。', 'Beginning system scan.  This process will take some time.'));
      log.add('');
      yield r.range(2000, 6000);
      log.add(LS.t('開始系統掃描的驗證階段。', 'Beginning verification phase of system scan.'));
      const line = log.add(LS.t('驗證0%已完成。', 'Verification 0% complete.'));
      const p = eng.track([900, 1600]);
      while (!p.done) {
        line.textContent = LS.t(`驗證${Math.floor(p.v * 100)}%已完成。`, `Verification ${Math.floor(p.v * 100)}% complete.`);
        yield 400;
      }
      line.textContent = LS.t('驗證100%已完成。', 'Verification 100% complete.');
      log.add('');
      const k = r.int(0, 2);
      if (k === 0) log.add(LS.t('Windows資源保護找不到任何完整性違規。', 'Windows Resource Protection did not find any integrity violations.'));
      else {
        log.add(k === 1 ? LS.t('Windows資源保護找到損毀的檔案，並成功修復它們。', 'Windows Resource Protection found corrupt files and successfully repaired them.') : LS.t('Windows資源保護找到損毀的檔案，但無法修復其中部分檔案。', 'Windows Resource Protection found corrupt files but was unable to fix some of them.'));
        log.add(LS.t('如需詳細資料，請參閱CBS.Log，位置在windir\\Logs\\CBS\\CBS.log。例如', 'For online repairs, details are included in the CBS log file located at'));
        log.add(LS.t('C:\\Windows\\Logs\\CBS\\CBS.log。', 'windir\\Logs\\CBS\\CBS.log. For example C:\\Windows\\Logs\\CBS\\CBS.log. For offline<br>repairs, details are included in the log file provided by the /OFFLOGFILE flag.'));
      }
      log.add('');
      return k;
    }

    // stuck：RestoreHealth出名會在62.3%停很久
    function* dism(arg, sec, done, stuck) {
      yield* LS.typeCmd(log.add(''), P, `DISM /Online /Cleanup-Image /${arg}`, r);
      log.add('');
      log.add(LS.t('部署映像服務與管理工具', 'Deployment Image Servicing and Management tool'));
      log.add(LS.t('版本：10.0.22621.2792', 'Version: 10.0.22621.2792'));
      log.add('');
      yield r.range(3000, 9000);
      log.add(LS.t('映像版本：10.0.22631.4602', 'Image Version: 10.0.22631.4602'));
      log.add('');
      const bar = log.add('');
      const W = 58;
      const draw = (v) => {
        const t = (v * 100).toFixed(1) + '%';
        const fill = Math.round(v * W);
        const s = '='.repeat(fill) + ' '.repeat(W - fill);
        const at = Math.floor((W - t.length) / 2);
        bar.textContent = '[' + s.slice(0, at) + t + s.slice(at + t.length) + ']';
      };
      const map = (u) => (!stuck ? u : u < 0.4 ? (u / 0.4) * 0.623 : u < 0.75 ? 0.623 : 0.623 + ((u - 0.75) / 0.25) * 0.377);
      const p = eng.track(sec);
      while (!p.done) {
        draw(map(p.v));
        yield 500;
      }
      draw(1);
      if (done) log.add(done);
      log.add(LS.t('作業順利完成。', 'The operation completed successfully.'));
      log.add('');
    }

    eng.run(function* () {
      log.add(LS.t('Microsoft Windows [版本10.0.22631.4602]', 'Microsoft Windows [Version 10.0.22631.4602]'));
      log.add(LS.t('(c) Microsoft Corporation. 著作權所有，並保留一切權利。', '(c) Microsoft Corporation. All rights reserved.'));
      log.add('');
      for (;;) {
        const k = yield* sfc();
        if (k === 2 || r.chance(0.5)) {
          yield* dism('ScanHealth', [300, 700], LS.t('未偵測到元件存放區損毀。', 'No component store corruption detected.'));
          yield* dism('RestoreHealth', [900, 1800], LS.t('還原作業已順利完成。', 'The restore operation completed successfully.'), true);
        } else {
          yield* dism('StartComponentCleanup', [400, 900]);
        }
        yield r.range(3000, 8000);
      }
    });
  },
});
