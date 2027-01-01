// Updates from GitHub: the number of the latest release, the download of its installer, the check of its sum, the start.
// The same way as in Space.pdf. There is always one installer, in a folder of its own; the new version deletes it when it starts.
use serde_json::Value;
use std::{ffi::c_void, fs::File, io::{Read, Write}, os::windows::fs::OpenOptionsExt, path::{Path, PathBuf}, sync::{atomic::{AtomicU64, Ordering::Relaxed}, Mutex}};
use windows::{core::{w, HSTRING, PCWSTR}, Win32::{Networking::WinHttp::*, Security::Cryptography::{BCryptCreateHash, BCryptDestroyHash, BCryptFinishHash, BCryptHashData, BCRYPT_HASH_HANDLE, BCRYPT_SHA256_ALG_HANDLE}}};

pub const NOW: &str = env!("CARGO_PKG_VERSION");
const API: &str = "https://api.github.com/repos/soobshoob/Space.explore/releases/latest";
/// The same facts as a small file of the release itself: this address has no limit of requests per hour, the API has.
const NOTE: &str = "https://github.com/soobshoob/Space.explore/releases/latest/download/update.json";
const FROM: &str = "https://github.com/soobshoob/Space.explore/releases/download/";
/// The name on the disk; in a release the file is called SpaceExplore-<version>-setup.exe.
const FILE: &str = "SpaceExplore-setup.exe";
const LIMIT: u64 = 200 << 20;

/// Where to ask. Only a build made for the end-to-end check on GitHub Actions can be pointed at another server.
fn source() -> (Vec<String>, String) {
    #[cfg(feature = "e2e")]
    if let Ok(base) = std::env::var("SPACE_EXPLORE_TEST_SERVER") {
        return (vec![format!("{base}/latest")], format!("{base}/"));
    }
    (vec![NOTE.into(), API.into()], FROM.into())
}

fn parts(v: &str) -> Option<[u32; 3]> {
    let mut o = [0; 3];
    let mut n = 0;
    for p in v.trim().trim_start_matches('v').split('.') {
        if n == 3 {
            return None;
        }
        o[n] = p.parse().ok()?;
        n += 1;
    }
    (n > 1).then_some(o)
}
pub fn newer(a: &str, b: &str) -> bool {
    matches!((parts(a), parts(b)), (Some(a), Some(b)) if a > b)
}

/// What has to be known about a release. The address and the sum are taken only from GitHub's answer and only for this repository.
#[derive(Clone, Debug, PartialEq)]
pub struct Release {
    pub version: String,
    pub url: String,
    pub sha: String,
    pub size: u64,
    pub news: Vec<News>,
}
/// What is new in one version, in the two languages of the interface.
#[derive(Clone, Debug, PartialEq, serde::Serialize)]
pub struct News {
    pub v: String,
    pub uk: Vec<String>,
    pub en: Vec<String>,
}
/// Only text, and not too much of it: it comes from the network and is shown as it is.
fn news(v: &Value) -> Vec<News> {
    let lines = |x: &Value| x.as_array().into_iter().flatten().filter_map(Value::as_str).take(12).map(|s| s.chars().take(300).collect()).collect();
    let one = |n: &Value| {
        let v = n["v"].as_str()?;
        parts(v)?;
        Some(News { v: v.into(), uk: lines(&n["uk"]), en: lines(&n["en"]) })
    };
    v.as_array().into_iter().flatten().take(12).filter_map(one).collect()
}
pub fn read(v: &Value, from: &str) -> Option<Release> {
    let version = v["tag_name"].as_str()?.trim_start_matches('v').to_string();
    parts(&version)?;
    let name = format!("SpaceExplore-{version}-setup.exe");
    let a = v["assets"].as_array()?.iter().find(|a| a["name"].as_str() == Some(&name))?;
    let url = a["browser_download_url"].as_str()?.to_string();
    let sha = a["digest"].as_str()?.strip_prefix("sha256:")?.to_lowercase();
    let size = a["size"].as_u64()?;
    (url.starts_with(from) && sha.len() == 64 && size > 0 && size < LIMIT).then(|| Release { version, url, sha, size, news: news(&v["news"]) })
}

static GOT: AtomicU64 = AtomicU64::new(0);
/// The downloaded and checked installer. The file is kept open, so nobody can replace or delete it before it starts.
static READY: Mutex<Option<(File, PathBuf)>> = Mutex::new(None);

struct H(*mut c_void);
impl Drop for H {
    fn drop(&mut self) {
        unsafe {
            let _ = WinHttpCloseHandle(self.0);
        }
    }
}
fn h(p: *mut c_void) -> Result<H, String> {
    if p.is_null() { Err(windows::core::Error::from_thread().to_string()) } else { Ok(H(p)) }
}

/// GET with the certificate check of Windows and its proxy settings. From https it never follows a redirect to http.
pub fn get(url: &str, limit: u64, mut each: impl FnMut(&[u8]) -> Result<(), String>) -> Result<(), String> {
    let (tls, rest) = match url.strip_prefix("https://") {
        Some(r) => (true, r),
        None => (false, url.strip_prefix("http://").ok_or("url")?),
    };
    let (host, path) = rest.split_once('/').ok_or("url")?;
    let (host, port) = match host.split_once(':') {
        Some((a, p)) => (a, p.parse().map_err(|_| "url")?),
        None => (host, if tls { 443 } else { 80 }),
    };
    let e = |e: windows::core::Error| e.to_string();
    unsafe {
        let s = h(WinHttpOpen(&HSTRING::from(format!("Space.explore/{NOW}")), WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY, PCWSTR::null(), PCWSTR::null(), 0))?;
        WinHttpSetTimeouts(s.0, 10_000, 10_000, 15_000, 30_000).map_err(e)?;
        let c = h(WinHttpConnect(s.0, &HSTRING::from(host), port, 0))?;
        let flags = if tls { WINHTTP_FLAG_SECURE } else { WINHTTP_OPEN_REQUEST_FLAGS(0) };
        let r = h(WinHttpOpenRequest(c.0, w!("GET"), &HSTRING::from(format!("/{path}")), PCWSTR::null(), PCWSTR::null(), std::ptr::null(), flags))?;
        WinHttpSendRequest(r.0, None, None, 0, 0, 0).map_err(e)?;
        WinHttpReceiveResponse(r.0, std::ptr::null_mut()).map_err(e)?;
        let (mut code, mut len) = (0u32, 4u32);
        WinHttpQueryHeaders(r.0, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER, PCWSTR::null(), Some(&mut code as *mut u32 as _), &mut len, std::ptr::null_mut()).map_err(e)?;
        if code != 200 {
            return Err(format!("HTTP {code}"));
        }
        let mut buf = vec![0u8; 64 << 10];
        let mut all = 0;
        loop {
            let mut n = 0;
            WinHttpReadData(r.0, buf.as_mut_ptr() as _, buf.len() as u32, &mut n).map_err(e)?;
            if n == 0 {
                return Ok(());
            }
            all += n as u64;
            if all > limit {
                return Err("size".into());
            }
            each(&buf[..n as usize])?;
        }
    }
}
fn latest_at(api: &str, from: &str) -> Result<Release, String> {
    let mut b = Vec::new();
    get(api, 4 << 20, |p| {
        b.extend_from_slice(p);
        Ok(())
    })?;
    read(&serde_json::from_slice(&b).map_err(|e| e.to_string())?, from).ok_or_else(|| "release".into())
}
pub fn latest() -> Result<Release, String> {
    let (places, from) = source();
    first_of(&places, &from)
}
/// Asks one place after another. An answer that never came is asked for once more: the network may have just woken up.
fn first_of(places: &[String], from: &str) -> Result<Release, String> {
    let mut why = String::from("url");
    for p in places {
        for again in [true, false] {
            match latest_at(p, from) {
                Ok(r) => return Ok(r),
                Err(e) => why = e,
            }
            if !again || why.starts_with("HTTP") || why == "release" {
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(1200));
        }
    }
    Err(why)
}
fn sha(f: &mut File) -> Result<String, String> {
    let io = |e: std::io::Error| e.to_string();
    unsafe {
        let mut k = BCRYPT_HASH_HANDLE::default();
        BCryptCreateHash(BCRYPT_SHA256_ALG_HANDLE, &mut k, None, None, 0).ok().map_err(|e| e.to_string())?;
        let r = (|| {
            let mut b = vec![0u8; 256 << 10];
            loop {
                let n = f.read(&mut b).map_err(io)?;
                if n == 0 {
                    break;
                }
                BCryptHashData(k, &b[..n], 0).ok().map_err(|e| e.to_string())?;
            }
            let mut o = [0u8; 32];
            BCryptFinishHash(k, &mut o, 0).ok().map_err(|e| e.to_string())?;
            Ok(o.iter().map(|b| format!("{b:02x}")).collect())
        })();
        let _ = BCryptDestroyHash(k);
        r
    }
}
fn dir() -> Option<PathBuf> {
    Some(PathBuf::from(std::env::var_os("LOCALAPPDATA")?).join("SpaceExplore-update"))
}
fn load_to(r: &Release, dir: &Path) -> Result<(), String> {
    let mut ready = READY.lock().unwrap();
    *ready = None;
    GOT.store(0, Relaxed);
    let e = |e: std::io::Error| e.to_string();
    std::fs::create_dir_all(dir).map_err(e)?;
    let path = dir.join(FILE);
    let done = (|| {
        let mut f = std::fs::OpenOptions::new().write(true).create(true).truncate(true).share_mode(1).open(&path).map_err(e)?;
        let mut got = 0u64;
        get(&r.url, r.size, |b| {
            f.write_all(b).map_err(e)?;
            got += b.len() as u64;
            GOT.store(got * 100 / r.size, Relaxed);
            Ok(())
        })?;
        f.sync_all().map_err(e)?;
        drop(f);
        // Opened again for reading only: while this handle lives, others may read the file but not write or delete it.
        let mut f = std::fs::OpenOptions::new().read(true).share_mode(1).open(&path).map_err(e)?;
        if f.metadata().map_err(e)?.len() != r.size || sha(&mut f)? != r.sha {
            return Err("sum".to_string());
        }
        Ok(f)
    })();
    match done {
        Ok(f) => {
            *ready = Some((f, path));
            Ok(())
        }
        Err(x) => {
            let _ = std::fs::remove_file(&path);
            let _ = std::fs::remove_dir(dir);
            Err(x)
        }
    }
}
/// Downloads the installer of the latest release and checks it. Returns the version.
pub fn load() -> Result<String, String> {
    let r = latest()?;
    if !newer(&r.version, NOW) {
        return Err("old".into());
    }
    load_to(&r, &dir().ok_or("dir")?)?;
    Ok(r.version)
}
pub fn progress() -> u64 {
    GOT.load(Relaxed).min(100)
}
/// Starts the installer. It waits until the app has closed, puts the new version over the old one and opens it.
pub fn apply() -> Result<(), String> {
    let ready = READY.lock().unwrap();
    let (_, path) = ready.as_ref().ok_or("ready")?;
    std::process::Command::new(path).args(["/S", "/UPDATE"]).spawn().map(|_| ()).map_err(|e| e.to_string())
}
/// "Later" after the download: the installer is not kept.
pub fn forget() {
    if let Ok(mut r) = READY.lock() {
        *r = None;
    }
    if let Some(d) = dir() {
        let _ = std::fs::remove_file(d.join(FILE));
        let _ = std::fs::remove_dir(&d);
    }
}
/// Removes the installer after an update. It closes a little later than the app opens, so there are several attempts.
pub fn clean() {
    // Versions before 0.6 downloaded it to the temporary folder.
    let _ = std::fs::remove_file(std::env::temp_dir().join("SpaceExplore-update-setup.exe"));
    let Some(d) = dir() else { return };
    for s in [2, 5, 20, 60] {
        if !d.exists() {
            return;
        }
        std::thread::sleep(std::time::Duration::from_secs(s));
        // A download that began meanwhile is not touched: try_lock fails while it runs, READY is set when it is done.
        match READY.try_lock() {
            Ok(r) if r.is_none() => {
                let _ = std::fs::remove_file(d.join(FILE));
                let _ = std::fs::remove_dir(&d);
            }
            _ => return,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    #[test]
    fn versions() {
        for (a, b, w) in [("0.23.0", "0.22.0", true), ("v0.23.1", "0.23.0", true), ("0.10.0", "0.9.0", true), ("0.9.0", "0.10.0", false), ("1.0", "0.99.9", true), ("0.6.0", "0.6.0", false), ("0.24.0-beta", "0.23.0", false), ("", "0.1.0", false)] {
            assert_eq!(newer(a, b), w, "{a} {b}")
        }
        let name = "SpaceExplore-0.24.0-setup.exe";
        let ok = json!({ "tag_name": "v0.24.0", "assets": [{ "name": "SpaceExplore-0.24.0-portable.zip" }, { "name": name, "size": 5, "digest": format!("sha256:{}", "a".repeat(64)), "browser_download_url": format!("{FROM}v0.24.0/{name}") }] });
        assert_eq!(read(&ok, FROM).unwrap().version, "0.24.0");
        assert!(read(&ok, FROM).unwrap().news.is_empty());
        let mut told = ok.clone();
        told["news"] = json!([{ "v": "0.24.0", "uk": ["а", 5, "б"], "en": ["x".repeat(900)] }, { "v": "?" }, 7]);
        let n = read(&told, FROM).unwrap().news;
        assert_eq!((n.len(), n[0].uk.len(), n[0].en[0].len()), (1, 2, 300));
        for (k, v) in [("browser_download_url", json!("https://evil.example/x.exe")), ("browser_download_url", json!("https://github.com/other/Space.explore/releases/download/v0.24.0/x")), ("digest", Value::Null), ("digest", json!("md5:1")), ("size", json!(0)), ("name", json!("SpaceExplore-0.23.0-setup.exe"))] {
            let mut b = ok.clone();
            b["assets"][1][k] = v;
            assert!(read(&b, FROM).is_none(), "{k}")
        }
    }
    /// Every version tells what is new in it, in both languages.
    #[test]
    fn this_version_has_news() {
        let s = include_str!("../ui/news.js");
        let all = news(&serde_json::from_str(&s[s.find('[').unwrap()..=s.rfind(']').unwrap()]).unwrap());
        assert!(all.iter().all(|n| !n.uk.is_empty() && n.uk.len() == n.en.len()));
        assert!(all.windows(2).all(|w| newer(&w[0].v, &w[1].v)));
        assert_eq!(all[0].v, NOW);
    }
    /// A server of one's own on this machine: a good file, a wrong sum, a wrong size, no file, no server.
    #[test]
    fn downloads_and_checks() {
        let l = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let base = format!("http://{}", l.local_addr().unwrap());
        std::thread::spawn(move || {
            for c in l.incoming().flatten() {
                let mut c = c;
                let mut b = [0u8; 4096];
                let n = c.read(&mut b).unwrap_or(0);
                let ok = String::from_utf8_lossy(&b[..n]).starts_with("GET /good ");
                let body: &[u8] = if ok { b"abc" } else { b"" };
                let _ = c.write_all(format!("HTTP/1.1 {}\r\nContent-Length: {}\r\nConnection: close\r\n\r\n", if ok { "200 OK" } else { "404 Not Found" }, body.len()).as_bytes());
                let _ = c.write_all(body);
            }
        });
        let d = std::env::temp_dir().join(format!("space-upd-{}", std::process::id()));
        let good = Release { version: "9.9.9".into(), url: format!("{base}/good"), sha: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad".into(), size: 3, news: vec![] };
        load_to(&good, &d).unwrap();
        assert_eq!(progress(), 100);
        assert!(std::fs::remove_file(d.join(FILE)).is_err(), "held");
        assert!(std::fs::write(d.join(FILE), "evil").is_err(), "held");
        assert_eq!(load_to(&Release { sha: "0".repeat(64), ..good.clone() }, &d), Err("sum".into()));
        assert!(!d.exists(), "a bad file must go");
        assert!(load_to(&Release { size: 2, ..good.clone() }, &d).is_err());
        assert!(load_to(&Release { size: 4, ..good.clone() }, &d).is_err());
        assert!(load_to(&Release { url: format!("{base}/none"), ..good.clone() }, &d).unwrap_err().contains("404"));
        assert!(!d.exists());
        assert!(latest_at("http://127.0.0.1:1/latest", FROM).is_err());
        assert_eq!(first_of(&["http://127.0.0.1:1/latest".into(), format!("{base}/none")], FROM), Err("HTTP 404".into()));
    }
    /// The real GitHub: the number, the download, the sum. A shared address may be over GitHub's hourly limit; that is not our fault.
    #[test]
    fn the_real_release() {
        let (n, a) = (latest_at(NOTE, FROM), latest_at(API, FROM));
        println!("note {n:?}\nAPI {a:?}\nboth {:?}", latest());
        if a != Err("HTTP 403".into()) && a != Err("HTTP 429".into()) {
            let r = a.unwrap();
            let d = std::env::temp_dir().join(format!("space-real-{}", std::process::id()));
            load_to(&r, &d).unwrap();
            *READY.lock().unwrap() = None;
            let _ = std::fs::remove_dir_all(&d);
        }
    }
}
