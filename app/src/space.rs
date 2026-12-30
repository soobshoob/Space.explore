// Analysis of a drive, the Windows part: the trees that are open now, advice on freeing space, cleaning, moving folders to
// another drive, and the helper that is started with administrator rights for what an ordinary program is not allowed to do.
use crate::core;
use crate::shell::{self, tr};
use crate::usage::{self, Tree, CLEAN, MOVE, SYSTEM};
use serde::Serialize;
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering::Relaxed};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime};
use windows::core::{w, HSTRING, PCWSTR};
use windows::Win32::UI::Shell::*;

type R<T> = Result<T, String>;
static TREES: Mutex<Option<HashMap<String, Arc<Mutex<Tree>>>>> = Mutex::new(None);
/// Files counted by the scan under way.
pub static SEEN: AtomicU64 = AtomicU64::new(0);
const GB: u64 = 1 << 30;

fn env(name: &str) -> PathBuf {
    std::env::var_os(name).map(PathBuf::from).unwrap_or_else(|| PathBuf::from("?"))
}
fn is_drive(root: &str) -> bool {
    root.len() == 3 && root.ends_with(":\\")
}
fn on(root: &str, p: &Path) -> bool {
    p.to_string_lossy().to_lowercase().starts_with(&root.to_lowercase())
}
fn quiet(exe: &str) -> std::process::Command {
    use std::os::windows::process::CommandExt;
    let mut c = std::process::Command::new(exe);
    c.creation_flags(0x0800_0000);
    c
}

#[derive(Serialize)]
pub struct Summary {
    root: String,
    total: u64,
    free: u64,
    files: u32,
    exact: bool,
    secs: f64,
    /// Taken, but not seen without administrator rights.
    hidden: u64,
    clean: u64,
    moves: u64,
    system: u64,
}

fn finish(mut t: Tree, secs: f64) -> (Tree, u64) {
    t.secs = secs;
    if is_drive(&t.root) {
        (t.total, t.free) = shell::disk_space(&t.root);
        let r = t.root.clone();
        for x in ["Windows", "$Recycle.Bin", "System Volume Information", "Recovery", "Boot", "EFI", "$WinREAgent", "hiberfil.sys", "pagefile.sys", "swapfile.sys", "$MFT", "$LogFile", "$Extend", "$Secure", "$Bitmap"] {
            t.mark(&format!("{r}{x}"), SYSTEM);
        }
    }
    let hidden = if t.exact { 0 } else { t.settle() };
    for c in cleaners() {
        for p in &c.paths {
            t.mark(&p.to_string_lossy(), CLEAN);
        }
    }
    for m in moves(&t) {
        t.mark(&m.path, MOVE);
    }
    (t, hidden)
}
fn summary(t: &Tree, hidden: u64) -> Summary {
    let k = t.kinds();
    let of = |x: u8| k.get(&x).copied().unwrap_or(0);
    Summary { root: t.root.clone(), total: t.total, free: t.free, files: t.count(), exact: t.exact, secs: t.secs, hidden, clean: of(CLEAN), moves: of(MOVE), system: of(SYSTEM) }
}
fn keep(root: &str, t: Tree) {
    TREES.lock().unwrap().get_or_insert_with(HashMap::new).insert(root.to_lowercase(), Arc::new(Mutex::new(t)));
}
fn tree(root: &str) -> R<Arc<Mutex<Tree>>> {
    TREES.lock().unwrap().as_ref().and_then(|m| m.get(&root.to_lowercase()).cloned()).ok_or_else(|| "closed".into())
}
pub fn with<T>(root: &str, f: impl FnOnce(&Tree) -> T) -> R<T> {
    let t = tree(root)?;
    let t = t.lock().unwrap();
    Ok(f(&t))
}
/// The memory goes back when the analysis has been closed for a while.
pub fn drop_all() {
    *TREES.lock().unwrap() = None;
}

/// Opens a drive or a folder. A drive comes from the name index, if that is ready; `fresh` walks through it anew.
pub fn open(root: &str, fresh: bool) -> R<Summary> {
    let time = std::time::Instant::now();
    if !fresh {
        if let Ok(t) = tree(root) {
            let mut t = t.lock().unwrap();
            if is_drive(root) {
                (t.total, t.free) = shell::disk_space(root);
            }
            let hidden = if t.exact { 0 } else { (t.total - t.free.min(t.total)).saturating_sub(t.used()) };
            return Ok(summary(&t, hidden));
        }
    }
    SEEN.store(0, Relaxed);
    let index = core::INDEX.read().unwrap().clone();
    let ready = if fresh || !is_drive(root) { None } else { index.and_then(|ix| Tree::from_index(&ix, root)) };
    let t = match ready {
        Some(t) => t,
        None => {
            let _urgent = core::Urgent::new();
            let ix = core::Index::build(&[root.to_string()], true, &SEEN);
            Tree::from_index(&ix, root).ok_or_else(|| tr("немає доступу", "access denied").to_string())?
        }
    };
    let (t, hidden) = finish(t, time.elapsed().as_secs_f64());
    let s = summary(&t, hidden);
    keep(root, t);
    Ok(s)
}

// ───── what can be cleaned ─────
struct Cleaner {
    id: &'static str,
    admin: bool,
    /// Only what was made more than a day ago: programs that are running keep their files there.
    old: bool,
    paths: Vec<PathBuf>,
}
fn inside(dir: &Path, want: impl Fn(&str) -> bool) -> Vec<PathBuf> {
    std::fs::read_dir(dir).into_iter().flatten().flatten().filter(|x| want(&x.file_name().to_string_lossy())).map(|x| x.path()).collect()
}
fn cleaners() -> Vec<Cleaner> {
    let (local, home, win, data) = (env("LOCALAPPDATA"), env("USERPROFILE"), env("windir"), env("ProgramData"));
    let mut web = Vec::new();
    for b in ["Google\\Chrome", "Microsoft\\Edge", "BraveSoftware\\Brave-Browser", "Vivaldi", "Chromium", "Yandex\\YandexBrowser"] {
        let user = local.join(b).join("User Data");
        for profile in inside(&user, |n| n == "Default" || n.starts_with("Profile ")) {
            web.extend(["Cache", "Code Cache", "GPUCache", "DawnGraphiteCache", "DawnWebGPUCache"].map(|x| profile.join(x)));
        }
        web.extend(["ShaderCache", "GrShaderCache"].map(|x| user.join(x)));
    }
    web.push(local.join("Opera Software\\Opera Stable\\Cache"));
    web.extend(inside(&local.join("Mozilla\\Firefox\\Profiles"), |_| true).into_iter().map(|p| p.join("cache2")));
    let all = |base: &Path, x: &[&str]| x.iter().map(|x| base.join(x)).collect::<Vec<_>>();
    let mut dev = all(&local, &["npm-cache", "pip\\cache", "Yarn\\Cache", "NuGet\\v3-cache", "uv\\cache", "go-build"]);
    dev.extend(all(&home, &[".cargo\\registry\\cache", ".cargo\\registry\\src", ".gradle\\caches"]));
    let mut c = vec![
        Cleaner { id: "temp", admin: false, old: true, paths: vec![local.join("Temp")] },
        Cleaner { id: "winupdate", admin: true, old: false, paths: all(&win, &["SoftwareDistribution\\Download"]) },
        Cleaner { id: "dev", admin: false, old: false, paths: dev },
        Cleaner { id: "web", admin: false, old: false, paths: web },
        Cleaner { id: "video", admin: false, old: false, paths: all(&local, &["NVIDIA\\DXCache", "NVIDIA\\GLCache", "NVIDIA Corporation\\NV_Cache", "D3DSCache", "AMD\\DxCache", "AMD\\DxcCache"]) },
        Cleaner { id: "crash", admin: false, old: false, paths: all(&local, &["CrashDumps", "Microsoft\\Windows\\WER\\ReportArchive", "Microsoft\\Windows\\WER\\ReportQueue"]) },
        Cleaner { id: "wintemp", admin: true, old: true, paths: all(&win, &["Temp"]) },
        Cleaner { id: "windumps", admin: true, old: false, paths: all(&win, &["Minidump", "LiveKernelReports", "MEMORY.DMP"]).into_iter().chain(all(&data, &["Microsoft\\Windows\\WER\\ReportArchive", "Microsoft\\Windows\\WER\\ReportQueue"])).collect() },
    ];
    // Anything that is a link leads elsewhere (a cache moved to another drive by hand) and is left alone.
    for x in &mut c {
        x.paths.retain(|p| p.is_absolute() && p.symlink_metadata().is_ok_and(|m| !m.file_type().is_symlink()));
    }
    c.retain(|x| !x.paths.is_empty());
    c
}
fn made(m: &std::fs::Metadata) -> SystemTime {
    // A file taken out of an archive keeps its old date, so the day it appeared here counts too.
    m.modified().unwrap_or(SystemTime::now()).max(m.created().unwrap_or(SystemTime::UNIX_EPOCH))
}
/// Walks a cleaned folder: how much would go, or, with `act`, deletes it. Links are never entered.
fn sweep(dir: &Path, before: Option<SystemTime>, act: bool, stop: &AtomicBool, tell: &dyn Fn(u64, &Path)) -> u64 {
    let mut sum = 0;
    if let Ok(m) = dir.symlink_metadata() {
        if m.is_file() {
            sum = m.len();
            if act && std::fs::remove_file(dir).is_err() {
                return 0;
            }
            tell(sum, dir);
            return sum;
        }
    }
    for x in std::fs::read_dir(dir).into_iter().flatten().flatten() {
        if stop.load(Relaxed) {
            break;
        }
        let (p, Ok(m)) = (x.path(), x.metadata()) else { continue };
        if m.is_dir() && !m.file_type().is_symlink() {
            sum += sweep(&p, before, act, stop, tell);
            if act && before.is_none_or(|t| made(&m) < t) {
                let _ = std::fs::remove_dir(&p); // only an empty one goes
            }
        } else if before.is_none_or(|t| made(&m) < t) {
            let size = if m.file_type().is_symlink() { 0 } else { m.len() };
            if act {
                let mut gone = std::fs::remove_file(&p).is_ok();
                if !gone && m.permissions().readonly() {
                    let mut r = m.permissions();
                    #[allow(clippy::permissions_set_readonly_false)]
                    r.set_readonly(false);
                    gone = std::fs::set_permissions(&p, r).is_ok() && std::fs::remove_file(&p).is_ok();
                }
                if !gone {
                    continue; // in use: it stays
                }
            }
            sum += size;
            tell(size, &p);
        }
    }
    sum
}
fn yesterday() -> SystemTime {
    SystemTime::now() - Duration::from_secs(24 * 3600)
}

#[derive(Serialize)]
pub struct Advice {
    id: String,
    /// c: clean, m: move, h: by hand
    group: char,
    s: u64,
    path: String,
    admin: bool,
}
#[derive(Serialize)]
pub struct Advices {
    items: Vec<Advice>,
    /// The drive to move to and its free space.
    target: Option<(String, u64)>,
}
struct Moving {
    id: String,
    path: String,
    s: u64,
}
const KNOWN: [(&str, windows::core::GUID); 5] = [("downloads", FOLDERID_Downloads), ("videos", FOLDERID_Videos), ("documents", FOLDERID_Documents), ("pictures", FOLDERID_Pictures), ("music", FOLDERID_Music)];
fn known(id: &windows::core::GUID) -> Option<String> {
    unsafe {
        let p = SHGetKnownFolderPath(id, KF_FLAG_DEFAULT, None).ok()?;
        let s = p.to_string().ok();
        windows::Win32::System::Com::CoTaskMemFree(Some(p.0 as _));
        s
    }
}
/// Folders worth moving: the user's own large ones, and other large ones that are neither Windows nor installed programs.
fn moves(t: &Tree) -> Vec<Moving> {
    let mut out = Vec::new();
    if !is_drive(&t.root) {
        return out;
    }
    let mut mine = Vec::new();
    for (id, g) in &KNOWN {
        let Some(p) = known(g) else { continue };
        mine.push(p.to_lowercase());
        let s = t.size_of(&p);
        // OneDrive looks after its folders itself.
        if on(&t.root, Path::new(&p)) && s >= GB && !p.to_lowercase().contains("onedrive") && p.trim_end_matches('\\').len() > 2 {
            out.push(Moving { id: id.to_string(), path: p, s });
        }
    }
    let home = env("USERPROFILE").to_string_lossy().into_owned();
    let programs = shell::program_folders();
    let mut other = |base: &str, skip: &[&str]| {
        for (name, s) in t.folders(base) {
            let low = name.to_lowercase();
            let path = format!("{}\\{name}", base.trim_end_matches('\\'));
            let p = path.to_lowercase();
            let holds = |x: &String| *x == p || x.starts_with(&format!("{p}\\"));
            if s < 5 * GB || low.starts_with(['.', '$']) || low.starts_with("onedrive") || skip.contains(&low.as_str()) || mine.iter().any(&holds) || programs.iter().any(&holds) || home.to_lowercase().starts_with(&p) {
                continue;
            }
            out.push(Moving { id: "folder".into(), path, s });
        }
    };
    if on(&t.root, Path::new(&home)) {
        other(&home, &["appdata", "desktop", "application data", "local settings"]);
    }
    if on(&t.root, &env("windir")) {
        other(&t.root, &["windows", "windows.old", "program files", "program files (x86)", "programdata", "users", "recovery", "perflogs", "system volume information", "documents and settings", "config.msi", "msocache", "intel", "amd", "nvidia", "drivers"]);
    }
    out.sort_by_key(|m| std::cmp::Reverse(m.s));
    out.truncate(8);
    out
}

pub fn advice(root: &str) -> R<Advices> {
    let mut items = Vec::new();
    for c in cleaners() {
        let paths: Vec<_> = c.paths.iter().filter(|p| on(root, p)).collect();
        // Old files are counted one by one; the size of a whole folder is already known.
        let s: u64 = if c.old { paths.iter().map(|p| sweep(p, Some(yesterday()), false, &AtomicBool::new(false), &|_, _| {})).sum() } else { with(root, |t| paths.iter().map(|p| t.size_of(&p.to_string_lossy())).sum())? };
        if s >= 20 << 20 {
            items.push(Advice { id: c.id.into(), group: 'c', s, path: paths[0].to_string_lossy().into_owned(), admin: c.admin });
        }
    }
    if is_drive(root) {
        let bin: u64 = core::trash_list(&[root.to_string()], shell::my_sid().as_deref(), &|_| {}).iter().map(|t| t.s).sum();
        if bin >= 20 << 20 {
            items.push(Advice { id: "bin".into(), group: 'c', s: bin, path: String::new(), admin: false });
        }
        with(root, |t| {
            items.extend(moves(t).into_iter().map(|m| Advice { id: m.id, group: 'm', s: m.s, path: m.path, admin: false }));
            let old = t.size_of(&format!("{root}Windows.old"));
            if old > GB / 2 {
                items.push(Advice { id: "winold".into(), group: 'h', s: old, path: format!("{root}Windows.old"), admin: true });
            }
            let mut big = Vec::new();
            for base in [env("ProgramFiles"), env("ProgramFiles(x86)"), env("LOCALAPPDATA").join("Programs")] {
                let base = base.to_string_lossy().into_owned();
                big.extend(t.folders(&base).into_iter().filter(|(_, s)| *s >= 3 * GB).map(|(n, s)| (format!("{base}\\{n}"), s)));
            }
            big.sort_by_key(|x| std::cmp::Reverse(x.1));
            items.extend(big.into_iter().take(6).map(|(path, s)| Advice { id: "program".into(), group: 'h', s, path, admin: false }));
            let sleep = t.size_of(&format!("{root}hiberfil.sys"));
            if sleep > GB {
                items.push(Advice { id: "sleep".into(), group: 'h', s: sleep, path: format!("{root}hiberfil.sys"), admin: true });
            }
        })?;
    }
    items.sort_by_key(|a| std::cmp::Reverse(a.s));
    Ok(Advices { items, target: shell::roomiest(root) })
}

// ───── doing it ─────
#[derive(Serialize)]
pub struct Cleaned {
    freed: u64,
    /// The user did not give administrator rights: that part was left out.
    refused: bool,
}
pub fn clean(owner: isize, root: &str, ids: &[String], stop: &AtomicBool, tell: &dyn Fn(u64, &Path)) -> R<Cleaned> {
    let mut out = Cleaned { freed: 0, refused: false };
    let all = cleaners();
    let mine = |c: &&Cleaner| ids.iter().any(|i| i == c.id);
    for c in all.iter().filter(mine).filter(|c| !c.admin) {
        for p in c.paths.iter().filter(|p| on(root, p)) {
            out.freed += sweep(p, c.old.then(yesterday), true, stop, tell);
        }
    }
    let admin: Vec<&str> = all.iter().filter(mine).filter(|c| c.admin).map(|c| c.id).collect();
    if !admin.is_empty() && !stop.load(Relaxed) {
        let mut args = vec!["clean"];
        args.extend(&admin);
        match elevated(owner, &args, |pipe| {
            let mut n = [0u8; 8];
            std::io::Read::read_exact(pipe, &mut n).map(|_| u64::from_le_bytes(n)).map_err(|x| x.to_string())
        }) {
            Ok(n) => out.freed += n,
            Err(x) if x == "refused" => out.refused = true,
            Err(x) => return Err(x),
        }
    }
    // The map follows: every cleaned folder is measured again.
    if let Ok(t) = tree(root) {
        for c in all.iter().filter(mine) {
            for p in &c.paths {
                let left = if p.is_dir() { core::dir_size(&p.to_string_lossy(), u64::MAX).unwrap_or(0) } else { p.metadata().map(|m| m.len()).unwrap_or(0) };
                t.lock().unwrap().resize(&p.to_string_lossy(), left);
            }
        }
    }
    Ok(out)
}
/// Something was deleted or moved from the map.
pub fn gone(root: &str, paths: &[String]) -> R<()> {
    let t = tree(root)?;
    for p in paths {
        let left = match Path::new(p).symlink_metadata() {
            Ok(m) if m.file_type().is_symlink() => 0,
            Ok(m) if m.is_dir() => core::dir_size(p, u64::MAX).unwrap_or(0),
            Ok(m) => m.len(),
            Err(_) => 0,
        };
        t.lock().unwrap().resize(p, left);
    }
    Ok(())
}
/// Tells Windows that Downloads, Videos and so on live elsewhere now. The files have been moved before.
pub fn redirect(id: &str, from: &str, to: &str) -> R<()> {
    let (_, g) = KNOWN.iter().find(|(n, _)| *n == id).ok_or("unknown folder")?;
    if !Path::new(to).is_dir() {
        return Err(tr("не знайдено", "not found").into());
    }
    unsafe { SHSetKnownFolderPath(g, 0, None, &HSTRING::from(to)).map_err(|x| x.message())? };
    let _ = std::fs::remove_dir(from);
    Ok(())
}
/// A junction at the old place, so that programs which remember it still find the folder.
pub fn link(from: &str, to: &str) -> R<()> {
    use std::os::windows::process::CommandExt;
    if from.contains(['%', '"']) || to.contains(['%', '"']) || !Path::new(to).is_dir() || Path::new(from).symlink_metadata().is_ok() {
        return Err(tr("посилання не створено", "the link was not made").into());
    }
    let out = quiet("cmd.exe").raw_arg(format!("/d /c mklink /J \"{from}\" \"{to}\"")).output().map_err(|x| x.to_string())?;
    if out.status.success() { Ok(()) } else { Err(tr("посилання не створено", "the link was not made").into()) }
}
pub fn sleep_off(owner: isize) -> R<()> {
    elevated(owner, &["sleep"], |pipe| {
        let mut b = [0u8; 1];
        std::io::Read::read_exact(pipe, &mut b).map_err(|x| x.to_string())?;
        if b[0] == 1 { Ok(()) } else { Err("powercfg".into()) }
    })
}
/// Reads the file tables of the drives with administrator rights; "refused" when the user says no.
pub fn exact(owner: isize, roots: &[String]) -> R<Vec<String>> {
    let time = std::time::Instant::now();
    SEEN.store(0, Relaxed);
    let drives: Vec<&str> = roots.iter().filter(|r| is_drive(r)).map(|r| &r[..2]).collect();
    let mut args = vec!["scan"];
    args.extend(&drives);
    elevated(owner, &args, |pipe| {
        let mut done = Vec::new();
        for d in &drives {
            loop {
                let mut mark = [0u8; 1];
                std::io::Read::read_exact(pipe, &mut mark).map_err(|x| x.to_string())?;
                match mark[0] {
                    b'n' => {
                        let mut n = [0u8; 8];
                        std::io::Read::read_exact(pipe, &mut n).map_err(|x| x.to_string())?;
                        SEEN.store(u64::from_le_bytes(n), Relaxed);
                    }
                    b't' => {
                        let raw = usage::receive(pipe).map_err(|x| x.to_string())?;
                        let root = format!("{d}\\");
                        let (t, _) = finish(Tree::new(&root, raw, true), time.elapsed().as_secs_f64());
                        keep(&root, t);
                        done.push(root);
                        break;
                    }
                    _ => break, // not an NTFS drive: it stays as it was
                }
            }
        }
        Ok(done)
    })
}

// ───── the helper with administrator rights ─────
/// Starts this program once more as administrator (Windows asks the user) and reads its answer from a pipe. The helper gets only
/// words from a fixed list and drive letters, never a path, so it cannot be used to touch anything else.
fn elevated<T>(owner: isize, args: &[&str], read: impl FnOnce(&mut std::fs::File) -> R<T>) -> R<T> {
    use std::os::windows::io::FromRawHandle;
    use windows::Win32::Foundation::{CloseHandle, GetLastError, ERROR_CANCELLED, ERROR_PIPE_CONNECTED, HANDLE};
    use windows::Win32::Storage::FileSystem::{FILE_FLAG_FIRST_PIPE_INSTANCE, PIPE_ACCESS_INBOUND};
    use windows::Win32::System::Pipes::{ConnectNamedPipe, CreateNamedPipeW, GetNamedPipeClientProcessId, PIPE_READMODE_BYTE, PIPE_REJECT_REMOTE_CLIENTS, PIPE_TYPE_BYTE, PIPE_WAIT};
    use windows::Win32::System::Threading::{GetProcessId, WaitForSingleObject, INFINITE};
    let rnd = std::hash::BuildHasher::hash_one(&std::collections::hash_map::RandomState::new(), SystemTime::now());
    let name = format!(r"\\.\pipe\SpaceExplore.help.{}.{rnd:x}", std::process::id());
    unsafe {
        let pipe = CreateNamedPipeW(&HSTRING::from(name.as_str()), PIPE_ACCESS_INBOUND | FILE_FLAG_FIRST_PIPE_INSTANCE, PIPE_TYPE_BYTE | PIPE_READMODE_BYTE | PIPE_WAIT | PIPE_REJECT_REMOTE_CLIENTS, 1, 0, 1 << 20, 0, None);
        if pipe.is_invalid() {
            return Err(windows::core::Error::from_thread().message());
        }
        let mut file = std::fs::File::from_raw_handle(pipe.0);
        let exe = HSTRING::from(std::env::current_exe().map_err(|x| x.to_string())?.as_os_str());
        let line = HSTRING::from(format!("--helper {name} {}", args.join(" ")));
        let mut info = SHELLEXECUTEINFOW {
            cbSize: std::mem::size_of::<SHELLEXECUTEINFOW>() as u32,
            fMask: SEE_MASK_NOCLOSEPROCESS | SEE_MASK_NOASYNC,
            hwnd: windows::Win32::Foundation::HWND(owner as _),
            lpVerb: w!("runas"),
            lpFile: PCWSTR(exe.as_ptr()),
            lpParameters: PCWSTR(line.as_ptr()),
            ..Default::default()
        };
        if let Err(x) = ShellExecuteExW(&mut info) {
            return Err(if x.code() == ERROR_CANCELLED.to_hresult() { "refused".into() } else { x.message() });
        }
        let (child, id) = (info.hProcess.0 as isize, GetProcessId(info.hProcess));
        // If the helper ends without a word, this end of the pipe must not wait for ever: an empty call lets it go.
        std::thread::spawn(move || {
            WaitForSingleObject(HANDLE(child as _), INFINITE);
            let _ = std::fs::OpenOptions::new().write(true).open(&name);
            let _ = CloseHandle(HANDLE(child as _));
        });
        if ConnectNamedPipe(pipe, None).is_err() && GetLastError() != ERROR_PIPE_CONNECTED {
            return Err(windows::core::Error::from_thread().message());
        }
        let mut who = 0;
        if GetNamedPipeClientProcessId(pipe, &mut who).is_err() || who != id {
            return Err(tr("помічник не відповів", "the helper did not answer").into());
        }
        read(&mut file)
    }
}
/// The helper itself: `--helper <pipe> scan C: D:`, `clean winupdate wintemp`, `sleep`. Returns false when this is an ordinary start.
pub fn helper(args: &[String]) -> bool {
    use std::io::Write;
    let Some([_, name, what, rest @ ..]) = args.iter().position(|a| a == "--helper").map(|i| &args[i..]) else { return false };
    if !name.starts_with(r"\\.\pipe\SpaceExplore.help.") {
        return true;
    }
    let Ok(mut pipe) = std::fs::OpenOptions::new().write(true).open(name) else { return true };
    match what.as_str() {
        "scan" => {
            for d in rest.iter().filter(|d| d.len() == 2 && d.as_bytes()[0].is_ascii_alphabetic() && d.ends_with(':')) {
                let seen = AtomicU64::new(0);
                let over = AtomicBool::new(false);
                let raw = std::thread::scope(|sc| {
                    let mut out = pipe.try_clone();
                    let (seen, over) = (&seen, &over);
                    sc.spawn(move || {
                        while !over.load(Relaxed) {
                            if let Ok(p) = &mut out {
                                let _ = p.write_all(&[&[b'n'][..], &seen.load(Relaxed).to_le_bytes()].concat());
                            }
                            std::thread::sleep(Duration::from_millis(100));
                        }
                    });
                    let raw = crate::mft::read(d, seen);
                    over.store(true, Relaxed);
                    raw
                });
                let sent = match raw {
                    Ok(raw) => pipe.write_all(b"t").and_then(|_| usage::send(&raw, &mut std::io::BufWriter::with_capacity(1 << 20, &mut pipe))),
                    Err(_) => pipe.write_all(b"x"),
                };
                if sent.is_err() {
                    return true;
                }
            }
        }
        "clean" => {
            let mut freed = 0u64;
            for c in cleaners().iter().filter(|c| c.admin && rest.iter().any(|r| r == c.id)) {
                let service = c.id == "winupdate" && quiet("net.exe").args(["stop", "wuauserv", "/y"]).status().is_ok_and(|s| s.success());
                for p in &c.paths {
                    freed += sweep_safe(p, c.old.then(yesterday));
                }
                if service {
                    let _ = quiet("net.exe").args(["start", "wuauserv"]).status();
                }
            }
            let _ = pipe.write_all(&freed.to_le_bytes());
        }
        "sleep" => {
            let ok = quiet("powercfg.exe").args(["/hibernate", "off"]).status().is_ok_and(|s| s.success());
            let _ = pipe.write_all(&[ok as u8]);
        }
        _ => {}
    }
    true
}
/// The same as sweep, for the helper: others may write to these folders, so a folder that goes is deleted by the standard call that
/// cannot be led astray by a link put in its way meanwhile, and one with anything new inside stays whole.
fn sweep_safe(dir: &Path, before: Option<SystemTime>) -> u64 {
    let no = AtomicBool::new(false);
    if dir.is_file() {
        return sweep(dir, None, true, &no, &|_, _| {});
    }
    let mut sum = 0;
    for x in std::fs::read_dir(dir).into_iter().flatten().flatten() {
        let (p, Ok(m)) = (x.path(), x.metadata()) else { continue };
        if m.file_type().is_symlink() || before.is_some_and(|t| made(&m) >= t) {
            continue;
        }
        if m.is_dir() {
            let all = sweep(&p, None, false, &no, &|_, _| {});
            if before.is_some() && sweep(&p, before, false, &no, &|_, _| {}) != all {
                continue;
            }
            if std::fs::remove_dir_all(&p).is_ok() {
                sum += all;
            }
        } else if std::fs::remove_file(&p).is_ok() {
            sum += m.len();
        }
    }
    sum
}

/// Run on real Windows by .github/workflows/check.yml, where the tests have administrator rights.
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn the_file_table_agrees_with_a_walk() {
        let root = PathBuf::from(std::fs::canonicalize(std::env::temp_dir()).unwrap().to_string_lossy().trim_start_matches(r"\\?\")).join(format!("space-mft-{}", std::process::id()));
        std::fs::create_dir_all(root.join("sub").join("Довга назва теки")).unwrap();
        std::fs::write(root.join("sub").join("Довга назва теки").join("a.bin"), vec![7u8; 3_000_000]).unwrap();
        std::fs::write(root.join("b.bin"), vec![7u8; 50_000]).unwrap();
        for i in 0..300 {
            std::fs::write(root.join(format!("many-{i}.dat")), vec![1u8; 5000]).unwrap();
        }
        std::fs::hard_link(root.join("b.bin"), root.join("sub").join("same.bin")).unwrap();
        let drive = &root.to_string_lossy()[..2].to_string();
        let _ = quiet("fsutil.exe").args(["volume", "flush", drive]).status();
        std::thread::sleep(Duration::from_secs(2));
        let time = std::time::Instant::now();
        let raw = crate::mft::read(drive, &SEEN).expect("the table is read");
        let read = time.elapsed();
        let t = Tree::new(&format!("{drive}\\"), raw, true);
        println!("file table of {drive}: {} files in {read:?}, with the tree {:?}", t.count(), time.elapsed());
        let (total, free) = shell::disk_space(&format!("{drive}\\"));
        println!("found {} GB of {} GB used", t.used() / GB, (total - free) / GB);
        assert!((t.used() as f64 / (total - free) as f64 - 1.0).abs() < 0.05, "{} against {}", t.used(), total - free);
        assert_eq!(t.size_of(&root.join("sub").join("Довга назва теки").to_string_lossy()), 3_000_000u64.div_ceil(4096) * 4096);
        let all = t.size_of(&root.to_string_lossy());
        assert!((3_002_368 + 53_248 + 300 * 8192..3_002_368 + 53_248 + 300 * 8192 + 200_000).contains(&all), "a hard link counts once: {all}");
        let time = std::time::Instant::now();
        let ix = core::Index::build(&[format!("{drive}\\")], true, &SEEN);
        let walk = time.elapsed();
        let time = std::time::Instant::now();
        let w = Tree::from_index(&ix, &format!("{drive}\\")).unwrap();
        println!("walk: {} files in {walk:?}, the tree from the index {:?}, {} GB", w.count(), time.elapsed(), w.used() / GB);
        assert!(w.count() > 1000);
        let time = std::time::Instant::now();
        let v = w.view(0, 350);
        println!("map in {:?}, lists in {:?}", time.elapsed(), { let t = std::time::Instant::now(); w.lists(0); w.types(0); t.elapsed() });
        assert!(v.map.c.len() > 2);
        let _ = std::fs::remove_dir_all(&root);
    }
    #[test]
    fn cleans_only_what_it_may() {
        let root = std::env::temp_dir().join(format!("space-sweep-{}", std::process::id()));
        let keep = root.join("keep");
        std::fs::create_dir_all(&keep).unwrap();
        std::fs::write(keep.join("safe.txt"), "safe").unwrap();
        let c = root.join("cache");
        std::fs::create_dir_all(c.join("in")).unwrap();
        std::fs::write(c.join("in").join("new.txt"), "12345").unwrap();
        assert!(quiet("cmd").args(["/c", "mklink", "/J"]).arg(c.join("link")).arg(&keep).output().unwrap().status.success());
        let no = AtomicBool::new(false);
        assert_eq!(sweep(&c, Some(yesterday()), true, &no, &|_, _| {}), 0, "a new file stays");
        assert!(c.join("in").join("new.txt").exists());
        assert_eq!(sweep_safe(&c, Some(yesterday())), 0);
        let held = std::fs::OpenOptions::new().read(true).share_mode_none(c.join("in").join("busy.txt"));
        assert_eq!(sweep(&c, None, true, &no, &|_, _| {}), 5);
        assert!(c.join("in").join("busy.txt").exists(), "what is in use stays");
        drop(held);
        assert_eq!(std::fs::read_to_string(keep.join("safe.txt")).unwrap(), "safe", "a link is not entered");
        for x in cleaners() {
            println!("cleaner {}: {:?}", x.id, x.paths);
        }
        let _ = std::fs::remove_dir_all(&root);
    }
    trait Hold {
        fn share_mode_none(&mut self, p: PathBuf) -> std::fs::File;
    }
    impl Hold for std::fs::OpenOptions {
        fn share_mode_none(&mut self, p: PathBuf) -> std::fs::File {
            use std::os::windows::fs::OpenOptionsExt;
            std::fs::write(&p, "busy").unwrap();
            self.share_mode(0).open(p).unwrap()
        }
    }
    #[test]
    fn moves_a_known_folder_and_leaves_a_link() {
        shell::with_com(|| {
            let root = std::env::temp_dir().join(format!("space-redirect-{}", std::process::id()));
            let was = known(&FOLDERID_Music).unwrap();
            let to = root.join("Музика тут");
            std::fs::create_dir_all(&to).unwrap();
            redirect("music", "C:\\nothing-here", &to.to_string_lossy()).unwrap();
            assert_eq!(known(&FOLDERID_Music).unwrap(), to.to_string_lossy());
            redirect("music", "C:\\nothing-here", &was).unwrap();
            assert_eq!(known(&FOLDERID_Music).unwrap(), was);
            std::fs::write(to.join("a.txt"), "a").unwrap();
            let from = root.join("old & place");
            link(&from.to_string_lossy(), &to.to_string_lossy()).unwrap();
            assert_eq!(std::fs::read_to_string(from.join("a.txt")).unwrap(), "a");
            assert!(link(&from.to_string_lossy(), &to.to_string_lossy()).is_err(), "nothing is written over");
            let _ = std::fs::remove_dir(&from);
            let _ = std::fs::remove_dir_all(&root);
        });
    }
    /// The whole way: this very test program is not the app, so the helper is played by a thread that speaks the same words.
    #[test]
    fn opens_a_drive_and_advises() {
        let s = open("C:\\", true).unwrap();
        println!("C: {} files, {} GB of {}, hidden {} GB, clean {} MB, move {} GB, system {} GB in {:.1} s", s.files, (s.total - s.free) / GB, s.total / GB, s.hidden / GB, s.clean >> 20, s.moves / GB, s.system / GB, s.secs);
        assert!(s.system > GB && s.files > 1000);
        let a = shell::with_com(|| advice("C:\\")).unwrap();
        for x in &a.items {
            println!("advice {} {} {} MB {} {}", x.group, x.id, x.s >> 20, x.path, if x.admin { "admin" } else { "" });
        }
        println!("target {:?}", a.target);
        assert!(!a.items.iter().any(|x| x.group == 'm' && x.path.to_lowercase().starts_with("c:\\windows")));
        drop_all();
        assert!(with("C:\\", |t| t.used()).is_err());
    }
}
