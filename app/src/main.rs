// Space.explore — the window, the tray and the commands for the interface.
// Everything about files and Windows lives in core.rs and shell.rs and does not depend on Tauri.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod core;
mod mft;
mod layout;
mod run;
mod shell;
mod space;
mod update;
mod usage;

use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder, WindowEvent};

static CLOSE_TO_TRAY: AtomicBool = AtomicBool::new(true);
static DIRTY: [AtomicBool; 2] = [AtomicBool::new(false), AtomicBool::new(false)];

struct Watchers(Mutex<[Option<notify::RecommendedWatcher>; 2]>);
struct Startup(Mutex<Option<String>>);

type R<T> = Result<T, String>;
fn e<E: std::fmt::Display>(x: E) -> String {
    x.to_string()
}
async fn blocking<T: Send + 'static>(f: impl FnOnce() -> R<T> + Send + 'static) -> R<T> {
    tauri::async_runtime::spawn_blocking(f).await.map_err(e)?
}
fn hwnd(w: &WebviewWindow) -> isize {
    w.hwnd().map(|h| h.0 as isize).unwrap_or(0)
}

// ───── files ─────
#[tauri::command]
async fn list_dir(path: String) -> R<Vec<core::Entry>> {
    blocking(move || core::list_dir(&path)).await
}
#[tauri::command]
async fn drives() -> R<Vec<shell::Drive>> {
    blocking(|| Ok(shell::drives())).await
}
#[tauri::command]
fn known_folders() -> Vec<shell::Place> {
    shell::known_folders()
}
#[tauri::command]
async fn dir_size(path: String, gen: u64) -> R<Option<u64>> {
    blocking(move || Ok(core::dir_size(&path, gen))).await
}
#[tauri::command]
fn cancel_below(gen: u64) {
    core::CANCEL_BELOW.store(gen, Ordering::Relaxed);
}
#[tauri::command]
async fn search(root: String, mask: String, text: String, hidden: bool, files_only: bool, gen: u64) -> R<Vec<core::Found>> {
    blocking(move || Ok(core::search(&root, &mask, &text, hidden, files_only, gen))).await
}
#[tauri::command]
async fn read_text(path: String, max: usize) -> R<core::Text> {
    blocking(move || core::read_text(&path, max)).await
}
#[tauri::command]
async fn read_b64(path: String, max: u64) -> R<String> {
    blocking(move || core::read_b64(&path, max)).await
}
#[tauri::command]
async fn mkdirs(path: String) -> R<()> {
    blocking(move || std::fs::create_dir_all(&path).map_err(e)).await
}
#[tauri::command]
async fn new_file(path: String) -> R<()> {
    blocking(move || {
        std::fs::OpenOptions::new().write(true).create_new(true).open(&path).map(|_| ()).map_err(e)
    })
    .await
}
#[tauri::command]
async fn rename_many(pairs: Vec<(String, String)>) -> R<Vec<String>> {
    blocking(move || Ok(core::rename_many(&pairs))).await
}
/// Operations under way, by the number the window gave them.
static OPS: std::sync::Mutex<Vec<(u32, std::sync::Arc<shell::OpState>)>> = std::sync::Mutex::new(Vec::new());

#[derive(Clone, serde::Serialize)]
struct OpProgress {
    id: u32,
    part: f64,
    path: String,
}
#[tauri::command]
async fn file_op(app: AppHandle, window: WebviewWindow, id: u32, ops: Vec<shell::Op>, recycle: bool, merged: Vec<String>) -> R<shell::OpResult> {
    let h = hwnd(&window);
    let state = std::sync::Arc::new(shell::OpState::default());
    OPS.lock().unwrap().push((id, state.clone()));
    let last = std::sync::Mutex::new(std::time::Instant::now());
    let report = std::sync::Arc::new(move |part: f64, path: &str| {
        let mut t = last.lock().unwrap();
        if t.elapsed().as_millis() >= 80 {
            *t = std::time::Instant::now();
            let _ = app.emit("op-progress", OpProgress { id, part, path: path.to_string() });
        }
    });
    let done = blocking(move || {
        std::thread::spawn(move || shell::file_op(h, &ops, recycle, &merged, state, report))
            .join()
            .map_err(|_| shell::tr("операцію перервано", "the operation was interrupted").to_string())?
    })
    .await;
    OPS.lock().unwrap().retain(|(i, _)| *i != id);
    done
}
#[tauri::command]
fn op_cancel(id: u32) {
    for (_, s) in OPS.lock().unwrap().iter().filter(|(i, _)| *i == id) {
        s.cancel.store(true, std::sync::atomic::Ordering::SeqCst);
    }
}
#[tauri::command]
async fn file_plan(items: Vec<core::Item>, moving: bool) -> R<core::Plan> {
    blocking(move || Ok(core::plan(&items, moving))).await
}
#[tauri::command]
async fn clipboard_files() -> R<(Vec<String>, bool)> {
    blocking(|| Ok(shell::clipboard_files())).await
}
#[tauri::command]
async fn clipboard_clear() -> R<()> {
    blocking(|| {
        shell::clipboard_clear();
        Ok(())
    })
    .await
}
/// For each path, whether something is there.
#[tauri::command]
async fn still_there(paths: Vec<String>) -> R<Vec<bool>> {
    blocking(move || Ok(paths.iter().map(|p| std::path::Path::new(p).symlink_metadata().is_ok()).collect())).await
}
#[tauri::command]
fn drag_keys() -> (bool, bool) {
    shell::drag_keys()
}

// ───── launching and system dialogs ─────
#[tauri::command]
fn open_path(window: WebviewWindow, path: String, verb: String) -> R<()> {
    if matches!(verb.as_str(), "" | "runas") && run::worth(&path) {
        return run::launch(hwnd(&window), &path, &[], &verb, false);
    }
    shell::execute(hwnd(&window), &path, &verb)
}
#[tauri::command]
fn properties(app: AppHandle, window: WebviewWindow, paths: Vec<String>) -> R<()> {
    let h = hwnd(&window);
    app.run_on_main_thread(move || {
        let _ = shell::properties(h, &paths);
    })
    .map_err(e)
}
#[tauri::command]
async fn place(text: String) -> R<Option<String>> {
    blocking(move || Ok(shell::with_com(|| shell::place(&text)))).await
}
#[tauri::command]
fn run_program(exe: String, args: Vec<String>, cwd: String) -> R<()> {
    shell::run_program(&exe, &args, &cwd)
}
#[tauri::command]
fn run_cmd(command: String, cwd: String) -> R<()> {
    run::command(&command, &cwd)
}
/// The keyboard layout of the search line, when it opens and closes.
#[tauri::command]
fn layout(window: tauri::WebviewWindow, open: bool) {
    if open {
        layout::open(hwnd(&window));
    } else {
        layout::close();
    }
}
/// The latest news about what was started, for an interface that has just loaded.
#[tauri::command]
fn run_last() -> Option<run::Run> {
    run::LAST.lock().unwrap().clone()
}
/// `--run`, from this launch or a later one: on a thread of its own, because a launch may ask something.
fn run_asked(argv: &[String]) -> bool {
    let Some((file, args)) = run::asked(argv) else { return false };
    std::thread::spawn(move || shell::with_com(|| run::launch(0, &file, &args, "", true)));
    true
}
#[tauri::command]
fn find_archiver() -> Option<shell::Archiver> {
    shell::find_archiver()
}
#[tauri::command]
fn write_list(lines: Vec<String>) -> R<String> {
    static N: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(0);
    let p = std::env::temp_dir().join(format!("space-explore-{}-{}.lst", std::process::id(), N.fetch_add(1, Ordering::Relaxed)));
    std::fs::write(&p, lines.join("\r\n")).map_err(e)?;
    Ok(p.to_string_lossy().into_owned())
}
#[tauri::command]
fn shell_menu(app: AppHandle, window: WebviewWindow, paths: Vec<String>, x: f64, y: f64, extended: bool) -> R<()> {
    let h = hwnd(&window);
    let scale = window.scale_factor().unwrap_or(1.0);
    let pos = window.inner_position().map_err(e)?;
    let (sx, sy) = (pos.x + (x * scale) as i32, pos.y + (y * scale) as i32);
    // The Windows menu has to open on the window's thread.
    app.run_on_main_thread(move || {
        let _ = shell::context_menu(h, &paths, sx, sy, extended);
    })
    .map_err(e)
}
/// The Windows menu of the folder itself, as on the empty area of a File Explorer window.
#[tauri::command]
fn folder_menu(app: AppHandle, window: WebviewWindow, path: String, x: f64, y: f64) -> R<()> {
    let h = hwnd(&window);
    let scale = window.scale_factor().unwrap_or(1.0);
    let pos = window.inner_position().map_err(e)?;
    let (sx, sy) = (pos.x + (x * scale) as i32, pos.y + (y * scale) as i32);
    app.run_on_main_thread(move || {
        let _ = shell::folder_menu(h, &path, sx, sy);
    })
    .map_err(e)
}
/// A File Explorer command by name on the given items: copy, cut, paste, link, rotate90, rotate270; on a drive: eject, format, disconnect.
#[tauri::command]
fn shell_verb(app: AppHandle, window: WebviewWindow, paths: Vec<String>, verb: String) -> R<()> {
    const ALLOWED: [&str; 9] = ["copy", "cut", "paste", "link", "rotate90", "rotate270", "eject", "format", "disconnect"];
    if !ALLOWED.contains(&verb.as_str()) {
        return Err("unknown command".into());
    }
    let h = hwnd(&window);
    app.run_on_main_thread(move || {
        let _ = shell::invoke_verb(h, &paths, &verb);
    })
    .map_err(e)
}
/// Drags the files out of the window; called while the mouse button is held.
#[tauri::command]
fn drag_out(app: AppHandle, window: WebviewWindow, paths: Vec<String>) -> R<()> {
    let h = hwnd(&window);
    let done = app.clone();
    app.run_on_main_thread(move || {
        let _ = shell::drag_out(h, &paths);
        let _ = done.emit("drag-done", ());
    })
    .map_err(e)
}

// ───── Recycle Bin ─────
/// The list comes in parts while it is read ("trash-part", the newest first) and whole at the end.
#[tauri::command]
async fn trash_list(app: AppHandle) -> R<Vec<core::Trashed>> {
    blocking(move || {
        Ok(core::trash_list(&shell::bin_roots(), shell::my_sid().as_deref(), &|part| {
            let _ = app.emit("trash-part", part);
        }))
    })
    .await
}
#[tauri::command]
async fn trash_forget(rids: Vec<String>) -> R<()> {
    blocking(move || {
        core::trash_forget(&rids);
        Ok(())
    })
    .await
}
/// Empties the bin with progress like any other file operation. Returns how many items were left.
#[tauri::command]
async fn trash_empty(app: AppHandle, window: WebviewWindow, id: u32) -> R<usize> {
    let h = hwnd(&window);
    let state = std::sync::Arc::new(shell::OpState::default());
    OPS.lock().unwrap().push((id, state.clone()));
    let done = blocking(move || {
        let last = std::sync::Mutex::new((std::time::Instant::now(), 0f64));
        let list = core::trash_list(&shell::bin_roots(), shell::my_sid().as_deref(), &|_| {});
        let left = core::trash_clear(&list, &state.cancel, &|part, path| {
            let mut l = last.lock().unwrap();
            if l.0.elapsed().as_millis() >= 80 {
                *l = (std::time::Instant::now(), part.max(l.1));
                let _ = app.emit("op-progress", OpProgress { id, part: l.1, path: path.to_string() });
            }
        });
        // Windows takes care of what is left, of remains without a record, and of the icon on the desktop.
        if !state.cancel.load(Ordering::Relaxed) {
            shell::empty_bin(h);
        }
        Ok(left)
    })
    .await;
    OPS.lock().unwrap().retain(|(i, _)| *i != id);
    done
}

// ───── analysis of a drive, see space.rs ─────
#[tauri::command]
async fn usage_open(root: String, fresh: bool) -> R<space::Summary> {
    blocking(move || shell::with_com(|| space::open(&root, fresh))).await
}
#[tauri::command]
fn usage_progress() -> u64 {
    space::SEEN.load(Ordering::Relaxed)
}
#[tauri::command]
async fn usage_exact(window: WebviewWindow, roots: Vec<String>) -> R<Vec<String>> {
    let h = hwnd(&window);
    blocking(move || shell::with_com(|| space::exact(h, &roots))).await
}
#[tauri::command]
async fn usage_view(root: String, node: u32, max: usize) -> R<usage::View> {
    blocking(move || space::with(&root, |t| t.view(node, max))).await
}
/// The node of a path; none if it is not on this map.
#[tauri::command]
async fn usage_find(root: String, path: String) -> R<Option<u32>> {
    blocking(move || space::with(&root, |t| t.find(&path))).await
}
#[tauri::command]
async fn usage_path(root: String, node: u32) -> R<String> {
    blocking(move || space::with(&root, |t| t.path(t.valid(node)))).await
}
#[tauri::command]
async fn usage_lists(root: String, node: u32) -> R<usage::Lists> {
    blocking(move || space::with(&root, |t| t.lists(node))).await
}
#[tauri::command]
async fn usage_types(root: String, node: u32) -> R<Vec<usage::Kind>> {
    blocking(move || space::with(&root, |t| t.types(node))).await
}
#[tauri::command]
async fn usage_advice(root: String) -> R<space::Advices> {
    blocking(move || shell::with_com(|| space::advice(&root))).await
}
/// Cleaning is a file operation like the others: it has progress, can be stopped, and the app does not close meanwhile.
#[tauri::command]
async fn usage_clean(app: AppHandle, window: WebviewWindow, id: u32, root: String, ids: Vec<String>, size: u64) -> R<space::Cleaned> {
    let h = hwnd(&window);
    let state = std::sync::Arc::new(shell::OpState::default());
    OPS.lock().unwrap().push((id, state.clone()));
    let done = blocking(move || {
        let last = Mutex::new((std::time::Instant::now(), 0u64));
        shell::with_com(|| {
            space::clean(h, &root, &ids, &state.cancel, &|n, path| {
                let mut l = last.lock().unwrap();
                l.1 += n;
                if l.0.elapsed().as_millis() >= 80 {
                    l.0 = std::time::Instant::now();
                    let _ = app.emit("op-progress", OpProgress { id, part: (l.1 as f64 / size.max(1) as f64).min(1.0), path: path.to_string_lossy().into_owned() });
                }
            })
        })
    })
    .await;
    OPS.lock().unwrap().retain(|(i, _)| *i != id);
    done
}
#[tauri::command]
async fn usage_gone(root: String, paths: Vec<String>) -> R<()> {
    blocking(move || space::gone(&root, &paths)).await
}
#[tauri::command]
async fn usage_redirect(id: String, from: String, to: String) -> R<()> {
    blocking(move || shell::with_com(|| space::redirect(&id, &from, &to))).await
}
#[tauri::command]
async fn usage_link(from: String, to: String) -> R<()> {
    blocking(move || space::link(&from, &to)).await
}
#[tauri::command]
async fn usage_sleep_off(window: WebviewWindow) -> R<()> {
    let h = hwnd(&window);
    blocking(move || shell::with_com(|| space::sleep_off(h))).await
}
#[tauri::command]
fn usage_drop() {
    space::drop_all();
}

// ───── state, window, tray ─────
fn state_file() -> PathBuf {
    let base = std::env::var_os("LOCALAPPDATA").map(PathBuf::from).unwrap_or_else(std::env::temp_dir);
    let dir = base.join("SpaceExplore");
    let _ = std::fs::create_dir_all(&dir);
    let file = dir.join("state.json");
    // Settings saved under the app's earlier name are carried over once.
    let old = base.join("GlassCommander").join("state.json");
    if !file.exists() && old.is_file() {
        let _ = std::fs::copy(&old, &file);
    }
    file
}
#[tauri::command]
fn load_state() -> String {
    std::fs::read_to_string(state_file()).unwrap_or_default()
}
#[tauri::command]
fn save_state(json: String) -> R<()> {
    let f = state_file();
    let tmp = f.with_extension("tmp");
    std::fs::write(&tmp, json).map_err(e)?;
    std::fs::rename(&tmp, &f).map_err(e)
}
#[tauri::command]
fn startup_path(s: tauri::State<Startup>) -> Option<String> {
    s.0.lock().unwrap().take()
}
#[tauri::command]
fn set_close_to_tray(on: bool) {
    CLOSE_TO_TRAY.store(on, Ordering::Relaxed);
}
#[tauri::command]
fn get_autostart() -> bool {
    shell::get_autostart()
}
#[tauri::command]
fn set_autostart(on: bool) -> R<()> {
    shell::set_autostart(on)
}
#[tauri::command]
fn set_glass(app: AppHandle, window: WebviewWindow, kind: String, dark: bool, alpha: u8) -> R<()> {
    // Tint colors match the glass of Space.desk.
    let (r, g, b) = if dark { (28, 29, 33) } else { (246, 247, 249) };
    app.run_on_main_thread(move || {
        use tauri::window::{Effect, EffectsBuilder};
        let h = hwnd(&window);
        let _ = window.set_effects(None);
        match kind.as_str() {
            "acrylic" => { shell::set_accent(h, 4, (r, g, b, alpha)); }
            "blur" => { shell::set_accent(h, 3, (r, g, b, alpha)); }
            "mica" => {
                shell::set_accent(h, 0, (0, 0, 0, 0));
                let _ = window.set_effects(EffectsBuilder::new().effect(if dark { Effect::MicaDark } else { Effect::MicaLight }).build());
            }
            _ => { shell::set_accent(h, 0, (0, 0, 0, 0)); }
        }
        shell::clear_backing(h);
    })
    .map_err(e)
}
#[tauri::command]
fn win_action(app: AppHandle, window: WebviewWindow, action: String) -> R<()> {
    match action.as_str() {
        "min" => window.minimize().map_err(e),
        "max" => {
            if window.is_maximized().unwrap_or(false) { window.unmaximize().map_err(e) } else { window.maximize().map_err(e) }
        }
        "close" => {
            if CLOSE_TO_TRAY.load(Ordering::Relaxed) { window.hide().map_err(e) } else { app.exit(0); Ok(()) }
        }
        "quit" => {
            app.exit(0);
            Ok(())
        }
        _ => Ok(()),
    }
}
#[tauri::command]
fn watch(app: AppHandle, w: tauri::State<Watchers>, panel: usize, path: String) -> R<()> {
    use notify::Watcher;
    if panel > 1 {
        return Ok(());
    }
    let mut slots = w.0.lock().unwrap();
    slots[panel] = None;
    if path.is_empty() {
        return Ok(());
    }
    let _ = app;
    let mut watcher = notify::recommended_watcher(move |res: notify::Result<notify::Event>| {
        if res.is_ok() {
            DIRTY[panel].store(true, Ordering::Relaxed);
        }
    })
    .map_err(e)?;
    watcher.watch(std::path::Path::new(&path), notify::RecursiveMode::NonRecursive).map_err(e)?;
    slots[panel] = Some(watcher);
    Ok(())
}

/// Windows rebuilds the window surface with a delay, so the clearing is repeated a little later.
fn clear_later(app: AppHandle) {
    std::thread::spawn(move || {
        for ms in [120u64, 600] {
            std::thread::sleep(std::time::Duration::from_millis(ms));
            let a = app.clone();
            let _ = app.run_on_main_thread(move || {
                if let Some(w) = a.get_webview_window("main") {
                    shell::clear_backing(hwnd(&w));
                }
            });
        }
    });
}

fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}
/// Launch argument: a folder, a file (its folder opens) or "/select,path" as File Explorer passes it.
fn first_path(args: &[String]) -> Option<String> {
    if args.iter().any(|a| a == "--run") {
        return None;
    }
    args.iter().skip(1).find(|a| !a.starts_with("--")).map(|a| a.trim_start_matches("/select,").trim_matches('"').to_string())
}

#[derive(serde::Serialize)]
struct IndexReply {
    items: Vec<core::Found>,
    ready: bool,
    building: bool,
    count: u64,
}
/// Instant search over the name index. root limits the search to a folder; empty means the whole computer.
#[tauri::command]
async fn index_search(query: String, root: String, limit: usize) -> R<IndexReply> {
    blocking(move || {
        let ix = core::INDEX.read().unwrap().clone();
        let building = core::INDEX_BUILDING.load(Ordering::Relaxed);
        Ok(match ix {
            Some(ix) => IndexReply { items: ix.search(&query, if root.is_empty() { None } else { Some(root.as_str()) }, limit), ready: true, building, count: ix.len() as u64 },
            None => IndexReply { items: Vec::new(), ready: false, building, count: core::INDEX_SEEN.load(Ordering::Relaxed) },
        })
    })
    .await
}
fn index_roots() -> Vec<String> {
    shell::drives().into_iter().filter(|d| d.kind == 3).map(|d| format!("{}\\", d.letter)).collect()
}
#[tauri::command]
fn index_rebuild() {
    std::thread::spawn(|| core::rebuild_index(&index_roots()));
}
#[tauri::command]
fn fm_status() -> (bool, bool) {
    shell::fm_status()
}
#[tauri::command]
fn set_default_fm(on: bool) -> R<()> {
    shell::set_default_fm(on)
}
#[tauri::command]
fn set_win_e(app: AppHandle, on: bool) -> R<()> {
    watch_win_e(&app, on);
    shell::set_win_e(on)
}
/// While the app runs, Win+E brings its window up directly, whatever else listens for the key.
fn watch_win_e(app: &AppHandle, on: bool) {
    let app = app.clone();
    shell::watch_win_e(on, move || {
        let handle = app.clone();
        let _ = app.run_on_main_thread(move || show_main(&handle));
    });
}
/// Self-test of the "default file manager" setting; see shell::self_test.
#[tauri::command]
async fn fm_test(window: WebviewWindow) -> R<Vec<shell::Check>> {
    let h = hwnd(&window);
    blocking(move || Ok(shell::self_test(h))).await
}
/// Black and white follows the taskbar: white on a dark one, black on a light one.
fn icon_bytes(mono: bool, small: bool) -> &'static [u8] {
    match (mono, shell::taskbar_is_light(), small) {
        (false, _, false) => include_bytes!("../icons/icon.png"),
        (false, _, true) => include_bytes!("../icons/tray.png"),
        (true, false, false) => include_bytes!("../icons/icon-white.png"),
        (true, false, true) => include_bytes!("../icons/tray-white.png"),
        (true, true, false) => include_bytes!("../icons/icon-black.png"),
        (true, true, true) => include_bytes!("../icons/tray-black.png"),
    }
}
/// The tray icon is drawn for its small size: a large picture scaled down by Windows gets ragged edges.
fn tray_icon(mono: bool) -> tauri::Result<tauri::image::Image<'static>> {
    tauri::image::Image::from_bytes(icon_bytes(mono, true))
}
/// Icon of the window, the tray and the app's own shortcuts (desktop, Start, taskbar). The file itself keeps its colour icon.
#[tauri::command]
async fn set_icon(app: AppHandle, window: WebviewWindow, mono: bool) -> R<()> {
    let img = tauri::image::Image::from_bytes(icon_bytes(mono, false)).map_err(e)?;
    if let Some(tray) = app.tray_by_id("main") {
        let _ = tray.set_icon(Some(tray_icon(mono).map_err(e)?));
    }
    window.set_icon(img).map_err(e)?;
    blocking(move || {
        let ico = if mono {
            let light = shell::taskbar_is_light();
            let bytes: &[u8] = if light { include_bytes!("../icons/space-explore-black.ico") } else { include_bytes!("../icons/space-explore-white.ico") };
            let file = state_file().with_file_name(if light { "icon-black.ico" } else { "icon-white.ico" });
            std::fs::write(&file, bytes).map_err(e)?;
            Some(file)
        } else {
            None
        };
        shell::shortcut_icons(ico.as_deref())
    })
    .await
}
#[tauri::command]
fn set_lang(en: bool) {
    shell::LANG_EN.store(en, Ordering::Relaxed);
}
#[tauri::command]
fn app_version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}
// ───── updates from the project's GitHub releases, see update.rs ─────
#[derive(serde::Serialize)]
struct Update {
    version: String,
    newer: bool,
    /// What is new since this copy; empty when only GitHub's own answer was at hand.
    news: Vec<update::News>,
}
#[tauri::command]
async fn update_check() -> R<Update> {
    blocking(|| {
        update::latest().map(|r| Update {
            newer: update::newer(&r.version, update::NOW),
            version: r.version,
            news: r.news.into_iter().filter(|n| update::newer(&n.v, update::NOW)).collect(),
        })
    })
    .await
}
/// Only the copy put in place by the installer can be updated by it.
#[tauri::command]
async fn update_load() -> R<String> {
    if !shell::is_installed() {
        return Err("portable".into());
    }
    blocking(update::load).await
}
#[tauri::command]
fn update_progress() -> u64 {
    update::progress()
}
#[tauri::command]
async fn update_forget() -> R<()> {
    blocking(|| {
        update::forget();
        Ok(())
    })
    .await
}
/// Hands over to the installer and closes the app. While files are being copied, moved or deleted it refuses.
#[tauri::command]
fn update_apply(app: AppHandle) -> R<()> {
    let ops = OPS.lock().unwrap();
    if !ops.is_empty() {
        return Err("busy".into());
    }
    update::apply()?;
    app.exit(0);
    Ok(())
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct IconAsk {
    key: String,
    path: String,
    by_type: bool,
}
/// Icons for the list: (key, width, height, RGBA pixels in base64). A key without an icon is left out.
#[tauri::command]
async fn file_icons(items: Vec<IconAsk>) -> R<Vec<(String, u32, u32, String)>> {
    use base64::Engine;
    blocking(move || {
        Ok(std::thread::spawn(move || {
            items
                .into_iter()
                .filter_map(|it| {
                    let (w, h, px) = shell::icon_pixels(&it.path, it.by_type)?;
                    Some((it.key, w, h, base64::engine::general_purpose::STANDARD.encode(px)))
                })
                .collect()
        })
        .join()
        .unwrap_or_default())
    })
    .await
}
#[derive(serde::Deserialize)]
struct ThumbAsk {
    key: String,
    path: String,
    px: i32,
    mode: u8,
}
/// Thumbnails or large icons for the icon views: (key, PNG in base64). A file without one is left out.
#[tauri::command]
async fn file_thumbs(items: Vec<ThumbAsk>) -> R<Vec<(String, String)>> {
    use base64::Engine;
    blocking(move || {
        // A thread of its own: thumbnail providers want COM set up in their way.
        Ok(std::thread::spawn(move || {
            shell::with_com(|| {
                items
                    .into_iter()
                    .filter_map(|it| Some((it.key, base64::engine::general_purpose::STANDARD.encode(shell::thumb_png(&it.path, it.px, it.mode)?))))
                    .collect()
            })
        })
        .join()
        .unwrap_or_default())
    })
    .await
}
#[tauri::command]
fn desk_can_pin() -> bool {
    shell::desk_exe().is_some()
}
#[tauri::command]
fn desk_pin(paths: Vec<String>) -> R<()> {
    shell::desk_pin(&paths)
}
#[derive(serde::Serialize)]
struct About {
    version: &'static str,
    installed: bool,
    /// A build for trying things out (SpaceExplore_0.6.0.exe, a debug build): it does not look for updates by itself.
    trial: bool,
    path: String,
}
#[tauri::command]
fn app_about() -> About {
    let name = std::env::current_exe().ok().and_then(|p| p.file_name().map(|n| n.to_string_lossy().to_lowercase())).unwrap_or_default();
    About {
        trial: (cfg!(debug_assertions) && !cfg!(feature = "e2e")) || name.starts_with("spaceexplore_"),
        version: env!("CARGO_PKG_VERSION"),
        installed: shell::is_installed(),
        path: std::env::current_exe().map(|p| p.to_string_lossy().into_owned()).unwrap_or_default(),
    }
}

fn main() {
    // Started as administrator by the app itself for one task: it does it and ends.
    if space::helper(&std::env::args().collect::<Vec<_>>()) {
        return;
    }
    let _ = core::REAL_SIZE.set(shell::real_size);
    shell::replace_older();
    let args: Vec<String> = run::full(std::env::args().collect());
    // Only one copy runs: a later launch passes its command line to it and ends here.
    // The installer starts the app with --quit to ask a running copy to close; without one there is nothing to do.
    let running = run::asked(&args);
    if !shell::claim_single(&args) || running.is_none() && args.iter().any(|a| a == "--quit") {
        // A script that asked to run a file learns at once that there is no such file.
        if running.is_some_and(|(f, _)| !std::path::Path::new(&f).exists()) {
            std::process::exit(2);
        }
        return;
    }
    std::thread::spawn(update::clean);
    shell::migrate_old_name();
    // The browser data folder of the builds made under the earlier name is no longer used.
    if let Some(base) = std::env::var_os("LOCALAPPDATA") {
        std::thread::spawn(move || {
            std::thread::sleep(std::time::Duration::from_secs(3));
            for d in std::fs::read_dir(base).into_iter().flatten().flatten() {
                if d.file_name().to_string_lossy().to_lowercase().ends_with(".glasscommander") {
                    let _ = std::fs::remove_dir_all(d.path());
                }
            }
        });
    }
    // The tray menu is built before the interface loads, so the language is read from the saved state here.
    if load_state().contains("\"lang\":\"en\"") {
        shell::LANG_EN.store(true, Ordering::Relaxed);
    }
    let hidden = args.iter().any(|a| a == "--hidden");
    tauri::Builder::default()
        .manage(Watchers(Mutex::new([None, None])))
        .manage(Startup(Mutex::new(first_path(&args))))
        .invoke_handler(tauri::generate_handler![
            list_dir, drives, known_folders, dir_size, cancel_below, search, read_text, read_b64, mkdirs, new_file,
            rename_many, file_op, open_path, run_program, run_cmd, run_last, layout, find_archiver, write_list, shell_menu, load_state,
            save_state, startup_path, set_close_to_tray, get_autostart, set_autostart, set_glass, win_action, watch, app_version, fm_status, set_default_fm, set_win_e, index_search, index_rebuild, set_icon, set_lang, trash_list, trash_forget, trash_empty, properties, place, folder_menu, fm_test, app_about, file_icons, file_thumbs, op_cancel, file_plan, clipboard_files, clipboard_clear, drag_keys, still_there, update_check, update_load, update_progress, update_forget, update_apply, usage_open, usage_progress, usage_exact, usage_view, usage_find, usage_path, usage_lists, usage_types, usage_advice, usage_clean, usage_gone, usage_redirect, usage_link, usage_sleep_off, usage_drop, desk_can_pin, desk_pin, shell_verb, drag_out
        ])
        .setup(move |app| {
            let win = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()));
            // The end-to-end check presses the buttons through this port; ordinary builds do not have it.
            #[cfg(feature = "e2e")]
            let win = win.additional_browser_args("--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --remote-debugging-port=9222");
            let win = win
                .title("Space.explore")
                .inner_size(1440.0, 860.0)
                .min_inner_size(720.0, 480.0)
                .decorations(false)
                .transparent(true)
                .shadow(true)
                .background_color(tauri::window::Color(0, 0, 0, 0))
                .visible(!hidden)
                .build()?;
            shell::clear_backing(hwnd(&win));
            clear_later(app.handle().clone());
            let news = app.handle().clone();
            let _ = run::SINK.set(Box::new(move |r| {
                let _ = news.emit("run-state", r);
            }));
            run_asked(&args);
            // Later launches (a folder opened from another program, Win+E) arrive here.
            let later = app.handle().clone();
            shell::serve_single(move |argv| {
                if shell::probe_hit(&argv) {
                    return;
                }
                // Without a click or a key, and without coming to the front: another program may be in use right now.
                if run_asked(&argv) {
                    return;
                }
                // The installer asks to close for an update; it asks again until the file operations are over.
                if argv.iter().any(|a| a == "--quit") {
                    if OPS.lock().unwrap().is_empty() {
                        later.exit(0);
                    }
                    return;
                }
                let shown = later.clone();
                let _ = later.run_on_main_thread(move || show_main(&shown));
                if let Some(p) = first_path(&argv) {
                    let _ = later.emit("open-path", p);
                }
            });
            if shell::fm_status().1 {
                watch_win_e(app.handle(), true);
            }
            shell::set_accent(hwnd(&win), 4, (28, 29, 33, 100));

            let show = MenuItem::with_id(app, "show", shell::tr("Показати Space.explore", "Show Space.explore"), true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", shell::tr("Вихід", "Quit"), true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &quit])?;
            let mut tray = TrayIconBuilder::with_id("main").tooltip("Space.explore").menu(&menu).show_menu_on_left_click(false);
            if let Ok(icon) = tray_icon(false) {
                tray = tray.icon(icon);
            }
            tray.on_menu_event(|app, ev| match ev.id.as_ref() {
                "show" => show_main(app),
                "quit" => app.exit(0),
                _ => {}
            })
            .on_tray_icon_event(|tray, ev| {
                if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = ev {
                    show_main(tray.app_handle());
                }
            })
            .build(app)?;

            // Name index: built in the background at startup and refreshed every 20 minutes.
            // The Recycle Bin is read before that, so it opens at once later.
            std::thread::spawn(|| {
                core::trash_list(&shell::bin_roots(), shell::my_sid().as_deref(), &|_| {});
            });
            std::thread::spawn(|| loop {
                core::rebuild_index(&index_roots());
                std::thread::sleep(std::time::Duration::from_secs(20 * 60));
            });

            // Changes in open folders: collected and reported to the interface at most four times a second.
            let handle = app.handle().clone();
            std::thread::spawn(move || loop {
                std::thread::sleep(std::time::Duration::from_millis(250));
                for p in 0..2 {
                    if DIRTY[p].swap(false, Ordering::Relaxed) {
                        let _ = handle.emit("fs-changed", p);
                    }
                }
            });
            Ok(())
        })
        .on_window_event(|window, ev| {
            match ev {
                WindowEvent::CloseRequested { api, .. } => {
                    if CLOSE_TO_TRAY.load(Ordering::Relaxed) {
                        api.prevent_close();
                        let _ = window.hide();
                    }
                }
                // After any resize, scale change or return of the window the backing under the glass is cleared.
                WindowEvent::Resized(_) | WindowEvent::ScaleFactorChanged { .. } | WindowEvent::Focused(true) => {
                    shell::clear_backing(window.hwnd().map(|h| h.0 as isize).unwrap_or(0));
                    clear_later(window.app_handle().clone());
                }
                _ => {}
            }
        })
        .run(tauri::generate_context!())
        .expect("Space.explore failed to start");
}
