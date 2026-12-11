LS.scene({
  id: 'terraform',
  name: LS.t('Terraform部署', 'Terraform apply'),
  cat: 'dev',
  title: 'Windows PowerShell',
  desc: LS.t('基礎架構部署：讀取狀態、列出計畫、輸入yes，接著一堆Still creating…，套用完換下一個環境', 'Infrastructure rollout: refresh state, show the plan, type yes, then endless Still creating..., next environment'),
  mount(el, eng) {
    const log = LS.shell(el);
    const r = eng.r;
    const F = LS.fake;
    const ENVS = ['stg', 'prod', 'dr', 'dev'];
    const B = (s) => `<b class="c-w">${s}</b>`;
    const G = '<span class="c-g">+</span>';
    const Y = '<span class="c-y">~</span>';
    const KA = '(known after apply)';
    const ela = (s) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${s % 60}s`);

    // 這一輪要動的資源；w是批次，前一批全部完成才開始下一批
    function resources(env, wk0, add) {
      const res = [];
      const dc = `datastore-${r.int(1000, 1099)}`;
      res.push({ a: `module.network.dns_a_record_set.ingress`, t: 'dns_a_record_set', k: 'c', s: [3, 15], w: 0, id: `ingress.${env}.corp.local.`, attrs: [['name', `"ingress"`], ['zone', `"${env}.corp.local."`], ['ttl', '300'], ['addresses', `["${F.ip(r)}"]`], ['id', KA]] });
      if (r.chance(0.6)) res.push({ a: 'module.network.vsphere_distributed_port_group.k8s', t: 'vsphere_distributed_port_group', k: 'u', s: [5, 40], w: 0, id: `dvportgroup-${r.int(1000, 9999)}`, chg: ['number_of_ports', '128', '256'] });
      for (let i = 0; i < add; i++) {
        const name = `k8s-${env}-wk-${LS.pad(wk0 + i + 1)}`;
        res.push({ a: `module.k8s.vsphere_virtual_machine.worker[${wk0 + i}]`, t: 'vsphere_virtual_machine', k: 'c', s: [150, 420], w: 1, id: F.guid(r).toLowerCase(), attrs: [['name', `"${name}"`], ['num_cpus', '16'], ['memory', '65536'], ['guest_id', '"ubuntu64Guest"'], ['firmware', '"efi"'], ['datastore_id', `"${dc}"`], ['resource_pool_id', `"resgroup-${r.int(2000, 2099)}"`], ['default_ip_address', KA], ['uuid', KA], ['id', KA]] });
      }
      res.push({ a: 'module.k8s.vsphere_virtual_machine.control_plane[0]', t: 'vsphere_virtual_machine', k: 'u', s: [10, 60], w: 1, id: F.guid(r).toLowerCase(), chg: ['memory', '32768', '49152'] });
      for (let i = 0; i < add; i++) res.push({ a: `module.k8s.null_resource.join_worker[${wk0 + i}]`, t: 'null_resource', k: 'c', s: [40, 160], w: 2, id: String(r.int(1e9, 9e9)) + String(r.int(1e8, 9e8)), attrs: [['id', KA], ['triggers', '{ "vm_id" = (known after apply) }']] });
      const helm = (name, ns, chart, ver, s) => ({ a: `module.apps.helm_release.${name}`, t: 'helm_release', k: 'c', s, w: 3, id: name, attrs: [['name', `"${name.replace(/_/g, '-')}"`], ['namespace', `"${ns}"`], ['chart', `"${chart}"`], ['repository', '"https://charts.corp.local/stable"'], ['version', `"${ver}"`], ['timeout', '900'], ['values', '[ (sensitive value) ]'], ['status', '"deployed"'], ['id', KA]] });
      res.push({ a: 'module.apps.kubernetes_secret.registry', t: 'kubernetes_secret', k: 'c', s: [1, 3], w: 3, id: 'apps/registry-pull', attrs: [['type', '"kubernetes.io/dockerconfigjson"'], ['data', '(sensitive value)'], ['id', KA]] });
      res.push(helm('prometheus_stack', 'monitoring', 'kube-prometheus-stack', '66.3.1', [180, 720]));
      res.push(helm('loki', 'monitoring', 'loki', '6.22.0', [90, 400]));
      res.push({ a: 'module.apps.helm_release.ingress_nginx', t: 'helm_release', k: 'u', s: [30, 200], w: 3, id: 'ingress-nginx', chg: ['version', '"4.11.3"', '"4.11.5"'] });
      return res;
    }

    function* showPlan(res) {
      for (const x of res) {
        const nm = x.a.split('.').pop().replace(/\[.*\]/, '');
        const out = [];
        if (x.k === 'c') {
          const w = Math.max(...x.attrs.map(([k]) => k.length));
          out.push(`  ${B('# ' + x.a)} will be created`, `  ${G} resource "${x.t}" "${nm}" {`);
          x.attrs.forEach(([k, v]) => out.push(`      ${G} ${k.padEnd(w)} = ${v}`));
        } else {
          const [k, a, b] = x.chg;
          const w = Math.max(k.length, 2);
          out.push(`  ${B('# ' + x.a)} will be updated in-place`, `  ${Y} resource "${x.t}" "${nm}" {`, `        ${'id'.padEnd(w)} = "${x.id}"`, `      ${Y} ${k.padEnd(w)} = ${a} -&gt; ${b}`, `        <span class="c-d"># (${r.int(8, 40)} unchanged attributes hidden)</span>`);
        }
        out.push('    }', '');
        for (const l of out) {
          log.add(l);
          yield r.range(20, 70);
        }
      }
    }

    function* apply(res) {
      for (let w = 0; w <= 3; w++) {
        const todo = res.filter((x) => x.w === w);
        const act = [];
        let i = 0;
        while (i < todo.length || act.length) {
          while (i < todo.length && act.length < 10) {
            const x = todo[i++];
            x.p = eng.track(x.s, { stall: false, tail: false });
            x.next = 10;
            log.add(`${B(x.a + ':')} ${x.k === 'c' ? 'Creating...' : `Modifying... [id=${x.id}]`}`);
            act.push(x);
            yield r.range(30, 200);
          }
          yield 500;
          for (const x of act.slice()) {
            const s = Math.floor(x.p.elapsed);
            if (x.p.done) {
              log.add(`${B(x.a + ':')} ${x.k === 'c' ? 'Creation' : 'Modifications'} complete after ${ela(s)} [id=${x.id}]`);
              act.splice(act.indexOf(x), 1);
            } else if (s >= x.next) {
              log.add(`${B(x.a + ':')} ${x.k === 'c' ? `Still creating... [${ela(x.next)} elapsed]` : `Still modifying... [id=${x.id}, ${ela(x.next)} elapsed]`}`);
              x.next += 10;
            }
          }
        }
      }
    }

    eng.run(function* () {
      log.add('Windows PowerShell');
      log.add('Copyright (C) Microsoft Corporation. All rights reserved.');
      log.add('');
      for (let n = 0; ; n++) {
        const env = ENVS[n % ENVS.length];
        const ps = `PS C:\\infra\\k8s-platform\\envs\\${env}&gt; `;
        if (n) yield* LS.typeCmd(log.add(''), `PS C:\\infra\\k8s-platform\\envs\\${ENVS[(n - 1) % ENVS.length]}&gt; `, `cd ..\\${env}`, r);
        yield* LS.typeCmd(log.add(''), ps, 'terraform apply', r);
        const wk0 = r.int(3, 6);
        const add = r.int(2, 4);
        const res = resources(env, wk0, add);
        log.add('<span class="c-d">Acquiring state lock. This may take a few moments...</span>');
        yield r.range(2000, 8000);
        for (const [ds, id] of [['data.vsphere_datacenter.dc', 'datacenter-3'], ['data.vsphere_compute_cluster.k8s', `domain-c${r.int(10, 99)}`], ['data.vsphere_network.k8s', `dvportgroup-${r.int(1000, 9999)}`], ['data.vsphere_virtual_machine.template', F.guid(r).toLowerCase()]]) {
          log.add(`${B(`module.k8s.${ds}:`)} Reading...`);
          yield r.range(200, 1500);
          log.add(`${B(`module.k8s.${ds}:`)} Read complete after ${r.int(0, 2)}s [id=${id}]`);
        }
        const existing = ['module.network.vsphere_distributed_port_group.k8s', 'module.k8s.vsphere_folder.k8s', 'module.k8s.vsphere_virtual_machine.control_plane[0]', 'module.k8s.vsphere_virtual_machine.control_plane[1]', 'module.k8s.vsphere_virtual_machine.control_plane[2]'];
        for (let i = 0; i < wk0; i++) existing.push(`module.k8s.vsphere_virtual_machine.worker[${i}]`, `module.k8s.null_resource.join_worker[${i}]`);
        existing.push('module.apps.kubernetes_namespace.monitoring', 'module.apps.kubernetes_namespace.apps', 'module.apps.helm_release.ingress_nginx', 'module.apps.helm_release.cert_manager');
        for (const a of existing) {
          log.add(`${B(a + ':')} Refreshing state... [id=${a.includes('vsphere') ? F.guid(r).toLowerCase() : a.split('.').pop()}]`);
          yield r.range(60, 400);
        }
        yield r.range(1500, 5000);
        log.add('');
        log.add('Terraform used the selected providers to generate the following execution');
        log.add('plan. Resource actions are indicated with the following symbols:');
        log.add(`  ${G} create`);
        log.add(`  ${Y} update in-place`);
        log.add('');
        log.add('Terraform will perform the following actions:');
        log.add('');
        yield* showPlan(res);
        const nAdd = res.filter((x) => x.k === 'c').length;
        const nChg = res.length - nAdd;
        log.add(`${B('Plan:')} ${nAdd} to add, ${nChg} to change, 0 to destroy.`);
        log.add('');
        log.add(B(`Do you want to perform these actions in workspace "${env}"?`));
        log.add('  Terraform will perform the actions described above.');
        log.add("  Only 'yes' will be accepted to approve.");
        log.add('');
        yield* LS.typeCmd(log.add(''), `  ${B('Enter a value:')} `, 'yes', r);
        log.add('');
        yield* apply(res);
        log.add('<span class="c-d">Releasing state lock. This may take a few moments...</span>');
        yield r.range(1000, 3000);
        log.add('');
        log.add(`<b class="c-g">Apply complete! Resources: ${nAdd} added, ${nChg} changed, 0 destroyed.</b>`);
        log.add('');
        log.add('<b class="c-g">Outputs:</b>');
        log.add('');
        log.add(`ingress_ip = "${F.ip(r)}"`);
        log.add(`kubeconfig_path = "C:\\\\infra\\\\k8s-platform\\\\envs\\\\${env}\\\\kubeconfig"`);
        log.add(`worker_count = ${wk0 + add}`);
        yield r.range(5000, 12000);
      }
    });
  },
});
