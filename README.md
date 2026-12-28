<p align="center">
  <img src="docs/logo.png" width="88" alt="Space.explore">
</p>
<h1 align="center">Space.explore</h1>
<p align="center">
  Швидкий двопанельний файловий менеджер для Windows зі скляним інтерфейсом<br>
  A fast two-panel file manager for Windows with a glass interface
</p>
<p align="center">
  <a href="https://github.com/soobshoob/space.explore/releases/latest"><b>Завантажити · Download</b></a>
  &nbsp;·&nbsp; <a href="#українською">Українською</a>
  &nbsp;·&nbsp; <a href="#english">English</a>
  &nbsp;·&nbsp; <a href="MANIFESTO.md">Маніфест · Manifesto</a>
</p>

![Space.explore](docs/screenshot.png)

<sub>Знімок інтерфейсу на навчальному наборі папок · The interface shown on a sample folder tree</sub>

---

## Українською

Логіка й клавіші Total Commander, вигляд родини Space (разом зі [Space.desk](https://github.com/soobshoob/Space.desk), [Space.pdf](https://github.com/soobshoob/Space.pdf) і [Space.tools](https://github.com/soobshoob/Backpack)). Ядро на Rust, вікно на Tauri 2, інтерфейс без фреймворків. Провідник не замінює, якщо ви самі цього не ввімкнете.

Це **персоналізована програма**: її написав ШІ за словами однієї людини. Беріть, змінюйте й роздавайте як завгодно, лише не з комерційною метою. Чому так — у [маніфесті](MANIFESTO.md).

**Стан:** версія 0.5.0, рання. Збирається з Linux; на Windows працює, але частину останніх змін і встановлювач перевірено лише збиранням та в браузері.

### Встановлення

1. Завантажте `SpaceExplore-…-setup.exe` зі сторінки [Releases](https://github.com/soobshoob/space.explore/releases/latest).
2. Запустіть. Права адміністратора не потрібні: програма ставиться у вашу теку користувача.
3. Windows може попередити про невідомого видавця, бо файл не підписаний.

Потрібен Windows 10 або 11 (64-біт) і WebView2 Runtime; у Windows 11 він є одразу. Видалення — через «Програми» Windows: воно також повертає Провіднику папки та Win E, якщо ви їх перемикали.

### Що вміє

| | |
|---|---|
| **Панелі** | Дві панелі, вкладки, історія, обране, вісім виглядів папки з ескізами (від величезних значків до таблиці), сортування; кожна папка памʼятає свій вигляд і сортування, папки з фото відкриваються великими значками. У вузькому вікні — одна панель, друга виїжджає зі стрілки на межі. |
| **Бічна панель** | Обране, місця, диски, недавні папки й файли. Розділи можна переставляти й ховати. |
| **Файли** | Копіювання, переміщення, видалення й перейменування механізмом Windows, але без його вікон: перебіг, запит у разі збігу імен і помилки показує саме вікно програми. |
| **Пошук** | Ctrl Shift P: команди, перехід за шляхом, файли. `f ім'я` — у поточній папці, `fa ім'я` — на всьому комп'ютері за індексом імен у пам'яті. |
| **Виділення** | Ctrl-клацання, Insert, маски, прямокутник мишею. Клацання будь-де знімає виділення. |
| **Кошик** | Відкривається в панелі: відновити, видалити назавжди, очистити. |
| **Архіви** | NanaZip або 7-Zip: пункти в меню файлу, Alt F5 і Alt F9. |
| **Ще** | Кольори папок, швидкий перегляд, групове перейменування, порівняння й синхронізація каталогів, меню Windows для файлу. |
| **Система** | Трей, запуск разом з Windows; за бажанням — відкривання папок і Win E у цій програмі, з перевіркою в параметрах. |
| **Вигляд** | Світла й темна теми, скло або суцільне тло, один перемикач кольорів, українська й англійська мови. |

F1 показує всі клавіші.

### Чого ще немає

Вхід в архів як у папку, дерево каталогів, FTP.

### Збирання

Потрібні Rust і Visual Studio Build Tools (C++). У теці `app`: `cargo build --release`, або `build.cmd` у корені. Встановлювач: `makensis -DVERSION=x.y.z installer\installer.nsi` (NSIS 3).

Інтерфейс відкривається в браузері без збирання: `app/ui/index.html` працює на навчальному наборі папок і не торкається дисків.

| Файл | Що в ньому |
|---|---|
| `app/src/core.rs` | читання каталогів, розміри папок, пошук, індекс імен, кошик |
| `app/src/shell.rs` | усе, що робиться засобами Windows |
| `app/src/main.rs` | вікно, трей, команди для інтерфейсу |
| `app/ui/` | інтерфейс; параметри зберігаються в `%LocalAppData%\SpaceExplore\state.json` |

### Ліцензія

[PolyForm Noncommercial 1.0.0](LICENSE.md): вільно для будь-якого некомерційного користування, з правом змінювати й поширювати. Комерційне використання заборонене. Чужі складники — у [NOTICE.md](NOTICE.md).

---

## English

The logic and keys of Total Commander, the look of the Space family (next to [Space.desk](https://github.com/soobshoob/Space.desk), [Space.pdf](https://github.com/soobshoob/Space.pdf) and [Space.tools](https://github.com/soobshoob/Backpack)). Rust core, Tauri 2 window, no UI framework. It does not replace File Explorer unless you turn that on yourself.

This is a **personal program**: an AI wrote it from one person's words. Take it, change it and pass it on however you like, just not commercially. Why — in the [manifesto](MANIFESTO.md).

**Status:** version 0.5.0, early. Built from Linux; it works on Windows, but some of the latest changes and the installer were checked by building and in a browser only.

### Install

1. Download `SpaceExplore-…-setup.exe` from [Releases](https://github.com/soobshoob/space.explore/releases/latest).
2. Run it. No administrator rights are needed: the app installs into your user folder.
3. Windows may warn about an unknown publisher, because the file is not signed.

Needs Windows 10 or 11 (64-bit) and the WebView2 Runtime; Windows 11 has it built in. Uninstall through Windows "Apps": it also gives folders and Win E back to File Explorer if you had switched them.

### What it does

| | |
|---|---|
| **Panels** | Two panels, tabs, history, favorites, eight folder views with thumbnails (from extra large icons to details), sorting; each folder remembers its own view and sorting, photo folders open with large icons. In a narrow window one panel shows and the other slides in from the edge arrow. |
| **Sidebar** | Favorites, places, drives, recent folders and files. Sections can be reordered and hidden. |
| **Files** | Copy, move, delete and rename through the Windows mechanism, without its windows: progress, the question about same-named files and failures are shown inside the app. |
| **Search** | Ctrl Shift P: commands, go to path, files. `f name` searches the current folder, `fa name` the whole computer through an in-memory name index. |
| **Selection** | Ctrl-click, Insert, masks, a rectangle dragged with the mouse. A click anywhere clears it. |
| **Recycle Bin** | Opens in a panel: restore, delete permanently, empty. |
| **Archives** | NanaZip or 7-Zip: items in the file menu, Alt F5 and Alt F9. |
| **More** | Folder colors, quick view, multi-rename, folder compare and sync, the Windows menu for a file. |
| **System** | Tray, start with Windows; optionally, opening folders and Win E in this app, with a self-test in the settings. |
| **Look** | Light and dark themes, glass or solid background, one switch for colors, Ukrainian and English. |

F1 lists all keys.

### Not there yet

Entering an archive as a folder, a folder tree, FTP.

### Building

You need Rust and Visual Studio Build Tools (C++). In `app`: `cargo build --release`, or `build.cmd` in the root. Installer: `makensis -DVERSION=x.y.z installer\installer.nsi` (NSIS 3).

The interface opens in a browser without building: `app/ui/index.html` runs on a sample folder tree and touches no drives.

### License

[PolyForm Noncommercial 1.0.0](LICENSE.md): free for any noncommercial use, including changing and sharing it. Commercial use is not allowed. Parts by other authors are listed in [NOTICE.md](NOTICE.md).
