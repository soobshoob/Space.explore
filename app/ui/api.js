'use strict';
// Bridge to the core. In the app commands go to Rust; in a plain browser (interface checks)
// a sample folder tree in memory stands in, and real drives are never touched.
const api = (() => {
  const T = window.__TAURI__;
  if (T) return { real: true, call: (cmd, args) => T.core.invoke(cmd, args), on: (ev, fn) => T.event.listen(ev, e => fn(e.payload)) };

  const T0 = Date.parse('2026-12-27T21:40:00');
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const D = (n, c = [], o = {}) => ({ n, d: true, c, m: T0 - (hash(n) % 900) * 3.6e6, a: 0x10 | (o.hidden ? 2 : 0) });
  const F = (n, s, o = {}) => ({ n, d: false, s, m: T0 - (hash(n) % 2000) * 1.8e6, a: 0x20 | (o.hidden ? 2 : 0), text: o.text });
  const many = Array.from({ length: 3000 }, (_, i) => F(`module_${String(i).padStart(4, '0')}.dll`, 4096 + (hash('m' + i) % 900000)));
  const FS = {
    'C:': { label: 'Система', total: 512e9, free: 187.4e9, kind: 3, root: D('', [
      D('Users', [D('User', [
        D('Desktop', [F('Нотатки.txt', 1204, { text: 'Купити папір для принтера.\nПеревірити журнал збирання.' }), F('Схема.png', 2318400)]),
        D('Documents', [D('Звіти', [F('Лабораторна 3.docx', 184320), F('Вимірювання.xlsx', 48128)]), F('Договір постачання.pdf', 2204100)]),
        D('Downloads', [F('Manual.pdf', 48211200), F('setup-1.4.2.exe', 91226112), F('archive-2026-12.zip', 7340032), F('photo_0412.jpg', 3841020), F('photo_0413.jpg', 4102330), F('notes.md', 2210, { text: '# Нотатки\n\nтекст' })]),
        D('Pictures', [F('Гори.jpg', 5120000)]), D('.config', [F('settings.json', 920)], { hidden: true }), F('.gitconfig', 212, { hidden: true, text: '[user]\n\tname = User' })])]),
      D('Windows', [D('System32', many), F('explorer.exe', 5324800)]), F('pagefile.sys', 8589934592, { hidden: true })]) },
    'D:': { label: 'Робота', total: 1000e9, free: 612.9e9, kind: 3, root: D('', [
      D('Work', [D('DEV', [
        D('Parser', [F('parser.py', 18432), F('README.md', 2048)]),
        D('Shell', [D('src', [F('App.xaml.cs', 7102), F('Ui.cs', 14261), F('Popups.cs', 43430)]), F('build.cmd', 391, { text: '@echo off\ndotnet build -c Release' }), F('README.md', 8041, { text: '# GlassShell\n\nВерхня смуга, док і панелі.' })]),
        D('Explorer', [D('app', [F('Cargo.toml', 800)]), F('README.md', 2100)]),
        D('Overlay', [F('overlay.ahk', 4096)]), D('Editor', [F('package.json', 1024)]), D('Tracer', [F('tracer.py', 51200)]),
        F('material-setup.zip', 3292963), F('website.zip', 380739656)]),
        D('Креслення', [F('Вал.step', 1843200), F('Складання.pdf', 920000)])]),
      D('Media', [F('demo.mp4', 184000000)])]) },
    'E:': { label: 'USB', total: 64e9, free: 5.2e9, kind: 2, root: D('', [D('Перенесення', [F('README.md', 1900, { text: '# Стара версія' }), F('фото.jpg', 2800000)])]) },
  };
  const split = p => { const m = p.match(/^([A-Za-z]:)\\?(.*)$/); if (!m) throw 'Шлях не знайдено: ' + p; return [m[1].toUpperCase(), m[2].split('\\').filter(Boolean)]; };
  const find = (dir, n) => dir.c.find(x => x.n.toLowerCase() === n.toLowerCase());
  const node = p => { const [d, parts] = split(p); let n = FS[d] && FS[d].root; for (const s of parts) { n = n && n.d ? find(n, s) : null; } if (!n) throw 'Не вдається знайти шлях: ' + p; return n; };
  const total = n => n.d ? n.c.reduce((s, c) => s + total(c), 0) : n.s;
  const clone = n => n.d ? { ...n, c: n.c.map(clone) } : { ...n };
  const par = p => p.slice(0, p.lastIndexOf('\\')) || p;
  const base = p => p.slice(p.lastIndexOf('\\') + 1);
  const pdir = p => { const q = par(p); return /^[A-Za-z]:$/.test(q) ? q + '\\' : q; };
  const out = n => ({ n: n.n, d: n.d, s: n.d ? 0 : n.s, m: n.m, a: n.a });
  const ensure = p => { const [d, parts] = split(p); let n = FS[d].root; for (const s of parts) { let c = find(n, s); if (!c) { c = D(s); c.m = Date.now(); n.c.push(c); } n = c; } return n; };
  const maskRe = m => { const ps = (m.trim() || '*').split(/[;|]+/).filter(Boolean).map(s => { if (s === '*.*') s = '*'; const w = /[*?]/.test(s); const r = s.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.'); return w ? '^' + r + '$' : r; }); return new RegExp(ps.join('|'), 'i'); };
  const listeners = {}; const log = [];
  const BIN = [{ n: 'Старий звіт.docx', p: 'C:\\Users\\User\\Documents', d: false, s: 184320, m: T0 - 3.6e6, a: 0, rid: 'C:\\$Recycle.Bin\\S-1\\$RA1.docx' }, { n: 'photo_0411.jpg', p: 'C:\\Users\\User\\Downloads', d: false, s: 3912000, m: T0 - 9e7, a: 0, rid: 'C:\\$Recycle.Bin\\S-1\\$RB2.jpg' }, { n: 'Чернетки', p: 'D:\\Work', d: true, s: 52000000, m: T0 - 4e8, a: 0, rid: 'D:\\$Recycle.Bin\\S-1\\$RC3' }];
  let saved = ''; try { saved = localStorage.getItem('gc-state') || ''; } catch (e) { /* no storage */ }
  const cmds = {
    list_dir: ({ path }) => { const n = node(path); if (!n.d) throw 'Це не каталог'; return n.c.map(out); },
    drives: () => Object.keys(FS).map(k => ({ letter: k, label: FS[k].label, total: FS[k].total, free: FS[k].free, kind: FS[k].kind })),
    known_folders: () => [['Домівка', 'C:\\Users\\User', 'home'], ['Робочий стіл', 'C:\\Users\\User\\Desktop', 'desk'], ['Завантаження', 'C:\\Users\\User\\Downloads', 'down'], ['Документи', 'C:\\Users\\User\\Documents', 'file'], ['Зображення', 'C:\\Users\\User\\Pictures', 'img']].map(([name, path, icon]) => ({ name, path, icon })),
    dir_size: ({ path }) => new Promise(r => setTimeout(() => r(total(node(path))), 30)),
    cancel_below: () => null,
    search: ({ root, mask, text, hidden, filesOnly }) => { const re = maskRe(mask), res = []; (function w(p, n) { for (const c of n.c) { if (!hidden && c.a & 2) continue; const ok = re.test(c.n) && (!text || (!c.d && (c.text || '').toLowerCase().includes(text.toLowerCase()))); if (ok && !(c.d && (filesOnly || text))) res.push({ p, ...out(c) }); if (c.d) w(p.endsWith('\\') ? p + c.n : p + '\\' + c.n, c); } })(root, node(root)); return res; },
    read_text: ({ path }) => { const n = node(path); const txt = /\.(txt|md|cs|py|cmd|json|toml|ahk|gitconfig)$/i.test(n.n) || n.text != null; return { text: txt ? (n.text != null ? n.text : '// ' + n.n + '\nнавчальний вміст') : '', size: n.s, truncated: false, binary: !txt, head: txt ? [] : Array.from({ length: 256 }, (_, i) => (hash(n.n + i) >>> 3) & 255) }; },
    read_b64: () => { throw 'У браузері зображення не читаються'; },
    mkdirs: ({ path }) => { ensure(path); },
    new_file: ({ path }) => { const d = node(pdir(path)); if (find(d, base(path))) throw 'Файл уже існує'; d.c.push({ ...F(base(path), 0, { text: '' }), m: Date.now() }); },
    rename_many: ({ pairs }) => { const errs = []; for (const [a, b] of pairs) { try { const d = node(pdir(a)); const n = find(d, base(a)); if (find(d, base(b)) && find(d, base(b)) !== n) { errs.push(b + ': уже існує'); continue; } n.n = base(b); } catch (e) { errs.push(String(e)); } } return errs; },
    file_plan: ({ items, moving }) => { const out = { items: [], clashes: [], merged: [], bad: [] }, todo = [...items]; while (todo.length) { const it = todo.shift(), name = it.name || base(it.src); if (/\$Recycle/.test(it.src)) { out.items.push(it); continue; } let dd; try { dd = node(it.dst); } catch (e) { out.items.push(it); continue; } const n = find(node(pdir(it.src)), base(it.src)), o = find(dd, name);
      if (!n) { out.bad.push(it.src); continue; } if (o === n) { if (!moving) out.items.push(it); continue; } if (!o) { out.items.push(it); continue; } if (n.d && o.d) { todo.unshift(...n.c.map(c => ({ src: it.src + '\\' + c.n, dst: it.dst + '\\' + name, name: '' }))); if (moving) out.merged.push(it.src); continue; } out.clashes.push({ src: it.src, dst: it.dst, name, s1: n.s, m1: n.m, s2: o.s, m2: o.m, mixed: !!n.d !== !!o.d }); } return out; },
    clipboard_files: () => window._clip || [[], false], clipboard_clear: () => { window._clip = null; }, drag_keys: () => window._keys || [false, false], still_there: ({ paths }) => paths.map(p => { try { return !!node(p); } catch (e) { return false; } }), op_cancel: () => null,
    file_op: async ({ id, ops, merged, recycle: a_recycle }) => { log.push(['file_op', ops]); if (window._slow) for (let i = 1; i <= 10; i++) { await new Promise(r => setTimeout(r, window._slow)); (listeners['op-progress'] || []).forEach(f => f({ id, part: i / 10, path: ops[0] ? ops[0].src : '' })); }
      if (window._fail) { const f = window._fail; window._fail = null; return { cancelled: false, no_bin: null, ...f }; } const made = []; for (const o of ops) {
      if (/\$Recycle\.Bin/.test(o.src)) { const i = BIN.findIndex(b => b.rid === o.src); if (i < 0) throw 'Немає в кошику: ' + o.src; const b = BIN.splice(i, 1)[0]; if (o.kind === 'move') ensure(o.dst).c.push(b.d ? D(o.name) : { ...F(o.name, b.s), m: b.m }); continue; }
      if (o.kind === 'new_dir') { ensure(o.dst + '\\' + o.name); continue; }
      const sd = node(pdir(o.src)), n = find(sd, base(o.src)); if (!n) throw 'Немає файлу: ' + o.src;
      if (o.kind === 'delete') { sd.c.splice(sd.c.indexOf(n), 1); if (a_recycle) BIN.push({ n: n.n, p: pdir(o.src), d: !!n.d, s: n.s || 0, m: Date.now(), a: 0, rid: 'C:\\$Recycle.Bin\\S-1\\$R' + Math.random().toString(36).slice(2, 8) }); }
      else if (o.kind === 'rename') { n.n = o.name; made.push([o.src, pdir(o.src) + '\\' + o.name]); }
      else { const dd = ensure(o.dst), name = o.name || n.n, old0 = find(dd, name), nm = old0 && !o.replace ? name.replace(/(\.[^.]*)?$/, ' (2)$1') : name, old = o.replace ? old0 : null; if (old === n) continue; if (old) dd.c.splice(dd.c.indexOf(old), 1); if (o.kind === 'move') { sd.c.splice(sd.c.indexOf(n), 1); n.n = nm; dd.c.push(n); made.push([o.src, o.dst.replace(/\\$/, '') + '\\' + nm]); } else { const c = clone(n); c.n = nm; dd.c.push(c); made.push([o.src, o.dst.replace(/\\$/, '') + '\\' + nm]); } }
    } for (const m of (merged || []).slice().reverse()) { const d = node(pdir(m)), n = find(d, base(m)); if (n && !n.c.length) d.c.splice(d.c.indexOf(n), 1); } [0, 1].forEach(p => (listeners['fs-changed'] || []).forEach(f => setTimeout(() => f(p), 10))); return { cancelled: false, failed: [], no_bin: null, made }; },
    open_path: a => { log.push(['open_path', a]); },
    run_program: a => { log.push(['run_program', a]); },
    run_cmd: a => { log.push(['run_cmd', a]); }, run_last: () => null, layout: a => { log.push(['layout', a.open]); },
    find_archiver: () => ({ name: 'NanaZip', gui: 'NanaZipG.exe', manager: 'NanaZip.exe' }),
    write_list: () => 'C:\\Temp\\list.lst',
    properties: a => { log.push(['properties', a]); }, folder_menu: a => { log.push(['folder_menu', a]); }, place: ({ text }) => /^shell:downloads$/i.test(text) ? 'C:\\Users\\User\\Downloads' : text.replace(/%userprofile%/i, 'C:\\Users\\User'), shell_menu: a => { log.push(['shell_menu', a]); },
    load_state: () => saved,
    save_state: ({ json }) => { saved = json; try { localStorage.setItem('gc-state', json); } catch (e) { /* no storage */ } },
    startup_path: () => null, set_close_to_tray: () => null, get_autostart: () => false, set_autostart: () => null,
    index_search: ({ query, root, limit }) => { const ws = query.toLowerCase().split(/\s+/).filter(Boolean), wild = /[*?]/.test(query), re = wild ? maskRe(query) : null, res = []; for (const k of Object.keys(FS)) { if (root && !root.toUpperCase().startsWith(k)) continue; (function w(p, n) { for (const c of n.c) { const low = c.n.toLowerCase(); if ((!root || (p + '\\').toLowerCase().startsWith(root.toLowerCase().replace(/\\$/, '') + '\\')) && (wild ? re.test(c.n) : ws.every(x => low.includes(x)))) res.push({ p, ...out(c) }); if (c.d) w(p.endsWith('\\') ? p + c.n : p + '\\' + c.n, c); } })(k + '\\', FS[k].root); } return { items: res.slice(0, limit), ready: true, building: false, count: 9000 }; },
    index_rebuild: () => null,
    shell_verb: a => { log.push(['shell_verb', a]); }, drag_out: a => { log.push(['drag_out', a]); },
    desk_can_pin: () => true, desk_pin: a => { log.push(['desk_pin', a]); },
    file_thumbs: ({ items }) => items.filter(x => /\.(jpe?g|png)$/i.test(x.path)).map((x, i) => { const c = document.createElement('canvas'); c.width = x.px; c.height = Math.round(x.px * .66); const g = c.getContext('2d'), h = [...x.path].reduce((s, k) => s + k.charCodeAt(0), 0) % 360, l = g.createLinearGradient(0, 0, c.width, c.height); l.addColorStop(0, `hsl(${h} 60% 60%)`); l.addColorStop(1, `hsl(${h + 70} 55% 35%)`); g.fillStyle = l; g.fillRect(0, 0, c.width, c.height); log.push(['thumb', x.path]); return [x.key, c.toDataURL('image/png').split(',')[1]]; }),
    file_icons: () => [], ...(U => ({ update_check: () => { log.push(['update_check']); if (U.net) throw 'net'; return { version: U.version, newer: U.newer, news: U.news || [] }; }, update_load: async () => { for (U.got = 0; U.got < 100; U.got += 20) await new Promise(r => setTimeout(r, U.slow)); if (U.bad) throw 'sum'; return U.version; }, update_progress: () => U.got,
      update_forget: () => { log.push(['update_forget']); }, update_apply: () => { log.push(['update_apply']); if (U.busy) { U.busy--; throw 'busy'; } } }))(window.__upd = { version: '9.10.0', newer: false, net: false, bad: false, busy: 0, slow: 60, got: 0 }),
    app_about: () => ({ version: '0.6.0', installed: true, trial: false, path: 'C:\\Apps\\SpaceExplore\\SpaceExplore.exe' }),
    fm_test: () => ['reg_dir', 'reg_drive', 'reg_wine', 'open_folder', 'explorer_path', 'reveal', 'explorer_select', 'new_window'].map((id, i) => ({ id, ok: i !== 6, detail: i < 3 ? 'spaceexplore → "C:\\Apps\\SpaceExplore.exe" "%1"' : '' })),
    // A made-up drive for the analysis.
    ...(() => {
      const G = 1 << 30, N = (n, s, k, c) => ({ n, s, k: k === 'o' ? '' : k || '', c }); const T1 = N('C:',305,'o',[
 N('Users › olexa',161,'o',[N('Virtual Machines',38,'m',[N('Windows 10.vmdk',24,'m'),N('Ubuntu.vmdk',11,'m'),N('знімки',3,'m')]),N('Downloads',30,'m',[N('_temp_matlab_R2026b_Windows',11,'m'),N('SOLIDWORKS Downloads',9,'m'),N('vmware',4,'m'),N('SimulIDE',1.5,'m'),N('інше',4.5,'m')]),
  N('AppData › Local',49,'o',[N('Programs',12),N('Packages',11),N('Temp',6.8,'c'),N('Google',6),N('Кеш розробки',4.6,'c'),N('Кеш браузерів',3.9,'c'),N('інше',3.5),N('CrashDumps',1.2,'c')]),
  N('Documents',18),N('Videos',14,'m'),N('Pictures',8),N('Desktop',4)]),
 N('Program Files',62,'o',[N('MATLAB',24),N('SOLIDWORKS',17),N('Adobe',9),N('Microsoft Office',6),N('інше',6)]),
 N('Windows',34.3,'s',[N('WinSxS',12,'s'),N('System32',9,'s'),N('Кеш оновлень',5.1,'c'),N('Installer',5,'s'),N('інше',3.2,'s')]),
 N('Системні файли',19.7,'s',[N('hiberfil.sys',12.7,'s'),N('pagefile.sys',7,'s')]),
 N('Program Files (x86)',18,'o',[N('Microsoft',7),N('Autodesk',6),N('інше',5)]),
 N('ProgramData',10)]);
      const all = []; (function walk(t, up) { t.id = all.length; t.up = up; all.push(t); (t.c || []).forEach(x => walk(x, t)); })(T1, null);
      const out = (t, k = '') => { k = t.k || k; return { id: t.id, n: t.n, s: Math.round(t.s * G), f: t.gone ? 0 : Math.round(t.s * 4200), d: !!t.c || !/\./.test(t.n), k, ...(t.c ? { c: t.c.filter(x => x.s > 0).map(x => out(x, k)) } : {}) }; };
      const at = i => all[i] || T1, path = t => { const p = []; for (; t.up; t = t.up) p.unshift(...t.n.split(' › ')); return 'C:\\' + p.join('\\'); }, cut = (t, n) => { const d = t.s - n; for (let x = t; x; x = x.up) x.s -= d; };
      const U = window.__an = { exact: false, refuse: false, slow: 0, freed: 0 }, by = n => all.find(t => t.n === n), wait = () => new Promise(r => setTimeout(r, U.slow));
      return {
        usage_open: async ({ root }) => { log.push(['usage_open', root]); await wait(); return { root, total: 390 * G, free: (390 - T1.s) * G, files: 1284310, exact: U.exact, secs: 4.8, hidden: 0, clean: 21.6 * G, moves: 82 * G, system: 46.8 * G }; }, usage_progress: () => 312000,
        usage_exact: async ({ roots }) => { log.push(['usage_exact', roots]); await wait(); if (U.refuse) throw 'refused'; U.exact = true; return roots; },
        usage_view: ({ node }) => { const t = at(node), crumbs = []; for (let x = t; x; x = x.up) crumbs.unshift({ id: x.id, n: x.n }); return { path: path(t), crumbs, map: out(t) }; }, usage_find: ({ path: p }) => { const t = all.find(x => path(x) === p); return t ? t.id : null; }, usage_path: ({ node }) => path(at(node)),
        usage_lists: ({ node }) => ({ kids: (at(node).c || []).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => ({ ...out(x), c: undefined })), more: 0, files: [{ path: 'C:\\Users\\olexa\\Virtual Machines\\Windows 10.vmdk', s: 24 * G }, { path: 'C:\\hiberfil.sys', s: 12.7 * G }] }),
        usage_types: () => [['vmdk', 35, 9], ['dll', 31, 90211], ['sys', 21, 812], ['zip', 14, 301], ['', 9, 40112]].map(([ext, s, f]) => ({ ext, s: s * G, f })),
        usage_advice: () => ({ target: ['D:\\', 274 * G], items: [['temp', 'c', 'Temp', 0], ['winupdate', 'c', 'Кеш оновлень', 1], ['dev', 'c', 'Кеш розробки', 0], ['web', 'c', 'Кеш браузерів', 0], ['crash', 'c', 'CrashDumps', 0], ['folder', 'm', 'Virtual Machines', 0], ['downloads', 'm', 'Downloads', 0], ['videos', 'm', 'Videos', 0], ['program', 'h', 'MATLAB', 0], ['program', 'h', 'SOLIDWORKS', 0], ['sleep', 'h', 'hiberfil.sys', 1]].map(([id, group, n, admin]) => ({ id, group, s: Math.round(by(n).s * G), path: path(by(n)), admin: !!admin })).filter(x => x.s) }),
        usage_clean: ({ ids }) => { log.push(['usage_clean', ids]); const m = { temp: 'Temp', winupdate: 'Кеш оновлень', dev: 'Кеш розробки', web: 'Кеш браузерів', crash: 'CrashDumps' }; ids.forEach(i => { if (!(U.refuse && i === 'winupdate')) cut(by(m[i]), 0); }); return { freed: 0, refused: U.refuse && ids.includes('winupdate') }; },
        usage_gone: ({ paths }) => { log.push(['usage_gone', paths]); paths.forEach(p => { const t = all.find(x => path(x) === p); t && cut(t, 0); }); }, usage_redirect: a => { log.push(['usage_redirect', a]); }, usage_link: a => { log.push(['usage_link', a]); }, usage_sleep_off: () => { log.push(['usage_sleep_off']); cut(by('hiberfil.sys'), 0); }, usage_drop: () => null,
      };
    })(),
    trash_list: () => BIN.map(b => ({ ...b })), trash_forget: () => null, trash_empty: () => { BIN.length = 0; },
    set_icon: () => null, set_lang: () => null,
    fm_status: () => [false, false], set_default_fm: () => null, set_win_e: () => null, app_version: () => 'browser',
    set_glass: () => null, win_action: a => { log.push(['win_action', a]); }, watch: () => null,
  };
  return { real: false, log, fire: (ev, d) => (listeners[ev] || []).forEach(f => f(d)), call: async (cmd, args) => { if (!cmds[cmd]) throw 'no command ' + cmd; return cmds[cmd](args || {}); }, on: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); } };
})();
