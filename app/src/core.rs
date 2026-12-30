// The core: reading folders, folder sizes, search, reading files. Standard library only.
use serde::Serialize;
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU64, AtomicUsize, Ordering};
use std::sync::Mutex;

/// Jobs numbered below this are cancelled (the user has left the folder).
pub static CANCEL_BELOW: AtomicU64 = AtomicU64::new(0);
fn cancelled(gen: u64) -> bool {
    gen < CANCEL_BELOW.load(Ordering::Relaxed)
}

/// While something the user is waiting for reads the disk, the background name index stands aside.
pub static FOREGROUND: AtomicUsize = AtomicUsize::new(0);
pub struct Urgent;
impl Urgent {
    pub fn new() -> Urgent {
        FOREGROUND.fetch_add(1, Ordering::SeqCst);
        Urgent
    }
}
impl Drop for Urgent {
    fn drop(&mut self) {
        FOREGROUND.fetch_sub(1, Ordering::SeqCst);
    }
}

pub const ATTR_HIDDEN: u32 = 0x2;
pub const ATTR_DIR: u32 = 0x10;
pub const ATTR_REPARSE: u32 = 0x400;

/// A folder entry. Field names are short so large folders reach the interface faster.
#[derive(Serialize)]
pub struct Entry {
    pub n: String, // name
    pub d: bool,   // is a folder
    pub s: u64,    // size
    pub m: i64,    // modified, ms since 1970
    pub a: u32,    // Windows attributes
}

#[cfg(windows)]
fn meta(md: &fs::Metadata) -> (u32, u64, i64) {
    use std::os::windows::fs::MetadataExt;
    // Windows time: hundreds of nanoseconds since 1601.
    (md.file_attributes(), md.file_size(), (md.last_write_time() / 10_000) as i64 - 11_644_473_600_000)
}
#[cfg(not(windows))]
fn meta(md: &fs::Metadata) -> (u32, u64, i64) {
    let ms = md.modified().ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map(|d| d.as_millis() as i64).unwrap_or(0);
    (if md.is_dir() { ATTR_DIR } else { 0 }, md.len(), ms)
}

pub fn list_dir(path: &str) -> Result<Vec<Entry>, String> {
    let _urgent = Urgent::new();
    let rd = fs::read_dir(path).map_err(|e| e.to_string())?;
    let mut out = Vec::with_capacity(256);
    for ent in rd.flatten() {
        // On Windows this data already came with the name: no extra disk access.
        let Ok(md) = ent.metadata() else { continue };
        let (a, s, m) = meta(&md);
        let d = a & ATTR_DIR != 0;
        out.push(Entry { n: ent.file_name().to_string_lossy().into_owned(), d, s: if d { 0 } else { s }, m, a });
    }
    Ok(out)
}

/// Size of a folder with everything in it. Several threads work through a shared queue of folders.
pub fn dir_size(path: &str, gen: u64) -> Option<u64> {
    let queue = Mutex::new(vec![PathBuf::from(path)]);
    let total = AtomicU64::new(0);
    let busy = AtomicUsize::new(0);
    let threads = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(4).clamp(2, 8);
    std::thread::scope(|sc| {
        for _ in 0..threads {
            sc.spawn(|| loop {
                if cancelled(gen) {
                    return;
                }
                let next = {
                    let mut q = queue.lock().unwrap();
                    let p = q.pop();
                    if p.is_some() {
                        busy.fetch_add(1, Ordering::SeqCst);
                    }
                    p
                };
                let Some(dir) = next else {
                    if busy.load(Ordering::SeqCst) == 0 {
                        return;
                    }
                    std::thread::yield_now();
                    continue;
                };
                let mut sum = 0u64;
                let mut sub = Vec::new();
                if let Ok(rd) = fs::read_dir(&dir) {
                    for ent in rd.flatten() {
                        let Ok(md) = ent.metadata() else { continue };
                        let (a, s, _) = meta(&md);
                        if a & ATTR_REPARSE != 0 {
                            continue; // links and junctions are not followed, or the walk could loop
                        }
                        if a & ATTR_DIR != 0 {
                            sub.push(ent.path());
                        } else {
                            sum += s;
                        }
                    }
                }
                total.fetch_add(sum, Ordering::Relaxed);
                if !sub.is_empty() {
                    queue.lock().unwrap().append(&mut sub);
                }
                busy.fetch_sub(1, Ordering::SeqCst);
            });
        }
    });
    if cancelled(gen) {
        None
    } else {
        Some(total.load(Ordering::Relaxed))
    }
}

/// A mask as in Total Commander: * and ?, several separated by ";". Without wildcards it is a substring search.
pub struct Mask(Vec<(Vec<char>, bool)>);
impl Mask {
    pub fn new(mask: &str) -> Mask {
        let parts: Vec<_> = mask
            .split(|c| c == ';' || c == '|')
            .map(|s| s.trim())
            .filter(|s| !s.is_empty())
            .map(|s| if s == "*.*" { "*" } else { s })
            .map(|s| (s.to_lowercase().chars().collect::<Vec<_>>(), s.contains('*') || s.contains('?')))
            .collect();
        Mask(parts)
    }
    pub fn matches(&self, name: &str) -> bool {
        if self.0.is_empty() {
            return true;
        }
        let low: Vec<char> = name.to_lowercase().chars().collect();
        self.0.iter().any(|(p, wild)| {
            if *wild {
                wild_match(p, &low)
            } else {
                low.windows(p.len().max(1)).any(|w| w == &p[..]) || p.is_empty()
            }
        })
    }
}
fn wild_match(p: &[char], s: &[char]) -> bool {
    let (mut pi, mut si, mut star, mut mark) = (0, 0, usize::MAX, 0);
    while si < s.len() {
        if pi < p.len() && (p[pi] == '?' || p[pi] == s[si]) {
            pi += 1;
            si += 1;
        } else if pi < p.len() && p[pi] == '*' {
            star = pi;
            mark = si;
            pi += 1;
        } else if star != usize::MAX {
            pi = star + 1;
            mark += 1;
            si = mark;
        } else {
            return false;
        }
    }
    while pi < p.len() && p[pi] == '*' {
        pi += 1;
    }
    pi == p.len()
}

#[derive(Serialize)]
pub struct Found {
    pub p: String, // folder it lies in
    pub n: String,
    pub d: bool,
    pub s: u64,
    pub m: i64,
    pub a: u32,
}
const MAX_FOUND: usize = 50_000;

fn contains_text(path: &Path, size: u64, needle: &[u8]) -> bool {
    if size > 64 * 1024 * 1024 || size < needle.len() as u64 {
        return false;
    }
    let Ok(mut data) = fs::read(path) else { return false };
    data.make_ascii_lowercase();
    data.windows(needle.len()).any(|w| w == needle)
}

pub fn search(root: &str, mask: &str, text: &str, hidden: bool, files_only: bool, gen: u64) -> Vec<Found> {
    let mask = Mask::new(mask);
    let needle = text.to_lowercase().into_bytes();
    let mut out = Vec::new();
    let mut stack = vec![PathBuf::from(root)];
    while let Some(dir) = stack.pop() {
        if cancelled(gen) || out.len() >= MAX_FOUND {
            break;
        }
        let Ok(rd) = fs::read_dir(&dir) else { continue };
        let parent = dir.to_string_lossy().into_owned();
        for ent in rd.flatten() {
            let Ok(md) = ent.metadata() else { continue };
            let (a, s, m) = meta(&md);
            if !hidden && a & ATTR_HIDDEN != 0 {
                continue;
            }
            let d = a & ATTR_DIR != 0;
            if d && a & ATTR_REPARSE == 0 {
                stack.push(ent.path());
            }
            if d && (files_only || !needle.is_empty()) {
                continue;
            }
            let name = ent.file_name().to_string_lossy().into_owned();
            if !mask.matches(&name) {
                continue;
            }
            if !needle.is_empty() && !contains_text(&ent.path(), s, &needle) {
                continue;
            }
            out.push(Found { p: parent.clone(), n: name, d, s: if d { 0 } else { s }, m, a });
        }
    }
    out
}

#[derive(Serialize)]
pub struct Text {
    pub text: String,
    pub size: u64,
    pub truncated: bool,
    pub binary: bool,
    pub head: Vec<u8>, // first bytes for the hex view
}

pub fn read_text(path: &str, max: usize) -> Result<Text, String> {
    let mut f = fs::File::open(path).map_err(|e| e.to_string())?;
    let size = f.metadata().map(|m| m.len()).unwrap_or(0);
    let mut buf = Vec::with_capacity(max.min(size as usize) + 1);
    f.by_ref().take(max as u64).read_to_end(&mut buf).map_err(|e| e.to_string())?;
    let utf16 = buf.starts_with(&[0xFF, 0xFE]);
    let binary = !utf16 && buf.iter().take(4096).any(|&b| b == 0);
    let text = if binary {
        String::new()
    } else if utf16 {
        let units: Vec<u16> = buf[2..].chunks_exact(2).map(|c| u16::from_le_bytes([c[0], c[1]])).collect();
        String::from_utf16_lossy(&units)
    } else {
        String::from_utf8_lossy(buf.strip_prefix(&[0xEF, 0xBB, 0xBF]).unwrap_or(&buf)).into_owned()
    };
    let head = if binary { buf.iter().take(1024).copied().collect() } else { Vec::new() };
    Ok(Text { text, size, truncated: size > buf.len() as u64, binary, head })
}

pub fn read_b64(path: &str, max: u64) -> Result<String, String> {
    use base64::Engine;
    let size = fs::metadata(path).map_err(|e| e.to_string())?.len();
    if size > max {
        return Err(crate::shell::tr("файл завеликий для перегляду", "the file is too large to preview").into());
    }
    Ok(base64::engine::general_purpose::STANDARD.encode(fs::read(path).map_err(|e| e.to_string())?))
}

/// Renames a batch. Returns the list of errors; pairs that succeeded are already renamed.
pub fn rename_many(pairs: &[(String, String)]) -> Vec<String> {
    let mut errors = Vec::new();
    for (from, to) in pairs {
        if from == to {
            continue;
        }
        if Path::new(to).exists() && !from.eq_ignore_ascii_case(to) {
            errors.push(format!("{to}: {}", crate::shell::tr("уже існує", "already exists")));
            continue;
        }
        if let Err(e) = fs::rename(from, to) {
            errors.push(format!("{from}: {e}"));
        }
    }
    errors
}

// ───── name index for instant search ─────
// All file names sit in one string separated by newlines: a search is a single pass over memory.
pub struct Index {
    pub dirs: Vec<String>,
    names: String,   // as on disk
    lower: String,   // lowercase, the one we search
    off_n: Vec<u32>, // start of each name in names; the end comes last
    off_l: Vec<u32>, // start of each name in lower; the end comes last
    pub parent: Vec<u32>,
    pub is_dir: Vec<bool>,
    pub units: Vec<u32>, // the space it takes, in 4 KB; a folder has one only if its contents are not in the index
}
/// The space a compressed or sparse file really takes; set by the Windows part.
pub static REAL_SIZE: std::sync::OnceLock<fn(&Path) -> Option<u64>> = std::sync::OnceLock::new();
fn units(path: impl FnOnce() -> PathBuf, a: u32, size: u64) -> u32 {
    // Files that live in the cloud take nothing here until they are opened; the smallest sit inside the file table.
    if a & (0x1000 | 0x40000 | 0x400000) != 0 || size <= 600 {
        return 0;
    }
    let real = if a & (0x200 | 0x800) != 0 && size > 1 << 20 { REAL_SIZE.get().and_then(|f| f(&path())).unwrap_or(size) } else { size };
    real.div_ceil(4096).min(u32::MAX as u64) as u32
}
pub static INDEX: std::sync::RwLock<Option<std::sync::Arc<Index>>> = std::sync::RwLock::new(None);
pub static INDEX_BUILDING: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
pub static INDEX_SEEN: AtomicU64 = AtomicU64::new(0);
/// Stops the urgent walk under way: a faster way has been found.
pub static STOP: AtomicBool = AtomicBool::new(false);
const SKIP_DIRS: [&str; 5] = ["$recycle.bin", "system volume information", "winsxs", "$windows.~bt", "$windows.~ws"];

impl Index {
    pub fn len(&self) -> usize {
        self.parent.len()
    }
    pub fn name(&self, i: usize) -> &str {
        &self.names[self.off_n[i] as usize..self.off_n[i + 1] as usize - 1]
    }
    /// Walks the roots on several threads and builds the index. Someone waits for an `urgent` one: it does not give way to others.
    pub fn build(roots: &[String], urgent: bool, seen: &AtomicU64) -> Index {
        seen.store(0, Ordering::Relaxed);
        // A folder that search skips is still walked, for its size alone: that goes to the counter it carries.
        type Sum = std::sync::Arc<AtomicU64>;
        let queue = Mutex::new(roots.iter().map(|r| (PathBuf::from(r), None::<Sum>)).collect::<Vec<_>>());
        let busy = AtomicUsize::new(0);
        let threads = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(4).clamp(2, 12);
        let parts: Vec<Vec<(String, Vec<(String, bool, u32, Option<Sum>)>)>> = std::thread::scope(|sc| {
            let handles: Vec<_> = (0..threads)
                .map(|_| {
                    sc.spawn(|| {
                        let mut out = Vec::new();
                        loop {
                            if urgent && STOP.load(Ordering::Relaxed) {
                                return out;
                            }
                            while !urgent && FOREGROUND.load(Ordering::Relaxed) > 0 {
                                std::thread::sleep(std::time::Duration::from_millis(15));
                            }
                            let next = {
                                let mut q = queue.lock().unwrap();
                                let p = q.pop();
                                if p.is_some() {
                                    busy.fetch_add(1, Ordering::SeqCst);
                                }
                                p
                            };
                            let Some((dir, sum)) = next else {
                                if busy.load(Ordering::SeqCst) == 0 {
                                    return out;
                                }
                                std::thread::sleep(std::time::Duration::from_millis(1));
                                continue;
                            };
                            let mut items = Vec::new();
                            let mut sub = Vec::new();
                            if let Ok(rd) = fs::read_dir(&dir) {
                                for ent in rd.flatten() {
                                    let Ok(md) = ent.metadata() else { continue };
                                    let (a, size, _) = meta(&md);
                                    let d = a & ATTR_DIR != 0;
                                    let take = if d { 0 } else { units(|| ent.path(), a, size) };
                                    let enter = d && a & ATTR_REPARSE == 0;
                                    if let Some(sum) = &sum {
                                        sum.fetch_add(take as u64, Ordering::Relaxed);
                                        if enter {
                                            sub.push((ent.path(), Some(sum.clone())));
                                        }
                                        continue;
                                    }
                                    let name = ent.file_name().to_string_lossy().into_owned();
                                    let apart = (enter && SKIP_DIRS.contains(&name.to_lowercase().as_str())).then(Sum::default);
                                    if enter {
                                        sub.push((ent.path(), apart.clone()));
                                    }
                                    items.push((name, d, take, apart));
                                }
                            }
                            seen.fetch_add(items.len() as u64, Ordering::Relaxed);
                            if !items.is_empty() {
                                out.push((dir.to_string_lossy().into_owned(), items));
                            }
                            if !sub.is_empty() {
                                queue.lock().unwrap().append(&mut sub);
                            }
                            busy.fetch_sub(1, Ordering::SeqCst);
                        }
                    })
                })
                .collect();
            handles.into_iter().map(|h| h.join().unwrap_or_default()).collect()
        });
        let total: usize = parts.iter().flatten().map(|(_, v)| v.len()).sum();
        let mut ix = Index { dirs: Vec::new(), names: String::new(), lower: String::new(), off_n: Vec::with_capacity(total + 1), off_l: Vec::with_capacity(total + 1), parent: Vec::with_capacity(total), is_dir: Vec::with_capacity(total), units: Vec::with_capacity(total) };
        for (dir, items) in parts.into_iter().flatten() {
            let id = ix.dirs.len() as u32;
            ix.dirs.push(dir);
            for (name, d, take, apart) in items {
                ix.off_n.push(ix.names.len() as u32);
                ix.off_l.push(ix.lower.len() as u32);
                ix.lower.push_str(&name.to_lowercase());
                ix.lower.push('\n');
                ix.names.push_str(&name);
                ix.names.push('\n');
                ix.parent.push(id);
                ix.is_dir.push(d);
                ix.units.push(apart.map(|s| s.load(Ordering::Relaxed).min(u32::MAX as u64) as u32).unwrap_or(take));
            }
        }
        ix.off_n.push(ix.names.len() as u32);
        ix.off_l.push(ix.lower.len() as u32);
        ix
    }

    /// All query words must occur in the name. With * or ? the query works as a mask.
    /// root limits the search to a folder and everything in it.
    pub fn search(&self, query: &str, root: Option<&str>, limit: usize) -> Vec<Found> {
        let q = query.trim().to_lowercase();
        if q.is_empty() {
            return Vec::new();
        }
        let allowed: Option<Vec<bool>> = root.map(|r| {
            let r = r.trim_end_matches('\\').to_lowercase();
            self.dirs.iter().map(|d| { let d = d.to_lowercase(); let d = d.trim_end_matches('\\'); d == r || (d.starts_with(&r) && matches!(d.as_bytes().get(r.len()), Some(b'\\') | Some(b'/'))) }).collect()
        });
        let ok_dir = |i: usize| allowed.as_ref().map(|a| a[self.parent[i] as usize]).unwrap_or(true);
        let name_l = |i: usize| &self.lower[self.off_l[i] as usize..self.off_l[i + 1] as usize - 1];
        let mut hits: Vec<usize> = Vec::new();
        const CAP: usize = 20_000;
        if q.contains('*') || q.contains('?') {
            let mask = Mask::new(&q);
            for i in 0..self.len() {
                if ok_dir(i) && mask.matches(name_l(i)) {
                    hits.push(i);
                    if hits.len() >= CAP { break; }
                }
            }
        } else {
            let words: Vec<&str> = q.split_whitespace().collect();
            let first = words.iter().max_by_key(|w| w.len()).copied().unwrap_or("");
            let mut pos = 0usize;
            while let Some(h) = self.lower[pos..].find(first) {
                let at = (pos + h) as u32;
                let i = self.off_l.partition_point(|&o| o <= at) - 1;
                pos = self.off_l[i + 1] as usize;
                if i < self.len() && ok_dir(i) && words.iter().all(|w| name_l(i).contains(w)) {
                    hits.push(i);
                    if hits.len() >= CAP { break; }
                }
                if pos >= self.lower.len() { break; }
            }
        }
        // Exact name first, then names starting with the query, then shorter ones.
        let rank = |i: usize| { let n = name_l(i); (if n == q { 0 } else if n.starts_with(&q) { 1 } else { 2 }, n.len()) };
        hits.sort_by_key(|&i| rank(i));
        hits.truncate(limit);
        hits.into_iter().map(|i| Found { p: self.dirs[self.parent[i] as usize].clone(), n: self.names[self.off_n[i] as usize..self.off_n[i + 1] as usize - 1].to_string(), d: self.is_dir[i], s: 0, m: 0, a: if self.is_dir[i] { ATTR_DIR } else { 0 } }).collect()
    }
}

/// Rebuilds the index and swaps it in. While it builds, search keeps using the previous one.
pub fn rebuild_index(roots: &[String]) {
    if INDEX_BUILDING.swap(true, Ordering::SeqCst) {
        return;
    }
    let ix = Index::build(roots, false, &INDEX_SEEN);
    *INDEX.write().unwrap() = Some(std::sync::Arc::new(ix));
    INDEX_BUILDING.store(false, Ordering::SeqCst);
}

// ───── copying and moving: what is already there ─────
#[derive(Serialize, serde::Deserialize, Clone, Debug, PartialEq)]
pub struct Item {
    pub src: String,
    pub dst: String, // destination folder
    #[serde(default)]
    pub name: String, // new name, if needed
}
/// A file that already has a namesake in the destination: sizes and dates of both, for the question.
#[derive(Serialize, Debug)]
pub struct Clash {
    pub src: String,
    pub dst: String,
    pub name: String,
    pub s1: u64,
    pub m1: i64,
    pub s2: u64,
    pub m2: i64,
    pub mixed: bool, // a file meets a folder: one cannot replace the other
}
#[derive(Serialize, Default, Debug)]
pub struct Plan {
    pub items: Vec<Item>,     // nothing in the way
    pub clashes: Vec<Clash>,  // to be asked about
    pub merged: Vec<String>,  // moved folders that join a namesake: left empty, they are removed at the end
    pub bad: Vec<String>,     // impossible: a folder into itself, or unreadable
}
/// Compares the items with what the destination holds. Folders with the same name are joined,
/// so the question is asked about the files inside them, not about the folders.
pub fn plan(items: &[Item], moving: bool) -> Plan {
    let mut out = Plan::default();
    let mut todo: Vec<Item> = items.iter().rev().cloned().collect();
    let low = |p: &Path| p.to_string_lossy().trim_end_matches(['\\', '/']).to_lowercase();
    while let Some(it) = todo.pop() {
        let src = Path::new(&it.src);
        let name = if it.name.is_empty() { src.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default() } else { it.name.clone() };
        let target = Path::new(&it.dst).join(&name);
        let Ok(a) = fs::symlink_metadata(src) else {
            out.bad.push(it.src);
            continue;
        };
        if low(src) == low(&target) {
            if !moving {
                out.items.push(it); // a copy next to the original gets a new name
            }
            continue;
        }
        if a.is_dir() && (format!("{}/", low(Path::new(&it.dst))).replace('\\', "/")).starts_with(&format!("{}/", low(src)).replace('\\', "/")) {
            out.bad.push(it.src);
            continue;
        }
        let Ok(b) = fs::symlink_metadata(&target) else {
            out.items.push(it);
            continue;
        };
        if a.is_dir() && b.is_dir() {
            let Ok(children) = fs::read_dir(src) else {
                out.bad.push(it.src);
                continue;
            };
            let dst = target.to_string_lossy().into_owned();
            let mut inside: Vec<Item> = children.flatten().map(|c| Item { src: c.path().to_string_lossy().into_owned(), dst: dst.clone(), name: String::new() }).collect();
            inside.sort_by(|x, y| y.src.cmp(&x.src));
            todo.extend(inside);
            if moving {
                out.merged.push(it.src);
            }
            continue;
        }
        let ms = |m: &fs::Metadata| m.modified().ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map(|d| d.as_millis() as i64).unwrap_or(0);
        out.clashes.push(Clash { s1: a.len(), m1: ms(&a), s2: b.len(), m2: ms(&b), mixed: a.is_dir() != b.is_dir(), src: it.src, dst: it.dst, name });
    }
    out
}

// ───── Win held or not ─────
/// Tells whether a key was pressed together with Win. The release of Win can pass unseen (the screen was locked
/// with Win+L, a remote desktop took the keys), so the remembered state alone is never trusted: Windows must agree
/// that the key is held, and after a pause the state starts anew.
pub struct WinChord {
    down: bool,
    last: u64,
}
impl WinChord {
    pub const fn new() -> WinChord {
        WinChord { down: false, last: 0 }
    }
    /// Called for every key event. `is_win`: the event is of a Win key; `pressed`: it went down; `now`: ms;
    /// `held`: Windows reports Win as held. True when this is a press made with Win.
    pub fn key(&mut self, is_win: bool, pressed: bool, now: u64, held: bool) -> bool {
        if now.saturating_sub(self.last) > 1500 {
            self.down = false; // a key that is held repeats far more often
        }
        self.last = now;
        if is_win {
            self.down = pressed;
            return false;
        }
        if !held {
            self.down = false;
        }
        pressed && self.down
    }
}

// ───── pictures ─────
/// Windows bitmaps come as BGRA with the color already multiplied by the transparency; PNG wants plain RGBA.
/// A picture whose transparency is zero everywhere simply does not use it.
pub fn bgra_to_rgba(px: &mut [u8]) {
    let opaque = px.chunks_exact(4).all(|p| p[3] == 0);
    for p in px.chunks_exact_mut(4) {
        p.swap(0, 2);
        if opaque {
            p[3] = 255;
        } else if p[3] != 0 && p[3] != 255 {
            let a = p[3] as u32;
            for c in &mut p[..3] {
                *c = ((*c as u32 * 255 + a / 2) / a).min(255) as u8;
            }
        }
    }
}
pub fn png(w: u32, h: u32, rgba: &[u8]) -> Option<Vec<u8>> {
    let mut out = Vec::new();
    let mut enc = png::Encoder::new(&mut out, w, h);
    enc.set_color(png::ColorType::Rgba);
    enc.set_depth(png::BitDepth::Eight);
    enc.set_compression(png::Compression::Fast);
    let mut wr = enc.write_header().ok()?;
    wr.write_image_data(rgba).ok()?;
    wr.finish().ok()?;
    Some(out)
}

// ───── Recycle Bin ─────
/// An item in the Recycle Bin. `p` is the folder it was deleted from, `rid` is the file that holds it now.
#[derive(Serialize, Clone)]
pub struct Trashed {
    pub n: String,
    pub p: String,
    pub d: bool,
    pub s: u64,
    pub m: i64, // deleted, ms since 1970
    pub a: u32,
    pub rid: String,
}

/// Reads a `$I` record of the Recycle Bin: original path, size, deletion time.
pub fn parse_trash_info(b: &[u8]) -> Option<(String, u64, i64)> {
    if b.len() < 28 {
        return None;
    }
    let num = |i: usize| u64::from_le_bytes(b[i..i + 8].try_into().unwrap());
    let name: &[u8] = match num(0) {
        1 => &b[24..],
        2 => {
            let chars = u32::from_le_bytes(b[24..28].try_into().unwrap()) as usize;
            b.get(28..28 + chars.checked_mul(2)?)?
        }
        _ => return None,
    };
    let wide: Vec<u16> = name.chunks_exact(2).map(|c| u16::from_le_bytes([c[0], c[1]])).take_while(|&c| c != 0).collect();
    let path = String::from_utf16_lossy(&wide);
    if path.is_empty() {
        return None;
    }
    Some((path, num(8), (num(16) / 10_000) as i64 - 11_644_473_600_000))
}

/// Records already read. A record never changes after it is written, so the next listing reads only the new ones.
static TRASH_SEEN: std::sync::Mutex<Option<std::collections::HashMap<PathBuf, Trashed>>> = std::sync::Mutex::new(None);

/// Everything in the Recycle Bin of the given drives ("C:\\", "D:\\"). `me` is the user's own folder in the bin (the SID): an
/// administrator's copy could read the others too. Every record is a small file, and the antivirus looks at each one, so thousands
/// take seconds the first time. That is why the newest are read first, `part` gets what is ready, and nothing is read twice.
pub fn trash_list(roots: &[String], me: Option<&str>, part: &(dyn Fn(&[Trashed]) + Sync)) -> Vec<Trashed> {
    let _urgent = Urgent::new();
    // 1. Which records have their item: taken from the folder listing alone, no extra disk access per file.
    let mut jobs: Vec<(PathBuf, PathBuf, bool, Option<std::time::SystemTime>)> = std::thread::scope(|sc| {
        let handles: Vec<_> = roots
            .iter()
            .map(|root| {
                sc.spawn(move || {
                    let mut jobs = Vec::new();
                    let Ok(users) = fs::read_dir(Path::new(root).join("$Recycle.Bin")) else { return jobs };
                    for user in users.flatten() {
                        if me.is_some_and(|me| !user.file_name().to_string_lossy().eq_ignore_ascii_case(me)) {
                            continue;
                        }
                        let dir = user.path();
                        let Ok(items) = fs::read_dir(&dir) else { continue };
                        let mut data = std::collections::HashMap::new();
                        let mut records = Vec::new();
                        for item in items.flatten() {
                            let name = item.file_name().to_string_lossy().into_owned();
                            if let Some(rest) = name.strip_prefix("$R") {
                                data.insert(rest.to_string(), item.file_type().map(|t| t.is_dir()).unwrap_or(false));
                            } else if name.starts_with("$I") {
                                records.push((name, item.metadata().and_then(|m| m.modified()).ok()));
                            }
                        }
                        for (name, time) in records {
                            if let Some(&is_dir) = data.get(&name[2..]) {
                                jobs.push((dir.join(&name), dir.join(format!("$R{}", &name[2..])), is_dir, time));
                            }
                        }
                    }
                    jobs
                })
            })
            .collect();
        handles.into_iter().flat_map(|h| h.join().unwrap_or_default()).collect()
    });
    jobs.sort_by_key(|j| std::cmp::Reverse(j.3));
    // 2. The records themselves: the ones known from the last time, then the new ones on several threads.
    let seen = TRASH_SEEN.lock().unwrap().take().unwrap_or_default();
    let mut known = std::collections::HashMap::with_capacity(jobs.len());
    let mut fresh = Vec::new();
    for job in jobs {
        match seen.get(&job.0) {
            Some(t) => {
                known.insert(job.0, t.clone());
            }
            None => fresh.push(job),
        }
    }
    let mut out: Vec<Trashed> = known.values().cloned().collect();
    if !out.is_empty() && !fresh.is_empty() {
        part(&out);
    }
    let threads = std::thread::available_parallelism().map(|n| n.get() * 2).unwrap_or(8).clamp(4, 16);
    let mut start = 0;
    while start < fresh.len() {
        let end = (start + if start == 0 { 200 } else { 1500 }).min(fresh.len());
        let batch = &fresh[start..end];
        let next = AtomicUsize::new(0);
        let read: Vec<(PathBuf, Trashed)> = std::thread::scope(|sc| {
            let handles: Vec<_> = (0..threads.min(batch.len()))
                .map(|_| {
                    sc.spawn(|| {
                        let mut out = Vec::new();
                        while let Some((record, data, is_dir, _)) = batch.get(next.fetch_add(1, Ordering::Relaxed)) {
                            let Some((orig, size, deleted)) = fs::read(record).ok().and_then(|b| parse_trash_info(&b)) else { continue };
                            let cut = orig.rfind('\\').unwrap_or(0);
                            let mut from = orig[..cut].to_string();
                            if from.len() == 2 {
                                from.push('\\');
                            }
                            out.push((
                                record.clone(),
                                Trashed {
                                    n: orig[cut..].trim_start_matches('\\').to_string(),
                                    p: from,
                                    d: *is_dir,
                                    s: size,
                                    m: deleted,
                                    a: 0,
                                    rid: data.to_string_lossy().into_owned(),
                                },
                            ));
                        }
                        out
                    })
                })
                .collect();
            handles.into_iter().flat_map(|h| h.join().unwrap_or_default()).collect()
        });
        for (record, t) in read {
            out.push(t.clone());
            known.insert(record, t);
        }
        start = end;
        if start < fresh.len() {
            part(&out);
        }
    }
    *TRASH_SEEN.lock().unwrap() = Some(known);
    out
}

/// Deletes the items of the bin for good, several at a time, and reports how far it is. Windows does the same one file after
/// another and says nothing meanwhile. Returns what could not be deleted; a link inside is removed, never what it points to.
pub fn trash_clear(items: &[Trashed], cancel: &AtomicBool, report: &(dyn Fn(f64, &str) + Sync)) -> usize {
    // The largest first, so that one big folder is not left alone at the end.
    let mut items: Vec<&Trashed> = items.iter().collect();
    items.sort_by_key(|t| std::cmp::Reverse(t.s));
    let weight = |t: &Trashed| t.s + (1 << 20);
    let all: u64 = items.iter().map(|t| weight(t)).sum::<u64>().max(1);
    let (next, gone, left) = (AtomicUsize::new(0), AtomicU64::new(0), AtomicUsize::new(0));
    let threads = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(4).clamp(2, 8);
    std::thread::scope(|sc| {
        for _ in 0..threads.min(items.len()) {
            sc.spawn(|| {
                while let Some(t) = items.get(next.fetch_add(1, Ordering::Relaxed)) {
                    if cancel.load(Ordering::Relaxed) {
                        return;
                    }
                    let data = Path::new(&t.rid);
                    let name = data.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
                    let inside = data.components().any(|c| c.as_os_str().to_string_lossy().eq_ignore_ascii_case("$Recycle.Bin"));
                    let tell = |path: &Path| {
                        let what = if path.as_os_str().len() > t.rid.len() + 4 { path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default() } else { t.n.clone() };
                        report(gone.load(Ordering::Relaxed) as f64 / all as f64, &what);
                    };
                    // The \\?\ form reaches long paths and names that end with a dot or a space.
                    let full = if cfg!(windows) { PathBuf::from(format!(r"\\?\{}", t.rid)) } else { data.to_path_buf() };
                    if inside && name.starts_with("$R") && delete_tree(&full, cancel, &tell) {
                        let _ = fs::remove_file(data.with_file_name(format!("$I{}", &name[2..])));
                    } else if !cancel.load(Ordering::Relaxed) {
                        left.fetch_add(1, Ordering::Relaxed);
                    }
                    gone.fetch_add(weight(t), Ordering::Relaxed);
                }
            });
        }
    });
    left.into_inner()
}
fn delete_tree(path: &Path, cancel: &AtomicBool, tell: &dyn Fn(&Path)) -> bool {
    let Ok(meta) = path.symlink_metadata() else { return !path.exists() };
    tell(path);
    // A link to a folder and a junction count as links here, so nothing outside the bin is entered.
    let folder = meta.is_dir() && !meta.file_type().is_symlink();
    if folder {
        for item in fs::read_dir(path).into_iter().flatten().flatten() {
            if cancel.load(Ordering::Relaxed) {
                return false;
            }
            delete_tree(&item.path(), cancel, tell);
        }
    }
    for wait in [0, 30, 150] {
        std::thread::sleep(std::time::Duration::from_millis(wait));
        if fs::remove_file(path).is_ok() || fs::remove_dir(path).is_ok() || path.symlink_metadata().is_err() {
            return true;
        }
        if meta.permissions().readonly() {
            let mut p = meta.permissions();
            #[allow(clippy::permissions_set_readonly_false)]
            p.set_readonly(false);
            let _ = fs::set_permissions(path, p);
        }
    }
    false
}

/// After a restore or a delete: removes the `$I` records whose items are gone from the bin.
pub fn trash_forget(rids: &[String]) {
    for rid in rids {
        let data = Path::new(rid);
        let inside = data.components().any(|c| c.as_os_str().to_string_lossy().eq_ignore_ascii_case("$Recycle.Bin"));
        let name = data.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
        if inside && name.starts_with("$R") && !data.exists() {
            let _ = fs::remove_file(data.with_file_name(format!("$I{}", &name[2..])));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn masks() {
        assert!(Mask::new("*.png;*.jpg").matches("Фото.JPG"));
        assert!(!Mask::new("*.png").matches("a.png.txt"));
        assert!(Mask::new("звіт").matches("Мій Звіт 3.docx"));
        assert!(Mask::new("a?c*").matches("abcdef"));
        assert!(Mask::new("*.*").matches("noext"));
        assert!(Mask::new("").matches("x"));
    }
    #[test]
    fn sizes_and_search() {
        let d = std::env::temp_dir().join(format!("gc-test-{}", std::process::id()));
        fs::create_dir_all(d.join("a/b")).unwrap();
        fs::write(d.join("a/one.txt"), b"Hello World").unwrap();
        fs::write(d.join("a/b/two.md"), vec![0u8; 1000]).unwrap();
        let p = d.to_string_lossy().into_owned();
        assert_eq!(dir_size(&p, u64::MAX), Some(1011));
        assert_eq!(list_dir(&p).unwrap().len(), 1);
        assert_eq!(search(&p, "*.md", "", true, true, u64::MAX).len(), 1);
        assert_eq!(search(&p, "*", "hello w", true, true, u64::MAX).len(), 1);
        assert_eq!(search(&p, "*", "", true, false, u64::MAX).len(), 4);
        let t = read_text(&d.join("a/one.txt").to_string_lossy(), 5).unwrap();
        assert!(t.truncated && t.text == "Hello" && !t.binary);
        assert!(read_text(&d.join("a/b/two.md").to_string_lossy(), 100).unwrap().binary);
        fs::create_dir_all(d.join("c/Глибоко")).unwrap();
        fs::write(d.join("c/Глибоко/Звіт Березень.PDF"), b"x").unwrap();
        let ix = Index::build(&[p.clone()], true, &INDEX_SEEN);
        assert_eq!(ix.len(), 7);
        assert_eq!(ix.search("звіт", None, 10).len(), 1);
        assert_eq!(ix.search("берез зві", None, 10)[0].n, "Звіт Березень.PDF");
        assert_eq!(ix.search("*.pdf", None, 10).len(), 1);
        assert_eq!(ix.search("o", Some(&d.join("a").to_string_lossy()), 10).len(), 2); // one.txt, two.md
        assert_eq!(ix.search("o", Some(&d.join("a").join("b").to_string_lossy()), 10).len(), 1);
        assert!(ix.search("one", None, 10)[0].p.ends_with("a"));
        assert_eq!(ix.search("немає такого", None, 10).len(), 0);
        fs::remove_dir_all(d).unwrap();
    }

    #[test]
    fn trash_records() {
        let rec = |ver: u64, path: &str| {
            let mut b = Vec::new();
            b.extend(ver.to_le_bytes());
            b.extend(1234u64.to_le_bytes());
            b.extend(((11_644_473_600_000i64 + 5000) as u64 * 10_000).to_le_bytes());
            let wide: Vec<u16> = path.encode_utf16().chain(std::iter::once(0)).collect();
            if ver == 2 {
                b.extend((wide.len() as u32).to_le_bytes());
            }
            for c in &wide {
                b.extend(c.to_le_bytes());
            }
            if ver == 1 {
                b.resize(24 + 520, 0);
            }
            b
        };
        assert_eq!(parse_trash_info(&rec(2, "D:\\Робота\\звіт.txt")), Some(("D:\\Робота\\звіт.txt".to_string(), 1234, 5000)));
        assert_eq!(parse_trash_info(&rec(1, "C:\\a.txt")).unwrap().0, "C:\\a.txt");
        assert_eq!(parse_trash_info(&[0u8; 10]), None);

        let root = std::env::temp_dir().join(format!("se-trash-{}", std::process::id()));
        let bin = root.join("$Recycle.Bin").join("S-1-5-21-1");
        fs::create_dir_all(&bin).unwrap();
        fs::write(bin.join("$IAB12.txt"), rec(2, "D:\\Робота\\звіт.txt")).unwrap();
        fs::write(bin.join("$RAB12.txt"), b"x").unwrap();
        fs::write(bin.join("$IZZ99"), rec(2, "D:\\gone")).unwrap(); // a record without its item is skipped
        let list = trash_list(&[root.to_string_lossy().into_owned()], None, &|_| {});
        assert_eq!(list.len(), 1);
        assert_eq!((list[0].n.as_str(), list[0].p.as_str(), list[0].s, list[0].d), ("звіт.txt", "D:\\Робота", 1234, false));
        let rid = list[0].rid.clone();
        trash_forget(&[rid.clone()]);
        assert!(bin.join("$IAB12.txt").exists()); // the item is still there: the record stays
        fs::remove_file(&rid).unwrap();
        trash_forget(&[rid]);
        assert!(!bin.join("$IAB12.txt").exists());
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn pictures() {
        let mut px = vec![10, 20, 30, 0, 1, 2, 3, 0];
        bgra_to_rgba(&mut px); // no transparency in use: opaque
        assert_eq!(px, [30, 20, 10, 255, 3, 2, 1, 255]);
        let mut px = vec![0, 64, 128, 128, 5, 6, 7, 255];
        bgra_to_rgba(&mut px);
        assert_eq!(px, [255, 128, 0, 128, 7, 6, 5, 255]);
        let data = png(2, 1, &px).unwrap();
        assert_eq!(&data[1..4], b"PNG");
    }

    #[test]
    fn win_chord() {
        let mut c = WinChord::new();
        assert!(!c.key(false, true, 100, false)); // E alone
        c.key(true, true, 200, false);
        assert!(c.key(false, true, 300, true)); // Win+E
        assert!(!c.key(false, false, 350, true));
        assert!(c.key(false, true, 500, true)); // E again, Win still held
        c.key(true, false, 600, true);
        assert!(!c.key(false, true, 700, false));
        // The release was missed and Windows knows it: E alone does nothing.
        c.key(true, true, 1000, false);
        assert!(!c.key(false, true, 1100, false));
        // Locked with Win+L: Windows too may still say "held", but time has passed.
        c.key(true, true, 2000, false);
        c.key(false, true, 2050, true);
        assert!(!c.key(false, true, 9000, true));
        assert!(!c.key(false, true, 9100, true));
        c.key(true, true, 9200, true);
        assert!(c.key(false, true, 9300, true)); // and a real Win+E works again
    }

    #[test]
    fn copy_plan() {
        let root = std::env::temp_dir().join(format!("se-plan-{}", std::process::id()));
        let w = |p: &str, t: &str| {
            let p = root.join(p);
            fs::create_dir_all(p.parent().unwrap()).unwrap();
            fs::write(p, t).unwrap();
        };
        w("a/one.txt", "1");
        w("a/two.txt", "22");
        w("a/dir/same.txt", "333");
        w("a/dir/new.txt", "4");
        w("a/thing", "file");
        w("b/two.txt", "2222");
        w("b/dir/same.txt", "x");
        w("b/thing/in.txt", "folder");
        let p = |s: &str| s.split('/').fold(root.clone(), |r, x| r.join(x)).to_string_lossy().into_owned();
        let it = |s: &str| Item { src: p(s), dst: p("b"), name: String::new() };
        let r = plan(&[it("a/one.txt"), it("a/two.txt"), it("a/dir"), it("a/thing"), it("a/gone")], true);
        let names: Vec<_> = r.items.iter().map(|i| i.src.clone()).collect();
        assert_eq!(names, [p("a/one.txt"), p("a/dir/new.txt")]);
        assert_eq!(r.items[1].dst, p("b/dir"));
        let c: Vec<_> = r.clashes.iter().map(|c| (c.name.as_str(), c.s1, c.s2, c.mixed)).collect();
        assert_eq!((c[0], c[1]), (("two.txt", 2, 4, false), ("same.txt", 3, 1, false)));
        assert!(c[2].3 && c.len() == 3);
        assert_eq!((r.merged, r.bad), (vec![p("a/dir")], vec![p("a/gone")]));
        // a folder into itself; a copy next to the original; a move onto itself
        let own = Item { src: p("a"), dst: p("a/dir"), name: String::new() };
        assert_eq!(plan(&[own], false).bad.len(), 1);
        let here = Item { src: p("b/two.txt"), dst: p("b"), name: String::new() };
        assert_eq!(plan(&[here.clone()], false).items.len(), 1);
        let r = plan(&[here], true);
        assert!(r.items.is_empty() && r.clashes.is_empty() && r.bad.is_empty());
        // "ab" is not inside "a"
        fs::create_dir_all(root.join("ab")).unwrap();
        assert!(plan(&[Item { src: p("a"), dst: p("ab"), name: String::new() }], false).bad.is_empty());
        let _ = fs::remove_dir_all(&root);
    }
}
