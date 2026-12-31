//! Launching with the result: what is started from the manager is watched until it ends, and its exit code goes to the status line.
use crate::shell;
use serde::Serialize;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};

type R<T> = Result<T, String>;

#[derive(Clone, Serialize)]
pub struct Run {
    pub id: u64,
    pub name: String,
    /// "run", "done" or "fail" (did not start).
    pub state: &'static str,
    pub code: Option<i32>,
    pub secs: f64,
    pub error: String,
}
type Sink = Box<dyn Fn(&Run) + Send + Sync>;
/// Where news goes; set once at startup.
pub static SINK: OnceLock<Sink> = OnceLock::new();
/// The latest news, for an interface that loads after the launch.
pub static LAST: Mutex<Option<Run>> = Mutex::new(None);

fn tell(r: &Run) {
    *LAST.lock().unwrap() = Some(r.clone());
    if let Some(f) = SINK.get() {
        f(r);
    }
}
fn fresh(name: &str) -> Run {
    static N: AtomicU64 = AtomicU64::new(1);
    Run { id: N.fetch_add(1, Ordering::Relaxed), name: name.into(), state: "run", code: None, secs: 0.0, error: String::new() }
}

/// Scripts and console programs end with a code worth telling; a program with windows does not.
pub fn worth(path: &str) -> bool {
    let ext = Path::new(path).extension().map(|x| x.to_string_lossy().to_lowercase()).unwrap_or_default();
    matches!(ext.as_str(), "bat" | "cmd" | "com") || ext == "exe" && shell::is_console(path)
}

/// Starts a file and watches it. `quiet`: asked for by another program, so the new window does not take the focus.
pub fn launch(owner: isize, path: &str, args: &[String], verb: &str, quiet: bool) -> R<()> {
    let mut run = fresh(&Path::new(path).file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_else(|| path.into()));
    let since = Instant::now();
    let params = args.iter().map(|a| quote(a)).collect::<Vec<_>>().join(" ");
    let process = match shell::start(owner, path, &params, verb, quiet) {
        Ok(p) => p,
        Err(error) => {
            if quiet {
                tell(&Run { state: "fail", error: error.clone(), ..run });
            }
            return Err(error);
        }
    };
    let Some(process) = process else { return Ok(()) }; // a document opened in a program that was already running
    tell(&run);
    std::thread::spawn(move || {
        run.code = process.wait();
        run.state = "done";
        run.secs = since.elapsed().as_secs_f64();
        tell(&run);
    });
    Ok(())
}
fn quote(a: &str) -> String {
    if !a.is_empty() && !a.contains(|c: char| c.is_whitespace() || "&|<>^\"(),;=".contains(c)) {
        return a.into();
    }
    format!("\"{}\"", a.replace('"', "\\\""))
}

/// A command from the manager's command line: in its own console window that stays open. When the command is over,
/// the console writes its code to a small file.
pub fn command(command: &str, cwd: &str) -> R<()> {
    use std::os::windows::process::CommandExt;
    let mut run = fresh(command);
    let note = std::env::temp_dir().join(format!("space-explore-{}-{}.rc", std::process::id(), run.id));
    let told = tells(command);
    let mut c = std::process::Command::new("cmd.exe");
    c.creation_flags(0x10); // CREATE_NEW_CONSOLE
    if command.trim().is_empty() {
        c.arg("/K");
    } else if told {
        // "call" expands the variable once more, after the command has run.
        c.raw_arg(format!("/S /K \"{command} & >\"{}\" call echo %^errorlevel%\"", note.display()));
    } else {
        c.raw_arg(format!("/S /K \"{command}\""));
    }
    if Path::new(cwd).is_dir() {
        c.current_dir(cwd);
    }
    let since = Instant::now();
    let mut child = c.spawn().map_err(|e| e.to_string())?;
    if !told {
        return Ok(());
    }
    tell(&run);
    std::thread::spawn(move || {
        run.code = loop {
            let over = child.try_wait();
            if let Some(code) = read_note(&note) {
                break Some(code);
            }
            match over {
                Ok(None) => std::thread::sleep(Duration::from_millis(150)),
                Ok(Some(s)) => break s.code(),
                Err(_) => break None,
            }
        };
        let _ = std::fs::remove_file(&note);
        run.state = "done";
        run.secs = since.elapsed().as_secs_f64();
        tell(&run);
    });
    Ok(())
}
fn read_note(p: &Path) -> Option<i32> {
    let s = std::fs::read_to_string(p).ok()?;
    s.ends_with('\n').then(|| s.trim().parse().ok()).flatten()
}
/// Can the code of this command be told? Not after an open quote, inside "if" and "for", or for a program that the console does not wait for.
fn tells(command: &str) -> bool {
    let c = command.trim();
    let word = match c.strip_prefix('"') {
        Some(rest) => rest.split('"').next().unwrap_or(""),
        None => c.split_whitespace().next().unwrap_or(""),
    };
    if c.is_empty() || c.matches('"').count() % 2 == 1 || c.ends_with('^') || word.starts_with(':') || ["if", "for", "rem", "start"].contains(&word.to_lowercase().as_str()) {
        return false;
    }
    !shell::find_exe(word).is_some_and(|p| !shell::is_console(&p))
}

/// `--run <file> [arguments]`: everything after --run belongs to it.
pub fn asked(args: &[String]) -> Option<(String, Vec<String>)> {
    let i = args.iter().position(|a| a == "--run")?;
    Some((args.get(i + 1)?.clone(), args[i + 2..].to_vec()))
}
/// The path after --run is made full while the current folder is still that of the caller; a folder is simply opened.
pub fn full(mut args: Vec<String>) -> Vec<String> {
    if let Some(i) = args.iter().position(|a| a == "--run") {
        if let Some(p) = args.get(i + 1).map(PathBuf::from) {
            let p = std::path::absolute(&p).unwrap_or(p);
            if p.is_dir() {
                return vec![args.swap_remove(0), p.to_string_lossy().into_owned()];
            }
            args[i + 1] = p.to_string_lossy().into_owned();
        }
    }
    args
}

#[cfg(test)]
mod tests {
    use super::*;

    fn v(a: &[&str]) -> Vec<String> {
        a.iter().map(|s| s.to_string()).collect()
    }
    fn code_of(name: &str) -> Run {
        for _ in 0..200 {
            if let Some(r) = LAST.lock().unwrap().clone() {
                if r.name == name && r.state != "run" {
                    return r;
                }
            }
            std::thread::sleep(Duration::from_millis(100));
        }
        panic!("no end of {name}");
    }

    #[test]
    fn exit_codes_come_back() {
        let dir = std::env::temp_dir().join(format!("se run & {}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let bat = dir.join("one two.bat");
        std::fs::write(&bat, "@echo off\r\ncd > where.txt\r\necho \"%~1#%~2\"> args.txt\r\nexit /b 7\r\n").unwrap();
        let (b, d) = (bat.to_string_lossy().into_owned(), dir.to_string_lossy().into_owned());

        shell::with_com(|| launch(0, &b, &v(&["a b", "c&d"]), "", true)).unwrap();
        let r = code_of("one two.bat");
        assert_eq!((r.state, r.code), ("done", Some(7)));
        assert_eq!(std::fs::read_to_string(dir.join("where.txt")).unwrap().trim(), d);
        assert_eq!(std::fs::read_to_string(dir.join("args.txt")).unwrap().trim(), "\"a b#c&d\"");

        // The command line: the console stays open, the code comes all the same.
        for (cmd, code) in [("\"one two.bat\" x \"y z\"", 7), ("cmd /c exit 5", 5), ("ver", 0), ("no-such-program-at-all", 9009), ("exit 4", 4), ("ver | find \"nothing like this\"", 1)] {
            command(cmd, &d).unwrap();
            assert_eq!(code_of(cmd).code, Some(code), "{cmd}");
        }
        assert_eq!(std::fs::read_to_string(dir.join("args.txt")).unwrap().trim(), "\"x#y z\"");

        assert!(shell::with_com(|| launch(0, &format!("{d}\\missing.bat"), &[], "", true)).is_err());
        assert_eq!(code_of("missing.bat").state, "fail");
    }

    #[test]
    fn what_is_watched() {
        assert!(worth(r"C:\Windows\System32\ipconfig.exe") && worth(r"C:\x\a.BAT"));
        assert!(!worth(r"C:\Windows\System32\mmc.exe") && !worth(r"C:\x\a.txt"));
        assert!(tells("dir /b") && tells("ping localhost"));
        for c in ["mmc", "if exist x ver", "echo \"open", "start calc", "  "] {
            assert!(!tells(c), "{c}");
        }
    }

    #[test]
    fn arguments_after_run() {
        assert_eq!(asked(&v(&["x.exe", "--run", r"C:\a.bat", "--quit", "b"])), Some((r"C:\a.bat".into(), v(&["--quit", "b"]))));
        assert_eq!(asked(&v(&["x.exe", "--run"])), None);
        let f = full(v(&["x.exe", "--run", "some.bat"]));
        assert_eq!(Path::new(&f[2]), std::env::current_dir().unwrap().join("some.bat"));
        assert_eq!(full(v(&["x.exe", "--run", r"C:\Windows"])), v(&["x.exe", r"C:\Windows"]));
    }
}
