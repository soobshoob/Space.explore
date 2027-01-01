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
</p>

![Space.explore](docs/screenshot.png)

<sub>Знімок інтерфейсу на навчальному наборі папок · The interface shown on a sample folder tree</sub>

---

## Українською

Логіка й клавіші Total Commander, вигляд родини Space (разом зі [Space.desk](https://github.com/soobshoob/Space.desk), [Space.pdf](https://github.com/soobshoob/Space.pdf) і [Space.tools](https://github.com/soobshoob/Backpack)). Ядро на Rust, вікно на Tauri 2, інтерфейс без фреймворків. Провідник не замінює, якщо ви самі цього не ввімкнете.

Це персональна програма: її розробку виконував ШІ. Користуватися й переробляти можна безкоштовно, продавати не можна. Навіщо так — у [ліцензії](LICENSE.uk.md). Код відкритий для перегляду й змін (source available).

**Стан:** версія 0.10.0, рання. Операції з файлами, кошик і оновлення перевіряються тестами на справжній Windows; решту інтерфейсу — у браузері.

### Встановлення

Безкоштовно, без реєстрації й прав адміністратора. Потрібен Windows 10 або 11 (64-біт) і WebView2 Runtime; у Windows 11 він є одразу.

1. Відкрийте сторінку [Releases](https://github.com/soobshoob/space.explore/releases/latest) і в розділі **Assets** завантажте `SpaceExplore-<версія>-setup.exe`.
2. Запустіть файл. Він не підписаний, тому Windows може показати попередження про невідомого видавця: «Докладніше» → «Усе одно виконати».
3. Виберіть мову й теку (типова: `%LocalAppData%\Programs\SpaceExplore`), за бажання додайте ярлик на робочий стіл.

**Без встановлення:** завантажте `SpaceExplore-<версія>-portable.zip`, розпакуйте в окрему теку й запустіть `SpaceExplore.exe`.

**Оновлення:** коли вийде нова версія, вгорі зʼявиться повідомлення з кнопкою «Оновити». Програма завантажить встановлювач із цієї сторінки, перевірить його, встановить нову версію поверх старої, видалить встановлювач і відкриється знову з тими самими папками. Перевірити самому: «Параметри» → «Про програму» → «Перевірити оновлення». Можна й просто запустити новий встановлювач поверх старої версії. Налаштування зберігаються.

Для цього програма раз на добу запитує в GitHub номер останнього випуску. Про вас і ваші файли нічого не надсилається; GitHub, як і будь-який сайт, бачить вашу IP-адресу. Вимкнути: «Параметри» → «Про програму» → «Повідомляти про оновлення». Копія з архіву лише відкриває сторінку завантаження.

**Видалення:** «Програми» Windows. Воно також повертає Провіднику папки та Win E, якщо ви їх перемикали.

### Налаштування

Параметри відкриває Ctrl , (кома). З чого почати:

- **Вигляд:** мова, тема, прозорість скла, одна чи дві панелі, кольоровий або чорно-білий значок.
- **Файли:** приховані файли, розміри папок, чи памʼятає кожна папка свій вигляд.
- **Система:** запуск разом з Windows, відкривання папок і Win E у Space.explore. Кнопка «Перевірити…» показує, чи все спрацювало.

Усі клавіші показує F1. Параметри лежать у `%LocalAppData%\SpaceExplore\state.json`.

### Що вміє

| | |
|---|---|
| **Панелі** | Дві панелі, вкладки, історія, обране, вісім виглядів папки з ескізами (від величезних значків до таблиці), сортування; кожна папка памʼятає свій вигляд і сортування, папки з фото відкриваються великими значками. У вузькому вікні — одна панель, друга виїжджає зі стрілки на межі. |
| **Аналіз диска** | Карта місця на диску: що можна очистити, що перенести на інший диск, що краще не чіпати; найбільші папки й файли, типи файлів, поради з кнопками. З правами адміністратора розміри точні; без них розрахунок теж працює, але системні папки приблизні |
| **Бічна панель** | Обране, місця, диски, недавні папки й файли. Розділи можна переставляти й ховати. |
| **Файли** | Копіювання, переміщення, видалення й перейменування механізмом Windows, але без його вікон: перебіг, запит у разі збігу імен і помилки показує саме вікно програми. |
| **Пошук** | Ctrl Shift P: команди, перехід за шляхом, файли. `f ім'я` — у поточній папці, `fa ім'я` — на всьому комп'ютері за індексом імен у пам'яті. Набір починається з англійської розкладки, після закриття повертається попередня; вимикається в параметрах. |
| **Запуск** | Командний рядок із кнопкою; після .bat, .cmd і консольних програм у рядку стану видно код завершення. `SpaceExplore.exe --run "шлях"` запускає файл у вже відкритому вікні, не забираючи фокус. Кнопки й імена файлів доступні програмам екранного доступу та помічникам. |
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

Умови — у [LICENSE.uk.md](LICENSE.uk.md); головною є [англійська версія](LICENSE.md). Коротко: користуватися, змінювати й поширювати можна безкоштовно, зокрема на роботі. Не можна продавати програму, змінювати її назву чи видавати її за свою. Платне встановлення, налаштування чи підтримку може пропонувати лише автор.

Чужі складники (шрифт Onest, бібліотеки Rust, WebView2) мають власні ліцензії: [THIRD-PARTY-LICENSES.txt](THIRD-PARTY-LICENSES.txt).

---

## English

The logic and keys of Total Commander, the look of the Space family (next to [Space.desk](https://github.com/soobshoob/Space.desk), [Space.pdf](https://github.com/soobshoob/Space.pdf) and [Space.tools](https://github.com/soobshoob/Backpack)). Rust core, Tauri 2 window, no UI framework. It does not replace File Explorer unless you turn that on yourself.

This is a personal program: AI did the development. Using and reshaping it is free of charge, selling it is not allowed. The reasons are in the [license](LICENSE.md). The project is source available.

**Status:** version 0.10.0, early. File operations, the Recycle Bin and updates are tested on real Windows; the rest of the interface in a browser.

### Install

Free of charge, no registration, no administrator rights. You need Windows 10 or 11 (64-bit) and the WebView2 Runtime; Windows 11 has it built in.

1. Open [Releases](https://github.com/soobshoob/space.explore/releases/latest) and download `SpaceExplore-<version>-setup.exe` under **Assets**.
2. Run it. The file is not signed, so Windows may warn about an unknown publisher: "More info" → "Run anyway".
3. Choose the language and the folder (`%LocalAppData%\Programs\SpaceExplore` by default) and, if you like, a desktop shortcut.

**Without installing:** download `SpaceExplore-<version>-portable.zip`, unpack it into a folder of its own and run `SpaceExplore.exe`.

**Update:** when a new version is out, a notice with the **Update** button comes up at the top. The app downloads the installer from this page, checks it, puts the new version over the old one, deletes the installer and opens again with the same folders. To look yourself: Settings → About → Check for updates. You can also run a newer installer over the old version. Your settings are kept.

For this the app asks GitHub once a day for the number of the latest release. Nothing about you or your files is sent; like any website, GitHub sees your IP address. To turn it off: Settings → About → Tell me about updates. A portable copy only opens the download page.

**Uninstall:** Windows "Apps". It also gives folders and Win E back to File Explorer if you had switched them.

### Set up

Ctrl , (comma) opens the settings. Where to start:

- **View:** language, theme, glass transparency, one or two panels, a colour or black-and-white icon.
- **Files:** hidden files, folder sizes, whether each folder keeps its own view.
- **System:** start with Windows, opening folders and Win E in Space.explore. The "Test…" button shows whether it worked.

F1 lists all keys. Settings are kept in `%LocalAppData%\SpaceExplore\state.json`.

### What it does

| | |
|---|---|
| **Panels** | Two panels, tabs, history, favorites, eight folder views with thumbnails (from extra large icons to details), sorting; each folder remembers its own view and sorting, photo folders open with large icons. In a narrow window one panel shows and the other slides in from the edge arrow. |
| **Drive analysis** | A map of the space on a drive: what can be cleaned, what can be moved to another drive, what is better left alone; the largest folders and files, kinds of files, advice with buttons. With administrator rights the sizes are exact; without them it works too, but system folders are approximate |
| **Sidebar** | Favorites, places, drives, recent folders and files. Sections can be reordered and hidden. |
| **Files** | Copy, move, delete and rename through the Windows mechanism, without its windows: progress, the question about same-named files and failures are shown inside the app. |
| **Search** | Ctrl Shift P: commands, go to path, files. `f name` searches the current folder, `fa name` the whole computer through an in-memory name index. Typing starts in the English keyboard layout and the earlier one comes back on closing; the settings can turn this off. |
| **Running** | A command line with a button; after .bat, .cmd and console programs the status line shows the exit code. `SpaceExplore.exe --run "path"` runs a file through the open window without taking the focus. Buttons and file names can be pressed by screen readers and assistants. |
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

The terms are in [LICENSE.md](LICENSE.md); there is also a [Ukrainian version](LICENSE.uk.md). In short: using, changing and sharing the program is free of charge, at work too. You may not sell it, change its name or present it as your own. Only the author may offer paid installation, setup or support.

Third-party parts (the Onest typeface, Rust libraries, WebView2) keep their own licenses: [THIRD-PARTY-LICENSES.txt](THIRD-PARTY-LICENSES.txt).
