// Everything done through Windows itself: drives, copying and deleting with the system dialogs,
// launching programs, the File Explorer menu, autostart.
use serde::{Deserialize, Serialize};
use std::cell::RefCell;
use std::path::{Path, PathBuf};
use windows::core::{s, w, Interface, HSTRING, PCSTR, PCWSTR};
use windows::Win32::System::LibraryLoader::{GetModuleHandleW, GetProcAddress};
use windows::Win32::Foundation::{HWND, LPARAM, LRESULT, RECT, WPARAM};
use windows::Win32::Graphics::Gdi::{FillRect, GetDCEx, GetStockObject, ReleaseDC, BLACK_BRUSH, DCX_CACHE, HBRUSH};
use windows::Win32::Storage::FileSystem::{
    GetDiskFreeSpaceExW, GetDriveTypeW, GetLogicalDrives, GetVolumeInformationW, FILE_ATTRIBUTE_DIRECTORY, FILE_ATTRIBUTE_NORMAL,
};
use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CoTaskMemFree, CoUninitialize, CLSCTX_ALL, COINIT_APARTMENTTHREADED};
use windows::Win32::System::Registry::{RegDeleteKeyValueW, RegDeleteTreeW, RegGetValueW, RegSetKeyValueW, HKEY_CURRENT_USER, REG_SZ, RRF_RT_REG_SZ};
use windows::Win32::UI::Shell::Common::ITEMIDLIST;
use windows::Win32::UI::Shell::*;
use windows::Win32::UI::WindowsAndMessaging::{
    CreatePopupMenu, DestroyMenu, GetClientRect, SetForegroundWindow, TrackPopupMenuEx, SW_SHOWNORMAL, TPM_RETURNCMD, TPM_RIGHTBUTTON, WM_DRAWITEM,
    WM_INITMENUPOPUP, WM_MEASUREITEM, WM_MENUCHAR,
};

type R<T> = Result<T, String>;
fn e<E: std::fmt::Display>(x: E) -> String {
    x.to_string()
}
fn hw(h: isize) -> HWND {
    HWND(h as *mut core::ffi::c_void)
}

// ───── drives and standard folders ─────
#[derive(Serialize)]
pub struct Drive {
    pub letter: String,
    pub label: String,
    pub total: u64,
    pub free: u64,
    pub kind: u32, // 2 removable, 3 fixed, 4 network, 5 optical
}

pub fn drives() -> Vec<Drive> {
    let mask = unsafe { GetLogicalDrives() };
    let mut out = Vec::new();
    for i in 0..26u8 {
        if mask >> i & 1 == 0 {
            continue;
        }
        let letter = format!("{}:", (b'A' + i) as char);
        let root = HSTRING::from(format!("{letter}\\"));
        let kind = unsafe { GetDriveTypeW(&root) };
        let mut label = [0u16; 64];
        let (mut total, mut free) = (0u64, 0u64);
        unsafe {
            let _ = GetVolumeInformationW(&root, Some(&mut label), None, None, None, None);
            let _ = GetDiskFreeSpaceExW(&root, None, Some(&mut total), Some(&mut free));
        }
        let len = label.iter().position(|&c| c == 0).unwrap_or(0);
        out.push(Drive { letter, label: String::from_utf16_lossy(&label[..len]), total, free, kind });
    }
    out
}

/// The drives that can have a Recycle Bin. Unlike drives() it asks nothing of network and cloud drives, which may answer slowly.
pub fn bin_roots() -> Vec<String> {
    let mask = unsafe { GetLogicalDrives() };
    (0..26u8).filter(|i| mask >> i & 1 == 1).map(|i| format!("{}:\\", (b'A' + i) as char)).filter(|r| matches!(unsafe { GetDriveTypeW(&HSTRING::from(r.as_str())) }, 2 | 3)).collect()
}
/// The user's own SID, which is the name of their folder in the Recycle Bin.
pub fn my_sid() -> Option<String> {
    use windows::Win32::Foundation::{CloseHandle, LocalFree, HANDLE, HLOCAL};
    use windows::Win32::Security::{Authorization::ConvertSidToStringSidW, GetTokenInformation, TokenUser, TOKEN_QUERY, TOKEN_USER};
    use windows::Win32::System::Threading::{GetCurrentProcess, OpenProcessToken};
    unsafe {
        let mut token = HANDLE::default();
        OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &mut token).ok()?;
        let mut buf = [0u64; 32];
        let mut len = 0u32;
        let got = GetTokenInformation(token, TokenUser, Some(buf.as_mut_ptr() as _), 256, &mut len);
        let _ = CloseHandle(token);
        got.ok()?;
        let mut text = windows::core::PWSTR::null();
        ConvertSidToStringSidW((*(buf.as_ptr() as *const TOKEN_USER)).User.Sid, &mut text).ok()?;
        let sid = text.to_string().ok();
        let _ = LocalFree(Some(HLOCAL(text.0 as _)));
        sid
    }
}

/// Size and free space of a drive ("C:\\").
pub fn disk_space(root: &str) -> (u64, u64) {
    let (mut total, mut free) = (0u64, 0u64);
    unsafe {
        let _ = GetDiskFreeSpaceExW(&HSTRING::from(root), None, Some(&mut total), Some(&mut free));
    }
    (total, free)
}
/// Another fixed drive with the most free space, to move things to. Cloud drives show up as fixed ones too, but are not NTFS.
pub fn roomiest(not: &str) -> Option<(String, u64)> {
    let mask = unsafe { GetLogicalDrives() };
    (0..26u8)
        .filter(|i| mask >> i & 1 == 1)
        .map(|i| format!("{}:\\", (b'A' + i) as char))
        .filter(|r| !not.to_uppercase().starts_with(&r[..2]) && unsafe { GetDriveTypeW(&HSTRING::from(r.as_str())) } == 3)
        .filter(|r| {
            let mut fs = [0u16; 32];
            let ok = unsafe { GetVolumeInformationW(&HSTRING::from(r.as_str()), None, None, None, None, Some(&mut fs)) }.is_ok();
            let fs = String::from_utf16_lossy(&fs[..fs.iter().position(|&c| c == 0).unwrap_or(0)]);
            ok && (fs == "NTFS" || fs == "ReFS")
        })
        .map(|r| {
            let free = disk_space(&r).1;
            (r, free)
        })
        .max_by_key(|x| x.1)
}
/// The space a compressed or sparse file really takes.
pub fn real_size(p: &Path) -> Option<u64> {
    use windows::Win32::Storage::FileSystem::GetCompressedFileSizeW;
    let mut high = 0u32;
    let low = unsafe { GetCompressedFileSizeW(&HSTRING::from(p.as_os_str()), Some(&mut high)) };
    (low != u32::MAX || high != 0).then_some((high as u64) << 32 | low as u64)
}
/// Folders where installed programs live, in lowercase, as Windows keeps them in its list of programs.
pub fn program_folders() -> Vec<String> {
    use windows::Win32::System::Registry::{RegCloseKey, RegEnumKeyExW, RegOpenKeyExW, HKEY, HKEY_LOCAL_MACHINE, KEY_READ};
    let mut out = Vec::new();
    for (root, key) in [(HKEY_LOCAL_MACHINE, "SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall"), (HKEY_LOCAL_MACHINE, "SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall"), (HKEY_CURRENT_USER, "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall")] {
        unsafe {
            let mut h = HKEY::default();
            if RegOpenKeyExW(root, &HSTRING::from(key), None, KEY_READ, &mut h).is_err() {
                continue;
            }
            for i in 0.. {
                let mut name = [0u16; 260];
                let mut len = name.len() as u32;
                if RegEnumKeyExW(h, i, Some(windows::core::PWSTR(name.as_mut_ptr())), &mut len, None, None, None, None).is_err() {
                    break;
                }
                let name = String::from_utf16_lossy(&name[..len as usize]);
                if let Some(p) = reg_read(root, &format!("{key}\\{name}"), Some("InstallLocation")) {
                    let p = p.trim_matches('"').trim_end_matches('\\').to_lowercase();
                    if p.len() > 3 {
                        out.push(p);
                    }
                }
            }
            let _ = RegCloseKey(h);
        }
    }
    out
}

#[derive(Serialize)]
pub struct Place {
    pub name: String,
    pub path: String,
    pub icon: String,
}

pub fn known_folders() -> Vec<Place> {
    let ids = [
        (&FOLDERID_Profile, "Home", "home"),
        (&FOLDERID_Desktop, "Desktop", "desk"),
        (&FOLDERID_Downloads, "Downloads", "down"),
        (&FOLDERID_Documents, "Documents", "file"),
        (&FOLDERID_Pictures, "Pictures", "img"),
        (&FOLDERID_Music, "Music", "music"),
        (&FOLDERID_Videos, "Videos", "video"),
    ];
    let mut out = Vec::new();
    for (id, name, icon) in ids {
        unsafe {
            if let Ok(p) = SHGetKnownFolderPath(id, KF_FLAG_DEFAULT, None) {
                if let Ok(path) = p.to_string() {
                    out.push(Place { name: name.into(), path, icon: icon.into() });
                }
                CoTaskMemFree(Some(p.0 as *const core::ffi::c_void));
            }
        }
    }
    out
}

// ───── copy, move, delete, create — through the same mechanism File Explorer uses ─────
#[derive(Deserialize)]
pub struct Op {
    pub kind: String, // copy | move | delete | rename | new_dir | new_file
    #[serde(default)]
    pub src: String,
    #[serde(default)]
    pub dst: String, // destination folder
    #[serde(default)]
    pub name: String, // new name, if needed
    #[serde(default)]
    pub replace: bool, // the user agreed to overwrite the namesake
}

/// Returns true if the user cancelled or skipped something.
/// What a running operation tells the window, and how the window stops it.
#[derive(Default)]
pub struct OpState {
    pub cancel: std::sync::atomic::AtomicBool,
    failed: std::sync::Mutex<Vec<Failure>>,
    /// Set when an item cannot go to the Recycle Bin: nothing is deleted for good without asking.
    no_bin: std::sync::Mutex<Option<String>>,
    /// What was asked for (lowercase paths) and what became of it: (old path, new path). Undo is built from this.
    want: std::sync::Mutex<std::collections::HashSet<String>>,
    made: std::sync::Mutex<Vec<(String, String)>>,
}
#[derive(Serialize, Clone)]
pub struct Failure {
    path: String,
    why: String,
}
#[derive(Serialize)]
pub struct OpResult {
    cancelled: bool,
    failed: Vec<Failure>,
    no_bin: Option<String>,
    made: Vec<(String, String)>,
}
type Report = std::sync::Arc<dyn Fn(f64, &str) + Send + Sync>;

/// Listens to the Windows copy engine: progress, failures and the item being worked on.
#[windows::core::implement(IFileOperationProgressSink)]
struct Sink {
    state: std::sync::Arc<OpState>,
    report: Report,
    recycle: bool,
    from: f64, // the share of the whole job this part starts at and takes
    span: f64,
    now: std::sync::Mutex<String>,
}
fn item_path(it: &windows::core::Ref<IShellItem>) -> String {
    let Some(it) = it.as_ref() else { return String::new() };
    unsafe {
        let Ok(p) = it.GetDisplayName(SIGDN_DESKTOPABSOLUTEPARSING) else { return String::new() };
        let s = p.to_string().unwrap_or_default();
        CoTaskMemFree(Some(p.0 as *const _));
        s
    }
}
impl Sink {
    fn go(&self) -> windows::core::Result<()> {
        if self.state.cancel.load(std::sync::atomic::Ordering::SeqCst) {
            return Err(windows::Win32::Foundation::E_ABORT.into());
        }
        Ok(())
    }
    fn pre(&self, it: &windows::core::Ref<IShellItem>) -> windows::core::Result<()> {
        *self.now.lock().unwrap() = item_path(it);
        self.go()
    }
    fn post(&self, it: &windows::core::Ref<IShellItem>, hr: windows::core::HRESULT) -> windows::core::Result<()> {
        if hr.is_err() && hr != windows::Win32::Foundation::E_ABORT && hr != COPYENGINE_E_USER_CANCELLED && hr != COPYENGINE_E_CANCELLED {
            self.state.failed.lock().unwrap().push(Failure { path: item_path(it), why: why(hr) });
        }
        self.go()
    }
    /// The same, and remembers where the item is now.
    fn post_made(&self, it: &windows::core::Ref<IShellItem>, hr: windows::core::HRESULT, new: &windows::core::Ref<IShellItem>) -> windows::core::Result<()> {
        if hr.is_ok() {
            let (seen, before) = (item_path(it), self.now.lock().unwrap().clone());
            let want = self.state.want.lock().unwrap();
            if let Some(old) = [seen, before].into_iter().find(|p| want.contains(&p.to_lowercase())) {
                let new = item_path(new);
                if !new.is_empty() {
                    self.state.made.lock().unwrap().push((old, new));
                }
            }
        }
        self.post(it, hr)
    }
}
/// The copy engine's codes in words; for the rest, what Windows says.
fn why(hr: windows::core::HRESULT) -> String {
    let t = match hr {
        COPYENGINE_E_SHARING_VIOLATION_SRC | COPYENGINE_E_SHARING_VIOLATION_DEST => tr("файл відкрито в іншій програмі", "the file is open in another program"),
        COPYENGINE_E_ACCESS_DENIED_SRC | COPYENGINE_E_ACCESS_DENIED_DEST | COPYENGINE_E_REQUIRES_ELEVATION => tr("немає доступу", "access denied"),
        COPYENGINE_E_DISK_FULL | COPYENGINE_E_DISK_FULL_CLEAN | COPYENGINE_E_REMOVABLE_FULL => tr("на диску немає місця", "the disk is full"),
        COPYENGINE_E_FILE_TOO_LARGE => tr("файл завеликий для цього диска", "the file is too large for this disk"),
        COPYENGINE_E_PATH_TOO_DEEP_SRC | COPYENGINE_E_PATH_TOO_DEEP_DEST | COPYENGINE_E_NEWFILE_NAME_TOO_LONG => tr("задовгий шлях", "the path is too long"),
        COPYENGINE_E_PATH_NOT_FOUND_SRC | COPYENGINE_E_PATH_NOT_FOUND_DEST => tr("не знайдено", "not found"),
        COPYENGINE_E_NET_DISCONNECT_SRC | COPYENGINE_E_NET_DISCONNECT_DEST => tr("немає зв'язку з мережевим диском", "the network drive is not reachable"),
        _ => "",
    };
    if !t.is_empty() {
        return t.to_string();
    }
    let m = hr.message();
    if m.trim().is_empty() { format!("{:#010X}", hr.0) } else { m.trim().to_string() }
}
type Sh<'a> = windows::core::Ref<'a, IShellItem>;
type Res = windows::core::Result<()>;
use windows::core::HRESULT;
impl IFileOperationProgressSink_Impl for Sink_Impl {
    fn StartOperations(&self) -> Res {
        Ok(())
    }
    fn FinishOperations(&self, _: HRESULT) -> Res {
        Ok(())
    }
    fn PreRenameItem(&self, _: u32, it: Sh, _: &PCWSTR) -> Res {
        self.pre(&it)
    }
    fn PostRenameItem(&self, _: u32, it: Sh, _: &PCWSTR, hr: HRESULT, new: Sh) -> Res {
        self.post_made(&it, hr, &new)
    }
    fn PreMoveItem(&self, _: u32, it: Sh, _: Sh, _: &PCWSTR) -> Res {
        self.pre(&it)
    }
    fn PostMoveItem(&self, _: u32, it: Sh, _: Sh, _: &PCWSTR, hr: HRESULT, new: Sh) -> Res {
        self.post_made(&it, hr, &new)
    }
    fn PreCopyItem(&self, _: u32, it: Sh, _: Sh, _: &PCWSTR) -> Res {
        self.pre(&it)
    }
    fn PostCopyItem(&self, _: u32, it: Sh, _: Sh, _: &PCWSTR, hr: HRESULT, new: Sh) -> Res {
        self.post_made(&it, hr, &new)
    }
    fn PreDeleteItem(&self, flags: u32, it: Sh) -> Res {
        // Without this flag the item would be destroyed instead of recycled (a network drive, a file larger than the bin).
        if self.recycle && flags & TSF_DELETE_RECYCLE_IF_POSSIBLE.0 as u32 == 0 {
            self.state.no_bin.lock().unwrap().get_or_insert(item_path(&it));
            return Err(windows::Win32::Foundation::E_ABORT.into());
        }
        self.pre(&it)
    }
    fn PostDeleteItem(&self, _: u32, it: Sh, hr: HRESULT, new: Sh) -> Res {
        self.post_made(&it, hr, &new)
    }
    fn PreNewItem(&self, _: u32, _: Sh, _: &PCWSTR) -> Res {
        self.go()
    }
    fn PostNewItem(&self, _: u32, _: Sh, _: &PCWSTR, _: &PCWSTR, _: u32, _: HRESULT, _: Sh) -> Res {
        self.go()
    }
    fn UpdateProgress(&self, total: u32, sofar: u32) -> Res {
        let part = if total > 0 { (sofar as f64 / total as f64).min(1.0) } else { 0.0 };
        (self.report)(self.from + self.span * part, &self.now.lock().unwrap());
        self.go()
    }
    fn ResetTimer(&self) -> Res {
        Ok(())
    }
    fn PauseTimer(&self) -> Res {
        Ok(())
    }
    fn ResumeTimer(&self) -> Res {
        Ok(())
    }
}

/// Runs the operations through the Windows copy engine without any window of its own (only the administrator prompt can
/// appear). The app has asked about same-named files beforehand: `replace` marks those to be overwritten; should a
/// namesake turn up in the meantime, the new file gets another name and nothing is lost.
/// `merged`: folders whose contents were moved into a namesake; those left empty are removed.
pub fn file_op(owner: isize, ops: &[Op], recycle: bool, merged: &[String], state: std::sync::Arc<OpState>, report: Report) -> R<OpResult> {
    let (over, plain): (Vec<&Op>, Vec<&Op>) = ops.iter().partition(|o| o.replace);
    let share = plain.len() as f64 / ops.len().max(1) as f64;
    *state.want.lock().unwrap() = ops.iter().map(|o| o.src.to_lowercase()).collect();
    unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let mut result = Ok(());
        for (list, replace, from, span) in [(plain, false, 0.0, share), (over, true, share, 1.0 - share)] {
            if list.is_empty() || result.is_err() || state.cancel.load(std::sync::atomic::Ordering::SeqCst) {
                continue;
            }
            result = file_op_inner(owner, &list, recycle, replace, Sink { state: state.clone(), report: report.clone(), recycle, from, span, now: Default::default() });
        }
        if recycle {
            recycle_read_only(owner, ops, &state, &report);
        }
        CoUninitialize();
        let cancelled = state.cancel.load(std::sync::atomic::Ordering::SeqCst);
        let failed = std::mem::take(&mut *state.failed.lock().unwrap());
        let no_bin = state.no_bin.lock().unwrap().take();
        if let Err(x) = result {
            // The engine also returns an error when it was stopped or when some items failed: those are reported by name.
            if !cancelled && failed.is_empty() && no_bin.is_none() {
                return Err(why(x.code()));
            }
        }
        if !cancelled {
            for d in merged.iter().rev() {
                let _ = std::fs::remove_dir(d); // only an empty folder goes
            }
        }
        let made = std::mem::take(&mut *state.made.lock().unwrap());
        Ok(OpResult { cancelled, failed, no_bin, made })
    }
}
/// Windows does not put a folder into the Recycle Bin if a read-only file is anywhere inside (every git repository has them): it
/// answers "access denied" whatever the settings. The mark is taken off, the folder goes, and the mark is put back in the bin.
unsafe fn recycle_read_only(owner: isize, ops: &[Op], state: &std::sync::Arc<OpState>, report: &Report) {
    fn marked(dir: &Path, base: &Path, out: &mut Vec<PathBuf>) {
        for x in std::fs::read_dir(dir).into_iter().flatten().flatten() {
            let Ok(m) = x.path().symlink_metadata() else { continue };
            if m.file_type().is_symlink() {
                continue;
            }
            if m.is_dir() {
                marked(&x.path(), base, out);
            } else if m.permissions().readonly() {
                out.extend(x.path().strip_prefix(base).map(Path::to_path_buf));
            }
        }
    }
    fn mark(root: &Path, files: &[PathBuf], on: bool) {
        for f in files {
            let f = root.join(f);
            if let Ok(m) = f.symlink_metadata() {
                let mut p = m.permissions();
                p.set_readonly(on);
                let _ = std::fs::set_permissions(&f, p);
            }
        }
    }
    let no = tr("немає доступу", "access denied");
    for o in ops.iter().filter(|o| o.kind == "delete") {
        let dir = Path::new(&o.src);
        let refused = state.failed.lock().unwrap().iter().any(|f| f.why == no && f.path.eq_ignore_ascii_case(&o.src));
        if !refused || !dir.is_dir() || state.cancel.load(std::sync::atomic::Ordering::SeqCst) {
            continue;
        }
        let mut files = Vec::new();
        marked(dir, dir, &mut files);
        if files.is_empty() {
            continue;
        }
        mark(dir, &files, false);
        state.failed.lock().unwrap().retain(|f| !f.path.eq_ignore_ascii_case(&o.src));
        let _ = file_op_inner(owner, &[o], true, false, Sink { state: state.clone(), report: report.clone(), recycle: true, from: 0.0, span: 1.0, now: Default::default() });
        let now = state.made.lock().unwrap().iter().rev().find(|(old, _)| old.eq_ignore_ascii_case(&o.src)).map(|(_, new)| PathBuf::from(new));
        mark(if dir.exists() { dir } else { now.as_deref().unwrap_or(dir) }, &files, true);
    }
}
unsafe fn file_op_inner(owner: isize, ops: &[&Op], recycle: bool, replace: bool, sink: Sink) -> windows::core::Result<()> {
    let state = sink.state.clone();
    let op: IFileOperation = CoCreateInstance(&FileOperation, None, CLSCTX_ALL)?;
    let mut flags = FOF_NOCONFIRMMKDIR | FOF_NOCONFIRMATION | FOF_SILENT | FOF_NOERRORUI | FOF_NO_CONNECTED_ELEMENTS | FOFX_ADDUNDORECORD | FOFX_SHOWELEVATIONPROMPT;
    if recycle {
        flags |= FOF_ALLOWUNDO | FOFX_RECYCLEONDELETE;
    }
    if !replace {
        flags |= FOF_RENAMEONCOLLISION;
    }
    op.SetOperationFlags(flags)?;
    if owner != 0 {
        op.SetOwnerWindow(hw(owner))?;
    }
    let sink: IFileOperationProgressSink = sink.into();
    let cookie = op.Advise(&sink)?;
    let item = |p: &str| -> windows::core::Result<IShellItem> { SHCreateItemFromParsingName(&HSTRING::from(p), None) };
    let mut queued = 0;
    for o in ops {
        let name_h = HSTRING::from(o.name.as_str());
        let name = if o.name.is_empty() { PCWSTR::null() } else { PCWSTR(name_h.as_ptr()) };
        if o.kind == "rename" {
            let src = Path::new(&o.src);
            let taken = src.with_file_name(&o.name);
            if taken.symlink_metadata().is_ok() && o.name.to_lowercase() != src.file_name().map(|n| n.to_string_lossy().to_lowercase()).unwrap_or_default() {
                state.failed.lock().unwrap().push(Failure { path: taken.to_string_lossy().into_owned(), why: tr("таке ім'я вже є", "this name is already taken").into() });
                continue;
            }
        }
        let added = (|| -> windows::core::Result<()> {
            match o.kind.as_str() {
                "copy" => op.CopyItem(&item(&o.src)?, &item(&o.dst)?, name, None),
                "move" => op.MoveItem(&item(&o.src)?, &item(&o.dst)?, name, None),
                "delete" => op.DeleteItem(&item(&o.src)?, None),
                "rename" => op.RenameItem(&item(&o.src)?, name, None),
                "new_dir" => op.NewItem(&item(&o.dst)?, FILE_ATTRIBUTE_DIRECTORY.0, name, PCWSTR::null(), None),
                "new_file" => op.NewItem(&item(&o.dst)?, FILE_ATTRIBUTE_NORMAL.0, name, PCWSTR::null(), None),
                _ => Ok(()),
            }
        })();
        match added {
            Ok(()) => queued += 1,
            Err(x) => state.failed.lock().unwrap().push(Failure { path: o.src.clone(), why: why(x.code()) }),
        }
    }
    let done = if queued > 0 { op.PerformOperations() } else { Ok(()) };
    let _ = op.Unadvise(cookie);
    done
}

/// Files on the clipboard, and whether they were cut. Empty when it holds something else.
pub fn clipboard_files() -> (Vec<String>, bool) {
    use windows::Win32::Foundation::HGLOBAL;
    use windows::Win32::System::DataExchange::{CloseClipboard, GetClipboardData, OpenClipboard, RegisterClipboardFormatW};
    use windows::Win32::System::Memory::{GlobalLock, GlobalSize, GlobalUnlock};
    let mut files = Vec::new();
    let mut cut = false;
    unsafe {
        // Another program may be holding the clipboard for a moment.
        if !(0..20).any(|_| OpenClipboard(None).is_ok() || { std::thread::sleep(std::time::Duration::from_millis(15)); false }) {
            return (files, false);
        }
        if let Ok(h) = GetClipboardData(15 /* CF_HDROP */) {
            let drop = HDROP(h.0);
            for i in 0..DragQueryFileW(drop, u32::MAX, None) {
                let mut buf = vec![0u16; DragQueryFileW(drop, i, None) as usize + 1];
                let n = DragQueryFileW(drop, i, Some(&mut buf)) as usize;
                files.push(String::from_utf16_lossy(&buf[..n]));
            }
        }
        if let Ok(h) = GetClipboardData(RegisterClipboardFormatW(w!("Preferred DropEffect"))) {
            let g = HGLOBAL(h.0);
            if GlobalSize(g) >= 4 {
                let p = GlobalLock(g) as *const u32;
                if !p.is_null() {
                    cut = p.read_unaligned() & 2 != 0; // DROPEFFECT_MOVE
                    let _ = GlobalUnlock(g);
                }
            }
        }
        let _ = CloseClipboard();
    }
    (files, cut)
}
/// After cut files have been moved there is nothing left to paste.
pub fn clipboard_clear() {
    use windows::Win32::System::DataExchange::{CloseClipboard, EmptyClipboard, OpenClipboard};
    unsafe {
        if OpenClipboard(None).is_ok() {
            let _ = EmptyClipboard();
            let _ = CloseClipboard();
        }
    }
}
/// (Ctrl, Shift) at this moment: while something is dragged, the window gets no key events.
pub fn drag_keys() -> (bool, bool) {
    use windows::Win32::UI::Input::KeyboardAndMouse::GetAsyncKeyState;
    unsafe { (GetAsyncKeyState(0x11) < 0, GetAsyncKeyState(0x10) < 0) }
}

// ───── launching ─────
/// verb: "" is the default action, "openas" is Open with, "properties" is Properties.
pub fn execute(owner: isize, path: &str, verb: &str) -> R<()> {
    let file = HSTRING::from(path);
    let verb_h = HSTRING::from(verb);
    let dir = HSTRING::from(Path::new(path).parent().map(|p| p.to_string_lossy().into_owned()).unwrap_or_default());
    let mut info = SHELLEXECUTEINFOW {
        cbSize: std::mem::size_of::<SHELLEXECUTEINFOW>() as u32,
        fMask: SEE_MASK_INVOKEIDLIST,
        hwnd: hw(owner),
        lpVerb: if verb.is_empty() { PCWSTR::null() } else { PCWSTR(verb_h.as_ptr()) },
        lpFile: PCWSTR(file.as_ptr()),
        lpDirectory: PCWSTR(dir.as_ptr()),
        nShow: SW_SHOWNORMAL.0,
        ..Default::default()
    };
    unsafe { ShellExecuteExW(&mut info).map_err(|x| x.message()) }
}

pub fn run_program(exe: &str, args: &[String], cwd: &str) -> R<()> {
    let mut c = std::process::Command::new(exe);
    c.args(args);
    if !cwd.is_empty() && Path::new(cwd).is_dir() {
        c.current_dir(cwd);
    }
    c.spawn().map(|_| ()).map_err(e)
}

/// A started process that can be waited for.
pub struct Started(isize);
impl Started {
    pub fn wait(self) -> Option<i32> {
        use windows::Win32::Foundation::{CloseHandle, HANDLE};
        use windows::Win32::System::Threading::{GetExitCodeProcess, WaitForSingleObject, INFINITE};
        let h = HANDLE(self.0 as *mut _);
        let mut code = 0u32;
        unsafe {
            WaitForSingleObject(h, INFINITE);
            let got = GetExitCodeProcess(h, &mut code).is_ok();
            let _ = CloseHandle(h);
            got.then_some(code as i32)
        }
    }
}
/// Starts a file in its own folder. None: it was handed to a program that is already running.
pub fn start(owner: isize, path: &str, params: &str, verb: &str, quiet: bool) -> R<Option<Started>> {
    use windows::Win32::UI::Shell::{SEE_MASK_FLAG_NO_UI, SEE_MASK_NOASYNC, SEE_MASK_NOCLOSEPROCESS};
    use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNOACTIVATE;
    let (file, verb_h, args) = (HSTRING::from(path), HSTRING::from(verb), HSTRING::from(params));
    let dir = HSTRING::from(Path::new(path).parent().map(|p| p.to_string_lossy().into_owned()).unwrap_or_default());
    let mut info = SHELLEXECUTEINFOW {
        cbSize: std::mem::size_of::<SHELLEXECUTEINFOW>() as u32,
        fMask: SEE_MASK_NOCLOSEPROCESS | SEE_MASK_NOASYNC | if quiet { SEE_MASK_FLAG_NO_UI } else { 0 },
        hwnd: hw(owner),
        lpVerb: if verb.is_empty() { PCWSTR::null() } else { PCWSTR(verb_h.as_ptr()) },
        lpFile: PCWSTR(file.as_ptr()),
        lpParameters: PCWSTR(args.as_ptr()),
        lpDirectory: PCWSTR(dir.as_ptr()),
        nShow: if quiet { SW_SHOWNOACTIVATE.0 } else { SW_SHOWNORMAL.0 },
        ..Default::default()
    };
    unsafe { ShellExecuteExW(&mut info).map_err(|x| x.message())? };
    Ok((!info.hProcess.is_invalid()).then(|| Started(info.hProcess.0 as isize)))
}
/// Is this program a console one? Windows waits for those, and only they end with a meaningful code.
pub fn is_console(path: &str) -> bool {
    use windows::Win32::UI::Shell::{SHGetFileInfoW, SHGFI_EXETYPE};
    let kind = unsafe { SHGetFileInfoW(&HSTRING::from(path), Default::default(), None, 0, SHGFI_EXETYPE) };
    kind & 0xffff == 0x4550 && kind >> 16 == 0
}
/// The program a word of a command names, looked for as Windows does.
pub fn find_exe(word: &str) -> Option<String> {
    use windows::Win32::Storage::FileSystem::SearchPathW;
    let mut buf = [0u16; 1024];
    let n = unsafe { SearchPathW(None, &HSTRING::from(word), w!(".exe"), Some(&mut buf), None) } as usize;
    let p = String::from_utf16_lossy(buf.get(..n).filter(|p| !p.is_empty())?);
    p.to_lowercase().ends_with(".exe").then_some(p)
}

#[derive(Serialize)]
pub struct Archiver {
    pub name: String,
    pub gui: String,     // the program with progress windows (like 7zG)
    pub manager: String, // the archiver's own window
}

/// NanaZip if installed, otherwise 7-Zip.
pub fn find_archiver() -> Option<Archiver> {
    let s = |p: PathBuf| p.to_string_lossy().into_owned();
    if let Some(local) = std::env::var_os("LOCALAPPDATA") {
        let apps = PathBuf::from(local).join("Microsoft").join("WindowsApps");
        let gui = apps.join("NanaZipG.exe");
        // These are Store app aliases: a plain "exists" check does not work on them.
        if std::fs::symlink_metadata(&gui).is_ok() {
            return Some(Archiver { name: "NanaZip".into(), gui: s(gui), manager: s(apps.join("NanaZip.exe")) });
        }
    }
    for var in ["ProgramFiles", "ProgramFiles(x86)"] {
        if let Some(pf) = std::env::var_os(var) {
            let dir = PathBuf::from(pf).join("7-Zip");
            if dir.join("7zG.exe").is_file() {
                return Some(Archiver { name: "7-Zip".into(), gui: s(dir.join("7zG.exe")), manager: s(dir.join("7zFM.exe")) });
            }
        }
    }
    None
}

// ───── autostart ─────
const RUN_KEY: PCWSTR = w!("Software\\Microsoft\\Windows\\CurrentVersion\\Run");
const RUN_NAME: PCWSTR = w!("SpaceExplore");

pub fn get_autostart() -> bool {
    let mut size = 0u32;
    unsafe { RegGetValueW(HKEY_CURRENT_USER, RUN_KEY, RUN_NAME, RRF_RT_REG_SZ, None, None, Some(&mut size)).is_ok() }
}

pub fn set_autostart(on: bool) -> R<()> {
    unsafe {
        if !on {
            let _ = RegDeleteKeyValueW(HKEY_CURRENT_USER, RUN_KEY, RUN_NAME);
            return Ok(());
        }
        let exe = stable_exe()?;
        let value: Vec<u16> = format!("\"{}\" --hidden", exe.to_string_lossy()).encode_utf16().chain(std::iter::once(0)).collect();
        RegSetKeyValueW(HKEY_CURRENT_USER, RUN_KEY, RUN_NAME, REG_SZ.0, Some(value.as_ptr() as *const core::ffi::c_void), (value.len() * 2) as u32)
            .ok()
            .map_err(|x| x.message())
    }
}

// ───── File Explorer menu for the selected files ─────
thread_local! {
    static MENU2: RefCell<Option<IContextMenu2>> = const { RefCell::new(None) };
    static MENU3: RefCell<Option<IContextMenu3>> = const { RefCell::new(None) };
}

/// While the menu is open the window forwards messages to it; without that Open with and Send to do not expand.
unsafe extern "system" fn menu_proc(h: HWND, msg: u32, wp: WPARAM, lp: LPARAM, _id: usize, _data: usize) -> LRESULT {
    match msg {
        WM_MENUCHAR => {
            if let Some(m) = MENU3.with(|m| m.borrow().clone()) {
                let mut res = LRESULT(0);
                if m.HandleMenuMsg2(msg, wp, lp, Some(&mut res)).is_ok() {
                    return res;
                }
            }
        }
        WM_INITMENUPOPUP | WM_DRAWITEM | WM_MEASUREITEM => {
            if let Some(m) = MENU3.with(|m| m.borrow().clone()) {
                if m.HandleMenuMsg2(msg, wp, lp, None).is_ok() {
                    return LRESULT(if msg == WM_INITMENUPOPUP { 0 } else { 1 });
                }
            } else if let Some(m) = MENU2.with(|m| m.borrow().clone()) {
                if m.HandleMenuMsg(msg, wp, lp).is_ok() {
                    return LRESULT(if msg == WM_INITMENUPOPUP { 0 } else { 1 });
                }
            }
        }
        _ => {}
    }
    DefSubclassProc(h, msg, wp, lp)
}

/// Shows the File Explorer menu at a screen point. All paths must lie in one folder.
pub fn context_menu(owner: isize, paths: &[String], x: i32, y: i32, extended: bool) -> R<()> {
    if paths.is_empty() {
        return Ok(());
    }
    unsafe {
        let mut pidls: Vec<*mut ITEMIDLIST> = Vec::new();
        for p in paths {
            let mut pidl = std::ptr::null_mut();
            if SHParseDisplayName(&HSTRING::from(p.as_str()), None, &mut pidl, 0, None).is_ok() && !pidl.is_null() {
                pidls.push(pidl);
            }
        }
        let result = (|| -> windows::core::Result<()> {
            let Some(first) = pidls.first() else { return Ok(()) };
            let folder: IShellFolder = SHBindToParent(*first, None)?;
            let children: Vec<*const ITEMIDLIST> = pidls.iter().map(|p| ILFindLastID(*p) as *const ITEMIDLIST).collect();
            let cm: IContextMenu = folder.GetUIObjectOf(hw(owner), &children, None)?;
            show_menu(owner, &cm, x, y, extended)
        })();
        for p in pidls {
            ILFree(Some(p as *const ITEMIDLIST));
        }
        result.map_err(|x| x.message())
    }
}
/// The Windows menu of a folder's empty area: New, Paste and what other programs add there.
pub fn folder_menu(owner: isize, path: &str, x: i32, y: i32) -> R<()> {
    unsafe {
        let mut pidl = std::ptr::null_mut();
        SHParseDisplayName(&HSTRING::from(path), None, &mut pidl, 0, None).map_err(|x| x.message())?;
        let result = (|| -> windows::core::Result<()> {
            let folder: IShellFolder = SHBindToObject(None, pidl, None)?;
            let cm: IContextMenu = folder.CreateViewObject(hw(owner))?;
            show_menu(owner, &cm, x, y, false)
        })();
        ILFree(Some(pidl as *const ITEMIDLIST));
        result.map_err(|x| x.message())
    }
}
unsafe fn show_menu(owner: isize, cm: &IContextMenu, x: i32, y: i32, extended: bool) -> windows::core::Result<()> {
    let menu = CreatePopupMenu()?;
    let flags = CMF_NORMAL | CMF_EXPLORE | if extended { CMF_EXTENDEDVERBS } else { 0 };
    cm.QueryContextMenu(menu, 0, 1, 0x7FFF, flags).ok()?;
    // Windows' own "Pin to Start" only works inside File Explorer's process: from here it silently does nothing.
    {
        use windows::Win32::UI::WindowsAndMessaging::{DeleteMenu, GetMenuItemCount, GetMenuItemID, MF_BYPOSITION};
        let mut i = GetMenuItemCount(Some(menu)) - 1;
        while i >= 0 {
            let id = GetMenuItemID(menu, i);
            if (1..=0x7FFF).contains(&id) {
                let mut verb = [0u16; 64];
                let named = cm.GetCommandString((id - 1) as usize, 4 /* GCS_VERBW */, None, windows::core::PSTR(verb.as_mut_ptr() as *mut u8), verb.len() as u32).is_ok();
                let len = verb.iter().position(|&c| c == 0).unwrap_or(0);
                if named && String::from_utf16_lossy(&verb[..len]).eq_ignore_ascii_case("pintostartscreen") {
                    let _ = DeleteMenu(menu, i as u32, MF_BYPOSITION);
                }
            }
            i -= 1;
        }
    }
    MENU2.with(|m| *m.borrow_mut() = cm.cast().ok());
    MENU3.with(|m| *m.borrow_mut() = cm.cast().ok());
    let _ = SetWindowSubclass(hw(owner), Some(menu_proc), 0x6C43, 0);
    let _ = SetForegroundWindow(hw(owner));
    let cmd = TrackPopupMenuEx(menu, (TPM_RETURNCMD | TPM_RIGHTBUTTON).0, x, y, hw(owner), None).0;
    let _ = RemoveWindowSubclass(hw(owner), Some(menu_proc), 0x6C43);
    MENU2.with(|m| *m.borrow_mut() = None);
    MENU3.with(|m| *m.borrow_mut() = None);
    if cmd > 0 {
        let info = CMINVOKECOMMANDINFO {
            cbSize: std::mem::size_of::<CMINVOKECOMMANDINFO>() as u32,
            hwnd: hw(owner),
            lpVerb: PCSTR((cmd - 1) as usize as *const u8),
            nShow: SW_SHOWNORMAL.0,
            ..Default::default()
        };
        let _ = cm.InvokeCommand(&info);
    }
    let _ = DestroyMenu(menu);
    Ok(())
}

// ───── window backing ─────
/// Paints the window backing black, including the area under the web content. To Windows glass black means
/// "transparent"; anything else (such as a white fill left from the window's previous size) covers the glass.
pub fn clear_backing(owner: isize) {
    if owner == 0 {
        return;
    }
    unsafe {
        let hwnd = hw(owner);
        // DCX_CACHE without DCX_CLIPCHILDREN: we paint under the child window with the content too.
        let dc = GetDCEx(Some(hwnd), None, DCX_CACHE);
        if dc.is_invalid() {
            return;
        }
        let mut rc = RECT::default();
        if GetClientRect(hwnd, &mut rc).is_ok() {
            FillRect(dc, &rc, HBRUSH(GetStockObject(BLACK_BRUSH).0));
        }
        ReleaseDC(Some(hwnd), dc);
    }
}

// ───── glass ─────
#[repr(C)]
struct AccentPolicy {
    state: u32,
    flags: u32,
    color: u32, // AABBGGRR
    animation: u32,
}
#[repr(C)]
struct CompositionData {
    attribute: u32,
    data: *mut core::ffi::c_void,
    size: usize,
}

/// Blur of what is behind the window with our own tint — without the milky veil of system acrylic
/// and without dimming when the window is inactive. state: 0 off, 3 blur, 4 glass (acrylic).
pub fn set_accent(owner: isize, state: u32, rgba: (u8, u8, u8, u8)) -> bool {
    if owner == 0 {
        return false;
    }
    unsafe {
        let Ok(user32) = GetModuleHandleW(w!("user32.dll")) else { return false };
        let Some(f) = GetProcAddress(user32, s!("SetWindowCompositionAttribute")) else { return false };
        let f: unsafe extern "system" fn(HWND, *mut CompositionData) -> i32 = std::mem::transmute(f);
        let (r, g, b, a) = rgba;
        let mut policy = AccentPolicy { state, flags: 2, color: (a as u32) << 24 | (b as u32) << 16 | (g as u32) << 8 | r as u32, animation: 0 };
        let mut data = CompositionData { attribute: 19, data: &mut policy as *mut _ as *mut core::ffi::c_void, size: std::mem::size_of::<AccentPolicy>() };
        f(hw(owner), &mut data) != 0
    }
}

// ───── one running copy ─────
// A second launch hands its command line to the copy already running and exits. The two talk through
// a named pipe, so there is no hidden helper window for other programs to trip over.
const PIPE: &str = r"\\.\pipe\SpaceExplore.open";

/// True when this is the only running copy. Otherwise the command line goes to the running one and this returns false.
pub fn claim_single(args: &[String]) -> bool {
    use std::io::Write;
    use windows::Win32::Foundation::{GetLastError, ERROR_ALREADY_EXISTS};
    use windows::Win32::System::Threading::CreateMutexW;
    use windows::Win32::UI::WindowsAndMessaging::{AllowSetForegroundWindow, ASFW_ANY};
    unsafe {
        // The handle is kept until the process ends: that is what marks this copy as the running one.
        let mutex = CreateMutexW(None, true, w!("Local\\SpaceExplore.single"));
        if mutex.is_err() || GetLastError() != ERROR_ALREADY_EXISTS {
            return true;
        }
        let _ = AllowSetForegroundWindow(ASFW_ANY); // the running copy may bring its window to the front
    }
    for _ in 0..30 {
        if let Ok(mut pipe) = std::fs::OpenOptions::new().write(true).open(PIPE) {
            let _ = pipe.write_all(args.join("\n").as_bytes());
            return false;
        }
        std::thread::sleep(std::time::Duration::from_millis(100));
    }
    false
}

/// Listens for the command lines of later launches. `on_args` gets them as the launch had them, program name first.
pub fn serve_single(on_args: impl Fn(Vec<String>) + Send + 'static) {
    use windows::Win32::Foundation::{CloseHandle, GetLastError, ERROR_PIPE_CONNECTED};
    use windows::Win32::Storage::FileSystem::{ReadFile, PIPE_ACCESS_INBOUND};
    use windows::Win32::System::Pipes::{ConnectNamedPipe, CreateNamedPipeW, DisconnectNamedPipe, PIPE_READMODE_BYTE, PIPE_REJECT_REMOTE_CLIENTS, PIPE_TYPE_BYTE, PIPE_UNLIMITED_INSTANCES, PIPE_WAIT};
    std::thread::spawn(move || unsafe {
        loop {
            let pipe = CreateNamedPipeW(&HSTRING::from(PIPE), PIPE_ACCESS_INBOUND, PIPE_TYPE_BYTE | PIPE_READMODE_BYTE | PIPE_WAIT | PIPE_REJECT_REMOTE_CLIENTS, PIPE_UNLIMITED_INSTANCES, 0, 65536, 0, None);
            if pipe.is_invalid() {
                std::thread::sleep(std::time::Duration::from_secs(1));
                continue;
            }
            if ConnectNamedPipe(pipe, None).is_ok() || GetLastError() == ERROR_PIPE_CONNECTED {
                let mut data = Vec::new();
                let mut buf = [0u8; 4096];
                loop {
                    let mut got = 0u32;
                    if ReadFile(pipe, Some(&mut buf), Some(&mut got), None).is_err() || got == 0 || data.len() > 1 << 20 {
                        break;
                    }
                    data.extend_from_slice(&buf[..got as usize]);
                }
                on_args(String::from_utf8_lossy(&data).split('\n').map(str::to_string).collect());
            }
            let _ = DisconnectNamedPipe(pipe);
            let _ = CloseHandle(pipe);
        }
    });
}

// ───── what File Explorer does with files: clipboard, shortcut, rotate; dragging out ─────
/// Runs a File Explorer command on the items by its name: "copy", "cut", "paste" (on a folder), "link",
/// "rotate90", "rotate270". The same code path as the Windows menu, so the clipboard is shared with every other program.
pub fn invoke_verb(owner: isize, paths: &[String], verb: &str) -> R<()> {
    if paths.is_empty() {
        return Ok(());
    }
    unsafe {
        let mut pidls: Vec<*mut ITEMIDLIST> = Vec::new();
        for p in paths {
            let mut pidl = std::ptr::null_mut();
            if SHParseDisplayName(&HSTRING::from(p.as_str()), None, &mut pidl, 0, None).is_ok() && !pidl.is_null() {
                pidls.push(pidl);
            }
        }
        let result = (|| -> windows::core::Result<()> {
            let Some(first) = pidls.first() else { return Ok(()) };
            let folder: IShellFolder = SHBindToParent(*first, None)?;
            let children: Vec<*const ITEMIDLIST> = pidls.iter().map(|p| ILFindLastID(*p) as *const ITEMIDLIST).collect();
            let cm: IContextMenu = folder.GetUIObjectOf(hw(owner), &children, None)?;
            let menu = CreatePopupMenu()?;
            cm.QueryContextMenu(menu, 0, 1, 0x7FFF, CMF_NORMAL).ok()?;
            let name = std::ffi::CString::new(verb).unwrap_or_default();
            let info = CMINVOKECOMMANDINFO {
                cbSize: std::mem::size_of::<CMINVOKECOMMANDINFO>() as u32,
                hwnd: hw(owner),
                lpVerb: PCSTR(name.as_ptr() as *const u8),
                nShow: SW_SHOWNORMAL.0,
                ..Default::default()
            };
            let done = cm.InvokeCommand(&info);
            let _ = DestroyMenu(menu);
            done
        })();
        for p in pidls {
            ILFree(Some(p as *const ITEMIDLIST));
        }
        result.map_err(|x| x.message())
    }
}

/// Starts dragging the files out of the window, as File Explorer does: they can be dropped into any program.
/// Runs until the mouse button is released. Must be called on the window's thread while the button is held.
pub fn drag_out(owner: isize, paths: &[String]) -> R<()> {
    use windows::Win32::System::Com::IDataObject;
    use windows::Win32::System::Ole::{DROPEFFECT_COPY, DROPEFFECT_LINK, DROPEFFECT_MOVE};
    if paths.is_empty() {
        return Ok(());
    }
    unsafe {
        let mut pidls: Vec<*mut ITEMIDLIST> = Vec::new();
        for p in paths {
            let mut pidl = std::ptr::null_mut();
            if SHParseDisplayName(&HSTRING::from(p.as_str()), None, &mut pidl, 0, None).is_ok() && !pidl.is_null() {
                pidls.push(pidl);
            }
        }
        let result = (|| -> windows::core::Result<()> {
            if pidls.is_empty() {
                return Ok(());
            }
            let list: Vec<*const ITEMIDLIST> = pidls.iter().map(|p| *p as *const ITEMIDLIST).collect();
            let items: IShellItemArray = SHCreateShellItemArrayFromIDLists(&list)?;
            let data: IDataObject = items.BindToHandler(None, &BHID_DataObject)?;
            SHDoDragDrop(Some(hw(owner)), &data, None, DROPEFFECT_COPY | DROPEFFECT_MOVE | DROPEFFECT_LINK).map(|_| ())
        })();
        for p in pidls {
            ILFree(Some(p as *const ITEMIDLIST));
        }
        result.map_err(|x| x.message())
    }
}

// ───── replacing an older copy ─────
const EXE: &str = "SpaceExplore.exe";
/// Process names of this app: the current one and the one it had before it was renamed.
const FAMILY: [&str; 2] = ["spaceexplore", "glasscommander"];

/// If a newer build is started under another file name (for example SpaceExplore_0.3.0.exe),
/// it closes earlier copies of the app and writes itself in place of SpaceExplore.exe.
/// Copies still running under the old name are closed in any case.
pub fn replace_older() {
    use windows::Win32::Foundation::CloseHandle;
    use windows::Win32::System::Diagnostics::ToolHelp::{CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS};
    use windows::Win32::System::Threading::{OpenProcess, TerminateProcess, PROCESS_TERMINATE};
    let Ok(me) = std::env::current_exe() else { return };
    let Some(dir) = me.parent() else { return };
    let my_name = me.file_name().map(|n| n.to_string_lossy().to_lowercase()).unwrap_or_default();
    let main = dir.join(EXE);
    let time = |p: &Path| std::fs::metadata(p).and_then(|m| m.modified()).ok();
    let versioned = my_name != EXE.to_lowercase() && my_name.starts_with(FAMILY[0]);
    let newer = versioned && !matches!((time(&me), time(&main)), (Some(mine), Some(theirs)) if mine <= theirs);
    let mut killed = false;
    unsafe {
        if let Ok(snap) = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) {
            let mut pe = PROCESSENTRY32W { dwSize: std::mem::size_of::<PROCESSENTRY32W>() as u32, ..Default::default() };
            let mut ok = Process32FirstW(snap, &mut pe).is_ok();
            while ok {
                let len = pe.szExeFile.iter().position(|&c| c == 0).unwrap_or(0);
                let name = String::from_utf16_lossy(&pe.szExeFile[..len]).to_lowercase();
                let ours = name.starts_with(FAMILY[1]) || (newer && name.starts_with(FAMILY[0]));
                if ours && name.ends_with(".exe") && pe.th32ProcessID != std::process::id() {
                    if let Ok(h) = OpenProcess(PROCESS_TERMINATE, false, pe.th32ProcessID) {
                        killed |= TerminateProcess(h, 0).is_ok();
                        let _ = CloseHandle(h);
                    }
                }
                ok = Process32NextW(snap, &mut pe).is_ok();
            }
            let _ = CloseHandle(snap);
        }
    }
    if killed {
        std::thread::sleep(std::time::Duration::from_millis(500));
    }
    if newer {
        let _ = std::fs::copy(&me, &main);
    }
}

/// The app used to be called GlassCommander. What the user had turned on under that name
/// (start with Windows, opening folders, Win+E) is moved to the new name; the old entries are removed.
pub fn migrate_old_name() {
    const OLD_VERB: &str = "glasscommander";
    unsafe {
        let old = w!("GlassCommander");
        let mut size = 0u32;
        if RegGetValueW(HKEY_CURRENT_USER, RUN_KEY, old, RRF_RT_REG_SZ, None, None, Some(&mut size)).is_ok() {
            let _ = RegDeleteKeyValueW(HKEY_CURRENT_USER, RUN_KEY, old);
            let _ = set_autostart(true);
        }
        let mut had = false;
        for key in DIR_KEYS {
            let verb = format!("{key}\\{OLD_VERB}");
            let default_old = reg_get(key).as_deref() == Some(OLD_VERB);
            if default_old || reg_get(&format!("{verb}\\command")).is_some() {
                had |= default_old;
                let _ = RegDeleteTreeW(HKEY_CURRENT_USER, &HSTRING::from(verb.as_str()));
                if default_old {
                    let _ = RegDeleteKeyValueW(HKEY_CURRENT_USER, &HSTRING::from(key), PCWSTR::null());
                }
            }
        }
        if had {
            let _ = set_default_fm(true);
        }
    }
    if reg_get(&format!("{NEW_WINDOW}\\shell\\opennewwindow\\command")).is_some_and(|c| c.to_lowercase().contains(OLD_VERB)) {
        let _ = set_win_e(true);
    }
}

/// Empties the Recycle Bin on every drive. The app has asked for confirmation beforehand.
pub fn empty_bin(owner: isize) {
    unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let _ = SHEmptyRecycleBinW(Some(hw(owner)), PCWSTR::null(), SHERB_NOCONFIRMATION | SHERB_NOPROGRESSUI | SHERB_NOSOUND);
        CoUninitialize();
    }
}

/// The Properties window of Windows; for several items one window with their total size and shared attributes.
pub fn properties(owner: isize, paths: &[String]) -> R<()> {
    if let [one] = paths {
        return execute(owner, one, "properties");
    }
    unsafe {
        let mut pidls: Vec<*mut ITEMIDLIST> = Vec::new();
        for p in paths {
            let mut pidl = std::ptr::null_mut();
            if SHParseDisplayName(&HSTRING::from(p.as_str()), None, &mut pidl, 0, None).is_ok() && !pidl.is_null() {
                pidls.push(pidl);
            }
        }
        let list: Vec<*const ITEMIDLIST> = pidls.iter().map(|p| *p as *const ITEMIDLIST).collect();
        let result = (|| -> windows::core::Result<()> {
            let items: IShellItemArray = SHCreateShellItemArrayFromIDLists(&list)?;
            let data: windows::Win32::System::Com::IDataObject = items.BindToHandler(None, &BHID_DataObject)?;
            SHMultiFileProperties(&data, 0)
        })();
        for p in pidls {
            ILFree(Some(p as *const ITEMIDLIST));
        }
        result.map_err(|x| x.message())
    }
}

/// What a text typed as an address means besides a plain path: %variables% and names such as shell:startup.
/// Gives the folder on disk, or None for places that are not folders on disk.
pub fn place(text: &str) -> Option<String> {
    let mut text = text.trim().to_string();
    let mut from = 0;
    while let Some(a) = text[from..].find('%').map(|i| i + from) {
        let Some(b) = text[a + 1..].find('%').map(|i| i + a + 1) else { break };
        match std::env::var(&text[a + 1..b]) {
            Ok(v) if b > a + 1 => {
                text.replace_range(a..=b, &v);
                from = a + v.len();
            }
            _ => from = b,
        }
    }
    if !text.to_lowercase().starts_with("shell:") && !text.starts_with("::") {
        return Some(text);
    }
    unsafe {
        let mut pidl = std::ptr::null_mut();
        SHParseDisplayName(&HSTRING::from(text.as_str()), None, &mut pidl, 0, None).ok()?;
        let mut buf = [0u16; 260];
        let ok = SHGetPathFromIDListW(pidl, &mut buf).as_bool();
        ILFree(Some(pidl as *const ITEMIDLIST));
        let path = String::from_utf16_lossy(&buf[..buf.iter().position(|c| *c == 0).unwrap_or(0)]);
        (ok && !path.is_empty()).then_some(path)
    }
}

// ───── default file manager ─────
// Everything is written to HKEY_CURRENT_USER only and fully removed when turned off.
const VERB: &str = "spaceexplore";
const DIR_KEYS: [&str; 2] = ["Software\\Classes\\Directory\\shell", "Software\\Classes\\Drive\\shell"];
/// Windows reads this key when it opens a new File Explorer window, Win+E included.
const NEW_WINDOW: &str = "Software\\Classes\\CLSID\\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}";

fn reg_set(key: &str, name: Option<&str>, value: &str) -> R<()> {
    let data: Vec<u16> = value.encode_utf16().chain(std::iter::once(0)).collect();
    let name_h = HSTRING::from(name.unwrap_or(""));
    let name_p = if name.is_some() { PCWSTR(name_h.as_ptr()) } else { PCWSTR::null() };
    unsafe {
        RegSetKeyValueW(HKEY_CURRENT_USER, &HSTRING::from(key), name_p, REG_SZ.0, Some(data.as_ptr() as *const core::ffi::c_void), (data.len() * 2) as u32)
            .ok()
            .map_err(|x| x.message())
    }
}
fn reg_get(key: &str) -> Option<String> {
    let mut buf = [0u16; 1024];
    let mut size = (buf.len() * 2) as u32;
    unsafe {
        RegGetValueW(HKEY_CURRENT_USER, &HSTRING::from(key), PCWSTR::null(), RRF_RT_REG_SZ, None, Some(buf.as_mut_ptr() as *mut core::ffi::c_void), Some(&mut size)).ok().ok()?;
    }
    let len = buf.iter().position(|&c| c == 0).unwrap_or(0);
    Some(String::from_utf16_lossy(&buf[..len]))
}
/// The app's stable path: SpaceExplore.exe next to us, even when a build with a version in its name is running.
fn stable_exe() -> R<PathBuf> {
    let me = std::env::current_exe().map_err(e)?;
    let main = me.with_file_name(EXE);
    Ok(if main.is_file() { main } else { me })
}
fn exe_quoted() -> R<String> {
    Ok(format!("\"{}\"", stable_exe()?.to_string_lossy()))
}

/// Folders and drives open in this app instead of File Explorer.
pub fn set_default_fm(on: bool) -> R<()> {
    for key in DIR_KEYS {
        let verb = format!("{key}\\{VERB}");
        if on {
            reg_set(&format!("{verb}\\command"), None, &format!("{} \"%1\"", exe_quoted()?))?;
            reg_set(key, None, VERB)?;
        } else {
            unsafe {
                let _ = RegDeleteTreeW(HKEY_CURRENT_USER, &HSTRING::from(verb.as_str()));
                if reg_get(key).as_deref() == Some(VERB) {
                    let _ = RegDeleteKeyValueW(HKEY_CURRENT_USER, &HSTRING::from(key), PCWSTR::null());
                }
            }
        }
    }
    Ok(())
}

/// Win+E and "new File Explorer window" start this app.
pub fn set_win_e(on: bool) -> R<()> {
    if on {
        let cmd = format!("{NEW_WINDOW}\\shell\\opennewwindow\\command");
        reg_set(&cmd, None, &exe_quoted()?)?;
        reg_set(&cmd, Some("DelegateExecute"), "")
    } else {
        unsafe {
            let _ = RegDeleteTreeW(HKEY_CURRENT_USER, &HSTRING::from(NEW_WINDOW));
            let _ = windows::Win32::System::Registry::RegDeleteKeyW(HKEY_CURRENT_USER, &HSTRING::from(NEW_WINDOW));
        }
        Ok(())
    }
}

pub fn fm_status() -> (bool, bool) {
    (reg_get(DIR_KEYS[0]).as_deref() == Some(VERB), reg_get(&format!("{NEW_WINDOW}\\shell\\opennewwindow\\command")).is_some())
}

// ───── Win+E while the app is running ─────
// The registry entry alone is not always enough: another program may take the key first.
// While the app runs (also in the tray), it watches for Win+E itself and opens its window.
static HOOK_THREAD: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(0);
static WIN: std::sync::Mutex<crate::core::WinChord> = std::sync::Mutex::new(crate::core::WinChord::new());
static STARTED: std::sync::OnceLock<std::time::Instant> = std::sync::OnceLock::new();
static E_SWALLOWED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
static ON_WIN_E: std::sync::OnceLock<Box<dyn Fn() + Send + Sync>> = std::sync::OnceLock::new();

unsafe extern "system" fn key_hook(code: i32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
    use std::sync::atomic::Ordering::Relaxed;
    use windows::Win32::UI::Input::KeyboardAndMouse::{keybd_event, GetAsyncKeyState, KEYEVENTF_KEYUP, KEYBD_EVENT_FLAGS};
    use windows::Win32::UI::WindowsAndMessaging::{CallNextHookEx, KBDLLHOOKSTRUCT, WM_KEYDOWN, WM_KEYUP, WM_SYSKEYDOWN, WM_SYSKEYUP};
    if code >= 0 {
        let key = &*(lparam.0 as *const KBDLLHOOKSTRUCT);
        let msg = wparam.0 as u32;
        let down = msg == WM_KEYDOWN || msg == WM_SYSKEYDOWN;
        let up = msg == WM_KEYUP || msg == WM_SYSKEYUP;
        let held = |vk: i32| GetAsyncKeyState(vk) < 0;
        let now = STARTED.get_or_init(std::time::Instant::now).elapsed().as_millis() as u64;
        let is_win = matches!(key.vkCode, 0x5B | 0x5C); // left and right Win
        // The lock is released before anything below, which can bring this hook up again.
        let with_win = WIN.lock().map(|mut w| w.key(is_win, down, now, held(0x5B) || held(0x5C))).unwrap_or(false);
        match key.vkCode {
            0x45 => {
                if down && with_win && !held(0x11) && !held(0x12) && !held(0x10) {
                    if !E_SWALLOWED.swap(true, Relaxed) {
                        // An empty key press, so that releasing Win does not open the Start menu.
                        keybd_event(0xFF, 0, KEYBD_EVENT_FLAGS(0), 0);
                        keybd_event(0xFF, 0, KEYEVENTF_KEYUP, 0);
                        if let Some(f) = ON_WIN_E.get() {
                            f();
                        }
                    }
                    return LRESULT(1);
                }
                if up && E_SWALLOWED.swap(false, Relaxed) {
                    return LRESULT(1);
                }
            }
            _ => {}
        }
    }
    CallNextHookEx(None, code, wparam, lparam)
}

/// Starts or stops watching for Win+E. `open` is called on each press; it must return at once.
pub fn watch_win_e(on: bool, open: impl Fn() + Send + Sync + 'static) {
    use std::sync::atomic::Ordering::SeqCst;
    use windows::Win32::System::Threading::GetCurrentThreadId;
    use windows::Win32::UI::WindowsAndMessaging::{GetMessageW, PostThreadMessageW, SetWindowsHookExW, UnhookWindowsHookEx, MSG, WH_KEYBOARD_LL, WM_QUIT};
    let _ = ON_WIN_E.set(Box::new(open));
    let running = HOOK_THREAD.load(SeqCst);
    if !on {
        if running != 0 {
            unsafe {
                let _ = PostThreadMessageW(running, WM_QUIT, WPARAM(0), LPARAM(0));
            }
        }
        return;
    }
    if running != 0 {
        return;
    }
    std::thread::spawn(|| unsafe {
        let module = GetModuleHandleW(None).ok();
        let Ok(hook) = SetWindowsHookExW(WH_KEYBOARD_LL, Some(key_hook), module.map(|m| m.into()), 0) else { return };
        HOOK_THREAD.store(GetCurrentThreadId(), SeqCst);
        let mut msg = MSG::default();
        while GetMessageW(&mut msg, None, 0, 0).as_bool() {}
        let _ = UnhookWindowsHookEx(hook);
        HOOK_THREAD.store(0, SeqCst);
    });
}

// ───── self-test of "default file manager" ─────
#[derive(Serialize)]
pub struct Check {
    pub id: String,
    pub ok: bool,
    pub detail: String,
}

struct Probe {
    marker: String,
    bare: bool, // the launch being waited for carries no path
    hit: bool,
}
static PROBE: std::sync::Mutex<Option<Probe>> = std::sync::Mutex::new(None);

/// Called for every launch that reaches the running app. True means the launch belonged to the self-test
/// and must not open anything.
pub fn probe_hit(argv: &[String]) -> bool {
    let mut guard = PROBE.lock().unwrap();
    let Some(p) = guard.as_mut() else { return false };
    let args: Vec<String> = argv.iter().skip(1).filter(|a| !a.starts_with("--")).map(|a| a.to_lowercase()).collect();
    let mine = if p.bare { args.is_empty() } else { args.iter().any(|a| a.contains(&p.marker)) };
    if mine {
        p.hit = true;
    }
    mine
}

fn probe(marker: &str, bare: bool, trigger: impl FnOnce() -> R<()>) -> (bool, String) {
    *PROBE.lock().unwrap() = Some(Probe { marker: marker.to_lowercase(), bare, hit: false });
    let started = trigger();
    let mut hit = false;
    for _ in 0..50 {
        std::thread::sleep(std::time::Duration::from_millis(100));
        if PROBE.lock().unwrap().as_ref().is_some_and(|p| p.hit) {
            hit = true;
            break;
        }
    }
    *PROBE.lock().unwrap() = None;
    (hit, started.err().unwrap_or_default())
}

fn reg_read(root: windows::Win32::System::Registry::HKEY, key: &str, name: Option<&str>) -> Option<String> {
    let mut buf = [0u16; 1024];
    let mut size = (buf.len() * 2) as u32;
    let name_h = HSTRING::from(name.unwrap_or(""));
    let name_p = if name.is_some() { PCWSTR(name_h.as_ptr()) } else { PCWSTR::null() };
    unsafe {
        RegGetValueW(root, &HSTRING::from(key), name_p, RRF_RT_REG_SZ, None, Some(buf.as_mut_ptr() as *mut core::ffi::c_void), Some(&mut size)).ok().ok()?;
    }
    let len = buf.iter().position(|&c| c == 0).unwrap_or(0);
    Some(String::from_utf16_lossy(&buf[..len]))
}

/// Checks what is written in the registry, as Windows itself sees it, and then really asks Windows
/// to open a folder in the ways other programs do, watching whether the request arrives here.
/// A request that does not arrive opens a File Explorer window instead.
pub fn self_test(owner: isize) -> Vec<Check> {
    use std::os::windows::process::CommandExt;
    use windows::Win32::System::Registry::HKEY_CLASSES_ROOT;
    let mut out = Vec::new();
    let exe = stable_exe().map(|p| p.to_string_lossy().to_lowercase()).unwrap_or_default();
    let points_here = |cmd: &Option<String>| cmd.as_ref().is_some_and(|c| c.to_lowercase().contains(&exe));

    // What Windows resolves (HKEY_CLASSES_ROOT is the merged view of the user's and the machine's settings).
    for (id, class) in [("reg_dir", "Directory"), ("reg_drive", "Drive")] {
        let verb = reg_read(HKEY_CLASSES_ROOT, &format!("{class}\\shell"), None);
        let cmd = verb.as_ref().and_then(|v| reg_read(HKEY_CLASSES_ROOT, &format!("{class}\\shell\\{v}\\command"), None));
        out.push(Check { id: id.into(), ok: verb.as_deref() == Some(VERB) && points_here(&cmd), detail: format!("{} → {}", verb.unwrap_or_else(|| "—".into()), cmd.unwrap_or_else(|| "—".into())) });
    }
    let new_window = "CLSID\\{52205fd8-5dfb-447d-801a-d0b52f2e83e1}\\shell\\opennewwindow\\command";
    let cmd = reg_read(HKEY_CLASSES_ROOT, new_window, None);
    let delegate = reg_read(HKEY_CLASSES_ROOT, new_window, Some("DelegateExecute"));
    out.push(Check {
        id: "reg_wine".into(),
        ok: points_here(&cmd) && delegate.as_deref() == Some(""),
        detail: format!("{} · DelegateExecute={}", cmd.unwrap_or_else(|| "—".into()), delegate.map(|d| format!("\"{d}\"")).unwrap_or_else(|| "—".into())),
    });

    // Live requests.
    let marker = format!("space-explore-probe-{}", std::process::id());
    let dir = std::env::temp_dir().join(&marker);
    let file = dir.join("probe.txt");
    let _ = std::fs::create_dir_all(&dir);
    let _ = std::fs::write(&file, b"Space.explore self-test");
    let dir_s = dir.to_string_lossy().into_owned();
    let file_s = file.to_string_lossy().into_owned();
    let mut live = |id: &str, bare: bool, trigger: &dyn Fn() -> R<()>| {
        let (ok, err) = probe(&marker, bare, trigger);
        out.push(Check { id: id.into(), ok, detail: err });
    };
    live("open_folder", false, &|| execute(owner, &dir_s, ""));
    live("explorer_path", false, &|| std::process::Command::new("explorer.exe").arg(&dir_s).spawn().map(|_| ()).map_err(e));
    live("reveal", false, &|| unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let pidl = ILCreateFromPathW(&HSTRING::from(file_s.as_str()));
        if pidl.is_null() {
            return Err("ILCreateFromPath".into());
        }
        let r = SHOpenFolderAndSelectItems(pidl, None, 0).map_err(|x| x.message());
        ILFree(Some(pidl));
        r
    });
    live("explorer_select", false, &|| std::process::Command::new("explorer.exe").raw_arg(format!("/select,\"{file_s}\"")).spawn().map(|_| ()).map_err(e));
    live("new_window", true, &|| execute(owner, "shell:::{52205fd8-5dfb-447d-801a-d0b52f2e83e1}", "opennewwindow"));
    let _ = std::fs::remove_dir_all(&dir);
    out
}

// ───── file icons as Windows assigns them ─────
/// The icon of a file as raw pixels (width, height, RGBA). `by_type` asks by the name alone
/// (no disk access: right for ordinary documents); otherwise the file itself is asked (programs, shortcuts).
pub fn icon_pixels(path: &str, by_type: bool) -> Option<(u32, u32, Vec<u8>)> {
    use windows::Win32::Graphics::Gdi::{DeleteObject, GetDC, GetDIBits, GetObjectW, BITMAP, BITMAPINFO, BITMAPINFOHEADER, DIB_RGB_COLORS, HBITMAP};
    use windows::Win32::UI::WindowsAndMessaging::{DestroyIcon, GetIconInfo, ICONINFO};
    unsafe {
        let mut info = SHFILEINFOW::default();
        let mut flags = SHGFI_ICON | SHGFI_LARGEICON;
        if by_type {
            flags |= SHGFI_USEFILEATTRIBUTES;
        }
        let got = SHGetFileInfoW(&HSTRING::from(path), FILE_ATTRIBUTE_NORMAL, Some(&mut info), std::mem::size_of::<SHFILEINFOW>() as u32, flags);
        if got == 0 || info.hIcon.is_invalid() {
            return None;
        }
        let mut parts = ICONINFO::default();
        if GetIconInfo(info.hIcon, &mut parts).is_err() {
            let _ = DestroyIcon(info.hIcon);
            return None;
        }
        let dc = GetDC(None);
        let read = |bitmap: HBITMAP| -> Option<(i32, i32, Vec<u8>)> {
            if bitmap.is_invalid() {
                return None;
            }
            let mut bm = BITMAP::default();
            if GetObjectW(bitmap.into(), std::mem::size_of::<BITMAP>() as i32, Some(&mut bm as *mut _ as *mut core::ffi::c_void)) == 0 {
                return None;
            }
            let (w, h) = (bm.bmWidth, bm.bmHeight);
            if w <= 0 || h <= 0 || w > 256 || h > 512 {
                return None;
            }
            let mut head = BITMAPINFO { bmiHeader: BITMAPINFOHEADER { biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32, biWidth: w, biHeight: -h, biPlanes: 1, biBitCount: 32, ..Default::default() }, ..Default::default() };
            let mut buf = vec![0u8; (w * h * 4) as usize];
            if GetDIBits(dc, bitmap, 0, h as u32, Some(buf.as_mut_ptr() as *mut core::ffi::c_void), &mut head, DIB_RGB_COLORS) == 0 {
                return None;
            }
            Some((w, h, buf))
        };
        let color = read(parts.hbmColor);
        let mask = read(parts.hbmMask);
        ReleaseDC(None, dc);
        if !parts.hbmColor.is_invalid() {
            let _ = DeleteObject(parts.hbmColor.into());
        }
        if !parts.hbmMask.is_invalid() {
            let _ = DeleteObject(parts.hbmMask.into());
        }
        let _ = DestroyIcon(info.hIcon);
        let (w, h, mut px) = color?;
        // Old icons carry no transparency of their own: it comes from the mask.
        if px.chunks_exact(4).all(|p| p[3] == 0) {
            match mask {
                Some((mw, mh, m)) if mw == w && mh >= h => {
                    for (p, k) in px.chunks_exact_mut(4).zip(m.chunks_exact(4)) {
                        p[3] = if k[0] == 0 { 255 } else { 0 };
                    }
                }
                _ => px.chunks_exact_mut(4).for_each(|p| p[3] = 255),
            }
        }
        for p in px.chunks_exact_mut(4) {
            p.swap(0, 2); // BGRA → RGBA
        }
        Some((w as u32, h as u32, px))
    }
}

/// Picture of a file for the icon views, as PNG: its thumbnail when Windows has one, otherwise its icon.
/// `mode`: 0 = either, 1 = a real thumbnail only, 2 = the icon only (for files kept online: a thumbnail would download them).
pub fn thumb_png(path: &str, size: i32, mode: u8) -> Option<Vec<u8>> {
    use windows::Win32::Foundation::SIZE;
    use windows::Win32::Graphics::Gdi::{DeleteObject, GetDC, GetDIBits, GetObjectW, BITMAP, BITMAPINFO, BITMAPINFOHEADER, DIB_RGB_COLORS};
    let size = size.clamp(16, 512);
    let (w, h, mut px) = unsafe {
        let item: IShellItemImageFactory = SHCreateItemFromParsingName(&HSTRING::from(path), None).ok()?;
        let flags = match mode {
            1 => SIIGBF_THUMBNAILONLY,
            2 => SIIGBF_ICONONLY,
            _ => SIIGBF_RESIZETOFIT,
        };
        let bitmap = item.GetImage(SIZE { cx: size, cy: size }, flags).ok()?;
        let mut bm = BITMAP::default();
        let known = GetObjectW(bitmap.into(), std::mem::size_of::<BITMAP>() as i32, Some(&mut bm as *mut _ as *mut core::ffi::c_void)) != 0;
        let (w, h) = (bm.bmWidth, bm.bmHeight.abs());
        let mut buf = Vec::new();
        if known && w > 0 && h > 0 && w <= 1024 && h <= 1024 {
            let mut head = BITMAPINFO { bmiHeader: BITMAPINFOHEADER { biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32, biWidth: w, biHeight: -h, biPlanes: 1, biBitCount: 32, ..Default::default() }, ..Default::default() };
            buf = vec![0u8; (w * h * 4) as usize];
            let dc = GetDC(None);
            if GetDIBits(dc, bitmap, 0, h as u32, Some(buf.as_mut_ptr() as *mut core::ffi::c_void), &mut head, DIB_RGB_COLORS) == 0 {
                buf.clear();
            }
            ReleaseDC(None, dc);
        }
        let _ = DeleteObject(bitmap.into());
        if buf.is_empty() {
            return None;
        }
        (w as u32, h as u32, buf)
    };
    crate::core::bgra_to_rgba(&mut px);
    crate::core::png(w, h, &px)
}

/// Runs `f` with COM ready on the current thread, as thumbnail providers require.
pub fn with_com<T>(f: impl FnOnce() -> T) -> T {
    unsafe {
        let ready = CoInitializeEx(None, COINIT_APARTMENTTHREADED).is_ok();
        let out = f();
        if ready {
            CoUninitialize();
        }
        out
    }
}

// ───── pinning to the Start of the Space.desk shell ─────
/// Path to Space.desk.exe, taken from the entry the shell writes at every start:
/// HKCU\Software\Classes\exefile\shell\SpaceDesk.Pin\command = "C:\...\Space.desk.exe" --pin "%1".
/// None when the shell is not installed or its version cannot pin yet.
pub fn desk_exe() -> Option<PathBuf> {
    let cmd = reg_read(HKEY_CURRENT_USER, "Software\\Classes\\exefile\\shell\\SpaceDesk.Pin\\command", None)?;
    let rest = cmd.trim_start().strip_prefix('"')?;
    let exe = PathBuf::from(&rest[..rest.find('"')?]);
    exe.is_file().then_some(exe)
}

/// Asks Space.desk to pin each program or shortcut. The shell shows its own confirmation,
/// so only a failure to start it is reported; nothing is waited for.
pub fn desk_pin(paths: &[String]) -> R<()> {
    let exe = desk_exe().ok_or_else(|| tr("Space.desk не знайдено", "Space.desk was not found").to_string())?;
    for p in paths {
        std::process::Command::new(&exe).arg("--pin").arg(p).spawn().map_err(e)?;
    }
    Ok(())
}

// ───── about ─────
/// True when this copy is the one put in place by the installer (its folder is recorded under "Apps" in Windows).
pub fn is_installed() -> bool {
    let Ok(me) = std::env::current_exe() else { return false };
    let Some(dir) = me.parent() else { return false };
    let recorded = reg_read(HKEY_CURRENT_USER, "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\SpaceExplore", Some("InstallLocation"));
    recorded.is_some_and(|r| r.trim_end_matches('\\').eq_ignore_ascii_case(dir.to_string_lossy().trim_end_matches('\\')))
}

// ───── interface language ─────
pub static LANG_EN: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
/// Picks the Ukrainian or the English text for messages that come from the core.
pub fn tr(uk: &'static str, en: &'static str) -> &'static str {
    if LANG_EN.load(std::sync::atomic::Ordering::Relaxed) { en } else { uk }
}

/// Settings → Personalization → Colors: the taskbar is light.
pub fn taskbar_is_light() -> bool {
    let (mut v, mut size) = (0u32, 4u32);
    unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            w!("Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize"),
            w!("SystemUsesLightTheme"),
            windows::Win32::System::Registry::RRF_RT_REG_DWORD,
            None,
            Some(&mut v as *mut u32 as *mut core::ffi::c_void),
            Some(&mut size),
        )
        .is_ok()
            && v == 1
    }
}

/// Gives the app's own shortcuts this icon, or their usual one (None). Only existing shortcuts that start this very file are
/// touched, and only when their icon differs.
pub fn shortcut_icons(ico: Option<&Path>) -> R<()> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let mut files = Vec::new();
    if let Some(roaming) = std::env::var_os("APPDATA").map(PathBuf::from) {
        files.push(roaming.join(r"Microsoft\Windows\Start Menu\Programs\Space.explore.lnk"));
        files.push(roaming.join(r"Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\Space.explore.lnk"));
    }
    if let Some(desk) = known_folders().into_iter().find(|p| p.icon == "desk") {
        files.push(Path::new(&desk.path).join("Space.explore.lnk"));
    }
    let want = ico.unwrap_or(&exe).to_string_lossy().to_string();
    unsafe {
        let ready = CoInitializeEx(None, COINIT_APARTMENTTHREADED).is_ok();
        let mut changed = false;
        for f in files.iter().filter(|f| f.is_file()) {
            let done: windows::core::Result<bool> = (|| {
                let link: IShellLinkW = CoCreateInstance(&ShellLink, None, CLSCTX_ALL)?;
                let file: windows::Win32::System::Com::IPersistFile = link.cast()?;
                file.Load(&HSTRING::from(f.as_os_str()), windows::Win32::System::Com::STGM_READWRITE)?;
                let mut buf = [0u16; 1024];
                link.GetPath(&mut buf, std::ptr::null_mut(), 0)?;
                let text = |b: &[u16]| String::from_utf16_lossy(&b[..b.iter().position(|c| *c == 0).unwrap_or(b.len())]);
                if !text(&buf).eq_ignore_ascii_case(&exe.to_string_lossy()) {
                    return Ok(false);
                }
                let (mut icon, mut index) = ([0u16; 1024], 0i32);
                link.GetIconLocation(&mut icon, &mut index)?;
                let now = text(&icon);
                if now.eq_ignore_ascii_case(&want) || (ico.is_none() && now.is_empty()) {
                    return Ok(false);
                }
                link.SetIconLocation(&HSTRING::from(want.as_str()), 0)?;
                file.Save(&HSTRING::from(f.as_os_str()), true)?;
                Ok(true)
            })();
            changed |= done.unwrap_or(false);
        }
        if changed {
            SHChangeNotify(SHCNE_ASSOCCHANGED, SHCNF_IDLIST, None, None);
        }
        if ready {
            CoUninitialize();
        }
    }
    Ok(())
}

/// Run on real Windows by .github/workflows/check.yml.
#[cfg(test)]
mod tests {
    use super::*;
    fn op(kind: &str, src: &Path, dst: &Path, name: &str) -> Op {
        Op { kind: kind.into(), src: src.to_string_lossy().into(), dst: dst.to_string_lossy().into(), name: name.into(), replace: false }
    }
    fn go(ops: &[Op], recycle: bool) -> OpResult {
        let ops: Vec<Op> = ops.iter().map(|o| Op { kind: o.kind.clone(), src: o.src.clone(), dst: o.dst.clone(), name: o.name.clone(), replace: o.replace }).collect();
        std::thread::spawn(move || file_op(0, &ops, recycle, &[], Default::default(), std::sync::Arc::new(|_, _| {}))).join().unwrap().unwrap()
    }
    fn bin() -> Vec<crate::core::Trashed> {
        crate::core::trash_list(&bin_roots(), my_sid().as_deref(), &|_| {})
    }
    /// Tests that use the Recycle Bin go one after another.
    static BIN_TESTS: std::sync::Mutex<()> = std::sync::Mutex::new(());
    #[test]
    fn operations_report_what_undo_needs_and_the_bin_empties() {
        let _one = BIN_TESTS.lock().unwrap_or_else(|e| e.into_inner());
        let root = std::fs::canonicalize(std::env::temp_dir()).unwrap();
        let root = PathBuf::from(root.to_string_lossy().trim_start_matches(r"\\?\")).join(format!("space-test-{}", std::process::id()));
        let (a, b) = (root.join("a"), root.join("b"));
        std::fs::create_dir_all(a.join("sub")).unwrap();
        std::fs::create_dir_all(&b).unwrap();
        std::fs::write(a.join("one.txt"), "1").unwrap();
        std::fs::write(a.join("sub").join("deep.txt"), "2").unwrap();
        std::fs::write(b.join("one.txt"), "other").unwrap();
        let s = |p: PathBuf| p.to_string_lossy().into_owned();

        // copy next to a namesake: the report names the file that was really made; what lies inside a folder is not listed
        let r = go(&[op("copy", &a.join("one.txt"), &b, ""), op("copy", &a.join("sub"), &b, "")], false);
        assert!(r.failed.is_empty());
        assert_eq!(r.made.len(), 2, "{:?}", r.made);
        assert_eq!(r.made[0].0, s(a.join("one.txt")));
        assert_ne!(r.made[0].1, s(b.join("one.txt")));
        assert_eq!(std::fs::read_to_string(&r.made[0].1).unwrap(), "1", "{:?}", r.made);
        assert_eq!(r.made[1].1, s(b.join("sub")));

        let r = go(&[op("rename", &a.join("one.txt"), &a, "two.txt")], false);
        assert_eq!(r.made, vec![(s(a.join("one.txt")), s(a.join("two.txt")))]);

        std::fs::create_dir_all(root.join("c")).unwrap();
        let r = go(&[op("move", &a.join("two.txt"), &root.join("c"), ""), op("move", &a.join("sub"), &root.join("c"), "")], false);
        assert_eq!(r.made, vec![(s(a.join("two.txt")), s(root.join("c").join("two.txt"))), (s(a.join("sub")), s(root.join("c").join("sub")))]);

        // to the bin, back from it as undo does, to the bin again, and empty
        let gone = root.join("c").join("two.txt");
        assert!(go(&[op("delete", &gone, &root, "")], true).failed.is_empty());
        let hit = |list: Vec<crate::core::Trashed>| list.into_iter().find(|t| t.n == "two.txt" && t.p == s(root.join("c")));
        let t = hit(bin()).expect("in the bin");
        assert!(go(&[op("move", Path::new(&t.rid), Path::new(&t.p), &t.n)], false).failed.is_empty());
        assert_eq!(std::fs::read_to_string(&gone).unwrap(), "1");
        crate::core::trash_forget(&[t.rid]);
        go(&[op("delete", &gone, &root, "")], true);
        assert!(hit(bin()).is_some());
        empty_bin(0);
        assert_eq!(bin().len(), 0);
        let _ = std::fs::remove_dir_all(&root);
    }
    /// Many files, a read-only one, a long path and a junction whose target must stay.
    #[test]
    fn the_bin_is_cleared_fast_and_only_the_bin() {
        let _one = BIN_TESTS.lock().unwrap_or_else(|e| e.into_inner());
        let root = PathBuf::from(std::fs::canonicalize(std::env::temp_dir()).unwrap().to_string_lossy().trim_start_matches(r"\\?\")).join(format!("space-clear-{}", std::process::id()));
        let (keep, tree) = (root.join("keep"), root.join("tree"));
        std::fs::create_dir_all(&keep).unwrap();
        std::fs::write(keep.join("safe.txt"), "safe").unwrap();
        std::fs::create_dir_all(&tree).unwrap();
        assert!(std::process::Command::new("cmd").args(["/c", "mklink", "/J"]).arg(tree.join("link")).arg(&keep).output().unwrap().status.success());
        std::fs::write(tree.join("locked.txt"), "x").unwrap();
        let mut p = std::fs::metadata(tree.join("locked.txt")).unwrap().permissions();
        p.set_readonly(true);
        std::fs::set_permissions(tree.join("locked.txt"), p).unwrap();
        let mut deep = tree.clone();
        for _ in 0..4 {
            deep.push("a".repeat(40));
        }
        std::fs::create_dir_all(&deep).unwrap();
        for i in 0..3000 {
            std::fs::write(deep.join(format!("{i}.txt")), "x").unwrap();
        }
        let mut ops = vec![op("delete", &tree, &root, "")];
        for i in 0..1500 {
            let f = root.join(format!("f{i}.txt"));
            std::fs::write(&f, "x").unwrap();
            ops.push(op("delete", &f, &root, ""));
        }
        let r = go(&ops, true);
        assert!(r.failed.is_empty() && r.no_bin.is_none(), "{:?} {:?}", r.failed.iter().map(|f| (&f.path, &f.why)).take(5).collect::<Vec<_>>(), r.no_bin);
        let parts = std::sync::atomic::AtomicUsize::new(0);
        let time = std::time::Instant::now();
        let list = crate::core::trash_list(&bin_roots(), my_sid().as_deref(), &|_| {
            parts.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        });
        let first = time.elapsed();
        let t = list.iter().find(|t| t.n == "tree").expect("the folder with a read-only file is in the bin");
        assert!(std::fs::metadata(Path::new(&t.rid).join("locked.txt")).unwrap().permissions().readonly(), "the mark is back");
        assert!(list.len() >= 1501 && parts.into_inner() >= 1, "{}", list.len());
        let time = std::time::Instant::now();
        assert_eq!(bin().len(), list.len());
        println!("bin of {}: first {first:?}, again {:?}", list.len(), time.elapsed());
        let (time, last) = (std::time::Instant::now(), std::sync::Mutex::new(0.0f64));
        let left = crate::core::trash_clear(&list, &Default::default(), &|part, _| {
            let mut l = last.lock().unwrap();
            *l = l.max(part);
        });
        println!("cleared in {:?}", time.elapsed());
        assert_eq!((left, bin().len()), (0, 0));
        assert!(*last.lock().unwrap() > 0.5);
        assert_eq!(std::fs::read_to_string(keep.join("safe.txt")).unwrap(), "safe");
        let _ = std::fs::remove_dir_all(&root);
    }
    #[test]
    fn typed_places() {
        with_com(|| {
            assert_eq!(place("D:\\Work"), Some("D:\\Work".into()));
            assert_eq!(place("100%"), Some("100%".into()));
            assert_eq!(place("%nothing-like-this%\\x"), Some("%nothing-like-this%\\x".into()));
            assert_eq!(place("%windir%\\System32").unwrap().to_lowercase(), format!("{}\\system32", std::env::var("windir").unwrap().to_lowercase()));
            assert!(place("shell:startup").unwrap().ends_with("Startup"));
            assert_eq!(place("shell:MyComputerFolder"), None);
        });
    }
}
