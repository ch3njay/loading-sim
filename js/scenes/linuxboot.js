LS.scene({
  id: 'linuxboot',
  name: LS.t('Linux開機', 'Linux boot'),
  cat: 'os',
  title: 'tty1',
  desc: LS.t('核心訊息加上systemd的[  OK  ]逐行滾動，不時卡在A start job is running', 'Kernel messages and systemd [  OK  ] lines scroll by, now and then stuck on A start job is running'),
  mount(el, eng) {
    LS.css('linuxboot', `
      .lx { background: #000; color: #c7c7c7; font: 17px/1.35 'DejaVu Sans Mono', Consolas, monospace; }
      .lx-log { position: absolute; left: 8px; right: 8px; top: 4px; bottom: 4px; overflow: hidden; white-space: pre; }
      .lx-log .g { color: #4ee34e; }
      .lx-log .r { color: #ff5555; }
      .lx-log .y { color: #e8d36b; }
      .lx-log b { font-weight: 700; }
    `);
    el.classList.add('lx');
    el.innerHTML = '<div class="lx-log"></div>';
    const log = LS.term(el.querySelector('.lx-log'), 400);
    const r = eng.r;
    const F = LS.fake;
    const host = F.host(r).toLowerCase();
    const OK = '[  <b class="g">OK</b>  ]';

    const KERNEL = [
      () => `pci 0000:00:${LS.pad(r.int(0, 31).toString(16))}.${r.int(0, 7)}: [8086:${r.hex(4)}] type 00 class 0x${r.hex(6)} conventional PCI endpoint`,
      () => `ACPI: \\_SB_.PCI0.XHC_.RHUB.HS${LS.pad(r.int(1, 14))}: New power resource`,
      () => `usb 1-${r.int(1, 12)}: new high-speed USB device number ${r.int(2, 9)} using xhci_hcd`,
      () => `usb 1-${r.int(1, 12)}: New USB device found, idVendor=${r.hex(4)}, idProduct=${r.hex(4)}, bcdDevice= 1.${r.int(0, 9)}0`,
      () => `nvme nvme0: ${r.int(8, 32)}/0/0 default/read/poll queues`,
      () => ` nvme0n1: p1 p2 p3`,
      () => `EXT4-fs (nvme0n1p2): mounted filesystem ${F.guid(r).toLowerCase()} ro with ordered data mode. Quota mode: none.`,
      () => `e1000e 0000:00:1f.6 eno1: renamed from eth0`,
      () => `input: AT Translated Set 2 keyboard as /devices/platform/i8042/serio0/input/input${r.int(2, 9)}`,
      () => `clocksource: tsc: mask: 0xffffffffffffffff max_cycles: 0x${r.hex(11)}, max_idle_ns: 440795${r.int(100000, 999999)} ns`,
      () => `audit: type=1400 audit(${(1733600000 + r.int(0, 99999)).toString()}.${r.int(100, 999)}:${r.int(2, 99)}): apparmor="STATUS" operation="profile_load" profile="unconfined" name="${r.pick(['lsb_release', 'nvidia_modprobe', 'man_filter', 'tcpdump', 'rsyslogd'])}" pid=${r.int(500, 900)} comm="apparmor_parser"`,
      () => `intel_rapl_common: Found RAPL domain ${r.pick(['package', 'core', 'uncore', 'dram'])}`,
      () => `systemd[1]: Hostname set to <${host}>.`,
      () => `random: crng init done`,
      () => `Adding ${r.int(2, 16) * 1048576}k swap on /swap.img.  Priority:-2 extents:${r.int(2, 12)} across:${r.int(2, 16) * 1048576}k SS`,
    ];

    let t = 0;
    const kline = (s) => {
      t += r.range(0.001, 0.09);
      log.add(`[${t.toFixed(6).padStart(12)}] ${LS.esc(s)}`);
    };
    const svc = () => r.pick(F.services);
    const desc = (s) => F.serviceDesc[s] || s;

    function* startJob(name, sec, limit) {
      const line = log.add('');
      const stars = ['[*     ]', '[**    ]', '[***   ]', '[ ***  ]', '[  *** ]', '[   ***]', '[    **]', '[     *]', '[    **]', '[   ***]', '[  *** ]', '[ ***  ]', '[***   ]', '[**    ]'];
      const p = eng.track(sec, { tail: false });
      let k = 0;
      while (!p.done) {
        const s = stars[k++ % stars.length].replace(/\*+/, (m) => `<b class="r">${m}</b>`);
        const secs = Math.floor(p.elapsed);
        const shown = secs >= 60 ? `${Math.floor(secs / 60)}min ${secs % 60}s` : `${secs}s`;
        line.innerHTML = `${s} A start job is running for ${LS.esc(name)} (${shown} / ${limit})`;
        yield 330;
      }
      return line;
    }

    eng.run(function* () {
      for (;;) {
        log.clear();
        t = 0;
        log.add(`[    0.000000] Linux version 6.8.0-${r.int(40, 52)}-generic (buildd@lcy02-amd64-${r.int(10, 120)}) (x86_64-linux-gnu-gcc-13 (Ubuntu 13.2.0-23ubuntu4) 13.2.0) #${r.int(40, 60)}-Ubuntu SMP PREEMPT_DYNAMIC`);
        log.add(`[    0.000000] Command line: BOOT_IMAGE=/vmlinuz-6.8.0-generic root=UUID=${F.guid(r).toLowerCase()} ro quiet splash`);
        for (let i = 0, n = r.int(60, 110); i < n; i++) {
          kline(r.pick(KERNEL)());
          yield r.range(15, 140);
        }

        // systemd服務：大量逐行，偶爾卡住
        for (let i = 0, n = r.int(120, 220); i < n; i++) {
          const k = r();
          const s = svc();
          if (k < 0.04) {
            const name = r.chance(0.5) ? `dev-disk-by\\x2duuid-${F.guid(r).toLowerCase().slice(0, 8)}.device` : desc(s);
            const line = yield* startJob(name, [40, 240], r.pick(['1min 30s', '2min', '5min', 'no limit']));
            if (r.chance(0.25)) {
              line.innerHTML = `[<b class="r">FAILED</b>] Failed to start ${LS.esc(name)}.`;
              log.add(`See 'systemctl status ${s}' for details.`);
            } else line.innerHTML = `${OK} Started ${LS.esc(name)}.`;
          } else if (k < 0.3) log.add(`         Starting ${LS.esc(desc(s))}...`);
          else if (k < 0.8) log.add(`${OK} Started ${LS.esc(desc(s))}.`);
          else if (k < 0.9) log.add(`${OK} Reached target ${r.pick(F.targets)}.`);
          else if (k < 0.95) log.add(`${OK} Mounted ${r.pick(['/boot/efi', '/data', '/var/lib/docker', '/mnt/nfs/share', 'Huge Pages File System', 'Kernel Debug File System'])}.`);
          else log.add(`${OK} Finished ${r.pick(['Load Kernel Modules', 'Coldplug All udev Devices', 'Set Up Additional Binary Formats', 'Create System Users', 'Flush Journal to Persistent Storage'])}.`);
          yield r.range(20, 420);
        }

        // 最後一直等網路就緒，然後重新開機
        yield* startJob('Wait for Network to be Configured', [600, 1200], 'no limit');
        log.add(`[<b class="y"> TIME </b>] Timed out waiting for network.`);
        yield 3000;
        for (let i = 0, n = r.int(15, 30); i < n; i++) {
          log.add(`${OK} Stopped ${LS.esc(desc(svc()))}.`);
          yield r.range(40, 200);
        }
        log.add(`[${(t + 900).toFixed(6).padStart(12)}] reboot: Restarting system`);
        yield 4000;
      }
    });
  },
});
