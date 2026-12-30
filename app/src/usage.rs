// Where the space on a drive went: a tree of sizes, what the map and the lists need from it.
// The tree is made from the name index, which the app keeps anyway, so it is ready in a moment; with administrator rights
// it is made from the file table of the drive (mft.rs), which sees everything.
use crate::core::Index;
use serde::Serialize;
use std::collections::{BinaryHeap, HashMap};

/// What can be done with a folder: 0 nothing special, then as in the letters below.
pub const CLEAN: u8 = b'c';
pub const MOVE: u8 = b'm';
pub const SYSTEM: u8 = b's';
/// Sizes are kept in 4 KB units, which is how drives give out space.
pub const UNIT: u64 = 4096;

/// Nodes in any order; node 0 is the root and its own parent.
#[derive(Default)]
pub struct Raw {
    pub names: String,
    pub off: Vec<u32>, // start of each name; the end comes last
    pub parent: Vec<u32>,
    pub units: Vec<u32>,
    pub dir: Vec<bool>,
}
impl Raw {
    pub fn push(&mut self, name: &str, parent: u32, units: u32, dir: bool) {
        if self.off.is_empty() {
            self.off.push(0);
        }
        self.names.push_str(name);
        self.off.push(self.names.len() as u32);
        self.parent.push(parent);
        self.units.push(units);
        self.dir.push(dir);
    }
}

pub struct Tree {
    pub root: String,
    raw: Raw,
    size: Vec<u64>,  // units, with everything inside
    files: Vec<u32>, // files inside
    first: Vec<u32>, // where the children of a node start in kids; the end comes last
    kids: Vec<u32>,  // the largest first
    kind: HashMap<u32, u8>,
    /// From the file table: nothing is hidden and hard links are counted once.
    pub exact: bool,
    pub total: u64,
    pub free: u64,
    pub secs: f64,
}

#[derive(Serialize, Debug)]
pub struct Tile {
    pub id: i64, // -1: several small things together
    pub n: String,
    pub s: u64,
    pub f: u32,
    pub d: bool,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub k: String,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub c: Vec<Tile>,
}
#[derive(Serialize, Debug)]
pub struct Crumb {
    pub id: u32,
    pub n: String,
}
#[derive(Serialize, Debug)]
pub struct View {
    pub path: String,
    pub crumbs: Vec<Crumb>,
    pub map: Tile,
}
#[derive(Serialize, Debug)]
pub struct Big {
    pub path: String,
    pub s: u64,
}
#[derive(Serialize, Debug)]
pub struct Lists {
    pub kids: Vec<Tile>,
    pub more: u32,
    pub files: Vec<Big>,
}
#[derive(Serialize, Debug)]
pub struct Kind {
    pub ext: String,
    pub s: u64,
    pub f: u32,
}

impl Tree {
    pub fn new(root: &str, raw: Raw, exact: bool) -> Tree {
        let n = raw.parent.len();
        // Children of each node side by side: count, then place.
        let mut first = vec![0u32; n + 1];
        for i in 1..n {
            let p = raw.parent[i] as usize;
            if p < n && p != i {
                first[p + 1] += 1;
            }
        }
        for i in 0..n {
            first[i + 1] += first[i];
        }
        let mut at = first.clone();
        let mut kids = vec![0u32; first[n] as usize];
        for i in 1..n {
            let p = raw.parent[i] as usize;
            if p < n && p != i {
                kids[at[p] as usize] = i as u32;
                at[p] += 1;
            }
        }
        // From the root down, then the sums back up. What hangs on nothing is never reached.
        let mut order: Vec<u32> = vec![0];
        let mut k = 0;
        while k < order.len() {
            let i = order[k] as usize;
            order.extend_from_slice(&kids[first[i] as usize..first[i + 1] as usize]);
            k += 1;
        }
        let mut size: Vec<u64> = raw.units.iter().map(|&u| u as u64).collect();
        let mut files: Vec<u32> = raw.dir.iter().map(|&d| !d as u32).collect();
        for &i in order.iter().skip(1).rev() {
            let p = raw.parent[i as usize] as usize;
            size[p] += size[i as usize];
            files[p] += files[i as usize];
        }
        for i in 0..n {
            kids[first[i] as usize..first[i + 1] as usize].sort_unstable_by_key(|&c| std::cmp::Reverse(size[c as usize]));
        }
        Tree { root: root.into(), raw, size, files, first, kids, kind: HashMap::new(), exact, total: 0, free: 0, secs: 0.0 }
    }
    /// The part of the name index that lies under `root` ("C:\\" or a folder).
    pub fn from_index(ix: &Index, root: &str) -> Option<Tree> {
        let trim = |s: &str| s.trim_end_matches(['\\', '/']).to_lowercase();
        let base = trim(root);
        let sep = if root.contains('/') { '/' } else { '\\' };
        let mut raw = Raw::default();
        raw.push(root, 0, 0, true);
        let mut node_of = vec![u32::MAX; ix.dirs.len()];
        let mut dir_of: HashMap<&str, usize> = HashMap::new();
        for (d, path) in ix.dirs.iter().enumerate() {
            let low = trim(path);
            if low == base {
                node_of[d] = 0;
            } else if !(low.starts_with(&base) && low[base.len()..].starts_with(['\\', '/'])) {
                continue;
            }
            dir_of.insert(path, d);
        }
        if !node_of.contains(&0) {
            return None;
        }
        let mut own = Vec::new(); // the index entry's folder for every node
        own.push(0usize);
        let mut path = String::new();
        for i in 0..ix.len() {
            let d = ix.parent[i] as usize;
            if !dir_of.contains_key(ix.dirs[d].as_str()) {
                continue;
            }
            let name = ix.name(i);
            let node = raw.parent.len() as u32;
            raw.push(name, 0, ix.units[i], ix.is_dir[i]);
            own.push(d);
            if ix.is_dir[i] {
                path.clear();
                path.push_str(&ix.dirs[d]);
                if !path.ends_with(['\\', '/']) {
                    path.push(sep);
                }
                path.push_str(name);
                if let Some(&x) = dir_of.get(path.as_str()) {
                    node_of[x] = node;
                }
            }
        }
        for (node, &d) in own.iter().enumerate().skip(1) {
            raw.parent[node] = if node_of[d] == u32::MAX { node as u32 } else { node_of[d] };
        }
        Some(Tree::new(root, raw, false))
    }

    fn name(&self, i: u32) -> &str {
        &self.raw.names[self.raw.off[i as usize] as usize..self.raw.off[i as usize + 1] as usize]
    }
    fn kids(&self, i: u32) -> &[u32] {
        &self.kids[self.first[i as usize] as usize..self.first[i as usize + 1] as usize]
    }
    pub fn valid(&self, i: u32) -> u32 {
        if (i as usize) < self.size.len() { i } else { 0 }
    }
    pub fn count(&self) -> u32 {
        self.files[0]
    }
    pub fn used(&self) -> u64 {
        self.size[0] * UNIT
    }
    pub fn bytes(&self, i: u32) -> u64 {
        self.size[i as usize] * UNIT
    }
    pub fn path(&self, mut i: u32) -> String {
        let mut names = Vec::new();
        while i != 0 {
            names.push(self.name(i));
            i = self.raw.parent[i as usize];
        }
        let sep = if self.root.contains('/') { '/' } else { '\\' };
        let mut out = self.root.trim_end_matches(['\\', '/']).to_string();
        for n in names.iter().rev() {
            out.push(sep);
            out.push_str(n);
        }
        if names.is_empty() { self.root.clone() } else { out }
    }
    /// The node of a path on this drive; None when there is nothing there.
    pub fn find(&self, path: &str) -> Option<u32> {
        let (p, r) = (path.replace('/', "\\"), self.root.replace('/', "\\"));
        let (p, r) = (p.trim_end_matches('\\'), r.trim_end_matches('\\'));
        let rest = p.get(..r.len()).filter(|x| x.eq_ignore_ascii_case(r)).map(|_| &p[r.len()..])?;
        if !rest.is_empty() && !rest.starts_with('\\') {
            return None;
        }
        let mut at = 0;
        for part in rest.split('\\').filter(|x| !x.is_empty()) {
            let low = part.to_lowercase();
            at = *self.kids(at).iter().find(|&&c| self.name(c).to_lowercase() == low)?;
        }
        Some(at)
    }
    pub fn size_of(&self, path: &str) -> u64 {
        self.find(path).map(|i| self.bytes(i)).unwrap_or(0)
    }
    /// Folders directly inside: name and size.
    pub fn folders(&self, path: &str) -> Vec<(String, u64)> {
        let Some(i) = self.find(path) else { return Vec::new() };
        self.kids(i).iter().filter(|&&c| self.raw.dir[c as usize]).map(|&c| (self.name(c).to_string(), self.bytes(c))).collect()
    }
    pub fn mark(&mut self, path: &str, kind: u8) {
        if let Some(i) = self.find(path) {
            self.kind.insert(i, kind);
        }
    }
    /// Something was deleted or moved away: the node gets its new size, and so do the folders above it.
    pub fn resize(&mut self, path: &str, bytes: u64) {
        let Some(mut i) = self.find(path) else { return };
        let (old, new) = (self.size[i as usize], bytes.div_ceil(UNIT));
        if new == 0 {
            self.kind.remove(&i);
        }
        let gone = if new == 0 { self.files[i as usize] } else { 0 };
        // What is inside is no longer known in detail.
        for c in self.below(i).into_iter().skip(1) {
            self.size[c as usize] = if old == 0 { 0 } else { (self.size[c as usize] as f64 * new as f64 / old as f64) as u64 };
        }
        loop {
            self.size[i as usize] = (self.size[i as usize] + new).saturating_sub(old);
            self.files[i as usize] = self.files[i as usize].saturating_sub(gone);
            let p = self.raw.parent[i as usize];
            let (a, b) = (self.first[p as usize] as usize, self.first[p as usize + 1] as usize);
            let size = &self.size;
            self.kids[a..b].sort_by_key(|&c| std::cmp::Reverse(size[c as usize]));
            if i == 0 {
                return;
            }
            i = p;
        }
    }
    /// A walk counts hard links twice (WinSxS shares its files with System32) and does not see closed folders. The first is taken
    /// off WinSxS; the second is returned, to be shown as one block.
    pub fn settle(&mut self) -> u64 {
        let used = self.total.saturating_sub(self.free);
        if self.total == 0 {
            return 0;
        }
        if self.used() > used {
            let path = format!("{}Windows\\WinSxS", self.root);
            let sxs = self.size_of(&path);
            if sxs > 0 {
                let over = (self.used() - used).min(sxs * 9 / 10);
                self.resize(&path, sxs - over);
            }
        }
        used.saturating_sub(self.used())
    }

    /// How much is marked with each kind; a marked folder inside another one counts for itself.
    pub fn kinds(&self) -> HashMap<u8, u64> {
        let mut out: HashMap<u8, i64> = HashMap::new();
        for (&i, &k) in &self.kind {
            *out.entry(k).or_default() += self.bytes(i) as i64;
            if i != 0 {
                let above = self.kind_of(self.raw.parent[i as usize]);
                if above != 0 {
                    *out.entry(above).or_default() -= self.bytes(i) as i64;
                }
            }
        }
        out.into_iter().map(|(k, v)| (k, v.max(0) as u64)).collect()
    }
    fn kind_of(&self, mut i: u32) -> u8 {
        loop {
            if let Some(&k) = self.kind.get(&i) {
                return k;
            }
            if i == 0 {
                return 0;
            }
            i = self.raw.parent[i as usize];
        }
    }
    fn tile(&self, i: u32, inherited: u8) -> Tile {
        let k = self.kind.get(&i).copied().unwrap_or(inherited);
        Tile { id: i as i64, n: if i == 0 { self.root.trim_end_matches('\\').to_string() } else { self.name(i).to_string() }, s: self.bytes(i), f: self.files[i as usize], d: self.raw.dir[i as usize], k: if k == 0 { String::new() } else { (k as char).to_string() }, c: Vec::new() }
    }
    /// The map of a folder: the largest folders are opened first, until there are about `max` tiles. Small things go together.
    pub fn view(&self, node: u32, max: usize) -> View {
        let node = self.valid(node);
        let least = self.size[node as usize] / 1500;
        let mut open: HashMap<u32, Vec<u32>> = HashMap::new();
        let mut heap = BinaryHeap::from([(self.size[node as usize], node)]);
        let mut tiles = 1;
        while let Some((_, i)) = heap.pop() {
            if tiles >= max {
                break;
            }
            let seen: Vec<u32> = self.kids(i).iter().copied().take(60).take_while(|&c| self.size[c as usize] > least).collect();
            tiles += seen.len();
            for &c in &seen {
                if self.raw.dir[c as usize] {
                    heap.push((self.size[c as usize], c));
                }
            }
            open.insert(i, seen);
        }
        fn put(t: &Tree, i: u32, k: u8, open: &HashMap<u32, Vec<u32>>) -> Tile {
            let mut tile = t.tile(i, k);
            let k = tile.k.bytes().next().unwrap_or(0);
            if let Some(kids) = open.get(&i).filter(|v| !v.is_empty()) {
                tile.c = kids.iter().map(|&c| put(t, c, k, open)).collect();
                let rest = tile.s.saturating_sub(tile.c.iter().map(|c| c.s).sum());
                if rest > tile.s / 1000 {
                    let f = tile.f.saturating_sub(tile.c.iter().map(|c| c.f).sum());
                    tile.c.push(Tile { id: -1, n: String::new(), s: rest, f, d: false, k: tile.k.clone(), c: Vec::new() });
                }
            }
            tile
        }
        let map = put(self, node, self.kind_of(node), &open);
        let mut crumbs = Vec::new();
        let mut i = node;
        loop {
            crumbs.push(Crumb { id: i, n: self.tile(i, 0).n });
            if i == 0 {
                break;
            }
            i = self.raw.parent[i as usize];
        }
        crumbs.reverse();
        View { path: self.path(node), crumbs, map }
    }
    fn below(&self, node: u32) -> Vec<u32> {
        let mut out = vec![node];
        let mut k = 0;
        while k < out.len() {
            out.extend_from_slice(self.kids(out[k]));
            k += 1;
        }
        out
    }
    /// What the folder holds, and the largest files anywhere in it.
    pub fn lists(&self, node: u32) -> Lists {
        let node = self.valid(node);
        let k = self.kind_of(node);
        let kids = self.kids(node);
        let mut heap: BinaryHeap<std::cmp::Reverse<(u64, u32)>> = BinaryHeap::new();
        for i in self.below(node) {
            if self.raw.dir[i as usize] || self.size[i as usize] < 256 {
                continue;
            }
            heap.push(std::cmp::Reverse((self.size[i as usize], i)));
            if heap.len() > 25 {
                heap.pop();
            }
        }
        let files = heap.into_sorted_vec().into_iter().map(|std::cmp::Reverse((_, i))| Big { path: self.path(i), s: self.bytes(i) }).collect();
        Lists { kids: kids.iter().take(60).filter(|&&c| self.size[c as usize] > 0).map(|&c| self.tile(c, k)).collect(), more: kids.len().saturating_sub(60) as u32, files }
    }
    pub fn types(&self, node: u32) -> Vec<Kind> {
        let mut by: HashMap<String, (u64, u32)> = HashMap::new();
        for i in self.below(self.valid(node)) {
            if self.raw.dir[i as usize] {
                continue;
            }
            let name = self.name(i);
            let ext = name.rsplit_once('.').map(|(a, b)| if a.is_empty() || b.len() > 10 { "" } else { b }).unwrap_or("");
            let e = match by.get_mut(ext) {
                Some(e) => e,
                None => by.entry(ext.to_string()).or_default(),
            };
            e.0 += self.bytes(i);
            e.1 += 1;
        }
        let mut low: HashMap<String, (u64, u32)> = HashMap::new();
        for (k, (s, f)) in by {
            let e = low.entry(k.to_lowercase()).or_default();
            e.0 += s;
            e.1 += f;
        }
        let mut out: Vec<Kind> = low.into_iter().map(|(ext, (s, f))| Kind { ext, s, f }).collect();
        out.sort_by_key(|k| std::cmp::Reverse(k.s));
        out.truncate(40);
        out
    }
}

/// The tree goes from the helper with administrator rights to the app through a pipe.
pub fn send(raw: &Raw, out: &mut dyn std::io::Write) -> std::io::Result<()> {
    let nums = |v: &[u32]| v.iter().flat_map(|x| x.to_le_bytes()).collect::<Vec<u8>>();
    out.write_all(&(raw.parent.len() as u64).to_le_bytes())?;
    out.write_all(&(raw.names.len() as u64).to_le_bytes())?;
    out.write_all(raw.names.as_bytes())?;
    out.write_all(&nums(&raw.off))?;
    out.write_all(&nums(&raw.parent))?;
    out.write_all(&nums(&raw.units))?;
    out.write_all(&raw.dir.iter().map(|&d| d as u8).collect::<Vec<u8>>())
}
pub fn receive(inp: &mut dyn std::io::Read) -> std::io::Result<Raw> {
    let bad = || std::io::Error::other("tree");
    let mut num = [0u8; 8];
    inp.read_exact(&mut num)?;
    let n = u64::from_le_bytes(num) as usize;
    inp.read_exact(&mut num)?;
    let len = u64::from_le_bytes(num) as usize;
    if n == 0 || n > 200_000_000 || len > u32::MAX as usize {
        return Err(bad());
    }
    let mut bytes = |len: usize| -> std::io::Result<Vec<u8>> {
        let mut v = vec![0u8; len];
        inp.read_exact(&mut v)?;
        Ok(v)
    };
    let nums = |v: Vec<u8>| v.chunks_exact(4).map(|c| u32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect::<Vec<u32>>();
    let names = String::from_utf8(bytes(len)?).map_err(|_| bad())?;
    let off = nums(bytes((n + 1) * 4)?);
    let parent = nums(bytes(n * 4)?);
    let units = nums(bytes(n * 4)?);
    let dir = bytes(n)?.into_iter().map(|b| b != 0).collect();
    if off.windows(2).any(|w| w[0] > w[1] || !names.is_char_boundary(w[0] as usize)) || off[n] as usize != names.len() {
        return Err(bad());
    }
    Ok(Raw { names, off, parent, units, dir })
}

#[cfg(test)]
mod tests {
    use super::*;
    fn sample() -> Tree {
        let mut r = Raw::default();
        r.push("C:\\", 0, 0, true);
        r.push("Users", 0, 0, true); // 1
        r.push("big.bin", 1, 1000, false); // 2
        r.push("Temp", 1, 0, true); // 3
        r.push("a.TMP", 3, 300, false); // 4
        r.push("b.tmp", 3, 100, false); // 5
        r.push("Windows", 0, 0, true); // 6
        r.push("WinSxS", 6, 500, true); // 7: only its size is known
        r.push("lost", 8, 9, false); // 8: hangs on nothing
        Tree::new("C:\\", r, false)
    }
    #[test]
    fn sums_paths_and_views() {
        let mut t = sample();
        assert_eq!((t.used(), t.count()), (1900 * UNIT, 3));
        assert_eq!(t.path(4), "C:\\Users\\Temp\\a.TMP");
        assert_eq!(t.find("c:\\users\\TEMP"), Some(3));
        assert_eq!((t.find("D:\\x"), t.find("C:\\Users\\nope"), t.find("C:\\")), (None, None, Some(0)));
        t.mark("C:\\Users\\Temp", CLEAN);
        let v = t.view(0, 100);
        assert_eq!(v.map.c[0].n, "Users");
        assert_eq!(v.map.c[0].c[1].k, "c");
        assert_eq!(v.map.c[0].c[1].c[0].k, "c", "what is inside inherits");
        assert_eq!(t.view(3, 100).crumbs.iter().map(|c| c.n.as_str()).collect::<Vec<_>>(), ["C:", "Users", "Temp"]);
        assert_eq!(t.types(0)[0].ext, "bin");
        assert_eq!(t.types(0)[1].f, 2, "letter case does not matter");
        assert_eq!(t.lists(0).files[0].path, "C:\\Users\\big.bin");
        t.resize("C:\\Users\\Temp", 0);
        assert_eq!((t.used(), t.size_of("C:\\Users"), t.count()), (1500 * UNIT, 1000 * UNIT, 1));
        (t.total, t.free) = (1300 * UNIT, 0);
        assert_eq!(t.settle(), 0);
        assert_eq!(t.size_of("C:\\Windows\\WinSxS"), 300 * UNIT);
        (t.total, t.free) = (2000 * UNIT, 100 * UNIT);
        assert_eq!(t.settle(), 600 * UNIT, "closed folders are one block");
    }
    #[test]
    fn goes_through_the_pipe() {
        let t = sample();
        let mut b = Vec::new();
        send(&t.raw, &mut b).unwrap();
        let r = receive(&mut b.as_slice()).unwrap();
        assert_eq!((r.names, r.parent, r.units), (t.raw.names, t.raw.parent, t.raw.units));
        assert!(receive(&mut &b[..b.len() - 1]).is_err());
    }
    #[test]
    fn from_the_name_index() {
        let root = std::env::temp_dir().join(format!("usage-{}", std::process::id()));
        std::fs::create_dir_all(root.join("a").join("b")).unwrap();
        std::fs::create_dir_all(root.join("WinSxS").join("x")).unwrap();
        std::fs::write(root.join("a").join("b").join("one.bin"), vec![1u8; 10_000]).unwrap();
        std::fs::write(root.join("two.bin"), vec![1u8; 5000]).unwrap();
        std::fs::write(root.join("WinSxS").join("x").join("three.bin"), vec![1u8; 4096]).unwrap();
        let r = root.to_string_lossy().into_owned();
        let ix = Index::build(&[r.clone()], true, &Default::default());
        assert!(ix.search("three", None, 10).is_empty(), "not searched");
        let t = Tree::from_index(&ix, &r).unwrap();
        assert_eq!(t.used(), (3 + 2 + 1) * UNIT);
        assert_eq!(t.size_of(&root.join("a").to_string_lossy()), 3 * UNIT);
        assert_eq!(t.size_of(&root.join("WinSxS").to_string_lossy()), UNIT, "but counted");
        assert!(Tree::from_index(&ix, "Q:\\").is_none());
        let _ = std::fs::remove_dir_all(&root);
    }
}
