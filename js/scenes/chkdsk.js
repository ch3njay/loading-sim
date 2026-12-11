LS.scene({
  id: 'chkdsk',
  name: LS.t('磁碟檢查', 'Disk check'),
  cat: 'os',
  title: 'CHKDSK',
  desc: LS.t('開機時的磁碟檢查，第1到3階段加上檔案記錄筆數，一顆磁碟檢查完換下一顆', 'Boot-time disk check through stages 1 to 3 with file record counts, then on to the next drive'),
  mount(el, eng) {
    LS.css('chkdsk', `
      .ck { background: #000; color: #d4d4d4; font: 20px/1.6 Consolas, 'Microsoft JhengHei', monospace; }
      .ck-log { position: absolute; left: 40px; right: 40px; top: 30px; bottom: 30px; overflow: hidden; white-space: pre-wrap; }
    `);
    el.classList.add('ck');
    el.innerHTML = '<div class="ck-log"></div>';
    const log = LS.term(el.querySelector('.ck-log'), 300);
    const r = eng.r;
    const vols = [['C', 'OS'], ['D', 'DATA'], ['E', 'BACKUP'], ['F', 'ARCHIVE'], ['G', 'SHARE']];

    // 一個階段：百分比與筆數同一行持續更新
    function* stage(head, unit, total, sec, doneText) {
      log.add(head);
      const line = log.add('');
      const p = eng.track(sec);
      while (!p.done) {
        line.textContent = LS.t(`  已完成${Math.floor(p.v * 100)}%。（已處理${LS.lerp(0, total, p.v)}個${unit}，共${total}個）`, `  ${Math.floor(p.v * 100)} percent complete. (${LS.lerp(0, total, p.v)} of ${total} ${unit} processed)`);
        yield 300;
      }
      line.textContent = LS.t(`  已完成100%。（已處理${total}個${unit}，共${total}個）`, `  ${total} ${unit} processed.`);
      if (doneText) log.add(LS.t('  ' + doneText, doneText));
    }

    eng.run(function* () {
      for (let n = 0; ; n++) {
        const [drv, label] = vols[n % vols.length];
        const files = r.int(180000, 1600000);
        if (n) log.add('');
        log.add(LS.t(`檢查檔案系統於${drv}:`, `Checking file system on ${drv}:`));
        log.add(LS.t('檔案系統類型為NTFS。', 'The type of the file system is NTFS.'));
        log.add(LS.t(`磁碟區標籤為${label}。`, `Volume label is ${label}.`));
        log.add('');
        log.add(LS.t('已排程磁碟區一致性檢查。', 'A disk check has been scheduled.'));
        const cd = log.add('');
        for (let s = 8; s >= 0; s--) {
          cd.textContent = LS.t(`若要略過磁碟檢查，請在${s}秒內按任意鍵。`, `To skip disk checking, press any key within ${s} second(s).`);
          yield 1000;
        }
        yield* stage(LS.t('CHKDSK正在驗證檔案（第1個階段，共3個）...', 'CHKDSK is verifying files (stage 1 of 3)...'), LS.t('檔案記錄', 'file records'), files, [400, 700], LS.t('檔案驗證已完成。', 'File verification completed.'));
        yield* stage(LS.t('CHKDSK正在驗證索引（第2個階段，共3個）...', 'CHKDSK is verifying indexes (stage 2 of 3)...'), LS.t('索引項目', 'index entries'), Math.round(files * r.range(1.3, 1.8)), [600, 900], LS.t('索引驗證已完成。', 'Index verification completed.'));
        log.add(LS.t('  已處理0個未索引的檔案。', '  0 unindexed files scanned.'));
        log.add(LS.t(`  已復原0個未索引的檔案。`, `  0 unindexed files recovered.`));
        yield* stage(LS.t('CHKDSK正在驗證安全性描述元（第3個階段，共3個）...', 'CHKDSK is verifying security descriptors (stage 3 of 3)...'), LS.t('安全性描述元', 'file SDs/SIDs'), files, [200, 400], LS.t('安全性描述元驗證已完成。', 'Security descriptor verification completed.'));
        log.add(LS.t(`  已處理${Math.round(files * 0.12)}個資料檔案。`, `  ${Math.round(files * 0.12)} data files processed.`));
        log.add(LS.t('CHKDSK正在驗證USN日誌...', 'CHKDSK is verifying Usn Journal...'));
        const usn = log.add('');
        const bytes = r.int(30, 40) * 1048576;
        const p = eng.track([60, 140]);
        while (!p.done) {
          usn.textContent = LS.t(`  已完成${Math.floor(p.v * 100)}%。（已處理${LS.lerp(0, bytes, p.v)}個USN位元組，共${bytes}個）`, `  ${Math.floor(p.v * 100)} percent complete. (${LS.lerp(0, bytes, p.v)} of ${bytes} USN bytes processed)`);
          yield 300;
        }
        log.add(LS.t('  USN日誌驗證已完成。', 'Usn Journal verification completed.'));
        log.add('');
        log.add(LS.t('Windows已檢查檔案系統，並未發現任何問題。', 'Windows has checked the file system and found no problems.'));
        log.add(LS.t('不需要採取進一步的動作。', 'No further action is required.'));
        const kb = r.int(400, 3900) * 1048576;
        log.add('');
        log.add(LS.t(`${String(kb).padStart(14)} KB磁碟空間總計。`, `${String(kb).padStart(14)} KB total disk space.`));
        // 亂數先取好，中英文共用，避免LS.t兩個參數各取一次
        const inFiles = String(Math.round(kb * r.range(0.3, 0.8))).padStart(14);
        log.add(LS.t(`${inFiles} KB在${files}個檔案中。`, `${inFiles} KB in ${files} files.`));
        const inIdx = String(r.int(80000, 400000)).padStart(14);
        const idxN = r.int(60000, 200000);
        log.add(LS.t(`${inIdx} KB在${idxN}個索引中。`, `${inIdx} KB in ${idxN} indexes.`));
        const inSys = String(r.int(1, 9) * 1048576).padStart(14);
        log.add(LS.t(`${inSys} KB由系統使用中。`, `${inSys} KB in use by the system.`));
        log.add('');
        log.add(LS.t('        4096位元組在每個配置單位中。', '        4096 bytes in each allocation unit.'));
        yield r.range(5, 12) * 1000;
      }
    });
  },
});
