// 假資料產生器：每個函式都吃同一個種子亂數r，同一次執行內前後一致
(function () {
  'use strict';
  const F = (LS.fake = {});

  const WIN_COMP = ['servicingstack', 'kernel32', 'ntoskrnl', 'shell32', 'dwm-core', 'wininet', 'netio', 'tcpip', 'directx-direct3d11', 'printing-spooler-core', 'font-truetype-msjh', 'powershell-exe', 'wmi-core', 'bitlocker-drivepreparationtool', 'audio-mmecore-acm', 'usbhub3', 'storport', 'networking-mpssvc-svc', 'security-credssp', 'ntfs', 'win32k', 'defender-service', 'cryptbase', 'msxml30', 'iis-webserver', 'smbserver-v2', 'gpupdate', 'taskscheduler', 'dotnet-framework-core', 'msmq-runtime'];
  const WIN_EXT = ['dll', 'sys', 'dll.mui', 'manifest', 'cat', 'exe'];
  F.winComp = (r) => r.pick(WIN_COMP);
  F.winPath = (r) => {
    const c = r.pick(WIN_COMP);
    const k = r.int(0, 9);
    if (k < 5) return `C:\\Windows\\WinSxS\\amd64_microsoft-windows-${c}_31bf3856ad364e35_10.0.22621.${r.int(1000, 4890)}_none_${r.hex(16)}\\${c}.${r.pick(WIN_EXT)}`;
    if (k < 7) return `C:\\Windows\\System32\\${r.pick(['DriverStore\\FileRepository', 'catroot2', 'wbem', 'zh-TW', 'drivers', 'WindowsPowerShell\\v1.0\\Modules'])}\\${c}_${r.hex(8)}.${r.pick(WIN_EXT)}`;
    if (k < 8) return `C:\\Program Files\\${r.pick(['Common Files\\System\\Ole DB', 'Windows Defender', 'dotnet\\shared\\Microsoft.NETCore.App\\8.0.11', 'Microsoft Office\\root\\Office16', 'Git\\usr\\lib', 'PowerShell\\7'])}\\${c}.${r.pick(WIN_EXT)}`;
    if (k < 9) return `C:\\ProgramData\\${r.pick(['Microsoft\\Windows\\WER\\ReportArchive', 'Package Cache', 'Microsoft\\Crypto\\RSA\\MachineKeys', 'regid.1991-06.com.microsoft'])}\\{${F.guid(r)}}\\${r.hex(8)}.dat`;
    return `C:\\Users\\Public\\${r.pick(['Documents', 'Downloads', 'Pictures', 'Libraries'])}\\${F.fileName(r)}`;
  };
  F.guid = (r) => `${r.hex(8)}-${r.hex(4)}-${r.hex(4)}-${r.hex(4)}-${r.hex(12)}`.toUpperCase();
  F.kb = (r) => 'KB50' + r.int(30000, 49999);

  const FILES = LS.t(
    ['2026年度預算_v3.xlsx', '製程參數紀錄_1130.csv', '客戶簽核文件.pdf', '會議錄影_1125.mp4', 'IMG_20261102_0931.JPG', '設計圖_rev7.dwg', 'Archive_2026Q3.zip', '專案簡報_final_v2.pptx', '系統日誌_20261128.log', '產線監控截圖_034.png', '採購明細_11月.xlsx', '教育訓練_第3堂.mp4', 'SOP_設備保養_v5.docx', 'DB_backup_20261201.bak', '測試報告_RC2.pdf', '出貨標籤樣板.btw', 'VM_template_W2022.vhdx', '品質週報_W48.pptx', 'raw_data_part07.parquet', '合約掃描檔_202611.pdf'],
    ['FY2026_Budget_v3.xlsx', 'Process_Params_1130.csv', 'Customer_Signoff.pdf', 'Meeting_Recording_1125.mp4', 'IMG_20261102_0931.JPG', 'Drawing_rev7.dwg', 'Archive_2026Q3.zip', 'Project_Deck_final_v2.pptx', 'System_Log_20261128.log', 'Line_Monitor_034.png', 'Purchasing_Nov.xlsx', 'Training_Session3.mp4', 'SOP_Equipment_Maintenance_v5.docx', 'DB_backup_20261201.bak', 'Test_Report_RC2.pdf', 'Shipping_Label_Template.btw', 'VM_template_W2022.vhdx', 'Quality_Weekly_W48.pptx', 'raw_data_part07.parquet', 'Contract_Scan_202611.pdf']
  );
  F.fileName = (r) => r.pick(FILES);

  const NPM = ['lodash', 'react', 'react-dom', '@babel/core', '@babel/parser', '@babel/traverse', 'webpack', 'eslint', 'typescript', 'rxjs', '@types/node', 'postcss', 'tailwindcss', 'vite', 'esbuild', 'rollup', 'chokidar', 'glob', 'minimatch', 'semver', 'debug', 'ms', 'axios', 'express', 'body-parser', 'commander', 'chalk', 'yargs', 'uuid', 'dayjs', 'core-js', 'regenerator-runtime', '@angular/core', 'zone.js', 'jest', '@jest/core', 'ts-node', 'prettier', 'source-map', 'terser', 'browserslist', 'caniuse-lite', 'picocolors', 'nanoid', 'ws', 'sass', '@emotion/react', 'date-fns', 'i18next', 'jsdom', 'acorn', 'ajv', 'fast-glob', 'micromatch', 'readable-stream', 'safe-buffer', 'tslib', 'undici', 'cross-spawn', 'which', 'mime-types', 'qs', 'iconv-lite', '@rollup/rollup-win32-x64-msvc', '@esbuild/win32-x64', 'sharp', 'node-gyp', 'cacache', 'tar'];
  F.npm = (r) => r.pick(NPM);
  F.ver = (r) => `${r.int(0, 18)}.${r.int(0, 30)}.${r.int(0, 20)}`;
  F.npmDeprecated = [
    'inflight@1.0.6: This module is not supported, and leaks memory. Do not use it.',
    'rimraf@3.0.2: Rimraf versions prior to v4 are no longer supported',
    'glob@7.2.3: Glob versions prior to v9 are no longer supported',
    '@humanwhocodes/config-array@0.11.14: Use @eslint/config-array instead',
    '@humanwhocodes/object-schema@2.0.3: Use @eslint/object-schema instead',
    'abab@2.0.6: Use your platform\'s native atob() and btoa() methods instead',
    'domexception@4.0.0: Use your platform\'s native DOMException instead',
    'sourcemap-codec@1.4.8: Please use @jridgewell/sourcemap-codec instead',
    'stable@0.1.8: Modern JS already guarantees Array#sort() is a stable sort, so this library is deprecated.',
    'w3c-hr-time@1.0.2: Use your platform\'s native performance.now() and performance.timeOrigin.',
    'eslint@8.57.1: This version is no longer supported. Please see https://eslint.org/version-support for other options.',
  ];

  // [套件, 版本, 檔案大小MB]
  const PIP = [['torch', '2.5.1', 203.1], ['numpy', '2.1.3', 12.6], ['pandas', '2.2.3', 11.5], ['scipy', '1.14.1', 44.8], ['scikit-learn', '1.5.2', 11.0], ['transformers', '4.46.3', 10.0], ['tokenizers', '0.20.3', 2.4], ['opencv-python', '4.10.0.84', 38.8], ['matplotlib', '3.9.2', 7.8], ['pyarrow', '18.1.0', 25.5], ['SQLAlchemy', '2.0.36', 2.1], ['requests', '2.32.3', 0.064], ['urllib3', '2.2.3', 0.126], ['certifi', '2024.8.30', 0.167], ['charset-normalizer', '3.4.0', 0.102], ['idna', '3.10', 0.07], ['pydantic', '2.10.2', 0.456], ['pydantic-core', '2.27.1', 2.0], ['fastapi', '0.115.5', 0.094], ['starlette', '0.41.3', 0.073], ['uvicorn', '0.32.1', 0.063], ['Jinja2', '3.1.4', 0.133], ['MarkupSafe', '3.0.2', 0.015], ['pillow', '11.0.0', 2.6], ['sympy', '1.13.1', 6.2], ['networkx', '3.4.2', 1.7], ['fsspec', '2024.10.0', 0.179], ['filelock', '3.16.1', 0.016], ['typing-extensions', '4.12.2', 0.037], ['tqdm', '4.67.1', 0.078], ['regex', '2024.11.6', 0.274], ['safetensors', '0.4.5', 0.286], ['huggingface-hub', '0.26.3', 0.447], ['psycopg2-binary', '2.9.10', 1.2], ['openpyxl', '3.1.5', 0.25], ['lxml', '5.3.0', 3.8], ['grpcio', '1.68.0', 4.4], ['protobuf', '5.29.0', 0.434], ['tensorboard', '2.18.0', 5.5], ['onnxruntime', '1.20.1', 11.3], ['polars', '1.16.0', 33.6], ['xgboost', '2.1.3', 124.9], ['lightgbm', '4.5.0', 1.4]];
  F.pip = (r) => r.pick(PIP);
  F.pipAll = PIP;

  F.images = ['registry.corp.local/platform/api-gateway:2.14.3', 'mcr.microsoft.com/dotnet/aspnet:8.0', 'postgres:16.4', 'nvidia/cuda:12.4.1-cudnn-runtime-ubuntu22.04', 'python:3.12-slim', 'node:22-bookworm', 'docker.elastic.co/elasticsearch/elasticsearch:8.15.2', 'redis:7.4', 'registry.corp.local/mes/trace-service:5.3.0', 'grafana/grafana:11.3.1', 'registry.corp.local/data/etl-runner:2026.11.2', 'mcr.microsoft.com/mssql/server:2022-latest'];

  F.tables = ['dbo.OrderLines', 'dbo.Orders', 'dbo.Inventory', 'dbo.MaterialMaster', 'dbo.WorkOrders', 'dbo.AuditLog', 'dbo.ShipmentDetail', 'dbo.PurchaseRequest', 'dbo.LotTrace', 'dbo.QcResult', 'dbo.EquipmentEvent', 'dbo.CustomerMaster', 'dbo.PriceHistory', 'dbo.WipTransaction', 'dbo.SpcSample'];
  F.table = (r) => r.pick(F.tables);

  F.host = (r) => `${r.pick(['SRV', 'APP', 'DB', 'WEB', 'FS', 'ETL'])}-${r.pick(['TPE', 'TYN', 'HSC', 'KSH'])}-${LS.pad(r.int(1, 40))}`;
  F.ip = (r) => `10.${r.int(10, 250)}.${r.int(0, 255)}.${r.int(2, 254)}`;

  F.services = ['systemd-journald.service', 'systemd-udevd.service', 'systemd-remount-fs.service', 'systemd-sysctl.service', 'systemd-tmpfiles-setup.service', 'systemd-random-seed.service', 'systemd-timesyncd.service', 'systemd-resolved.service', 'systemd-logind.service', 'systemd-networkd.service', 'NetworkManager.service', 'dbus.service', 'rsyslog.service', 'cron.service', 'ssh.service', 'chrony.service', 'auditd.service', 'containerd.service', 'docker.service', 'kubelet.service', 'nginx.service', 'postgresql@16-main.service', 'snapd.service', 'udisks2.service', 'polkit.service', 'accounts-daemon.service', 'multipathd.service', 'lvm2-monitor.service', 'apparmor.service', 'ufw.service', 'irqbalance.service', 'thermald.service', 'qemu-guest-agent.service', 'node-exporter.service', 'filebeat.service', 'zabbix-agent2.service'];
  F.serviceDesc = {
    'systemd-journald.service': 'Journal Service', 'systemd-udevd.service': 'Rule-based Manager for Device Events and Files', 'systemd-remount-fs.service': 'Remount Root and Kernel File Systems', 'systemd-sysctl.service': 'Apply Kernel Variables', 'systemd-tmpfiles-setup.service': 'Create Volatile Files and Directories', 'systemd-random-seed.service': 'Load/Save Random Seed', 'systemd-timesyncd.service': 'Network Time Synchronization', 'systemd-resolved.service': 'Network Name Resolution', 'systemd-logind.service': 'User Login Management', 'systemd-networkd.service': 'Network Configuration', 'NetworkManager.service': 'Network Manager', 'dbus.service': 'D-Bus System Message Bus', 'rsyslog.service': 'System Logging Service', 'cron.service': 'Regular background program processing daemon', 'ssh.service': 'OpenBSD Secure Shell server', 'chrony.service': 'chrony, an NTP client/server', 'auditd.service': 'Security Auditing Service', 'containerd.service': 'containerd container runtime', 'docker.service': 'Docker Application Container Engine', 'kubelet.service': 'kubelet: The Kubernetes Node Agent', 'nginx.service': 'A high performance web server and a reverse proxy server', 'postgresql@16-main.service': 'PostgreSQL Cluster 16-main', 'snapd.service': 'Snap Daemon', 'udisks2.service': 'Disk Manager', 'polkit.service': 'Authorization Manager', 'accounts-daemon.service': 'Accounts Service', 'multipathd.service': 'Device-Mapper Multipath Device Controller', 'lvm2-monitor.service': 'Monitoring of LVM2 mirrors, snapshots etc.', 'apparmor.service': 'Load AppArmor profiles', 'ufw.service': 'Uncomplicated firewall', 'irqbalance.service': 'irqbalance daemon', 'thermald.service': 'Thermal Daemon Service', 'qemu-guest-agent.service': 'QEMU Guest Agent', 'node-exporter.service': 'Prometheus Node Exporter', 'filebeat.service': 'Filebeat sends log files to Logstash or directly to Elasticsearch.', 'zabbix-agent2.service': 'Zabbix Agent 2',
  };
  F.targets = ['Local File Systems (Pre)', 'Local File Systems', 'Swaps', 'Network', 'Network is Online', 'Remote File Systems', 'Timers', 'Sockets', 'Basic System', 'Multi-User System', 'Graphical Interface', 'Login Prompts', 'Paths', 'Slices', 'System Time Set'];

  F.dept = LS.t(
    ['財務處', '製造一廠', '品保部', '採購部', '業務一處', '研發中心', '資訊處', '人資部', '物流中心', '廠務課'],
    ['Finance', 'Plant 1', 'Quality Assurance', 'Purchasing', 'Sales 1', 'R&D Center', 'IT', 'HR', 'Logistics', 'Facilities']
  );
})();
