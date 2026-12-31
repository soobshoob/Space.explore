//! The keyboard layout of the search line: English while it is open, the earlier one when it closes.
//!
//! The text field belongs to WebView2, that is, to another process with a layout of its own, so the request goes to the window
//! that has the focus. Windows and the user stay free to switch while the line is open.
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use windows::Win32::Foundation::{HWND, LPARAM, WPARAM};
use windows::Win32::UI::Input::KeyboardAndMouse::{GetKeyboardLayout, GetKeyboardLayoutList, HKL};
use windows::Win32::UI::WindowsAndMessaging::*;

#[derive(Default)]
struct State {
    /// The window that was switched, its earlier layout and the one it got.
    on: Option<(isize, isize, isize)>,
    /// The layout given back last, and when: Windows applies it a moment later.
    back: Option<(isize, Instant)>,
    /// The line was left for another program: the layout in use there, and the earlier one still to be given back.
    left: Option<(isize, isize)>,
}
static STATE: Mutex<State> = Mutex::new(State { on: None, back: None, left: None });

fn focus() -> Option<HWND> {
    let mut g = GUITHREADINFO { cbSize: std::mem::size_of::<GUITHREADINFO>() as u32, ..Default::default() };
    unsafe { GetGUIThreadInfo(0, &mut g).ok()? };
    [g.hwndFocus, g.hwndActive].into_iter().find(|h| !h.is_invalid())
}
fn of(h: HWND) -> isize {
    unsafe { GetKeyboardLayout(GetWindowThreadProcessId(h, None)).0 as isize }
}
fn give(h: HWND, layout: isize) {
    let _ = unsafe { PostMessageW(Some(h), WM_INPUTLANGCHANGEREQUEST, WPARAM(0), LPARAM(layout)) };
}
fn is_english(layout: isize) -> bool {
    layout & 0x3ff == 9
}
/// The first English layout the user has. None is added: that would change the settings of Windows.
fn english() -> Option<isize> {
    let mut list = [HKL::default(); 64];
    let n = unsafe { GetKeyboardLayoutList(Some(&mut list)) }.clamp(0, 64) as usize;
    list[..n].iter().map(|l| l.0 as isize).find(|l| is_english(*l))
}

/// Goes up with every opening and closing, so that an old watcher knows it is no longer needed.
static TURN: AtomicU64 = AtomicU64::new(0);

/// The line has opened. While it is open the active window is watched: the page itself may learn late, or not at all,
/// that the user went to another program.
pub fn open(main: isize) {
    let turn = TURN.fetch_add(1, Ordering::SeqCst) + 1;
    enter(main, false);
    std::thread::spawn(move || {
        let mut here = true;
        loop {
            std::thread::sleep(Duration::from_millis(50));
            let front = unsafe { GetForegroundWindow() };
            if TURN.load(Ordering::SeqCst) != turn {
                return;
            }
            let now = front.0 as isize == main;
            if front.is_invalid() || now == here {
                continue;
            }
            here = now;
            if here {
                std::thread::sleep(Duration::from_millis(50)); // the focus reaches the field a little later than the window
                if TURN.load(Ordering::SeqCst) == turn {
                    enter(main, true);
                }
            } else {
                leave(true);
            }
        }
    });
}
/// The line has closed.
pub fn close() {
    TURN.fetch_add(1, Ordering::SeqCst);
    leave(false);
}

/// Switches: at the opening, or (`again`) when the user has come back from another program.
fn enter(main: isize, again: bool) {
    let mut s = STATE.lock().unwrap();
    let front = unsafe { GetForegroundWindow() };
    if s.on.is_some() || front.0 as isize != main {
        return;
    }
    let Some(h) = focus() else { return };
    // Closed and opened at once ("find files" in the line itself): what was given back may not have arrived yet.
    let now = match s.back {
        Some((l, at)) if at.elapsed() < Duration::from_millis(300) => l,
        _ => of(h),
    };
    let left = s.left.take().filter(|_| again);
    // An inactive window may have kept the layout of the line: then the earlier one is the one remembered.
    let before = left.filter(|(used, _)| *used == of(h)).map_or(now, |(_, b)| b);
    let Some(want) = left.map(|(used, _)| used).or_else(english) else { return };
    if want == before || left.is_none() && is_english(before) {
        return;
    }
    give(h, want);
    s.on = Some((h.0 as isize, before, want));
}

/// Gives the earlier layout back: the line has closed, or (`away`) the user went to another program.
fn leave(away: bool) {
    let mut s = STATE.lock().unwrap();
    if !away {
        s.left = None;
    }
    let Some((h, before, given)) = s.on.take() else { return };
    let h = HWND(h as *mut _);
    let used = of(h);
    if away {
        s.left = Some((used, before));
    }
    give(h, before);
    s.back = Some((before, Instant::now()));
    // With one layout for all windows (the usual setting) ours goes along with the focus, and only a moment after it.
    let mut own = windows::core::BOOL(0);
    let known = unsafe { SystemParametersInfoW(SPI_GETTHREADLOCALINPUTSETTINGS, 0, Some(&mut own as *mut _ as *mut _), Default::default()) }.is_ok();
    if !known || own.as_bool() {
        return;
    }
    let h = h.0 as isize;
    std::thread::spawn(move || {
        for pause in [0, 40, 60, 100, 150, 200] {
            std::thread::sleep(Duration::from_millis(pause));
            // The line is open again: it has a layout of its own.
            if STATE.lock().unwrap().on.is_some() {
                return;
            }
            let Some(f) = focus() else { continue };
            if f.0 as isize == h {
                if away { continue } else { return }
            }
            let l = of(f);
            if l != before && [used, given].contains(&l) {
                give(f, before);
            }
        }
    });
}
