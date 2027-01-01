"""End-to-end check of updates on real Windows; run by .github/workflows/check.yml.
Usage: python update-test.py <old version> <new version>   (installers built with the feature "e2e" are in ../installer)"""
import ctypes, hashlib, http.server, json, os, pathlib, re, subprocess, sys, threading, time, winreg
from playwright.sync_api import sync_playwright

OLD, NEW = sys.argv[1:3]
ROOT = pathlib.Path(__file__).resolve().parent.parent
SETUP = {v: ROOT / "installer" / f"SpaceExplore-{v}-setup.exe" for v in (OLD, NEW)}
LOCAL = pathlib.Path(os.environ["LOCALAPPDATA"])
APPDIR = pathlib.Path(r"C:\Test Space\SpaceExplore")          # not the usual folder, with a space
EXE, FOLDER = APPDIR / "SpaceExplore.exe", LOCAL / "SpaceExplore-update"
STATE = LOCAL / "SpaceExplore" / "state.json"
PICS = ROOT / "pictures"; PICS.mkdir(exist_ok=True)
PORT = 8765
old_short = re.sub(r"^(\d+\.\d+)\.0$", r"\1", OLD)
server = {"bad": False, "asked": 0}
body = SETUP[NEW].read_bytes()


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/latest":
            server["asked"] += 1
            name = SETUP[NEW].name
            sha = "0" * 64 if server["bad"] else hashlib.sha256(body).hexdigest()
            data = json.dumps({"tag_name": "v" + NEW, "assets": [{"name": name, "size": len(body), "digest": "sha256:" + sha, "browser_download_url": f"http://127.0.0.1:{PORT}/v{NEW}/{name}"}], "news": [{"v": NEW, "uk": ["З мережі <b>так</b>"], "en": ["From the net <b>so</b>"]}, {"v": OLD, "uk": ["старе"], "en": ["old"]}]}).encode()
        else:
            data = body
        self.send_response(200); self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)

    def log_message(self, *a):
        pass


threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever, daemon=True).start()
os.environ["SPACE_EXPLORE_TEST_SERVER"] = f"http://127.0.0.1:{PORT}"


def ok(what, good, more=""):
    print(("PASS " if good else "FAIL ") + what, more, flush=True)
    if not good:
        sys.exit(1)


def until(f, sec):
    end = time.time() + sec
    while time.time() < end:
        try:
            r = f()
            if r:
                return r
        except Exception:
            pass
        time.sleep(0.5)
    return None


def pid():
    out = subprocess.run(["tasklist", "/fi", "imagename eq SpaceExplore.exe", "/fo", "csv", "/nh"], capture_output=True, text=True).stdout
    return [int(x.split('","')[1]) for x in out.splitlines() if x.startswith('"SpaceExplore.exe"')]


def installed():
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Uninstall\SpaceExplore") as k:
        return winreg.QueryValueEx(k, "DisplayVersion")[0]


def page(p):
    def connect():
        b = p.chromium.connect_over_cdp("http://127.0.0.1:9222")
        for x in b.contexts[0].pages:
            if x.evaluate("!!(window.__gc && document.querySelector('.r'))"):
                return x
    x = until(connect, 60)
    if not x:
        for c in ('tasklist | findstr /i "Space webview2"', 'netstat -ano | findstr 9222', 'curl -s http://127.0.0.1:9222/json', 'wmic process where "name=\'msedgewebview2.exe\'" get commandline', f'type "{STATE}"'):
            print(">", c, "\n", subprocess.run(c, shell=True, capture_output=True, text=True, errors="replace").stdout[:1500], flush=True)
        subprocess.run(["powershell", "-c", f"Add-Type -A System.Windows.Forms,System.Drawing; $b=New-Object Drawing.Bitmap 1280,900; [Drawing.Graphics]::FromImage($b).CopyFromScreen(0,0,0,0,$b.Size); $b.Save('{PICS}\\desktop.png')"])
        try:
            connect()
        except Exception as e:
            print(repr(e)[:800])
    ok("the app is open", x)
    return x


def close():
    # A copy that is only starting does not listen yet, so it is asked until it is gone; the installer does the same.
    def gone():
        subprocess.run([str(EXE), "--quit"], timeout=30)
        time.sleep(1)
        return not pid()
    return until(gone, 40)


sha = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()
bar = "(()=>{const e=document.querySelector('#upd:not([inert])');return e?e.innerText.replace(/\\s+/g,' '):''})()"
folders = "__gc.S.panels.map(p=>p.tabs[p.ti].path).join('|')"
invoke = "([c,a])=>window.__TAURI__.core.invoke(c,a).then(r=>'ok '+JSON.stringify(r),e=>'err '+e)"

subprocess.run(f'"{SETUP[OLD]}" /S /D={APPDIR}', check=True)   # NSIS wants /D last and without quotes
ok("installed", EXE.exists() and installed() == OLD)
subprocess.run(["reg", "add", r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run", "/v", "SpaceExplore", "/d", f'"{EXE}" --hidden', "/f"], check=True, capture_output=True)

with sync_playwright() as p:
    x = page(p)
    ok("the notice comes by itself", until(lambda: "9.10" in x.evaluate(bar), 30), x.evaluate(bar))
    x.screenshot(path=PICS / "1-offer.png")
    x.evaluate("__gc.go(0, 'C:\\\\Windows\\\\Fonts')"); x.evaluate("__gc.go(1, 'C:\\\\Users\\\\Public')"); time.sleep(1)
    was = x.evaluate(folders)

    server["bad"] = True
    x.click("#upd .pill.on")
    ok("a damaged file is refused", until(lambda: x.locator("#upd button").count() == 3, 60), x.evaluate(bar))
    ok("and deleted", not FOLDER.exists()); ok("the app is untouched", installed() == OLD and len(pid()) == 1)
    x.screenshot(path=PICS / "2-failed.png")
    server["bad"] = False

    # Another program works with the window while the user is in a different one: no mouse, no keys, no focus.
    work = pathlib.Path(r"C:\run test"); work.mkdir()
    for n, c in (("seven.bat", 7), ("row.bat", 3), ("cmdline.bat", 5)):
        (work / n).write_text(f"@echo off\necho %~1>{n}.txt\nexit /b {c}\n")
    chip = "(document.querySelector('.runst')||{innerText:''}).innerText"
    x.evaluate("__gc.go(0, 'C:\\\\run test')"); x.evaluate("()=>{ __gc.S.act = 0; __gc.S.cfg.cmd = true }"); time.sleep(1)
    front = lambda: ctypes.windll.user32.GetForegroundWindow()
    subprocess.Popen(["notepad.exe"]); time.sleep(3); was_front = front()
    r = subprocess.run([str(EXE), "--run", "seven.bat", "a b"], cwd=work, timeout=30)
    ok("--run gives the code", until(lambda: re.search(r"seven\.bat: \S+ 7\b", x.evaluate(chip)), 20) and (work / "seven.bat.txt").read_text().strip() == "a b", x.evaluate(chip))
    ok("and leaves the other window in front", front() == was_front, f"{was_front} {front()}")
    r = subprocess.run([str(EXE), "--run", "none.bat"], cwd=work, timeout=30)
    ok("a missing file is told", r.returncode == 2 and until(lambda: "none.bat" in x.evaluate(chip), 10), x.evaluate(chip))
    x.screenshot(path=PICS / "5-run.png")

    def outside(*a):
        r = subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(ROOT / "tools" / "outside.ps1"), str(pid()[0]), *a], capture_output=True, text=True, timeout=120)
        print(" outside", a, r.stdout.strip(), r.stderr.strip()[:600], flush=True); return r.returncode == 0
    pressed = outside("press", "row.bat")
    ok("a file name can be pressed", pressed and until(lambda: re.search(r"row\.bat: \S+ 3\b", x.evaluate(chip)), 20), x.evaluate(chip))
    box = x.locator(".panel.act .r", has_text="row.bat").first.bounding_box()
    x.mouse.move(box["x"] + 60, box["y"] + 10); x.mouse.move(box["x"] + 200, box["y"] + 120, steps=5); time.sleep(0.5)
    ok("and nothing is dragged after it", not x.evaluate("!!document.querySelector('.marq') || window._marq === true"))
    label = x.evaluate("[document.querySelector('#cmdi').getAttribute('aria-label'), document.querySelector('#cmdgo').getAttribute('aria-label')]")
    ok("the command line can be filled", outside("set", label[0], "cmdline.bat z"), "")
    ok("and run with the button", outside("press", label[1]) and until(lambda: re.search(r"cmdline\.bat z: \S+ 5\b", x.evaluate(chip)), 20), x.evaluate(chip))
    subprocess.run("taskkill /f /im notepad.exe", shell=True, capture_output=True)

    # The search line: English while it is open, the earlier layout afterwards. Real keys, a real second layout.
    u = ctypes.windll.user32
    u.LoadKeyboardLayoutW.restype = u.GetKeyboardLayout.restype = ctypes.c_void_p; u.GetForegroundWindow.restype = ctypes.c_void_p
    u.PostMessageW.argtypes = [ctypes.c_void_p, ctypes.c_uint, ctypes.c_void_p, ctypes.c_void_p]; u.GetWindowThreadProcessId.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    u.SetForegroundWindow.argtypes = [ctypes.c_void_p]; u.LoadKeyboardLayoutW("00000409", 0); RU = u.LoadKeyboardLayoutW("00000419", 0)
    class GUI(ctypes.Structure): _fields_ = [("size", ctypes.c_uint), ("flags", ctypes.c_uint)] + [(n, ctypes.c_void_p) for n in ("active", "focus", "capture", "menu", "move", "caret")] + [("rect", ctypes.c_long * 4)]
    def focus():
        g = GUI(); g.size = ctypes.sizeof(GUI); u.GetGUIThreadInfo(0, ctypes.byref(g)); return g.focus or g.active
    lang = lambda: (u.GetKeyboardLayout(u.GetWindowThreadProcessId(focus(), None)) or 0) & 0x3ff
    def key(*vks):
        for v in vks: u.keybd_event(v, u.MapVirtualKeyW(v, 0), 0, 0)
        for v in reversed(vks): u.keybd_event(v, u.MapVirtualKeyW(v, 0), 2, 0)
        time.sleep(0.15)
    def to_front(want):
        found = []
        @ctypes.WINFUNCTYPE(ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p)
        def each(h, _):
            n = ctypes.c_ulong(); u.GetWindowThreadProcessId(h, ctypes.byref(n))
            if n.value in want and u.IsWindowVisible(ctypes.c_void_p(h)) and u.GetWindowTextLengthW(ctypes.c_void_p(h)): found.append(h)
            return 1
        u.EnumWindows(each, None)
        for h in found:
            key(0xE8); u.SetForegroundWindow(h); time.sleep(1)   # any input allows the change; Alt would open the window menu
            if u.GetForegroundWindow() == h: return True
        print(" no front", want, found); return False
    typed = lambda: x.evaluate("(document.querySelector('.palette input')||{value:null}).value")
    ok("the window is in front", to_front(pid())); key(0x1B); x.evaluate("window.focus()")
    u.PostMessageW(focus(), 0x50, 0, RU); ok("Russian to begin with", until(lambda: lang() == 0x19, 5), lang())
    key(0x11, 0x10, 0x50); time.sleep(0.5); key(0x47); key(0x48); ok("the line starts in English", typed() == "gh" and lang() == 9, f"{typed()} {lang()}")
    u.PostMessageW(focus(), 0x50, 0, RU); time.sleep(0.5); key(0x47); ok("the user can switch inside it", typed() == "gh\u043f", ascii(typed()))
    u.PostMessageW(focus(), 0x50, 0, u.LoadKeyboardLayoutW("00000409", 0)); time.sleep(0.5)
    key(0x1B); ok("closed: Russian again", typed() is None and until(lambda: lang() == 0x19, 3), lang())
    # Another program must be the same as if the line had never been open.
    pad = subprocess.Popen(["notepad.exe"]); time.sleep(3); names = lambda: [int(v) for v in re.findall(r'"notepad\.exe","(\d+)"', subprocess.run('tasklist /fo csv /nh', shell=True, capture_output=True, text=True).stdout.lower())]
    front_pid = lambda: (lambda n: (u.GetWindowThreadProcessId(u.GetForegroundWindow(), ctypes.byref(n)), n.value)[1])(ctypes.c_ulong())
    ok("notepad is in front", to_front(names())); plain = lang(); ok("and we are again", to_front(pid())); x.evaluate("window.focus()"); time.sleep(0.3)
    ours, before = focus(), lang(); key(0x11, 0x10, 0x50); time.sleep(0.5); mid = lang(); of = lambda h: (u.GetKeyboardLayout(u.GetWindowThreadProcessId(h, None)) or 0) & 0x3ff
    went = to_front(names()); time.sleep(1)
    ok("another program keeps its layout", went and front_pid() in names() and before == 0x19 and mid == 9 and lang() == plain, f"plain {plain}, before {before}, in the line {mid}, there {lang()}")
    def cls(h):
        b = ctypes.create_unicode_buffer(100); u.GetClassNameW(ctypes.c_void_p(h), b, 100); return b.value
    def where(t): print("  ", t, "front", cls(u.GetForegroundWindow()), front_pid(), "focus", cls(focus()), "page", x.evaluate("document.activeElement.tagName + ' ' + document.hasFocus()"), ascii(typed()), flush=True)
    key(0x12, 0x09); time.sleep(1.5); back = front_pid() in pid(); print("   Alt+Tab", back, flush=True); back = back or to_front(pid()); where("back"); back_lang = lang(); key(0x47); where("a key")
    if not typed(): time.sleep(1); key(0x47); where("again")
    if not typed(): x.evaluate("document.querySelector('.palette input').focus()"); key(0x47); where("page focus")
    if not typed():
        b = x.locator(".palette input").bounding_box(); x.mouse.click(b["x"] + 50, b["y"] + 10); key(0x47); where("after a click")
    ok("back in the line: English", back and back_lang == 9 and typed() == "g", f"{ascii(typed())} {back_lang}")
    key(0x1B); ok("and Russian after it", until(lambda: lang() == 0x19, 3), lang())
    x.evaluate("__gc.S.cfg.palEn = false"); key(0x11, 0x10, 0x50); time.sleep(0.5); key(0x47); ok("switched off: nothing changes", typed() == "\u043f", ascii(typed())); key(0x1B); x.evaluate("__gc.S.cfg.palEn = true")
    pad.kill(); subprocess.run("taskkill /f /im notepad.exe", shell=True, capture_output=True)

    # Analysis of a drive: the ordinary one, and the helper with administrator rights (the runner has them, so Windows does not ask).
    x.evaluate("__gc.S.cfg.scanAdmin = 'no'"); x.evaluate("()=>{ __gc.analysis('C:\\\\') }")
    ok("the helper reads the file table", until(lambda: x.evaluate(invoke, ["usage_exact", {"roots": ["C:\\"]}]).startswith('ok ["C'), 5), "")
    t = time.time(); r = x.evaluate(invoke, ["usage_open", {"root": "C:\\", "fresh": False}]); ok("its numbers are exact", '"exact":true' in r, r[:200])
    x.evaluate("()=>{ __gc.anClose(); __gc.analysis('C:\\\\') }"); ok("the map is drawn", until(lambda: x.evaluate("document.querySelectorAll('#tm [data-t]').length") > 30, 60), str(x.evaluate("document.querySelectorAll('#tm [data-t]').length")))
    until(lambda: x.evaluate("!!document.querySelector('.anb .rw')"), 60); x.screenshot(path=PICS / "4-analysis.png"); print(x.evaluate("document.querySelector('.anb').innerText")[:900])
    old = pathlib.Path(r"C:\Windows\Temp\space-old"); old.mkdir(exist_ok=True); (old / "a.bin").write_bytes(b"x" * 9_000_000)
    r = x.evaluate(invoke, ["usage_clean", {"id": 78, "root": "C:\\", "ids": ["wintemp", "windumps"], "size": 1}]); ok("cleaning with rights answers and keeps what is new", r.startswith("ok") and '"refused":false' in r and (old / "a.bin").exists(), r)
    ok("no helper stays behind", until(lambda: len(pid()) == 1, 15), str(pid())); x.evaluate("__gc.anClose()")

    # A long copy: neither the button nor the installer may close the app before it is over.
    src, dst = pathlib.Path(r"C:\big"), pathlib.Path(r"C:\big2"); src.mkdir(); dst.mkdir()
    for i in range(3):
        subprocess.run(["fsutil", "file", "createnew", str(src / f"{i}.bin"), str(3 << 30)], check=True, capture_output=True)
    x.evaluate("""()=>{ window.__done = ''; __gc.go(0, 'C:\\\\big').then(()=>new Promise(r=>setTimeout(r,800))).then(()=>{ window.__done = 'run';
        return window.__TAURI__.core.invoke('file_op', { id: 77, ops: [0,1,2].map(i=>({kind:'copy',src:`C:\\\\big\\\\${i}.bin`,dst:'C:\\\\big2',name:'',replace:false})), recycle: false, merged: [] }) }).then(r=>{ window.__result = JSON.stringify(r); window.__done = 'over'; }, e=>{ window.__done = 'error ' + e; }); }""")
    until(lambda: x.evaluate("window.__done") == "run", 10); time.sleep(0.3)
    ans = x.evaluate(invoke, ["update_apply", {}])
    subprocess.run([str(EXE), "--quit"], timeout=30); time.sleep(0.5)
    state = x.evaluate("window.__done")
    ok("while copying it does not close", ans == "err busy" and len(pid()) == 1, f"{ans}, copy: {state}")
    ok("the copy was really under way", state == "run")
    until(lambda: x.evaluate("window.__done") == "over", 300); print(x.evaluate("window.__result"), subprocess.run("dir C:\\big2", shell=True, capture_output=True, text=True).stdout[-300:])
    ok("the copy ends well", until(lambda: x.evaluate("window.__done") == "over", 300) and all((dst / f"{i}.bin").stat().st_size == 3 << 30 for i in range(3)), x.evaluate("window.__done"))
    x.evaluate("__gc.go(0, 'C:\\\\Windows\\\\Fonts')"); time.sleep(1)
    ok("folders are set", x.evaluate(folders) == was, was)

    before = pid()
    x.evaluate("__gc.updCheck(true)"); time.sleep(1); x.click("#upd .tap"); time.sleep(0.5); told = x.evaluate("document.querySelector('.dlg.news').innerText"); x.screenshot(path=PICS / "6-news.png")
    ok("the notice tells what is new", "9.10" in told and "<b>" in told and old_short not in told, ascii(told))
    x.click(".dlg.news [data-ok]")
    ok("replaced and opened again", until(lambda: installed() == NEW and pid() and pid() != before, 90), str(pid()))

with sync_playwright() as p:
    x = page(p)
    # The message itself goes away after a few seconds; its text stays in the page.
    ok("it says so", until(lambda: "9.10" in x.evaluate("document.querySelector('#island').textContent"), 15), x.evaluate("document.querySelector('#island').textContent"))
    x.screenshot(path=PICS / "3-updated.png")
    told = until(lambda: x.evaluate("document.querySelector('.dlg.news').innerText"), 10) or ""
    ok("and tells what is new", "9.10" in told and ("Перевірка" in told or "The check" in told) and old_short not in told, ascii(told)); x.screenshot(path=PICS / "7-after.png"); x.keyboard.press("Escape")
    ok("the new version runs", x.evaluate(invoke, ["app_version", {}]) == f'ok "{NEW}"')
    ok("the same folders", x.evaluate(folders) == was, x.evaluate(folders))
    ok("the installer is deleted", until(lambda: not FOLDER.exists(), 100))
    time.sleep(6); ok("no notice any more", x.evaluate(bar) == "")
run = subprocess.run(["reg", "query", r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run", "/v", "SpaceExplore"], capture_output=True, text=True).stdout
ok("start with Windows is kept", "--hidden" in run)

# The app was opened again while the installer waited: it is asked to close, not killed.
before = pid()
subprocess.run([str(SETUP[OLD]), "/S", "/UPDATE"], timeout=120)
ok("an open copy closes when asked", installed() == OLD and until(lambda: pid() and pid() != before, 20), str(pid()))

# Something keeps the file for good: after two minutes nothing is changed and the app is open.
ok("it closes on request", close())
k = ctypes.windll.kernel32; k.CreateFileW.restype = ctypes.c_void_p
held = k.CreateFileW(str(EXE), 0x80000000, 1, None, 3, 0, None)
h, t = sha(EXE), time.time()
subprocess.run([str(SETUP[NEW]), "/S", "/UPDATE"], timeout=300)
ok("after two minutes it gives up", 115 < time.time() - t < 200 and sha(EXE) == h and installed() == OLD, f"{time.time() - t:.0f} s")
ok("and opens the app", until(pid, 20))
k.CloseHandle(ctypes.c_void_p(held))

ok("closed", close())
# A copy from the archive may only open the page.
sub = pathlib.Path(r"C:\portable"); sub.mkdir(); (sub / "SpaceExplore.exe").write_bytes(EXE.read_bytes())
st = json.loads(STATE.read_text("utf-8")); st["upd"] = {}; STATE.write_text(json.dumps(st), "utf-8")
subprocess.Popen([str(sub / "SpaceExplore.exe")])
with sync_playwright() as p:
    x = page(p)
    ok("a portable copy tells about it too", until(lambda: "9.10" in x.evaluate(bar), 30), x.evaluate(bar))
    ok("but does not install", x.evaluate(invoke, ["update_load", {}]) == "err portable")
    ok("and nothing was downloaded", not FOLDER.exists())
print("ALL PASSED")
