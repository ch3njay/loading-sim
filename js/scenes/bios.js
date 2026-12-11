LS.scene({
  id: 'bios',
  name: LS.t('BIOS開機自檢', 'BIOS POST'),
  cat: 'os',
  title: 'POST',
  desc: LS.t('黑底灰字的開機自檢：記憶體計數、磁碟偵測、網路開機等不到回應，然後重開', 'Gray-on-black power-on self-test: memory count, drive detection, a network boot that never answers, then reboot'),
  mount(el, eng) {
    LS.css('bios', `
      .bi { background: #000; color: #b8b8b8; font: 20px/1.45 'Lucida Console', Consolas, monospace; }
      .bi-log { position: absolute; left: 48px; right: 48px; top: 36px; bottom: 80px; overflow: hidden; white-space: pre; }
      .bi-log .w { color: #fff; }
      .bi-log .y { color: #e8d36b; }
      .bi-foot { position: absolute; left: 48px; bottom: 30px; color: #fff; }
      .bi-logo { position: absolute; right: 60px; top: 40px; width: 150px; height: 96px; border: 3px solid #4f7fd1; border-radius: 6px; color: #4f7fd1; font: bold 22px/90px Arial, sans-serif; text-align: center; letter-spacing: 2px; }
    `);
    el.classList.add('bi');
    el.innerHTML = '<div class="bi-log"></div><div class="bi-logo">UEFI</div><div class="bi-foot">Press DEL to run Setup&nbsp;&nbsp;|&nbsp;&nbsp;F8 for BBS POPUP&nbsp;&nbsp;|&nbsp;&nbsp;F12 for Network Boot</div>';
    const log = LS.term(el.querySelector('.bi-log'), 200);
    const r = eng.r;
    const cpu = r.pick(['12th Gen Intel(R) Core(TM) i7-12700 @ 2.10GHz', '13th Gen Intel(R) Core(TM) i5-13500 @ 2.50GHz', 'AMD Ryzen 7 PRO 7745 8-Core Processor', 'Intel(R) Xeon(R) Silver 4314 CPU @ 2.40GHz']);
    const memMB = r.pick([16384, 32768, 65536, 131072]);
    const disks = [
      `SATA Port 0: ${r.pick(['ST2000DM008-2UB102', 'WDC WD40EFPX-68C6CN0', 'TOSHIBA MG08ACA16TE'])}`,
      `SATA Port 1: ${r.pick(['ATAPI DVD A DH16NS40', 'Not Detected', 'CT1000MX500SSD1'])}`,
      `NVMe 0: ${r.pick(['Samsung SSD 980 PRO 1TB', 'WD PC SN740 SDDPNQD-512G', 'KIOXIA KXG80ZNV1T02'])}`,
    ];

    eng.run(function* () {
      for (;;) {
        log.clear();
        log.add(`BIOS Version ${r.int(1, 2)}.${r.int(10, 24)}.${r.int(0, 9)} (${LS.pad(r.int(1, 12))}/${LS.pad(r.int(1, 28))}/2025)`, 'w');
        log.add('Copyright (C) 2025 System Firmware Corporation. All rights reserved.');
        log.add('');
        yield 600;
        log.add(`Main Processor : ${cpu}`);
        log.add(`CPU ID : 0x${r.hex(5).toUpperCase()}  Patch ID : 0x${r.hex(2).toUpperCase()}`);
        yield 400;
        log.add('');

        // 記憶體測試：慢慢數上去
        const mem = log.add('');
        let p = eng.track([240, 480], { tail: false });
        while (!p.done) {
          mem.textContent = `Memory Testing : ${Math.floor(p.v * memMB * 1024)}K`;
          yield 60;
        }
        mem.textContent = `Memory Testing : ${memMB * 1024}K OK`;
        log.add(`Memory Information : DDR${r.pick([4, 5])}-${r.pick([3200, 4800, 5600])} Dual Channel Mode`);
        log.add('');
        yield 800;

        log.add('Initializing USB Controllers .. Done.');
        yield r.range(1, 3) * 1000;
        log.add(`USB Device(s): 1 Keyboard, 1 Mouse, ${r.int(1, 3)} Hubs, ${r.int(0, 2)} Storage Device`);
        log.add('');
        for (const d of disks) {
          const line = log.add(`Auto-Detecting ${d.split(':')[0]} ...`);
          yield r.range(2, 18) * 1000;
          line.textContent = d;
        }
        log.add('');

        // 驗證DMI：點點越來越長
        const dmi = log.add('Verifying DMI Pool Data ');
        p = eng.track([60, 180]);
        while (!p.done) {
          dmi.textContent = 'Verifying DMI Pool Data ' + '.'.repeat(Math.floor(p.v * 24));
          yield 400;
        }
        log.add('Update Success', 'w');
        yield 1500;
        log.add('');

        // 網路開機：一直等不到DHCP回應
        log.add('Network Boot Agent GE v1.5.88', 'w');
        log.add('Copyright (C) 1997-2025, System Firmware Corporation');
        log.add('');
        log.add(`CLIENT MAC ADDR: ${r.hex(12).toUpperCase().match(/../g).join(' ')}  GUID: ${LS.fake.guid(r)}`);
        const dhcp = log.add('DHCP.');
        const spin = '|/-\\';
        p = eng.track([300, 720], { tail: false });
        let k = 0;
        while (!p.done) {
          dhcp.textContent = 'DHCP.' + spin[k++ % 4];
          yield 250;
        }
        log.add('PXE-E51: No DHCP or proxyDHCP offers were received.', 'y');
        log.add('');
        log.add('PXE-M0F: Exiting Network Boot Agent.');
        yield 2500;
        log.add('Booting from Hard Disk...');
        yield r.range(10, 25) * 1000;
      }
    });
  },
});
