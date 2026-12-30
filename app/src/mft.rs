// The file table (MFT) of an NTFS drive, read directly: one pass over one file instead of a walk through every folder.
// Needs administrator rights. Hard links are counted once, closed folders are seen, sizes are what the drive really gave out.
use crate::usage::Raw;
use std::fs::File;
use std::io;
use std::os::windows::fs::FileExt;
use std::sync::atomic::{AtomicU64, AtomicUsize, Ordering};

fn u16_at(b: &[u8], i: usize) -> usize {
    b.get(i..i + 2).map(|x| u16::from_le_bytes([x[0], x[1]]) as usize).unwrap_or(0)
}
fn u32_at(b: &[u8], i: usize) -> usize {
    b.get(i..i + 4).map(|x| u32::from_le_bytes(x.try_into().unwrap()) as usize).unwrap_or(0)
}
fn u64_at(b: &[u8], i: usize) -> u64 {
    b.get(i..i + 8).map(|x| u64::from_le_bytes(x.try_into().unwrap())).unwrap_or(0)
}
const REF: u64 = 0xFFFF_FFFF_FFFF;

/// Every sector of a record ends with a check mark; the bytes that belong there are kept at the start.
fn fix(rec: &mut [u8], sector: usize) -> bool {
    if !rec.starts_with(b"FILE") {
        return false;
    }
    let (at, n) = (u16_at(rec, 4), u16_at(rec, 6));
    if n == 0 || at + n * 2 > rec.len() || (n - 1) * sector > rec.len() {
        return false;
    }
    let mark = [rec[at], rec[at + 1]];
    for i in 1..n {
        let end = i * sector - 2;
        if rec[end..end + 2] != mark {
            return false;
        }
        rec[end] = rec[at + i * 2];
        rec[end + 1] = rec[at + i * 2 + 1];
    }
    true
}
/// Attributes of a record: type and bytes.
fn attrs(rec: &[u8]) -> impl Iterator<Item = (usize, &[u8])> {
    let mut at = u16_at(rec, 0x14);
    std::iter::from_fn(move || {
        let kind = u32_at(rec, at);
        let len = u32_at(rec, at + 4);
        if kind == 0 || kind == 0xFFFF_FFFF || len < 24 || at + len > rec.len() {
            return None;
        }
        let a = &rec[at..at + len];
        at += len;
        Some((kind, a))
    })
}
/// Where the data lies: (first cluster, how many); a gap has no first cluster.
fn runs(a: &[u8]) -> Vec<(Option<u64>, u64)> {
    let mut at = u16_at(a, 0x20);
    let (mut out, mut lcn) = (Vec::new(), 0i64);
    while let Some(&h) = a.get(at).filter(|&&h| h != 0) {
        let (n, o) = ((h & 15) as usize, (h >> 4) as usize);
        if n == 0 || n > 8 || o > 8 || at + 1 + n + o > a.len() {
            break;
        }
        let num = |b: &[u8]| b.iter().rev().fold(0u64, |v, &x| v << 8 | x as u64);
        let count = num(&a[at + 1..at + 1 + n]);
        let step = &a[at + 1 + n..at + 1 + n + o];
        if o == 0 {
            out.push((None, count));
        } else {
            let shift = 64 - o as u32 * 8;
            lcn += ((num(step) << shift) as i64) >> shift;
            out.push((Some(lcn as u64), count));
        }
        at += 1 + n + o;
    }
    out
}

struct Part {
    no: u64,
    base: u64, // the main record, if this one only continues it
    parent: u64,
    name: Option<String>,
    bytes: u64,
    dir: bool,
}
fn parse(rec: &[u8], no: u64) -> Option<Part> {
    let flags = u16_at(rec, 0x16);
    if flags & 1 == 0 {
        return None; // deleted
    }
    let mut p = Part { no, base: u64_at(rec, 0x20) & REF, parent: 0, name: None, bytes: 0, dir: flags & 2 != 0 };
    let mut dos = true;
    for (kind, a) in attrs(rec) {
        let resident = a[8] == 0;
        match kind {
            0x30 if resident && dos => {
                let c = &a[u16_at(a, 0x14).min(a.len())..];
                if c.len() < 0x42 {
                    continue;
                }
                let n = c[0x40] as usize;
                let Some(chars) = c.get(0x42..0x42 + n * 2) else { continue };
                dos = c[0x41] == 2; // the short 8.3 name: a better one follows
                p.parent = u64_at(c, 0) & REF;
                p.name = Some(String::from_utf16_lossy(&chars.chunks_exact(2).map(|x| u16::from_le_bytes([x[0], x[1]])).collect::<Vec<_>>()));
            }
            // File data, its extra streams and the lists of folders. Compressed and sparse ones say separately what they really take.
            0x80 | 0xA0 if !resident && u64_at(a, 0x10) == 0 => p.bytes += if u16_at(a, 0x0C) & 0x8001 != 0 { u64_at(a, 0x40) } else { u64_at(a, 0x28) },
            _ => {}
        }
    }
    Some(p)
}

/// `drive` is "C:". `seen` counts the records read.
pub fn read(drive: &str, seen: &AtomicU64) -> io::Result<Raw> {
    let bad = |t: &str| io::Error::other(t.to_string());
    let open = || File::open(format!(r"\\.\{drive}"));
    let disk = open()?;
    let mut boot = [0u8; 4096];
    disk.seek_read(&mut boot, 0)?;
    if &boot[3..11] != b"NTFS    " {
        return Err(bad("not NTFS"));
    }
    let sector = u16_at(&boot, 11);
    let per = boot[13];
    let cluster = sector as u64 * if per > 128 { 1u64 << (256 - per as u32) } else { per as u64 };
    let size = boot[0x40] as i8;
    let size = if size < 0 { 1usize << -(size as i32) } else { size as usize * cluster as usize };
    if !(512..=4096).contains(&sector) || cluster == 0 || !(512..=65536).contains(&size) {
        return Err(bad("boot sector"));
    }
    // The table describes itself in its first record.
    let step = size.max(4096);
    let read_at = |f: &File, at: u64, len: usize| -> io::Result<Vec<u8>> {
        let mut b = vec![0u8; len];
        let mut got = 0;
        while got < len {
            match f.seek_read(&mut b[got..], at + got as u64)? {
                0 => break,
                n => got += n,
            }
        }
        b.truncate(got);
        Ok(b)
    };
    let mut first = read_at(&disk, u64_at(&boot, 0x30) * cluster, step)?;
    first.truncate(size);
    if !fix(&mut first, sector) {
        return Err(bad("first record"));
    }
    let mut table: Vec<(Option<u64>, u64)> = Vec::new();
    let mut list = Vec::new();
    for (kind, a) in attrs(&first) {
        if kind == 0x80 && a[8] != 0 && a[9] == 0 {
            table = runs(a);
        }
        if kind == 0x20 {
            list = if a[8] == 0 {
                a[u16_at(a, 0x14).min(a.len())..].to_vec()
            } else {
                let mut all = Vec::new();
                for (lcn, n) in runs(a) {
                    all.extend(read_at(&disk, lcn.unwrap_or(0) * cluster, (n * cluster) as usize)?);
                }
                all.truncate(u64_at(a, 0x30) as usize);
                all
            };
        }
    }
    let place = |table: &[(Option<u64>, u64)], no: u64| -> Option<u64> {
        let mut at = no * size as u64;
        for &(lcn, n) in table {
            if at < n * cluster {
                return lcn.map(|l| l * cluster + at);
            }
            at -= n * cluster;
        }
        None
    };
    // A very fragmented table continues in other records.
    let mut at = 0;
    while u32_at(&list, at) != 0 && u16_at(&list, at + 4) > 0 {
        if u32_at(&list, at) == 0x80 && list[at + 6] == 0 && u64_at(&list, at + 8) > 0 {
            let no = u64_at(&list, at + 16) & REF;
            let here = place(&table, no).ok_or_else(|| bad("table"))?;
            let start = here / 4096 * 4096;
            let block = read_at(&disk, start, step * 2)?;
            let mut rec = block[(here - start) as usize..][..size].to_vec();
            if !fix(&mut rec, sector) {
                return Err(bad("table"));
            }
            for (kind, a) in attrs(&rec) {
                if kind == 0x80 && a[8] != 0 && a[9] == 0 {
                    table.extend(runs(a));
                }
            }
        }
        at += u16_at(&list, at + 4);
    }
    if table.is_empty() {
        return Err(bad("table"));
    }
    // Pieces of up to 4 MB, read and taken apart on several threads.
    let piece = (4u64 << 20) / cluster.max(size as u64) * cluster.max(size as u64);
    let mut jobs = Vec::new();
    let mut offset = 0u64;
    for &(lcn, n) in &table {
        let len = n * cluster;
        if let Some(lcn) = lcn {
            let mut at = 0;
            while at < len {
                jobs.push((lcn * cluster + at, (len - at).min(piece) as usize, (offset + at) / size as u64));
                at += piece;
            }
        }
        offset += len;
    }
    let next = AtomicUsize::new(0);
    let threads = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(4).clamp(2, 8);
    let parts: Vec<io::Result<Vec<Part>>> = std::thread::scope(|sc| {
        let work = || -> io::Result<Vec<Part>> {
            let f = open()?;
            let mut out = Vec::new();
            while let Some(&(at, len, no)) = jobs.get(next.fetch_add(1, Ordering::Relaxed)) {
                let mut b = read_at(&f, at, len)?;
                for (i, rec) in b.chunks_exact_mut(size).enumerate() {
                    if fix(rec, sector) {
                        out.extend(parse(rec, no + i as u64));
                    }
                }
                seen.fetch_add((len / size) as u64, Ordering::Relaxed);
            }
            Ok(out)
        };
        let handles: Vec<_> = (0..threads).map(|_| sc.spawn(work)).collect();
        handles.into_iter().map(|h| h.join().unwrap_or_else(|_| Err(io::Error::other("thread")))).collect()
    });
    let mut all = Vec::new();
    for p in parts {
        all.extend(p?);
    }
    let most = all.iter().map(|p| p.no).max().unwrap_or(0) as usize + 1;
    // Record number → node; record 5 is the root.
    let mut node = vec![u32::MAX; most];
    let mut raw = Raw::default();
    raw.push(&format!("{drive}\\"), 0, 0, true);
    if most <= 5 {
        return Err(bad("no root"));
    }
    node[5] = 0;
    let mut extra: std::collections::HashMap<u64, (u64, Option<(String, u64)>)> = Default::default();
    for p in all.iter_mut().filter(|p| p.base != 0) {
        let e = extra.entry(p.base).or_default();
        e.0 += p.bytes;
        if let (None, Some(n)) = (&e.1, p.name.take()) {
            e.1 = Some((n, p.parent));
        }
    }
    let mut up = vec![0u64];
    for p in &mut all {
        if p.base != 0 || p.no == 5 {
            continue;
        }
        if let Some((bytes, name)) = extra.remove(&p.no) {
            p.bytes += bytes;
            if let (None, Some((n, parent))) = (&p.name, name) {
                (p.name, p.parent) = (Some(n), parent);
            }
        }
        // $BadClus claims the whole drive as one sparse file.
        let Some(name) = p.name.as_deref().filter(|_| p.no != 8) else { continue };
        node[p.no as usize] = raw.parent.len() as u32;
        raw.push(name, 0, p.bytes.div_ceil(4096).min(u32::MAX as u64) as u32, p.dir);
        up.push(p.parent);
    }
    for (i, &p) in up.iter().enumerate().skip(1) {
        raw.parent[i] = node.get(p as usize).copied().filter(|&x| x != u32::MAX).unwrap_or(i as u32);
    }
    Ok(raw)
}
