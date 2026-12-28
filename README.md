# Space.explore

Швидкий двопанельний файловий менеджер для Windows зі скляним інтерфейсом: логіка й клавіші Total Commander, вигляд родини Space. Провідник не замінює, якщо ви самі цього не ввімкнете.

Третя програма родини разом зі Space.pdf і Space.desk. Ядро на Rust, вікно на Tauri 2, інтерфейс без фреймворків. Мови інтерфейсу: українська й англійська.

**Стан:** версія 0.3.1, рання. Збирається з Linux; на Windows запускається і працює, але частину останніх змін перевірено лише в браузері.

## Що вміє

- Дві панелі, вкладки, історія, обране, докладний і стислий вигляд, сортування, пошук набором літер.
- У вузькому вікні — одна панель; друга виїжджає зі стрілки на межі або клавішею Tab.
- Бічна панель: обране, місця, диски, недавні папки й файли. Розділи можна переставляти й ховати.
- Копіювання, переміщення, видалення й перейменування — механізмом Windows: його вікно перебігу, кошик, запит у разі збігу імен.
- Вікно Ctrl Shift P: команди, перехід за шляхом і пошук файлів. `f ім'я` шукає в поточній папці, `fa ім'я` — на всьому комп'ютері за індексом імен у пам'яті.
- Кошик відкривається в панелі: відновлення, видалення назавжди, очищення.
- Архіви через NanaZip або 7-Zip: пункти в меню файлу, Alt F5 і Alt F9.
- Кольори папок, швидкий перегляд, групове перейменування, порівняння й синхронізація каталогів, меню Windows для файлу.
- Трей і запуск разом з Windows; за бажанням — відкривання папок і Win E у цій програмі.

F1 показує всі клавіші.

## Чого ще немає

Вхід в архів як у папку, перетягування мишею, ескізи, дерево каталогів, FTP, власна черга копіювання, справжні значки файлів.

## Збирання

Потрібні Rust і Visual Studio Build Tools (C++). У теці `app`: `cargo build --release`, або `build.cmd` у корені.
Інтерфейс можна відкрити в браузері без збирання: `app/ui/index.html` працює на навчальному наборі папок і не торкається дисків.

- `app/src/core.rs` — читання каталогів, розміри папок, пошук, індекс імен.
- `app/src/shell.rs` — усе, що робиться засобами Windows.
- `app/src/main.rs` — вікно, трей, команди для інтерфейсу.
- `app/ui/` — інтерфейс. Параметри зберігаються в `%LocalAppData%\SpaceExplore\state.json`.

---

# Space.explore (English)

A fast two-panel file manager for Windows with a glass interface: the logic and keys of Total Commander, the look of the Space family. It does not replace File Explorer unless you turn that on yourself.

The third app of the family, next to Space.pdf and Space.desk. Rust core, Tauri 2 window, no UI framework. Interface languages: Ukrainian and English.

**Status:** version 0.3.1, early. Built from Linux; it runs and works on Windows, but some of the latest changes were checked in a browser only.

## What it does

- Two panels, tabs, history, favorites, details and brief views, sorting, type-to-search.
- In a narrow window one panel shows; the other slides in from the edge arrow or on Tab.
- Sidebar: favorites, places, drives, recent folders and files. Sections can be reordered and hidden.
- Copy, move, delete and rename go through the Windows mechanism: its progress window, Recycle Bin and name-conflict prompt.
- The Ctrl Shift P window: commands, go to path and file search. `f name` searches the current folder, `fa name` the whole computer through an in-memory name index.
- The Recycle Bin opens in a panel: restore, delete permanently, empty.
- Archives through NanaZip or 7-Zip: items in the file menu, Alt F5 and Alt F9.
- Folder colors, quick view, multi-rename, folder compare and sync, the Windows menu for a file.
- Tray and start with Windows; optionally, opening folders and Win E in this app.

F1 lists all keys.

## Not there yet

Entering an archive as a folder, drag and drop, thumbnails, a folder tree, FTP, an own copy queue, real file icons.

## Building

You need Rust and Visual Studio Build Tools (C++). In `app`: `cargo build --release`, or `build.cmd` in the root.
The interface opens in a browser without building: `app/ui/index.html` runs on a sample folder tree and touches no drives.
