'use strict';
(() => {
/* Interface languages: Ukrainian and English. Strings are [uk, en] pairs; L(n) returns the one for the current language. */
let LANG = 'uk'; try { LANG = localStorage.getItem('se-lang') || ((navigator.language || '').toLowerCase().startsWith('uk') ? 'uk' : 'en'); } catch (e) { /* no storage */ }
if (LANG !== 'en') LANG = 'uk';
const I18N = [["об'єкт","item"],["об'єкти","items"],["об'єктів","items"],["Б","B"],["КБ","KB"],["МБ","MB"],["ГБ","GB"],["ТБ","TB"],["папка","folder"],["Швидкий перегляд — Ctrl+Q","Quick view — Ctrl+Q"],["Виділено","Selected"],["з","of"],["вільно з","free of"],["Пошук","Search"],["усі файли гілки","all files in branch"],["результати пошуку","search results"],["Ім'я","Name"],["Тип","Type"],["Розмір","Size"],["Змінено","Modified"],["<div class=\"note\">Папка порожня</div>","<div class=\"note\">This folder is empty</div>"],["Нова вкладка — Ctrl+T","New tab — Ctrl+T"],["Вибір диска — Alt+F","Choose drive — Alt+F"],["Історія — Alt+↓","History — Alt+↓"],["Обрані каталоги — Ctrl+D","Favorite folders — Ctrl+D"],["Показати іншу панель — Tab","Show the other panel — Tab"],["Обране","Favorites"],["Місця","Places"],["Диски","Drives"],["Недавні папки","Recent folders"],["Недавні файли","Recent files"],["<div class=\"si\" style=\"opacity:.5\"><span>Ctrl+D — додати</span></div>","<div class=\"si\" style=\"opacity:.5\"><span>Ctrl+D — add</span></div>"],["Кошик","Recycle Bin"],["Диск","Drive"],["Потягніть, щоб переставити розділ","Drag to reorder this section"],["Сховати розділ","Hide section"],["Додати поточний каталог","Add current folder"],["Розділи","Sections"],["Повернути сховані місця","Restore hidden places"],["Що показувати в бічній панелі","What to show in the sidebar"],["Файли","Files"],["Виділення","Selection"],["Команди","Commands"],["Вигляд","View"],["Вкладки","Tabs"],["Бічна панель — Ctrl+Shift+B","Sidebar — Ctrl+Shift+B"],["Команда, шлях або файл: f ім'я","Command, path or file: f name"],["Параметри — Ctrl+,","Settings — Ctrl+,"],["Перегляд","View"],["Редагувати","Edit"],["Копіювати","Copy"],["Перемістити","Move"],["Каталог","Folder"],["Видалити","Delete"],["Архів","Archive"],["Без кольору","No color"],["<div class=\"it\" style=\"opacity:.6\">Нічого не знайдено</div>","<div class=\"it\" style=\"opacity:.6\">Nothing found</div>"],["ОК","OK"],["Скасувати","Cancel"],["Немає імен з «","No names with «"],["Папка","Folder"],["всередині","inside"],["Змінено:","Modified:"],["<br>Розмір: ","<br>Size: "],["<div style=\"opacity:.6;margin-top:8px\">Показано початок файлу.</div>","<div style=\"opacity:.6;margin-top:8px\">Showing the beginning of the file.</div>"],["Двійковий файл, початок у шістнадцятковому вигляді. Enter відкриє його у своїй програмі.","Binary file, its beginning shown as hex. Enter opens it in its own program."],["<span style=\"opacity:.6\">Немає файлу під курсором</span>","<span style=\"opacity:.6\">No file under the cursor</span>"],["перегляд","view"],["Відкрити у програмі","Open in its program"],["Закрити","Close"],["<div class=\"view qv\" style=\"padding:0;height:100%\">Читання…</div>","<div class=\"view qv\" style=\"padding:0;height:100%\">Reading…</div>"],["Немає файлів для операції","No files to work on"],["Перемістити ","Move "],["Копіювати ","Copy "],["Куди","To"],["Нове ім'я в кінці шляху перейменує файл. Перебіг, збіги імен і скасування показує Windows; операцію можна скасувати через Ctrl+Z у Провіднику.","A new name at the end of the path renames the file. Windows shows progress, name conflicts and cancel; you can undo the operation with Ctrl+Z in File Explorer."],["Джерело і призначення збігаються","Source and destination are the same"],["Перейменувати","Rename"],["Неприпустиме ім'я","Invalid name"],["У списку результатів створювати не можна","You can't create items in a results list"],["Новий файл","New file"],["Новий каталог","New folder"],["Створити","Create"],["Новий файл.txt","New file.txt"],["Нова папка","New folder"],["Файл одразу відкриється в редакторі.","The file opens in the editor right away."],["Можна одразу кілька рівнів: Проєкт\\src\\ui","Several levels at once work too: Project\\src\\ui"],["Видалити ","Delete "],["Об'єкти потраплять до кошика.","The items go to the Recycle Bin."],["<b class=\"bad\">Повз кошик: відновити буде неможливо.</b>","<b class=\"bad\">Bypassing the Recycle Bin: this can't be undone.</b>"],[" Папка видаляється разом з вмістом."," The folder is deleted with everything in it."],["Виділити за маскою","Select by mask"],["Зняти виділення за маскою","Deselect by mask"],["Виділити","Select"],["Зняти","Deselect"],["Кілька масок через крапку з комою: *.png;*.jpg · ? замінює один знак","Several masks separated by semicolons: *.png;*.jpg · ? stands for one character"],["Читаю гілку…","Reading the branch…"],["Усі файли гілки: ","All files in branch: "],["Знайдено:","Found:"],[" (показано перші 300, решта — в панелі)"," (first 300 shown, the rest are in the panel)"],["Шукаю…","Searching…"],["Пошук файлів","Find files"],["і вкладені","and subfolders"],["Перейти до файлу","Go to file"],["Ім'я або маска","Name or mask"],["наприклад *.pdf або звіт","for example *.pdf or report"],["З текстом","Containing text"],["необов'язково","optional"],["Введіть ім'я або маску","Type a name or mask"],["Результати в панель","Results to panel"],["Поставте курсор на файл або виділіть кілька","Put the cursor on a file or select several"],["Старе ім'я","Old name"],["Нове ім'я","New name"],[" — конфлікт"," — conflict"],["Групове перейменування","Multi-rename"],["Маска імені","Name mask"],["Маска розширення","Extension mask"],["Знайти","Find"],["Замінити на","Replace with"],["Лічильник з","Counter from"],["Цифр","Digits"],["[N] ім'я · [E] розширення · [C] лічильник · [YMD] сьогоднішня дата. Приклад: Фото_[C] або [YMD]_[N]","[N] name · [E] extension · [C] counter · [YMD] today's date. Example: Photo_[C] or [YMD]_[N]"],["Є конфлікти імен — виправте маску","There are name conflicts — fix the mask"],["Не перейменовано:","Not renamed:"],["Перейменовано: ","Renamed: "],["Порівняння працює для звичайних каталогів","Compare works for ordinary folders"],["Відмінності виділено: тут","Differences selected: here"],[", в іншій панелі",", in the other panel"],["Синхронізація працює для звичайних каталогів","Sync works for ordinary folders"],["Синхронізація каталогів","Synchronize folders"],["Синхронізувати","Synchronize"],["· до копіювання:","· to copy:"],[". Порівнюються файли цього рівня, за датою і розміром; новіший замінює старіший.",". Files of this level are compared by date and size; the newer replaces the older."],["Ліворуч","Left"],["Праворуч","Right"],["<tr><td colspan=\"5\">Відмінностей немає</td></tr>","<tr><td colspan=\"5\">No differences</td></tr>"],["NanaZip і 7-Zip не знайдено","NanaZip and 7-Zip not found"],["Поставте курсор на архів","Put the cursor on an archive"],["Колір призначається папкам","Colors are for folders"],["Колір папки","Folder color"],["Відкрити","Open"],["Відкрити за допомогою…","Open with…"],[": розпакувати сюди",": extract here"],[": розпакувати в «",": extract to «"],[": відкрити архів",": open archive"],[": перевірити",": test"],[": додати до архіву…",": add to archive…"],[": стиснути в .zip",": compress to .zip"],[": стиснути в .7z",": compress to .7z"],["До обраного","Add to favorites"],["Меню Windows…","Windows menu…"],["Так","Yes"],["Ні","No"],["Параметри","Settings"],["Готово","Done"],["Тема","Theme"],["Кольори","Colors"],["Скло","Glass"],["Прозорість скла","Glass transparency"],["Що прозоріше скло, то гірше читається текст на світлому або строкатому тлі.","The clearer the glass, the harder text is to read over a light or busy background."],["Рядки","Rows"],["Бічна панель","Sidebar"],["Командний рядок","Command line"],["Рядок F-клавіш","F-key bar"],["Анімація","Animation"],["Приховані файли","Hidden files"],["Системні файли","System files"],["Розмір папок","Folder sizes"],["Одиниці розміру","Size units"],["Папки у списку","Folders in the list"],["Дата","Date"],["Набір літер","Typing letters"],["Права кнопка миші","Right mouse button"],["Видалення","Deleting"],["Питати перед видаленням","Ask before deleting"],["Редактор для F4","Editor for F4"],["notepad.exe або повний шлях","notepad.exe or a full path"],["Кнопка закриття","Close button"],["Запуск разом з Windows","Start with Windows"],["Відкривати папки тут","Open folders here"],["Win+E відкриває програму","Win+E opens this app"],["Обидва перемикачі змінюють записи реєстру лише для вашого облікового запису і повертають їх після вимкнення. Якщо перемістите програму, вимкніть і ввімкніть знову. Кошик і «Цей ПК» лишаються у Провіднику.","Both switches change registry entries for your account only and remove them when turned off. If you move the app, turn them off and on again. Recycle Bin and This PC stay in File Explorer."],["Архіватор","Archiver"],["Версія","Version"],["Параметри зберігаються","Settings are stored in"],["У треї програма лишається в пам'яті, тому вікно відкривається одразу. Вихід — через значок у треї.","In the tray the app stays in memory, so the window opens at once. To quit, use the tray icon."],["Робота","Work"],["Система","System"],["Як у Windows","Same as Windows"],["Світла","Light"],["Темна","Dark"],["Синій","Blue"],["Чорно-білий","Black and white"],["Розмиття","Blur"],["Без скла","No glass"],["Звичайні","Regular"],["Компактні","Compact"],["Показано","Shown"],["Сховано","Hidden"],["Увімкнено","On"],["Вимкнено","Off"],["Показувати","Show"],["Ховати","Hide"],["Не рахувати","Don't count"],["За пробілом","On Space"],["Одразу всі","All at once"],["1 МБ = 1024 КБ","1 MB = 1024 KB"],["1 МБ = 1000 КБ","1 MB = 1000 KB"],["Зверху","On top"],["Упереміш з файлами","Mixed with files"],["Пошук у списку","Search the list"],["У командний рядок","Into the command line"],["Меню","Menu"],["Виділення, як у TC","Selection, as in TC"],["До кошика","To Recycle Bin"],["Одразу назавжди","Permanently"],["Ховає у трей","Hides to tray"],["Закриває програму","Quits the app"],["Так, сховано у треї","Yes, hidden in tray"],[" знайдено"," found"],["перевірка в браузері","browser preview"],["Увімкнено","Turned on"],["Повернено як було","Restored"],["Диск — натисніть літеру","Drive — press its letter"],[" вільно"," free"],["Обрані каталоги","Favorite folders"],["Додано до обраного","Added to favorites"],["Історія каталогів","Folder history"],["Останню вкладку закрити не можна","The last tab can't be closed"],["Клавіші","Keys"],["Редагувати в редакторі","Edit in editor"],["Копіювати в іншу панель","Copy to the other panel"],["Перемістити або перейменувати","Move or rename"],["Перейменувати на місці","Rename in place"],["Створити каталог","New folder"],["Створити файл і відкрити в редакторі","New file, open in editor"],["Видалити повз кошик","Delete permanently"],["Властивості","Properties"],["Запакувати в іншу панель","Pack to the other panel"],["Розпакувати в іншу панель","Extract to the other panel"],["Меню файлу","File menu"],["Копіювати шлях","Copy path"],["Шлях скопійовано","Path copied"],["Закрити вікно","Close window"],["Вийти з програми","Quit"],["Виділити все","Select all"],["Зняти все виділення","Deselect all"],["Інвертувати виділення","Invert selection"],["Виділити і перейти нижче","Select and move down"],["Виділити і порахувати розмір папки","Select and count folder size"],["Пробіл","Space"],["Порахувати розмір виділеного","Count size of selection"],["Рахую розмір: результат з'явиться в рядку стану","Counting size: the result will appear in the status line"],["Порівняти каталоги","Compare folders"],["Пошук файлів за маскою і текстом","Find files by mask and text"],["Назад по історії","Back in history"],["Вперед по історії","Forward in history"],["На рівень вище","Up one level"],["У корінь диска","To drive root"],["Поміняти панелі місцями","Swap panels"],["Відкрити той самий каталог в іншій панелі","Open the same folder in the other panel"],["Синхронізувати каталоги","Synchronize folders"],["Диск лівої панелі","Left panel drive"],["Диск правої панелі","Right panel drive"],["Відкрити термінал тут","Open terminal here"],["Відкрити папку у Провіднику","Open folder in File Explorer"],["Оновити панель","Refresh panel"],["Пошук команд","Command search"],["Знайти файл у цій папці","Find a file in this folder"],["Знайти файл на всьому комп'ютері","Find a file on the whole computer"],["Оновити індекс імен зараз","Refresh the name index now"],["Індекс оновлюється у фоні","The index is refreshing in the background"],["Список клавіш","Key list"],["Докладний вигляд","Details view"],["Стислий вигляд у кілька колонок","Brief view in columns"],["Сортування за іменем","Sort by name"],["Сортування за типом","Sort by type"],["Сортування за датою","Sort by date"],["Сортування за розміром","Sort by size"],["Швидкий перегляд в іншій панелі","Quick view in the other panel"],["Швидкий перегляд працює, коли видно обидві панелі","Quick view works when both panels are visible"],["Усі файли без підкаталогів","All files without subfolders"],["Приховані файли показано","Hidden files are shown"],["Приховані файли сховано","Hidden files are hidden"],["Нова вкладка","New tab"],["Закрити вкладку","Close tab"],["Наступна вкладка","Next tab"],["Попередня вкладка","Previous tab"],["Каталог під курсором — в іншу панель","Folder under cursor — to the other panel"],["Команда, шлях або файл: f звіт · fa звіт","Command, path or file: f report · fa report"],["Команда, шлях або файл","Command, path or file"],["Всюди","Everywhere"],["У папці ","In folder "],[": введіть частину імені. Кілька слів — усі мають бути в імені; можна маску *.pdf",": type part of the name. Several words must all be in the name; a mask like *.pdf works too"],["<small>Enter — показати в панелі · Ctrl Enter — відкрити · Alt L — усі результати в панель</small>","<small>Enter — show in panel · Ctrl Enter — open · Alt L — all results to panel</small>"],["Перехід","Go to"],["Відкрити ","Open "],["знайти файл пошук find f","find file search f"],["f ім'я · Ctrl Shift O","f name · Ctrl Shift O"],["fa ім'я · Ctrl Shift F","fa name · Ctrl Shift F"],["<small>Нічого не знайдено. Спробуйте інше слово або шлях.</small>","<small>Nothing found. Try another word or a path.</small>"],["мс","ms"],["перші 300","first 300"],["знайдено ","found "],[" · індекс оновлюється"," · index is refreshing"],["індекс будується: переглянуто","building the index: seen"],["імен, результати з'являться самі","names, results will appear by themselves"],["· обхід диска","· disk walk"],["перші 300 з ","first 300 of "],["F1 — усі клавіші · Ctrl+Shift+P — пошук команд","F1 — all keys · Ctrl+Shift+P — command search"],["Відновити","Restore"],["Видалити назавжди","Delete permanently"],["Очистити кошик","Empty Recycle Bin"],["Видалено","Deleted"],["У кошику ця дія недоступна","Not available in the Recycle Bin"],["Відновлено: ","Restored: "],["Кошик порожній","The Recycle Bin is empty"],["Сюди не можна копіювати: в іншій панелі відкрито кошик","Can't copy here: the other panel shows the Recycle Bin"],["Виділені файли","Selected files"],["Синій текст","Blue text"],["Фон","Background"],["Читаю кошик…","Reading the Recycle Bin…"],["Значки файлів","File icons"],["Як у Windows","As in Windows"],["Контурні","Outline"],["Адресний рядок: ввести або скопіювати шлях","Address bar: type or copy the path"],["Панелі","Panels"],["Дві","Two"],["Одна","One"],["Одна або дві панелі","One or two panels"],["Одна панель. Друга — за стрілкою на межі, дві панелі повертає Alt+P","One panel. The other is behind the edge arrow; Alt+P brings both back"],["Закріпити в «Пуску»","Pin to Start"],["Вирізати","Cut"],["Копіювати","Copy"],["Вставити","Paste"],["Створити ярлик","Create shortcut"],["Повернути праворуч","Rotate right"],["Повернути ліворуч","Rotate left"],["Скопійовано: ","Copied: "],["Вирізано: ","Cut: "],["Новий файл","New file"],["Назва разом із розширенням, наприклад нотатки.txt","Name with its extension, for example notes.txt"],["Новий файл.txt","New file.txt"],["Свіжі дати","Fresh dates"],["Підсвічено","Highlighted"],["Як усі","Like the rest"],["Величезні значки","Extra large icons"],["Великі значки","Large icons"],["Середні значки","Medium icons"],["Дрібні значки","Small icons"],["Список","List"],["Таблиця","Details"],["Плитки","Tiles"],["Вміст","Content"],["Вигляд папки","Folder view"]];
const L = n => I18N[n][LANG === 'en' ? 1 : 0];
/* ═════════ helpers ═════════ */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const P = {
  folder: '<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h3l1.5 1.8h4.5A1.5 1.5 0 0 1 14 6.3v5.2a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/>',
  file: '<path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/>', img: '<rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="m3 11 3-3 2.5 2.5L10.5 8l3 3"/><circle cx="6" cy="6" r=".8"/>',
  arc: '<rect x="3" y="2.5" width="10" height="11" rx="1.5"/><path d="M8 2.5v2M8 6v1.5M8 9v2"/>', code: '<path d="m5.5 5-3 3 3 3M10.5 5l3 3-3 3M9 3.5l-2 9"/>',
  exe: '<rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="M2.5 6h11"/>', up: '<path d="M8 12.5v-9M4.5 7 8 3.5 11.5 7"/>',
  play: '<path d="M5 3.2v9.6l7.6-4.8z"/>', drive: '<rect x="2" y="5" width="12" height="6" rx="1.5"/><path d="M11 8h.5"/>', usb: '<rect x="5" y="6" width="6" height="7.5" rx="1.2"/><path d="M6.5 6V2.5h3V6"/>', search: '<circle cx="7" cy="7" r="4"/><path d="m10 10 3.5 3.5"/>',
  gear: '<circle cx="8" cy="8" r="2"/><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6 5 5M11 11l1.4 1.4M12.4 3.6 11 5M5 11l-1.4 1.4"/>',
  plus: '<path d="M8 3.5v9M3.5 8h9"/>', x: '<path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/>', chev: '<path d="m5 6.5 3 3 3-3"/>', star: '<path d="m8 2.5 1.7 3.5 3.8.5-2.8 2.6.7 3.8L8 11.1l-3.4 1.8.7-3.8L2.5 6.5l3.8-.5z"/>',
  hist: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>', min: '<path d="M4 8h8"/>', max: '<rect x="4" y="4" width="8" height="8" rx="1.5"/>',
  side: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M6 3v10"/>', cols: '<rect x="2.5" y="3" width="11" height="10" rx="2"/><path d="M8 3v10"/>',
  v_xl: '<rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="m3 11 3-3 2.5 2.5L10.500 8.500 13 11"/>', v_large: '<rect x="3" y="3" width="4" height="4" rx="1"/><rect x="9" y="3" width="4" height="4" rx="1"/><rect x="3" y="9" width="4" height="4" rx="1"/><rect x="9" y="9" width="4" height="4" rx="1"/>', v_medium: '<path d="M3.500 3.500h1M7.500 3.500h1M11.500 3.500h1M3.500 8h1M7.500 8h1M11.500 8h1M3.500 12.500h1M7.500 12.500h1M11.500 12.500h1" stroke-width="2.4"/>', v_small: '<path d="M3 4h.1M3 8h.1M3 12h.1M9.500 4h.1M9.500 8h.1M9.500 12h.1" stroke-width="2"/><path d="M5.200 4h2M5.200 8h2M5.200 12h2M11.700 4h2M11.700 8h2M11.700 12h2"/>', v_brief: '<path d="M2.500 4h4M2.500 8h4M2.500 12h4M9.500 4h4M9.500 8h4M9.500 12h4"/>', v_full: '<path d="M3 4.500h10M3 8h10M3 11.500h10"/>', v_tiles: '<rect x="2.500" y="3" width="4" height="4" rx="1"/><rect x="2.500" y="9" width="4" height="4" rx="1"/><path d="M9 4h4.500M9 6h3M9 10h4.500M9 12h3"/>', v_content: '<rect x="2.500" y="3" width="3" height="3" rx=".8"/><rect x="2.500" y="10" width="3" height="3" rx=".8"/><path d="M8 4.500h5.500M8 11.500h5.500M2.500 8h11"/>',
  pin: '<path d="M6 2.5h4l-.6 4 2.1 2.3H4.5l2.1-2.3zM8 8.8v4.7"/>',
  trash: '<path d="M3.5 4.5h9M6.5 4.5v-1.5h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/>', net: '<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c2 2 2 9 0 11M8 2.5c-2 2-2 9 0 11"/>',
  home: '<path d="M2.5 7.5 8 3l5.5 4.5M4 6.5v6h8v-6"/>', desk: '<rect x="2" y="3" width="12" height="8" rx="1.5"/><path d="M6 13.5h4M8 11v2.5"/>', down: '<path d="M8 3v7M5 7.5 8 10.5l3-3M3.5 13h9"/>',
  eye: '<path d="M1.8 8s2.3-4 6.2-4 6.2 4 6.2 4-2.3 4-6.2 4-6.2-4-6.2-4z"/><circle cx="8" cy="8" r="1.8"/>', pen: '<path d="m3 13 .6-2.8 7-7 2.2 2.2-7 7z"/>',
  copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M3.5 10.5h-1v-8h8v1"/>', move: '<path d="M2.5 8h10M9 4.5 12.5 8 9 11.5"/>', text: '<path d="M3 4.5v-1h7v1M6.5 3.5v9M5 12.5h3M12.5 3v10"/>',
  folderp: '<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h3l1.5 1.8h4.5A1.5 1.5 0 0 1 14 6.3v5.2a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/><path d="M8 7.3v3.4M6.3 9h3.4"/>', filep: '<path d="M4 2.5h5l3 3v8H4z"/><path d="M8 7.5v3.4M6.3 9.2h3.4"/>',
  info: '<circle cx="8" cy="8" r="5.5"/><path d="M8 7.5v3M8 5.3v.2"/>', drop: '<path d="M8 2.5c2.2 2.6 3.8 4.6 3.8 6.6a3.8 3.8 0 0 1-7.6 0c0-2 1.6-4 3.8-6.6z"/>', dots: '<circle cx="4" cy="8" r=".7"/><circle cx="8" cy="8" r=".7"/><circle cx="12" cy="8" r=".7"/>',
  link: '<path d="M6.5 9.5l3-3M7 4.5l1-1A2.5 2.5 0 0 1 11.5 7l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1"/>', power: '<path d="M8 2.5v5M4.6 4.6a4.8 4.8 0 1 0 6.8 0"/>', check: '<path d="m3.5 8.5 3 3 6-7"/>',
  mask: '<rect x="3" y="3" width="10" height="10" rx="2" stroke-dasharray="2 2.2"/>', swap: '<path d="M3 5.5h9M9.5 3 12 5.5 9.5 8M13 10.5H4M6.5 8 4 10.5 6.5 13"/>', eq: '<path d="M4 6h8M4 10h8"/>',
  refresh: '<path d="M12.5 8a4.5 4.5 0 1 1-1.3-3.2M12.5 3v2.5H10"/>', keyb: '<rect x="2" y="4.5" width="12" height="7" rx="1.5"/><path d="M4.5 7h.5M7 7h.5M9.5 7h.5M5 9.5h6"/>', list: '<path d="M3 4.5h10M3 8h10M3 11.5h10"/>',
  grid: '<rect x="3" y="3" width="4" height="4" rx="1"/><rect x="9" y="3" width="4" height="4" rx="1"/><rect x="3" y="9" width="4" height="4" rx="1"/><rect x="9" y="9" width="4" height="4" rx="1"/>', sort: '<path d="M4 4v8M2 10l2 2 2-2M9 5h5M9 8h3.5M9 11h2"/>',
  back: '<path d="M10 3.5 5.5 8l4.5 4.5"/>', fwd: '<path d="m6 3.5 4.5 4.5L6 12.5"/>', term: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="m5 6.5 2 1.5-2 1.5M8.5 10H11"/>', none: '',
  wrench: '<path d="M10.3 2.5a3.3 3.3 0 0 0-4 4.2L2.5 10.5a1.45 1.45 0 0 0 2 2l3.8-3.8a3.3 3.3 0 0 0 4.2-4L10.4 6.8 8.9 6.4 8.5 4.9z"/>',
  sun: '<circle cx="8" cy="8" r="2.8"/><path d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1"/>',
  paint: '<path d="M8 2.2a5.8 5.8 0 1 0 0 11.6c1 0 1.4-.7 1.1-1.5-.4-1 .2-1.9 1.3-1.9h1.5c1.2 0 1.9-.9 1.9-2.4 0-3.3-2.6-5.8-5.8-5.8z"/><path d="M5 8h.01M6.5 5.3h.01M9.8 5.3h.01" stroke-width="1.9"/>', app: '<rect x="2.5" y="2.5" width="11" height="11" rx="3"/><path d="M8 5.5v5"/>', layers: '<path d="m8 2.5 6 3-6 3-6-3z"/><path d="m2 8.5 6 3 6-3"/>',
  half: '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11M8 5h3.8M8 8h5.4M8 11h3.8"/>', rows: '<path d="M2.5 4h11M2.5 8h11M2.5 12h11"/>',
  motion: '<circle cx="10.5" cy="8" r="3.2"/><path d="M2 5.5h3.5M1.5 8H5M2 10.5h3.5"/>', ruler: '<rect x="1.8" y="5" width="12.4" height="6" rx="1.4"/><path d="M4.6 5v2.4M7 5v3.2M9.4 5v2.4M11.8 5v3.2"/>',
  cal: '<rect x="2.2" y="3" width="11.6" height="10.5" rx="2"/><path d="M2.2 6.3h11.6M5.2 1.8v2.4M10.8 1.8v2.4"/>', mouse: '<rect x="4.2" y="2" width="7.6" height="12" rx="3.8"/><path d="M8 2v4.2M4.2 6.2h7.6"/>',
  tray: '<path d="M2 9.5h3.2l1 1.8h3.6l1-1.8H14"/><path d="m3.6 3.5-1.6 6v3a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3l-1.6-6z"/>', bell: '<path d="M4 11V7.2a4 4 0 0 1 8 0V11l1 1.2H3zM6.8 14h2.4"/>',
  user: '<circle cx="8" cy="5.3" r="2.7"/><path d="M2.8 13.5c.5-2.7 2.5-4 5.2-4s4.7 1.3 5.2 4"/>', win: '<path d="M2.5 3.8 7.3 3v4.6H2.5zM8.7 2.8l4.8-.8v5.6H8.7zM2.5 9h4.8v4.6l-4.8-.8zM8.7 9h4.8v5.6l-4.8-.8z"/>',
  music: '<path d="M6 11.5V4l6-1.2v7.2"/><circle cx="4.7" cy="11.5" r="1.4"/><circle cx="10.7" cy="10" r="1.4"/>', video: '<rect x="2" y="4" width="9" height="8" rx="1.5"/><path d="m11 7 3-1.5v5L11 9"/>',
};
const ic = (n, s = 16, fill) => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="${fill || 'none'}" stroke="${fill || 'currentColor'}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${P[n] || P.file}</svg>`;
const plural = (n, a, b, c) => { if (LANG === 'en') return n + ' ' + (n === 1 ? a : c); const m = n % 100, k = n % 10; return n + ' ' + ((m > 10 && m < 20) ? c : k === 1 ? a : (k > 1 && k < 5) ? b : c); };
const objs = n => plural(n, L(0), L(1), L(2));
const COLORS = { red: '#E5484D', orange: '#F08A3C', yellow: '#E5C44B', green: '#3FBF7F', teal: '#35B8C4', blue: '#4C9AFF', purple: '#9B7BFF', pink: '#EE6AAE', gray: '#8E949E' };

/* ═════════ paths ═════════ */
const isRoot = p => /^[A-Za-z]:\\$/.test(p) || /^\\\\[^\\]+\\[^\\]+$/.test(p);
const norm = p => { p = p.trim().replace(/\//g, '\\'); if (/^[A-Za-z]:$/.test(p)) p += '\\'; while (p.length > 3 && p.endsWith('\\')) p = p.slice(0, -1); if (/^[a-z]:/.test(p)) p = p[0].toUpperCase() + p.slice(1); return p; };
const join = (p, n) => p.endsWith('\\') ? p + n : p + '\\' + n;
const parent = p => { if (isRoot(p)) return null; const r = p.slice(0, p.lastIndexOf('\\')); return /^[A-Za-z]:$/.test(r) ? r + '\\' : r; };
const base = p => isRoot(p) ? p : p.slice(p.lastIndexOf('\\') + 1);
const driveOf = p => p.startsWith('\\\\') ? '\\\\' : p.slice(0, 2).toUpperCase();
function resolvePath(text, cwd) {
  text = text.trim().replace(/^"(.*)"$/, '$1').replace(/\//g, '\\');
  let p = /^[A-Za-z]:/.test(text) || text.startsWith('\\\\') ? text : text.startsWith('\\') ? cwd.slice(0, 2) + text : join(cwd, text);
  const m = p.match(/^([A-Za-z]:|\\\\[^\\]+\\[^\\]+)(.*)$/); if (!m) return norm(p);
  const out = []; for (const s of m[2].split('\\')) { if (!s || s === '.') continue; if (s === '..') out.pop(); else out.push(s); }
  return norm(m[1] + '\\' + out.join('\\'));
}
const full = e => e.rid || join(e.p, e.n);   // a Recycle Bin item is addressed by the file that holds it
const key = e => full(e).toLowerCase();
const ext = e => { if (e.d) return ''; const i = e.n.lastIndexOf('.'); return i > 0 ? e.n.slice(i + 1).toLowerCase() : ''; };
const kind = e => { if (e.d) return 'folder'; const x = ext(e); return /^(png|jpe?g|svg|ico|gif|webp|bmp)$/.test(x) ? 'img' : /^(zip|7z|rar|tar|gz|xz|bz2|zst|cab|iso)$/.test(x) ? 'arc' : /^(cs|py|js|ts|rs|json|xaml|html|css|ahk|toml|csproj|cmd|bat|ps1|xml|yml|yaml|c|cpp|h)$/.test(x) ? 'code' : /^(exe|dll|sys|msi)$/.test(x) ? 'exe' : 'file'; };

/* ═════════ state ═════════ */
const CFG0 = { perDir: true, photo: true, upd: true, scanAdmin: 'ask', palEn: true, theme: 'auto', glass: 'acrylic', alpha: 60, dense: 'normal', side: true, cmd: true, fk: true, hidden: false, system: false, dirSize: 'manual', units: 1024,
  dirsFirst: true, date: 'dmy', qs: 'letters', recycle: true, confirmDel: true, editor: 'notepad.exe', rclick: 'menu', tray: true, motion: true, color: true, logo2: 'color', fresh: true, panes: 'two', split: 0.5, sideW: 216, icons: 'system', selmark: 'text', lang: LANG };
const newTab = path => ({ path, items: [], e: [], cur: 0, sel: new Set(), sort: { k: 'name', d: 1 }, view: 'full', hist: [path], hp: 0, mode: null, virt: [], top: 0, err: null, lid: 0, focus: null });
const S = { act: 0, panels: [{ tabs: [], ti: 0, qv: false }, { tabs: [], ti: 0, qv: false }], hot: [], recent: { dirs: [], files: [] }, colors: {}, folders: {}, look: null, upd: {}, side: { order: ['hot', 'places', 'drives', 'rdirs', 'rfiles'], hidden: [], places: [] }, cfg: { ...CFG0 } };
/* Each folder keeps its own view and sorting: S.folders[lowercase path] = { view, sort, sub }; `sub` lends them to the folders inside.
   A folder without its own takes them from the nearest such parent, then photo folders get large icons, then S.look, the default. */
const LOOK0 = { view: 'full', sort: { k: 'name', d: 1 } }, BIN0 = { view: 'full', sort: { k: 'date', d: -1 } };
const PHOTO = /^(jpe?g|png|gif|bmp|webp|tiff?|heic|heif|avif|svg|cr2|cr3|nef|arw|dng|raf|orf|rw2)$/, MOVIE = /^(mp4|mov|avi|mkv|m4v|3gp|mts|webm)$/;
const photos = items => { let img = 0, rest = 0; for (const e of items) { if (e.a & 6) continue; const x = ext(e); if (PHOTO.test(x)) img++; else if (!MOVIE.test(x)) rest++; } return img >= 3 && img >= rest * 2; };
const lookKey = t => t.mode === 'trash' ? 'trash:' : t.mode ? '' : t.path.toLowerCase();
function lookFrom(path) { for (let q = parent(path); q !== null; q = parent(q)) { const x = S.folders[q.toLowerCase()]; if (x && x.sub) return x; } return null; }
function lookOf(t) {
  if (t.mode === 'trash') return S.folders['trash:'] || BIN0;
  const l = S.folders[t.path.toLowerCase()] || lookFrom(t.path); if (l) return l; const d = S.look || LOOK0;
  return S.cfg.photo && photos(t.items) ? { ...d, view: 'large' } : d;
}
function useLook(t) { if (!S.cfg.perDir) return; const l = lookOf(t); t.view = VIEWS[l.view] ? l.view : 'full'; t.sort = { ...l.sort }; }
function keepLook(t, more) {
  const k = lookKey(t); if (!S.cfg.perDir || !k) return; const was = S.folders[k] || {}; delete S.folders[k];   // set again, so that the newest come last
  S.folders[k] = { view: t.view, sort: { ...t.sort }, ...(was.sub ? { sub: 1 } : {}), ...more }; if (!S.folders[k].sub) delete S.folders[k].sub;
  const all = Object.keys(S.folders); for (let i = 0; i < all.length - 4000; i++) delete S.folders[all[i]];
}
/* A folder that was renamed or moved here takes its look along, with everything inside it. */
function moveLooks(pairs) {
  const keys = Object.keys(S.folders); if (!keys.length) return;
  for (const [a, b] of pairs) { const x = a.toLowerCase(), y = b.toLowerCase(); if (x === y) continue;
    for (const k of keys) if (S.folders[k] && (k === x || k.startsWith(x + '\\'))) { const n = y + k.slice(x.length); if (!S.folders[n]) S.folders[n] = S.folders[k]; delete S.folders[k]; } }
  save();
}
const SZ = new Map();          // counted folder sizes: lowercase path → bytes
let DRIVES = [], PLACES = [], ARCH = null, DESK = false;   // DESK: the Space.desk shell is installed and can pin to its Start
const deskCheck = () => api.call('desk_can_pin').then(v => { DESK = !!v; }).catch(() => { DESK = false; });
const tabOf = p => S.panels[p].tabs[S.panels[p].ti], A = () => tabOf(S.act), O = () => tabOf(1 - S.act);
const fsize = b => { const k = S.cfg.units, u = [L(3), L(4), L(5), L(6), L(7)]; let i = 0, v = b; while (v >= k && i < 4) { v /= k; i++; } return (i === 0 ? v : v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0).replace('.', ',')) + ' ' + u[i]; };
const fdate = t => { if (!t) return ''; const d = new Date(t), z = n => String(n).padStart(2, '0'), hm = `${z(d.getHours())}:${z(d.getMinutes())}`; return S.cfg.date === 'iso' ? `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${hm}` : `${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()} ${hm}`; };
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

let saveT; function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 400); }
function saveNow() {
  clearTimeout(saveT);
  const st = { v: 1, act: S.act, cfg: S.cfg, hot: S.hot, recent: S.recent, colors: S.colors, folders: S.folders, look: S.look, upd: S.upd, side: S.side, panels: S.panels.map(pn => ({ ti: pn.ti, tabs: pn.tabs.map(t => { const l = t.mode && S.cfg.perDir ? lookOf({ ...t, mode: null }) : t; return { path: t.path, sort: l.sort, view: l.view }; }) })) };
  return api.call('save_state', { json: JSON.stringify(st) }).catch(() => {});
}

function build(t) {
  const c = S.cfg; let list = t.mode ? t.virt : t.items;
  list = list.filter(e => (c.hidden || !(e.a & 2)) && (c.system || !(e.a & 4)));
  const { k, d } = t.sort, val = e => k === 'ext' ? ext(e) : k === 'size' ? (e.d ? (SZ.get(key(e)) || 0) : e.s) : k === 'date' ? e.m : 0;
  list.sort((a, b) => { if (c.dirsFirst && a.d !== b.d) return a.d ? -1 : 1; const va = val(a), vb = val(b); let r = va < vb ? -1 : va > vb ? 1 : 0; if (!r) r = collator.compare(a.n, b.n); return r * d; });
  if (t.mode || parent(t.path) !== null) list.unshift({ up: true });
  t.e = list; t.cur = Math.max(0, Math.min(t.cur, list.length - 1));
  if (t.sel.size) { const have = new Set(list.filter(e => !e.up).map(full)); for (const s of [...t.sel]) if (!have.has(s)) t.sel.delete(s); }
}
const targets = t => { const s = t.e.filter(e => !e.up && t.sel.has(full(e))); if (s.length) return s; const c = t.e[t.cur]; return c && !c.up ? [c] : []; };

/* ═════════ loading folders ═════════ */
async function load(p, t) {
  t = t || tabOf(p); const id = ++t.lid;
  if (t.mode === 'trash') { try { const v = await api.call('trash_list'); if (id !== t.lid) return; t.virt = v; TRASH = v; t.busy = false; } catch (er) { if (id !== t.lid) return; t.virt = []; } }
  if (!t.mode) {
    try { const items = await api.call('list_dir', { path: t.path }); if (id !== t.lid) return; for (const x of items) x.p = t.path; t.items = items; t.err = null; }
    catch (er) { if (id !== t.lid) return; t.items = []; t.err = String(er); }
  }
  if (t.fresh) { t.fresh = false; useLook(t); if (tabOf(p) === t) $$('.panel')[p]._tab = null; }
  build(t);
  if (t.focus) { const i = t.e.findIndex(x => !x.up && x.n === t.focus); if (i >= 0) t.cur = i; t.focus = null; }
  if (tabOf(p) === t) { renderPanel(p); renderQV(); autoSize(); }
}
function reload(p) { const t = tabOf(p), c = t.e[t.cur]; if (c && !c.up) t.focus = c.n; return load(p, t); }
async function go(p, path, focus, fromHist) {
  if (AN.on) anClose();
  const t = tabOf(p); path = norm(path); let items;
  try { items = await api.call('list_dir', { path }); } catch (er) { island(String(er)); return false; }
  for (const x of items) x.p = path;
  Object.assign(t, { path, items, mode: null, virt: [], top: 0, cur: 0, err: null, anim: true }); t.lid++; t.sel.clear(); useLook(t); $$('.panel')[p]._tab = null;
  if (!fromHist) { t.hist = t.hist.slice(0, t.hp + 1); if (t.hist[t.hp] !== path) { t.hist.push(path); if (t.hist.length > 60) t.hist.shift(); t.hp = t.hist.length - 1; } }
  build(t); if (focus) { const i = t.e.findIndex(x => !x.up && x.n === focus); if (i >= 0) t.cur = i; }
  S.recent.dirs = [path, ...S.recent.dirs.filter(x => x.toLowerCase() !== path.toLowerCase())].slice(0, 10);
  qsClose(); api.call('watch', { panel: p, path }).catch(() => {});
  if (S.cfg.dirSize === 'auto') cancelJobs();
  renderPanel(p); renderSide(); renderQV(); showPrompt(); autoSize(); save(); return true;
}
function up(p) { const t = tabOf(p); if (t.mode) { t.mode = null; t.virt = []; t.cur = 0; t.top = 0; useLook(t); $$('.panel')[p]._tab = null; return load(p, t); } const par = parent(t.path); if (par !== null) go(p, par, base(t.path)); }
/* A typed address: a path, %appdata%, shell:startup, \\server, or a program's name, as in File Explorer. */
async function openTyped(v, cwd) {
  if (v[0] === ':') return runName(v);
  if (/%[^%]+%|^shell:|^::/i.test(v)) { if (/^shell:RecycleBinFolder$/i.test(v)) return trash(); const r = await api.call('place', { text: v }).catch(() => null); if (!r) return api.call('run_program', { exe: 'explorer.exe', args: [v], cwd: '' }).catch(fail); v = r; }
  if (/^\\\\[^\\]+\\?$/.test(v)) return api.call('run_program', { exe: 'explorer.exe', args: [v], cwd: '' }).catch(fail);   // a computer on the network: only File Explorer lists its shares
  const path = resolvePath(v, cwd);
  if (!/[\\/:]/.test(v) && !(await isDir(path)) && !(await api.call('still_there', { paths: [path] }).catch(() => [true]))[0]) return api.call('run_program', { exe: v.split(/\s+/)[0], args: v.split(/\s+/).slice(1), cwd }).catch(() => island(T('Не знайдено: ', 'Not found: ') + v));
  openArg(path);
}
/* `:name` runs a command of the app: in the command line, in the address and as an argument of SpaceExplore.exe. */
function runName(v) { const id = v.replace(/^:+/, '').trim().toLowerCase(); if (!id) return palette(); const c = CMDS.find(x => x.id.toLowerCase() === id && x.run); if (c) c.run(); else palette(id); }
async function openArg(path) { if (path.trim()[0] === ':') return runName(path.trim()); if (/^shell:RecycleBinFolder$|645FF040-5081-101B-9F08-00AA002F954E/i.test(path.trim())) return trash(); path = norm(path); try { await api.call('list_dir', { path }); go(S.act, path); } catch (e) { const par = parent(path); if (par) go(S.act, par, base(path)); } }
function histStep(d) { const t = A(), i = t.hp + d; if (i < 0 || i >= t.hist.length) return; t.hp = i; go(S.act, t.hist[i], null, true); }

/* folder sizes */
let G = 0, sizeQ = [], sizeBusy = 0, drawT = 0;
function scheduleDraw() { if (drawT) return; drawT = requestAnimationFrame(() => { drawT = 0; [0, 1].forEach(p => { drawList(p); drawFoot(p); }); }); }
function pump() { while (sizeBusy < 2 && sizeQ.length) { const path = sizeQ.shift(); if (SZ.has(path.toLowerCase())) continue; sizeBusy++;
  api.call('dir_size', { path, gen: ++G }).then(v => { if (v != null) { SZ.set(path.toLowerCase(), v); scheduleDraw(); } }).catch(() => {}).finally(() => { sizeBusy--; pump(); }); } }
function autoSize() { if (S.cfg.dirSize !== 'auto') return; for (const p of [0, 1]) { const t = tabOf(p); if (t.mode) continue; for (const e of t.e) if (!e.up && e.d && !(e.a & 0x400) && !SZ.has(key(e)) && !sizeQ.includes(full(e))) sizeQ.push(full(e)); } pump(); }
function cancelJobs() { sizeQ = []; api.call('cancel_below', { gen: G + 1 }).catch(() => {}); }
function sizeOne(e) { if (S.cfg.dirSize === 'off' || !e.d) return; sizeQ.unshift(full(e)); pump(); }

/* ═════════ rendering ═════════ */
function applyCfg() {
  const c = S.cfg, b = document.body, dark = c.theme === 'dark' || (c.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  b.classList.toggle('light', !dark); b.classList.toggle('compact', c.dense === 'compact'); b.classList.toggle('nofk', !c.fk); b.classList.toggle('nocmd', !c.cmd);
  b.classList.toggle('noside', !c.side); b.classList.toggle('solid', api.real && c.glass === 'none'); b.classList.toggle('mock', !api.real); b.classList.toggle('real', api.real && c.glass !== 'none'); b.classList.toggle('still', !c.motion); b.classList.toggle('nocolor', !c.color); b.style.setProperty('--sw', Math.max(216, Math.min(520, +c.sideW || 216)) + 'px'); b.classList.toggle('selfill', c.selmark === 'fill');
  const mono = !c.color || c.logo2 === 'mono'; b.classList.toggle('monologo', mono); if (mono !== applyCfg.mono) { applyCfg.mono = mono; api.call('set_icon', { mono }).catch(fail); }
  b.style.setProperty('--ga', (0.92 - c.alpha * 0.007).toFixed(3));
  const sig = [c.glass, dark, c.alpha, c.tray].join();
  if (sig !== applyCfg.sig) { applyCfg.sig = sig; api.call('set_glass', { kind: c.glass, dark, alpha: Math.max(6, Math.round((0.75 - c.alpha * 0.006) * 255)) }).catch(() => {}); api.call('set_close_to_tray', { on: c.tray }).catch(() => {}); }
}
const rowH = () => S.cfg.dense === 'compact' ? 25 : 30, COLW = 250;
/* How a folder is shown: the same eight views as File Explorer. `ic` is the picture size, `w` the least width of a cell. */
const VIEWS = {
  xl: { n: 346, ic: 256, w: 276, k: 1 }, large: { n: 347, ic: 96, w: 124, k: 2 }, medium: { n: 348, ic: 48, w: 100, k: 3 }, small: { n: 349, w: COLW, k: 4 },
  brief: { n: 350, k: 5 }, full: { n: 351, k: 6 }, tiles: { n: 352, ic: 48, w: 264, k: 7 }, content: { n: 353, ic: 32, k: 8 } };
const VIEW_IDS = Object.keys(VIEWS), big = v => v === 'xl' || v === 'large' || v === 'medium';
/* Cells of a view: `per` in a row, or `lines` in a column for the list, which runs sideways. */
function geo(t, box) {
  const v = VIEWS[t.view] || VIEWS.full, rh = rowH(), W = box.clientWidth, H = box.clientHeight;
  if (t.view === 'brief') { const lines = Math.max(1, Math.floor(H / rh)); return { col: true, lines, per: 1, cw: COLW, ch: rh, w: COLW - 4, h: rh }; }
  if (!v.w) { const ch = t.view === 'content' ? 56 : rh; return { per: 1, cw: W, ch, w: W, h: ch }; }
  const per = Math.max(1, Math.floor(W / v.w)), cw = Math.floor(W / per), ch = big(t.view) ? v.ic + 78 : t.view === 'tiles' ? 66 : rh; return { per, cw, ch, w: cw - 4, h: ch - (t.view === 'small' ? 0 : 4) };
}
const cellXY = (g, i) => g.col ? [Math.floor(i / g.lines) * g.cw, (i % g.lines) * g.ch] : [(i % g.per) * g.cw, Math.floor(i / g.per) * g.ch];
function setView(v, p = S.act) { const t = tabOf(p); if (t.view === v) return; t.view = v; t.top = 0; t.anim = true; $$('.panel')[p]._tab = null; keepLook(t); renderPanel(p); save(); }
function viewMenu(p) { const t = tabOf(p); pick({ anchor: $('[data-view]', $$('.panel')[p]), title: L(354), items: VIEW_IDS.map(v => ({ label: L(VIEWS[v].n), icon: 'v_' + v, key: String(VIEWS[v].k), hint: 'Ctrl+Shift+' + VIEWS[v].k, cur: t.view === v, run() { setView(v, p); } })).concat(lookItems(p)) }); }
/* What else can be done with the look of this folder: lend it to the folders inside, make it the default, forget it. */
function lookItems(p) {
  const t = tabOf(p); if (!S.cfg.perDir || t.mode) return []; const k = t.path.toLowerCase(), own = S.folders[k], sub = own && own.sub;
  const again = () => { useLook(t); t.top = 0; t.anim = true; $$('.panel')[p]._tab = null; build(t); renderPanel(p); save(); };
  return [{ sep: 1 }, { icon: 'folderp', label: sub ? T('Не поширювати на вкладені папки', 'Stop using it for the folders inside') : T('Так само у вкладених папках', 'Same for the folders inside'), run() {
      if (sub) { keepLook(t, { sub: 0 }); island(T('Вкладені папки знову мають власний вигляд', 'The folders inside have their own look again')); }
      else { const pre = k.endsWith('\\') ? k : k + '\\'; for (const q of Object.keys(S.folders)) if (q !== k && q.startsWith(pre)) delete S.folders[q]; keepLook(t, { sub: 1 }); island(T('Вигляд і сортування поширено на вкладені папки', 'View and sorting now apply to the folders inside')); } save(); } },
    { icon: 'star', label: T('Типово для всіх папок', 'Default for all folders'), run() { S.look = { view: t.view, sort: { ...t.sort } }; save(); island(T('Так відкриватимуться папки, де ви нічого не змінювали', 'Folders you have not changed will open like this')); } },
    ...(own ? [{ icon: 'back', label: T('Скинути для цієї папки', 'Reset this folder'), run() { delete S.folders[k]; again(); } }] : [])];
}
/* File icons as Windows assigns them. Asked for in small batches, only for rows on screen, and kept for the session.
   Programs and shortcuts have an icon of their own; other files share one per type. Folders always get the app's own icon. */
const ICO = new Map(), icoQ = new Map(); let icoT = 0;
const OWN_ICON = /^(exe|lnk|ico|cur|ani|scr|url|appref-ms)$/;
const sysIcons = () => S.cfg.icons === 'system';
function icoFlush() {
  icoT = 0; const items = [...icoQ.values()].slice(0, 80); if (!items.length) return; items.forEach(x => icoQ.delete(x.key));
  api.call('file_icons', { items }).then(res => {
    for (const [key, w, h, b64] of res) { try { const bin = atob(b64), px = new Uint8ClampedArray(bin.length); for (let i = 0; i < bin.length; i++) px[i] = bin.charCodeAt(i);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(new ImageData(px, w, h), 0, 0); ICO.set(key, cv.toDataURL()); } catch (er) { ICO.set(key, ''); } }
    for (const x of items) if (!ICO.has(x.key)) ICO.set(x.key, '');   // no icon: keep the outline one
    scheduleDraw(); if (icoQ.size) icoT = setTimeout(icoFlush, 20);
  }).catch(() => { for (const x of items) ICO.set(x.key, ''); });
}
function iconHTML(e, col) {
  if (e.d) return col ? ic('folder', 16, COLORS[col]) : sysIcons() ? ic('folder', 16, 'currentColor').replace('<svg', '<svg style="color:var(--fold)"') : ic('folder');
  if (!sysIcons()) return ic(kind(e));
  const x = ext(e), own = OWN_ICON.test(x) && !e.rid, key = own ? 'p:' + full(e).toLowerCase() : 'e:' + x, hit = ICO.get(key);
  if (hit) return `<img class="fi" src="${hit}" alt="">`;
  if (hit === undefined && !icoQ.has(key)) { icoQ.set(key, { key, path: own ? full(e) : 'file' + (x ? '.' + x : ''), byType: !own }); if (!icoT) icoT = setTimeout(icoFlush, 20); }
  return ic(kind(e));
}
/* How long ago the item was changed, as a class for its date: what is new in a folder should catch the eye. */
const ageCls = m => { if (!S.cfg.fresh || !m) return ''; const h = (Date.now() - m) / 3.6e6; return h < 1 ? ' d0' : h < 24 ? ' d1' : h < 168 ? ' d2' : ''; };
/* Pictures for the icon views: a thumbnail where Windows has one, otherwise the file's large icon. Only what is on screen
   is asked for, a few at a time; the latest ones are kept. The key holds the date and size, so a changed picture is read anew. */
const TH = new Map(), thQ = new Map(), thBusy = new Set(); let thRun = 0;
const b64url = (b64, type) => { const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return URL.createObjectURL(new Blob([u8], { type })); };
function thPump() {
  while (thRun < 4 && thQ.size) {
    const items = [...thQ.values()].slice(0, 6).map(x => x.ask); items.forEach(x => { thQ.delete(x.key); thBusy.add(x.key); }); thRun++;
    api.call('file_thumbs', { items }).catch(() => []).then(res => {
      for (const [key, b64] of res) TH.set(key, b64url(b64, 'image/png'));
      for (const x of items) { thBusy.delete(x.key); if (!TH.has(x.key)) TH.set(x.key, ''); }   // none: the outline icon stays
      while (TH.size > 1200) { const [k, u] = TH.entries().next().value; TH.delete(k); if (u) URL.revokeObjectURL(u); }
      thRun--; scheduleDraw(); thPump();
    });
  }
}
function picHTML(e, col, size, p) {
  if (e.up) return ic('up', Math.min(32, size * .6));
  if (e.d) return col ? ic('folder', size, COLORS[col]) : sysIcons() ? ic('folder', size, 'currentColor').replace('<svg', '<svg style="color:var(--fold)"') : ic('folder', size).replace('"1.3"', '".8"');
  const px = Math.min(512, Math.ceil(size * (window.devicePixelRatio || 1))), key = px + '|' + (sysIcons() ? '' : 't|') + full(e) + '|' + e.m + '|' + e.s, hit = TH.get(key);
  if (hit) { TH.delete(key); TH.set(key, hit); return `<img class="th${kind(e) === 'img' ? ' ph' : ''}" src="${hit}" alt="" decoding="sync" draggable="false">`; }
  // Files kept online only (OneDrive and the like) show their icon: a thumbnail would download them.
  if (hit === undefined && !thBusy.has(key)) thQ.set(key, { p, ask: { key, path: full(e), px, mode: (e.a & 0x441000) ? 2 : sysIcons() ? 0 : 1 } });
  return ic(kind(e), size * .62).replace('"1.3"', size > 60 ? '".7"' : '"1"');
}
/* A cell of the icon, tile and content views. */
function cellHTML(e, i, t, pos, p) {
  const v = t.view, size = VIEWS[v].ic, cls = `r${i === t.cur ? ' cur' : ''}${!e.up && t.sel.has(full(e)) ? ' sel' : ''}${e.a & 2 ? ' hid' : ''}`, col = e.d && S.colors[key(e)];
  const name = e.up ? '..' : e.n, box = `<div class="ib" style="width:${big(v) ? '100%' : size + 'px'};height:${size}px">${picHTML(e, col, size, p)}</div>`;
  if (big(v)) return `<div class="${cls}" data-i="${i}" style="${pos}" title="${esc(name)}"><div class="c-n">${box}<span role="link">${esc(name)}</span></div></div>`;
  const type = e.up ? '' : e.d ? L(8) : ext(e).toUpperCase(), bytes = e.up ? '' : e.d ? (!e.rid && SZ.has(key(e)) ? fsize(SZ.get(key(e))) : '') : fsize(e.s);
  if (v === 'tiles') return `<div class="${cls}" data-i="${i}" style="${pos}" title="${esc(name)}"><div class="c-n">${box}<div class="tx"><span role="link">${esc(name)}</span><small>${esc(type)}</small><small>${bytes}</small></div></div></div>`;
  return `<div class="${cls}" data-i="${i}" style="${pos}"><div class="c-n">${box}<div class="tx"><span role="link">${esc(name)}</span><small>${esc(e.rid ? e.p : t.mode && !e.up ? e.p : type)}</small></div></div>${e.up ? '' : `<div class="tx rt"><div class="c-d${ageCls(e.m)}">${fdate(e.m)}</div><div class="c-s">${bytes}</div></div>`}</div>`;
}
function rowHTML(e, i, t, pos) {
  if (e.up) return `<div class="r${i === t.cur ? ' cur' : ''}" data-i="${i}" style="${pos}"><div class="c-n">${ic('up')}<span role="link" aria-label="..">..</span></div></div>`;
  const col = e.d && S.colors[key(e)], name = e.rid ? e.n : t.mode ? (e.p.length > t.path.length ? e.p.slice(t.path.length).replace(/^\\/, '') + '\\' : '') + e.n : e.n;
  const size = e.rid ? fsize(e.s) : e.d ? (SZ.has(key(e)) ? fsize(SZ.get(key(e))) : L(8)) : fsize(e.s);
  return `<div class="r${i === t.cur ? ' cur' : ''}${t.sel.has(full(e)) ? ' sel' : ''}${e.a & 2 ? ' hid' : ''}" data-i="${i}" style="${pos}"><div class="c-n">${iconHTML(e, col)}<span role="link">${esc(name)}</span>${e.rid && t.view === 'full' ? `<em>${esc(e.p)}</em>` : ''}</div><div class="c-t">${esc(ext(e))}</div><div class="c-s">${size}</div><div class="c-d${ageCls(e.m)}">${fdate(e.m)}</div></div>`;
}
/* The list draws only visible rows, so a folder of a hundred thousand files scrolls like one of ten. */
function drawList(p) {
  const el = $$('.panel')[p], box = $('.list', el); if (!box) return; const t = tabOf(p), inner = box.firstElementChild, n = t.e.length; let g = geo(t, box), html = '';
  const total = () => g.col ? `width:${Math.ceil(n / g.lines) * g.cw}px;height:${g.lines * g.ch}px` : `height:${Math.ceil(n / g.per) * g.ch}px`;
  t.rows = g.col ? g.lines : 1; t.per = g.per; inner.style.cssText = total();
  for (const [k, x] of thQ) if (x.p === p) thQ.delete(k);   // pictures scrolled away before their turn are not needed
  const cells = VIEWS[t.view] && VIEWS[t.view].ic, over = cells ? 1 : 4;
  const i0 = g.col ? Math.max(0, Math.floor(box.scrollLeft / g.cw)) * g.lines : Math.max(0, Math.floor(box.scrollTop / g.ch) - over) * g.per;
  const i1 = Math.min(n, g.col ? Math.ceil((box.scrollLeft + box.clientWidth) / g.cw) * g.lines : (Math.ceil((box.scrollTop + box.clientHeight) / g.ch) + over) * g.per);
  const place = i => { const [x, y] = cellXY(g, i); return g.col || g.per > 1 || VIEWS[t.view].w ? `left:${x}px;top:${y}px;width:${g.w}px;height:${g.h}px` : `left:0;right:0;top:${y}px;height:${g.h}px`; };
  for (let i = i0; i < i1; i++) html += cells ? cellHTML(t.e[i], i, t, place(i), p) : rowHTML(t.e[i], i, t, place(i));
  const rows = inner.lastElementChild; if (rows._html !== html) { rows.innerHTML = html; rows._html = html; }   // an unchanged picture is not redrawn while scrolling
  inner.firstElementChild.style.cssText = n ? place(t.cur) : 'display:none'; thPump();
}
function ensureVisible(p) {
  const box = $('.list', $$('.panel')[p]); if (!box) return; const g = geo(tabOf(p), box), [x, y] = cellXY(g, tabOf(p).cur);
  if (g.col) { if (x < box.scrollLeft) box.scrollLeft = x; else if (x + g.cw > box.scrollLeft + box.clientWidth) box.scrollLeft = x + g.cw - box.clientWidth; }
  else if (y < box.scrollTop) box.scrollTop = y; else if (y + g.ch > box.scrollTop + box.clientHeight) box.scrollTop = Math.min(y, y + g.ch - box.clientHeight);
}
/* What was started from here and how it ended: in the status line of the active panel until it is clicked away. */
const RUNS = []; let runGone = true;
const runText = r => r.name + ': ' + (r.state === 'run' ? T('виконується', 'running') : r.state === 'fail' ? r.error : r.code === -1073741510 ? T('вікно закрито', 'window closed') : r.code == null ? T('завершено', 'ended') : T('код ', 'code ') + r.code) + (r.state === 'done' ? ' · ' + runTime(r.secs) : '');
const runTime = s => s < 60 ? `${LANG === 'en' ? s.toFixed(1) : s.toFixed(1).replace('.', ',')} ${T('с', 's')}` : `${Math.floor(s / 60)} ${T('хв', 'min')} ${Math.round(s % 60)} ${T('с', 's')}`;
function runHTML() {
  if (runGone || !RUNS.length) return ''; const r = RUNS[0], bad = r.state === 'fail' || r.state === 'done' && r.code !== 0 && r.code !== -1073741510;
  return `<button class="runst${bad ? ' bad' : ''}" data-run title="${esc(RUNS.map(runText).join('\n'))}">${r.state === 'run' ? '<i class="spin"></i>' : ''}<span role="status">${esc(runText(r))}</span></button>`;
}
function runNews(r) { const i = RUNS.findIndex(x => x.id === r.id); if (i >= 0) RUNS.splice(i, 1); RUNS.unshift(r); RUNS.length = Math.min(RUNS.length, 8); runGone = false; drawFoot(0); drawFoot(1); }
function drawFoot(p) {
  const el = $$('.panel')[p], f = $('.pfoot', el); if (!f) return; const pn = S.panels[p], t = tabOf(p), files = t.e.filter(e => !e.up), sel = files.filter(e => t.sel.has(full(e)));
  const sz = a => a.reduce((s, e) => s + (e.d && !e.rid ? (SZ.get(key(e)) || 0) : e.s), 0), d = DRIVES.find(x => x.letter === driveOf(t.path));
  const left = pn.qv ? L(9) : sel.length ? `${L(10)} ${sel.length} ${L(11)} ${files.length} · ${fsize(sz(sel))}` : `${objs(files.length)} · ${fsize(sz(files))}`;
  f.innerHTML = `<span>${left}</span>${S.act === p ? runHTML() : ''}<span class="sp"></span>${qs && S.act === p ? `<span class="qsbox">${ic('search', 12)}${esc(qs)}</span>` : ''}<span>${d && d.total ? `${fsize(d.free)} ${L(12)} ${fsize(d.total)}` : ''}</span>`;
}
function renderPanel(p) {
  const pn = S.panels[p], t = tabOf(p), el = $$('.panel')[p]; const old = $('.list', el);
  const ad = $('.addr', el), keep = ad && document.activeElement === ad ? { v: ad.value, a: ad.selectionStart, b: ad.selectionEnd } : null;
  if (old && el._tab === t) t.top = t.view === 'brief' ? old.scrollLeft : old.scrollTop; el._tab = t;
  el.classList.toggle('act', S.act === p);
  const tabName = x => x.mode === 'search' ? L(13) : x.mode === 'trash' ? L(32) : base(x.path);
  const tabs = pn.tabs.map((x, i) => `<button class="tab${i === pn.ti ? ' on' : ''}${tabName(x).length <= 12 ? ' short' : ''}" data-tab="${i}" title="${esc(x.path)}"><span>${esc(x.mode === 'search' ? L(13) : x.mode === 'trash' ? L(32) : base(x.path))}${x.mode === 'branch' ? ' ⋯' : ''}</span>${pn.tabs.length > 1 ? `<i class="x" data-close="${i}">${ic('x', 12)}</i>` : ''}</button>`).join('');
  const segs = []; if (t.mode !== 'trash') for (let q = t.path; q !== null; q = parent(q)) segs.unshift(q);
  const crumbs = segs.map((q, i) => `${i ? '<i>›</i>' : ''}<button class="cr" data-cr="${esc(q)}">${esc(i ? base(q) : (DRIVES.find(d => d.letter === driveOf(q)) || {}).label || q)}</button>`).join('') + (t.mode ? `${segs.length ? '<i>›</i>' : ''}<button class="cr">${t.mode === 'branch' ? L(14) : t.mode === 'trash' ? L(32) : L(15)}</button>` : '');
  const sh = (k, l, c) => `<button class="${c}${t.sort.k === k ? ' s' : ''}" data-sort="${k}">${l}${t.sort.k === k ? (t.sort.d > 0 ? ' ↑' : ' ↓') : ''}</button>`;
  const dk = (DRIVES.find(d => d.letter === driveOf(t.path)) || {}).kind;
  const body = pn.qv ? `<div class="qv" id="qv${p}"></div>` :
    `<div class="head">${sh('name', L(16), 'c-n')}${sh('ext', L(17), 'c-t')}${sh('size', L(18), 'c-s')}${sh('date', t.mode === 'trash' ? L(313) : L(19), 'c-d')}</div><div class="list v-${t.view}${t.view === 'brief' ? ' brief' : ''}${big(t.view) ? ' big' : ''}${t.anim ? ' enter' : ''}"><div class="inner"><i class="curbar"></i><div class="rows"></div></div>${t.err ? `<div class="note">${esc(t.err)}</div>` : t.e.length <= 1 && !t.e.some(e => !e.up) ? (t.mode === 'trash' ? `<div class="note">${t.busy ? L(321) : L(316)}</div>` : L(20)) : ''}</div>`;
  el.innerHTML = `<div class="tabs">${tabs}<button class="flat" data-newtab title="${L(21)}">${ic('plus', 14)}</button></div>
   <div class="path"><button class="drv" data-drv title="${L(22)}${p + 1}">${ic(dk === 2 ? 'usb' : dk === 4 ? 'net' : 'drive', 14)}${esc(driveOf(t.path).replace(':', ''))}${ic('chev', 12)}</button><button class="flat vw" data-view title="${L(354)}: ${L((VIEWS[t.view] || VIEWS.full).n)}">${ic('v_' + t.view, 15)}${ic('chev', 10)}</button><div class="crumbs"><div>${crumbs}</div></div>
   ${t.mode === 'trash' ? `<button class="pill binbtn" data-cmd="restoreall">${ic('back', 13)}${T('Відновити все', 'Restore all')}</button><button class="pill binbtn" data-cmd="emptybin">${ic('trash', 13)}${T('Очистити кошик', 'Empty')}</button>` : ''}<button class="flat" data-hist title="${L(23)}">${ic('hist', 14)}</button><button class="flat" data-hot title="${L(24)}">${ic('star', 14)}</button></div>${body}<div class="pfoot"></div>`;
  const l = $('.list', el);
  if (l) { drawList(p); if (t.view === 'brief') l.scrollLeft = t.top; else l.scrollTop = t.top; l.addEventListener('scroll', () => drawList(p), { passive: true }); drawList(p); ensureVisible(p); drawList(p); }
  t.anim = false; drawFoot(p); if (keep) editPath(p, keep);
}
/* The address bar turns into a text field: click its empty part or press Alt+D. Enter goes there, Esc leaves it. */
function editPath(p, keep) {
  const t = tabOf(p), box = $('.crumbs', $$('.panel')[p]); if (!box || t.mode === 'trash') return;
  box.innerHTML = '<input class="in addr" spellcheck="false">'; const inp = box.firstChild; inp.value = keep ? keep.v : t.path;
  let done = false; const leave = () => { if (done) return; done = true; renderPanel(p); };
  inp.addEventListener('keydown', e => { e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); inp.blur(); }
    else if (e.key === 'Enter') { e.preventDefault(); const v = inp.value.trim(); done = true; inp.blur(); if (S.act !== p) { S.act = p; render(); } else renderPanel(p); if (v) openTyped(v, t.path); } });
  inp.addEventListener('blur', leave);
  inp.focus(); if (keep) inp.setSelectionRange(keep.a, keep.b); else inp.select();
}
function setCur(p, i, keepQS) { const t = tabOf(p); t.cur = Math.max(0, Math.min(i, t.e.length - 1)); if (!keepQS) qsClose(); ensureVisible(p); drawList(p); drawFoot(p); renderQV(); }
function activate(p) { if (S.act === p) return; S.act = p; qsClose(); render(); save(); }
function showPrompt() { $('#cmdp').textContent = A().path + '>'; }
function render() { renderPanel(0); renderPanel(1); renderSide(); renderQV(); showPrompt(); layout(); }
/* In a narrow window, or when the window takes up to half of the screen, one panel shows; the other slides in from the edge arrow, on Tab or by dragging. */
let single = false;
function layout() {
  const pn = $('#panes'), w = pn.clientWidth, want = S.cfg.panes, half = window.innerWidth <= screen.availWidth * .56, now = want === 'one' || w > 0 && (want === 'both' ? w < 480 : w < 700 || half);
  if (now !== single) { single = now; pn.classList.toggle('single', now); scheduleDraw(); }
  pn.style.setProperty('--k', single ? S.act : 0);
  const sp = Math.max(0.15, Math.min(0.85, +S.cfg.split || 0.5)), ps = $$('.panel');
  ps[0].style.flexGrow = single ? '' : sp; ps[1].style.flexGrow = single ? '' : 1 - sp; pn.style.setProperty('--sp', sp);
  const ed = $('#edge'); ed.className = S.act ? 'l' : 'r'; ed.innerHTML = ic(S.act ? 'back' : 'fwd', 12); ed.title = L(25);
}
/* The divider between the panels: drag to resize, double click to centre. Dragged to a wall, it folds that panel away:
   one panel stays, the other waits behind the edge arrow, as in a narrow window. */
$('#split').addEventListener('pointerdown', e => {
  if (e.button !== 0) return; const pn = $('#panes'), sp = e.currentTarget, r = pn.getBoundingClientRect(), MIN = 240; let fold = null; sp.setPointerCapture(e.pointerId); document.body.classList.add('sizing');
  const move = ev => { const x = ev.clientX - r.left; fold = x < MIN / 2 ? 0 : x > r.width - MIN / 2 ? 1 : null; sp.classList.toggle('fold', fold !== null);
    S.cfg.split = Math.max(MIN / r.width, Math.min(1 - MIN / r.width, x / r.width)); layout(); scheduleDraw(); };
  const end = () => { sp.removeEventListener('pointermove', move); sp.removeEventListener('pointerup', end); sp.removeEventListener('pointercancel', end); document.body.classList.remove('sizing'); sp.classList.remove('fold');
    if (fold !== null) { S.cfg.split = 0.5; S.cfg.panes = 'one'; S.act = 1 - fold; render(); island(L(330)); } save(); scheduleDraw(); };
  sp.addEventListener('pointermove', move); sp.addEventListener('pointerup', end); sp.addEventListener('pointercancel', end);
});
$('#split').addEventListener('dblclick', () => { S.cfg.split = 0.5; layout(); scheduleDraw(); save(); });
/* The sidebar's right edge: drag to widen (its usual width is the least), double click to reset. */
$('#sidegrip').addEventListener('pointerdown', e => {
  if (e.button !== 0) return; const g = e.currentTarget, x0 = e.clientX, w0 = $('#side').getBoundingClientRect().width; g.setPointerCapture(e.pointerId); document.body.classList.add('sizing');
  const move = ev => { S.cfg.sideW = Math.round(Math.max(216, Math.min(520, w0 + ev.clientX - x0))); document.body.style.setProperty('--sw', S.cfg.sideW + 'px'); scheduleDraw(); };
  const end = () => { g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', end); g.removeEventListener('pointercancel', end); document.body.classList.remove('sizing'); save(); scheduleDraw(); };
  g.addEventListener('pointermove', move); g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
});
$('#sidegrip').addEventListener('dblclick', () => { S.cfg.sideW = 216; applyCfg(); save(); setTimeout(scheduleDraw, 260); });
$('#edge').addEventListener('pointerdown', e => {
  const pn = $('#panes'), ed = e.currentTarget, x0 = e.clientX, w = pn.clientWidth, from = S.act; let dx = 0; ed.setPointerCapture(e.pointerId); pn.classList.add('dragging');
  const move = ev => { dx = ev.clientX - x0; pn.style.setProperty('--k', Math.max(0, Math.min(1, from - dx / w))); };
  const end = () => { ed.removeEventListener('pointermove', move); ed.removeEventListener('pointerup', end); ed.removeEventListener('pointercancel', end); pn.classList.remove('dragging');
    const want = from ? dx > 0 : dx < 0; if (Math.abs(dx) < 5 || (want && Math.abs(dx) > 50)) activate(1 - from); else layout(); };
  ed.addEventListener('pointermove', move); ed.addEventListener('pointerup', end); ed.addEventListener('pointercancel', end);
});
new ResizeObserver(() => { layout(); scheduleDraw(); }).observe($('#panes'));

const PLACE_NAMES = { home: ['Домівка', 'Home'], desk: ['Робочий стіл', 'Desktop'], down: ['Завантаження', 'Downloads'], file: ['Документи', 'Documents'], img: ['Зображення', 'Pictures'], music: ['Музика', 'Music'], video: ['Відео', 'Videos'] };
const SECT = { hot: L(26), places: L(27), drives: L(28), rdirs: L(29), rfiles: L(30) };
function renderSide(flip) {
  const box = $('#side'), before = flip ? new Map($$('.ss', box).map(x => [x.dataset.sec, x.getBoundingClientRect().top])) : null;
  const mode = A().mode, cur = mode ? '' : A().path.toLowerCase(), it = (path, label, icon, extra = '', rm = '') => `<button class="si${path.toLowerCase() === cur ? ' on' : ''}" data-go="${esc(path)}" title="${esc(path)}">${icon}<span>${esc(label)}</span>${extra}${rm}</button>`;
  const fi = path => { const c = S.colors[path.toLowerCase()]; return c ? ic('folder', 16, COLORS[c]) : ic('folder'); }, gone = new Set(S.side.places);
  const body = {
    hot: () => S.hot.map((p, i) => it(p, base(p), fi(p), '', `<i class="rm" data-hotrm="${i}">${ic('x', 11)}</i>`)).join('') || L(31),
    places: () => PLACES.filter(x => !gone.has(x.path)).map(x => it(x.path, (PLACE_NAMES[x.icon] || [x.name, x.name])[LANG === 'en' ? 1 : 0], ic(x.icon), '', `<i class="rm" data-plrm="${esc(x.path)}">${ic('x', 11)}</i>`)).join('') + (gone.has('trash') ? '' : `<button class="si${mode === 'trash' ? ' on' : ''}" data-trash>${ic('trash')}<span>${L(32)}</span><i class="rm" data-plrm="trash">${ic('x', 11)}</i></button>`),
    drives: () => DRIVES.map(d => { const used = d.total ? 1 - d.free / d.total : 0; return `<button class="si drv2${!mode && driveOf(A().path) === d.letter ? ' on' : ''}" data-go="${d.letter}\\"><div>${ic(d.kind === 2 ? 'usb' : d.kind === 4 ? 'net' : 'drive')}<span>${esc(d.label || L(33))} (${d.letter})</span><small>${d.total ? fsize(d.free) : ''}</small></div>${d.total ? `<u><i class="${used > .9 ? 'full' : ''}" style="width:${(used * 100).toFixed(1)}%"></i></u>` : ''}</button>`; }).join(''),
    // folders with the same name are told apart by the folder they are in
    rdirs: () => { const list = S.recent.dirs.slice(0, 7), n = {}; list.forEach(p => { const k = base(p).toLowerCase(); n[k] = (n[k] || 0) + 1; });
      return list.map(p => it(p, base(p), fi(p), n[base(p).toLowerCase()] > 1 ? `<em>${esc(base(parent(p)) || parent(p))}</em>` : '')).join(''); },
    rfiles: () => S.recent.files.slice(0, 7).map(p => `<button class="si" data-file="${esc(p)}" title="${esc(p)}">${ic(kind({ n: base(p), d: false }))}<span>${esc(base(p))}</span></button>`).join(''),
  };
  let h = '';
  for (const k of S.side.order) { if (!SECT[k] || S.side.hidden.includes(k)) continue; const b = body[k](); if (!b) continue;
    h += `<section class="ss${dragSec === k ? ' drag' : ''}" data-sec="${k}"><h6 data-sech="${k}" title="${L(34)}">${SECT[k]}<span></span>${k === 'hot' ? `<button data-hotadd title="${L(36)}">${ic('plus', 12)}</button>` : ''}<button data-sechide="${k}" title="${L(35)}">${ic('x', 11)}</button></h6>${b}</section>`; }
  h += `<button class="si more" data-secmenu>${ic('dots')}<span>${L(37)}</span></button>`;
  box.innerHTML = h;
  if (before) $$('.ss', box).forEach(x => { const d = (before.get(x.dataset.sec) ?? x.getBoundingClientRect().top) - x.getBoundingClientRect().top; if (!d) return; x.style.transition = 'none'; x.style.transform = `translateY(${d}px)`; requestAnimationFrame(() => { x.style.transition = 'transform .22s cubic-bezier(.3,.8,.3,1)'; x.style.transform = ''; }); });
}
function sectionsMenu(btn) {
  const tog = k => { const h = S.side.hidden, i = h.indexOf(k); i < 0 ? h.push(k) : h.splice(i, 1); save(); renderSide(true); };
  const items = S.side.order.filter(k => SECT[k]).map(k => ({ label: SECT[k], icon: S.side.hidden.includes(k) ? 'none' : 'check', run: () => tog(k) }));
  if (S.side.places.length) items.push({ sep: 1 }, { label: L(38), icon: 'refresh', run() { S.side.places = []; save(); renderSide(true); } });
  pick({ anchor: btn, title: L(39), items });
}
/* A sidebar section is reordered by dragging its heading. */
let dragSec = null;
$('#side').addEventListener('pointerdown', e => {
  const hd = e.target.closest('h6[data-sech]'); if (!hd || e.target.closest('button') || e.button) return; const k = hd.dataset.sech, y0 = e.clientY; let on = false;
  const move = ev => {
    if (!on && Math.abs(ev.clientY - y0) < 6) return; if (!on) { on = true; dragSec = k; renderSide(); }
    for (const x of $$('#side .ss')) { const r = x.getBoundingClientRect(), o = x.dataset.sec; if (o === k || ev.clientY < r.top || ev.clientY > r.bottom) continue;
      const ord = S.side.order, a = ord.indexOf(k), b = ord.indexOf(o); if ((a < b) !== (ev.clientY > r.top + r.height / 2)) break; ord.splice(a, 1); ord.splice(b, 0, k); renderSide(true); break; }
  };
  const upH = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', upH); if (on) { dragSec = null; save(); renderSide(); } };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', upH);
});
async function refreshDrives() { try { DRIVES = await api.call('drives'); renderSide(); [0, 1].forEach(drawFoot); } catch (e) { /* drives not read */ } }

const MENUS = [L(40), L(41), L(42), L(43), L(44)];
const LOGO = '<svg width="24" height="24" viewBox="0 0 512 512"><defs><linearGradient id="se-lg" gradientUnits="userSpaceOnUse" x1="40.96" y1="40.96" x2="471.04" y2="471.04"><stop offset="0" stop-color="#62B6FF"/><stop offset="0.45" stop-color="#568CFF"/><stop offset="1" stop-color="#9A62FF"/></linearGradient></defs><path fill="url(#se-lg)" d="M80 192A32 32 0 0 1 16 192V129A113 113 0 0 1 129 16H192A32 32 0 0 1 192 80H129A49 49 0 0 0 80 129ZM432 192A32 32 0 0 0 496 192V129A113 113 0 0 0 383 16H320A32 32 0 0 0 320 80H383A49 49 0 0 1 432 129ZM80 320A32 32 0 0 0 16 320V383A113 113 0 0 0 129 496H192A32 32 0 0 0 192 432H129A49 49 0 0 1 80 383ZM432 320A32 32 0 0 1 496 320V383A113 113 0 0 1 383 496H320A32 32 0 0 1 320 432H383A49 49 0 0 0 432 383Z"/><rect x="224" y="138" width="64" height="236" rx="32" fill="#A56BFF"/></svg>';   // brand/family/make.py
function renderChrome() {
  $('#top').innerHTML = `<div class="tl" data-tauri-drag-region><span class="logo" title="Space.explore">${LOGO}</span><button class="flat" data-cmd="sidebar" title="${L(45)}">${ic('side')}</button>` + MENUS.map(m => `<button class="flat" data-menu="${m}">${m}</button>`).join('') + `<button class="flat" data-cmd="analysis" title="Ctrl+Shift+A">${T('Аналіз', 'Analysis')}</button>` +
    `</div><button id="pal" data-cmd="palette">${ic('search', 14)}<span>${L(46)}</span><kbd>Ctrl+Shift+P</kbd></button>
     <div class="tr" data-tauri-drag-region><button class="flat wc" data-cmd="settings" title="${L(47)}">${ic('wrench')}</button><button class="flat wc" data-win="min">${ic('min')}</button><button class="flat wc" data-win="max">${ic('max')}</button><button class="flat wc x" data-win="close">${ic('x')}</button></div>`;
  $('#fk').innerHTML = [['F3', L(48), 'view'], ['F4', L(49), 'edit'], ['F5', L(50), 'copy'], ['F6', L(51), 'move'], ['F7', L(52), 'mkdir'], ['F8', L(53), 'delete'], ['Alt+F7', L(13), 'search'], ['Alt+F5', L(54), 'pack']].map(([k, l, c]) => `<button data-cmd="${c}"><b>${k}</b>${l}</button>`).join('');
}

/* ═════════ island, lists, dialogs ═════════ */
let isT; function island(msg) { const i = $('#island'); i.textContent = msg; i.classList.add('show'); clearTimeout(isT); isT = setTimeout(() => i.classList.remove('show'), 2600); }
const fail = er => island(String(er && er.message || er));
const UI = [], win = $('#win');
function closeTop() { const u = UI.pop(); if (!u) return; u.onclose && u.onclose(); u.el.classList.add('out'); setTimeout(() => u.el.remove(), 130); }
function pick({ items, anchor, at, filter, width, title, extra }) {
  const el = document.createElement('div'); el.className = 'pop glass'; if (width) el.style.width = width + 'px';
  el.innerHTML = (filter ? `<input placeholder="${esc(filter)}" spellcheck="false">` : '') + (title ? `<h5>${esc(title)}</h5>` : '') + '<div class="items"></div>';
  win.appendChild(el); const w = win.getBoundingClientRect();
  const place = (x, y) => { el.style.left = Math.max(8, Math.min(x, w.width - el.offsetWidth - 8)) + 'px'; el.style.top = Math.max(8, Math.min(y, w.height - el.offsetHeight - 8)) + 'px'; };
  let shown = [], on = Math.max(0, items.findIndex(x => x.cur === true)); const box = $('.items', el), inp = $('input', el), hasIc = items.some(x => x.icon);
  const draw = () => {
    const q = inp ? inp.value.trim().toLowerCase() : '';
    shown = items.filter(x => (x.sep || x.sw) ? !q : q.split(/\s+/).every(v => (x.label + ' ' + (x.hint || '') + ' ' + (x.cat || '')).toLowerCase().includes(v)));
    if (extra && q) { const x = extra(inp.value.trim()); x && shown.unshift(x); }
    const ok = x => x && !x.sep && !x.sw; if (!ok(shown[on])) on = Math.max(0, shown.findIndex(ok));
    box.innerHTML = shown.map((x, i) => x.sep ? '<div class="sep"></div>' : x.sw ? `<div class="sw">${Object.keys(COLORS).map(c => `<button data-sw="${c}" class="${x.cur === c ? 'on' : ''}" style="background:${COLORS[c]}" title="${c}"></button>`).join('')}<button data-sw="" class="none" title="${L(55)}">${ic('x', 10)}</button></div>` :
      `<div role="menuitem" class="it${i === on ? ' on' : ''}${x.cur === true ? ' cur' : ''}" data-k="${i}">${x.icon ? ic(x.icon) : hasIc ? '<svg width="16" height="16"></svg>' : ''}<span>${esc(x.label)}</span>${x.cat ? `<span class="cat">${esc(x.cat)}</span>` : ''}${x.hint ? `<span class="h">${esc(x.hint)}</span>` : ''}</div>`).join('') || L(56);
    const o = $('.it.on', box); o && o.scrollIntoView({ block: 'nearest' });
  };
  const run = i => { const x = shown[i]; if (!x || x.sep || x.sw) return; closeTop(); x.run && x.run(); };
  const step = d => { const n = shown.length; if (!shown.some(x => !x.sep && !x.sw)) return; do { on = (on + d + n) % n; } while (shown[on].sep || shown[on].sw); draw(); };
  box.addEventListener('mousemove', e => { const r = e.target.closest('.it[data-k]'); if (r && +r.dataset.k !== on) { on = +r.dataset.k; $$('.it', box).forEach(x => x.classList.toggle('on', x === r)); } });
  box.addEventListener('click', e => { const s = e.target.closest('[data-sw]'); if (s) { const x = items.find(y => y.sw); closeTop(); x.run(s.dataset.sw); return; } const r = e.target.closest('.it[data-k]'); r && run(+r.dataset.k); });
  inp && inp.addEventListener('input', () => { on = 0; draw(); });
  UI.push({ el, pop: true, key(e) {
    const k = e.key; if (k === 'ArrowDown') step(1); else if (k === 'ArrowUp') step(-1); else if (k === 'Enter') run(on); else if (k === 'Escape') closeTop();
    else if (!inp && k.length === 1) { const i = shown.findIndex(x => x.key && x.key.toLowerCase() === k.toLowerCase()); if (i >= 0) run(i); else return; } else return true;
    e.preventDefault();
  } });
  draw();
  if (at) place(at[0], at[1]); else if (anchor) { const r = anchor.getBoundingClientRect(); place(r.left - w.left, r.bottom - w.top + 4); } else el.classList.add('c');
  inp && inp.focus();
}
function dlg({ title, html, ok = L(57), onOk, init, cls = '', cancel = L(58), key, focus = true }) {
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="dlg glass ${cls}"><h3>${title}</h3><div class="dbody">${html}</div><div class="dbtn">${cancel ? `<button class="pill" data-x>${cancel}<kbd>Esc</kbd></button>` : ''}${ok ? `<button class="pill on" data-ok>${ok}<kbd>Enter</kbd></button>` : ''}</div></div>`;
  win.appendChild(el);
  const u = { el, ok() { if (onOk && onOk(el) === false) return; if (UI[UI.length - 1] === u) closeTop(); },
    key(e) { if (key && key(e, el) === true) { e.preventDefault(); return; } if (e.key === 'Escape') { closeTop(); e.preventDefault(); } else if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && ok) { u.ok(); e.preventDefault(); } else return true; } };
  el.addEventListener('mousedown', e => { if (e.target === el) closeTop(); });
  el.addEventListener('click', e => { const s = e.target.closest('.seg button'); if (s) { $$('button', s.parentNode).forEach(b => b.classList.toggle('on', b === s)); s.parentNode.dataset.v = s.dataset.v; segSync(el); s.parentNode.dispatchEvent(new Event('change', { bubbles: true })); }
    if (e.target.closest('[data-x]')) closeTop(); else if (e.target.closest('[data-ok]')) u.ok(); });
  UI.push(u); init && init(el); segSync(el); const f = focus && ($('[autofocus]', el) || $('input:not([type=range]),textarea', el)); if (f) { f.focus(); f.select && f.select(); }
  return el;
}
function segSync(root) { $$('.seg', root).forEach(sg => { let th = $('.th', sg); if (!th) { th = document.createElement('i'); th.className = 'th'; sg.prepend(th); } const b = $('button.on', sg); if (b && b.offsetWidth) { th.style.left = b.offsetLeft + 'px'; th.style.width = b.offsetWidth + 'px'; } }); }
const seg = (id, opts, cur) => `<span class="seg" id="${id}" data-v="${esc(cur)}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(v) === String(cur) ? 'on' : ''}">${l}</button>`).join('')}</span>`;

/* ═════════ type-to-search ═════════ */
let qs = '';
function qsClose() { if (!qs) return; qs = ''; drawFoot(S.act); }
function qsType(ch) { const t = A(), q = (qs + ch).toLowerCase(); let i = t.e.findIndex(x => !x.up && x.n.toLowerCase().startsWith(q)); if (i < 0) i = t.e.findIndex(x => !x.up && x.n.toLowerCase().includes(q)); if (i < 0) return island(L(59) + q + '»'); qs = q; setCur(S.act, i, true); }

/* ═════════ opening and viewing ═════════ */
function openEntry(p) {
  const t = tabOf(p), e = t.e[t.cur]; if (!e) return; if (e.up) return up(p);
  if (e.rid) return cmd('menu');
  if (e.d) return go(p, full(e));
  S.recent.files = [full(e), ...S.recent.files.filter(x => x !== full(e))].slice(0, 10); renderSide(); save();
  api.call('open_path', { path: full(e), verb: '' }).catch(fail);
}
async function preview(e) {
  const head = `<h4>${esc(e.n)}</h4>`, meta = `<div style="opacity:.65;margin-bottom:8px">${e.d ? L(60) : fsize(e.s)} · ${fdate(e.m)}</div>`;
  if (e.d) { let n = '?'; try { n = (await api.call('list_dir', { path: full(e) })).length; } catch (er) { /* no access */ } return head + `<div style="opacity:.75;line-height:1.9">${L(60)}<br>${objs(+n || 0)} ${L(61)}${SZ.has(key(e)) ? L(63) + fsize(SZ.get(key(e))) : ''}<br>${L(62)} ${fdate(e.m)}</div>`; }
  if (kind(e) === 'img') { try { const b = await api.call('read_b64', { path: full(e), max: 40e6 }); const mime = { svg: 'image/svg+xml', jpg: 'image/jpeg', ico: 'image/x-icon' }[ext(e)] || 'image/' + ext(e); return head + meta + `<img src="data:${mime};base64,${b}">`; } catch (er) { return head + meta + `<div style="opacity:.6">${esc(er)}</div>`; } }
  try { const r = await api.call('read_text', { path: full(e), max: 512 * 1024 });
    if (!r.binary) return head + meta + `<pre>${esc(r.text)}</pre>` + (r.truncated ? L(64) : '');
    let s = ''; for (let o = 0; o < r.head.length; o += 16) { const row = r.head.slice(o, o + 16); s += o.toString(16).padStart(8, '0') + '  ' + row.map(v => v.toString(16).padStart(2, '0')).join(' ').padEnd(48) + '  ' + row.map(v => v > 32 && v < 127 ? String.fromCharCode(v) : '.').join('') + '\n'; }
    return head + meta + `<div style="opacity:.6;margin-bottom:8px">${L(65)}</div><pre>${esc(s)}</pre>`;
  } catch (er) { return head + `<div style="opacity:.6">${esc(er)}</div>`; }
}
let qvT, qvId = 0;
function renderQV() { clearTimeout(qvT); qvT = setTimeout(async () => { for (const p of [0, 1]) { if (!S.panels[p].qv) continue; const id = ++qvId, t = tabOf(1 - p), e = t.e[t.cur]; const h = e && !e.up ? await preview(e) : L(66); const q = $('#qv' + p); if (q && id === qvId) q.innerHTML = h; } }, 60); }
async function viewer() { const e = targets(A())[0]; if (!e) return; if (e.d) return sizeOne(e);
  const el = dlg({ title: `${esc(e.n)} <small>${L(67)}</small>`, cls: 'view', ok: L(68), cancel: L(69), html: L(70), onOk() { api.call('open_path', { path: full(e), verb: '' }).catch(fail); },
    key(ev) { if (ev.key === 'F3' || ev.code === 'KeyQ') { closeTop(); return true; } if (ev.key === 'F4') { closeTop(); edit(); return true; } } });
  const h = await preview(e); const v = $('.dbody .qv', el); if (v) v.innerHTML = h.replace(/<h4>.*?<\/h4>/, '');
}
function edit() { const e = targets(A())[0]; if (!e || e.d) return; api.call('run_program', { exe: S.cfg.editor || 'notepad.exe', args: [full(e)], cwd: e.p }).catch(fail); }

/* ═════════ file operations ═════════ */
/* Copying, moving and deleting. Windows does the work without any window of its own: the question about files that are
   already there, the progress and the failures are all shown inside this window. */
const T = (uk, en) => LANG === 'en' ? en : uk; let opN = 0;
const moved = ops => ops.length && ops.every(o => o.kind === 'move');
/* What was done, so that it can be taken back: pairs [old path, new path] as Windows reported them. */
const UNDO = []; let JOURNAL = null, UNDOING = false;
async function undo() {
  const u = UNDO.pop(); if (!u) return island(T('Немає що скасувати', 'Nothing to undo')); UNDOING = true; let done = false; const n = u.made.length;
  try {
    if (u.kind === 'delete') {
      const bin = await api.call('trash_list'), ops = [], rids = [];
      for (const [old] of u.made) { const hit = bin.filter(b => join(b.p, b.n).toLowerCase() === old.toLowerCase()).sort((a, b) => b.m - a.m)[0]; if (hit) { rids.push(hit.rid); ops.push({ kind: 'move', src: hit.rid, dst: hit.p, name: hit.n }); } }
      if (!ops.length) return island(T('У кошику цих файлів уже немає', 'These files are no longer in the Recycle Bin'));
      for (const d of new Set(ops.map(o => o.dst))) await api.call('mkdirs', { path: d }); done = await fop(ops); if (done) await api.call('trash_forget', { rids }).catch(() => {});
    } else if (u.kind === 'copy') done = await fop(u.made.map(([, now]) => ({ kind: 'delete', src: now })), { recycle: true });
    else if (u.kind === 'rename') done = await fop(u.made.map(([old, now]) => ({ kind: 'rename', src: now, name: base(old) })));
    else done = await fop(u.made.map(([old, now]) => ({ kind: 'move', src: now, dst: parent(old), name: base(old) })));
    if (done) island(({ delete: T('Повернуто з кошика: ', 'Restored: '), copy: T('Копії прибрано: ', 'Copies removed: '), rename: T('Попередню назву повернуто: ', 'Renamed back: ') }[u.kind] || T('Повернуто на місце: ', 'Moved back: ')) + n);
  } catch (er) { fail(er); } finally { UNDOING = false; }
}
let FOPS = 0;
async function fop(ops, o) { FOPS++; try { return await fopRun(ops, o); } finally { FOPS--; } }
async function fopRun(ops, o = {}) {
  if (!ops.length) return false; let merged = [], done = true; const ops0 = ops, was = []; UNDOING || (JOURNAL = was);
  const files = ops.filter(x => x.kind === 'copy' || x.kind === 'move');
  if (files.length && !o.replace) {
    const kind = files[0].kind; let plan; try { plan = await api.call('file_plan', { items: files, moving: kind === 'move' }); } catch (er) { fail(er); return false; }
    ops = plan.items.map(x => ({ ...x, kind })); merged = plan.merged;
    if (plan.bad.length) failures(plan.bad.map(path => ({ path, why: T('не можна помістити сюди або прочитати', 'cannot be put here or read') })));
    if (plan.clashes.length) {
      const say = await askClash(plan.clashes, kind, files); if (!say) return false;
      plan.clashes.forEach((c, i) => { if (say[i] !== 'skip') ops.push({ kind, src: c.src, dst: c.dst, name: c.name, replace: say[i] === 'replace' && !c.mixed }); });
    }
  } else if (o.replace) ops = ops.map(x => ({ ...x, replace: true }));
  if (ops.length || merged.length) done = await runOp(ops, merged, !!o.recycle);
  if (was.length && !UNDOING) { UNDO.push({ kind: ops0[0].kind, made: was }); if (UNDO.length > 30) UNDO.shift(); }
  if (done) moveLooks(ops0.filter(x => x.kind === 'move' || x.kind === 'rename').map(x => [x.src, x.kind === 'move' ? join(x.dst, x.name || base(x.src)) : join(parent(x.src), x.name)]));
  A().sel.clear(); await Promise.all([reload(0), reload(1)]); refreshDrives(); return done;
}
async function runOp(ops, merged, recycle) {
  const id = ++opN, k = ops[0] && ops[0].kind, card = opCard(id, k === 'move' ? T('Переміщення', 'Moving') : k === 'delete' ? T('Видалення', 'Deleting') : k === 'copy' ? T('Копіювання', 'Copying') : T('Виконую', 'Working'), ops.length);
  let r; try { r = await api.call('file_op', { id, ops, recycle, merged }); } catch (er) { fail(er); return false; } finally { card.close(); }
  if (JOURNAL && !UNDOING) JOURNAL.push(...(k === 'delete' ? (recycle && !r.no_bin ? ops.filter(o => !o.src.includes('$Recycle.Bin') && !r.failed.some(f => f.path === o.src)).map(o => [o.src, '']) : []) : (r.made || []).filter(([a]) => !ops.some(o => o.replace && o.src === a))));
  if (r.no_bin) return askNoBin(r.no_bin, ops, recycle);
  if (r.failed.length) failures(r.failed); else if (r.cancelled) island(T('Скасовано. Уже перенесене залишилося на місці', 'Cancelled. What was already done stays'));
  return !r.cancelled && !r.failed.length;
}
/* A card at the bottom with the progress; it comes up only when the work takes noticeable time. */
const CARDS = new Map();
function opCard(id, title, n) {
  const el = document.createElement('div'); el.className = 'opcard glass';
  el.innerHTML = `<div class="ot"><b>${title}: ${objs(n)}</b><span class="pc"></span><button class="flat" title="${L(58)}">${ic('x', 13)}</button></div><u><i></i></u><small></small>`;
  $('button', el).onclick = () => { api.call('op_cancel', { id }).catch(() => {}); $('small', el).textContent = T('Зупиняю…', 'Stopping…'); };
  const t = setTimeout(() => { let box = $('#opcards'); if (!box) { box = document.createElement('div'); box.id = 'opcards'; win.appendChild(box); } box.appendChild(el); }, 350);
  const c = { set(part, path) { $('u i', el).style.width = (part * 100).toFixed(1) + '%'; $('.pc', el).textContent = Math.round(part * 100) + '%'; if (path) $('small', el).textContent = base(path); }, close() { clearTimeout(t); el.remove(); CARDS.delete(id); } };
  CARDS.set(id, c); return c;
}
/* Files with the same names: replace, skip or keep both, for all at once or one by one. */
function askClash(list, kind, files) {
  return new Promise(res => {
    const one = list.length === 1, say = list.map(() => 'skip'); let each = one, out = null;
    const to = base(files[0].dst) || files[0].dst, B = [['replace', T('Замінити', 'Replace')], ['skip', T('Пропустити', 'Skip')], ['both', T('Обидва', 'Both')]];
    const side = (s1, m1, newer, l) => `<div class="${newer ? 'nw' : ''}"><small>${l}</small><span>${fsize(s1)}</span><span>${fdate(m1)}</span>${newer ? `<em>${T('новіший', 'newer')}</em>` : ''}</div>`;
    const pair = c => c.mixed ? `<div class="cl2"><small>${T('Файл і папка з одним іменем: замінити не можна', 'A file and a folder with one name: cannot be replaced')}</small></div>` : `<div class="cl2">${side(c.s1, c.m1, c.m1 > c.m2 + 2000, T('Новий', 'Incoming'))}${side(c.s2, c.m2, c.m2 > c.m1 + 2000, T('Вже там', 'Already there'))}</div>`;
    const big = (v, ico, l, h, k) => `<button class="clb" data-all="${v}">${ic(ico, 18)}<span><b>${l}</b><small>${h}</small></span><kbd>${k}</kbd></button>`;
    const all = one && list[0].mixed ? '' : big('replace', 'copy', T('Замінити', 'Replace'), one ? T('Файл у папці призначення буде перезаписано', 'The file in the destination is overwritten') : T('Файли в папці призначення буде перезаписано', 'The files in the destination are overwritten'), 1);
    const body = () => each && !one ? `<div class="clist">${list.map((c, i) => `<div class="cli"><div class="cln"><b title="${esc(c.dst + '\\' + c.name)}">${esc(c.name)}</b><div class="seg" data-i="${i}">${B.filter(b => !(c.mixed && b[0] === 'replace')).map(([v, l]) => `<button data-v="${v}" class="${say[i] === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>${pair(c)}</div>`).join('')}</div>`
      : `${one ? `<div class="cli"><div class="cln"><b>${esc(list[0].name)}</b></div>${pair(list[0])}</div>` : ''}${all}${big('skip', 'fwd', T('Пропустити', 'Skip'), T('Залишити те, що вже є', 'Keep what is already there'), 2)}${big('both', 'filep', T('Залишити обидва', 'Keep both'), T('Нові отримають інше ім\'я', 'The new ones get another name'), 3)}${one ? '' : big('each', 'list', T('Вибрати для кожного', 'Decide for each file'), T('Порівняти розмір і дату', 'Compare size and date'), 4)}`;
    const answer = v => { out = list.map(c => v === 'replace' && c.mixed ? 'skip' : v); closeTop(); };
    const draw = el => { $('.dbody', el).innerHTML = body(); $('[data-ok]', el).style.display = each && !one ? '' : 'none'; segSync(el); };
    dlg({ title: one ? T('Такий файл уже є', 'The file already exists') : T(`${list.length} ${plural(list.length, 'файл уже є', 'файли вже є', 'файлів уже є')}`.replace(/^\d+ /, ''), `${list.length} files already exist`), cls: 'clash', ok: T('Готово', 'Done'), focus: false,
      html: '', onOk() { if (!each || one) return false; out = say.slice(); },
      key(e, el) { const b = !(each && !one) && $$('.clb', el), i = b && +e.key - 1; if (b && e.key >= '1' && e.key <= '4') { const x = b.find(y => $('kbd', y).textContent === e.key); if (x) x.click(); return true; }
        if (b && /^Arrow(Up|Down)$/.test(e.key)) { const at = b.indexOf(document.activeElement); b[(at + (e.key === 'ArrowDown' ? 1 : b.length - 1) + (at < 0 && e.key === 'ArrowUp' ? 1 : 0)) % b.length].focus(); return true; } if (b && e.key === 'Enter') { const x = b.includes(document.activeElement) ? document.activeElement : null; if (x) x.click(); return true; } return false; },
      init(el) {
        const h = document.createElement('div'); h.className = 'clh'; h.textContent = `${kind === 'move' ? T('Переміщення', 'Moving') : T('Копіювання', 'Copying')}: ${objs(files.length)} → ${to}`; $('.dbody', el).before(h); draw(el);
        el.addEventListener('click', e => { const b = e.target.closest('[data-all]'); if (!b) return; if (b.dataset.all === 'each') { each = true; draw(el); } else answer(b.dataset.all); });
        el.addEventListener('change', e => { const g = e.target.closest('.seg[data-i]'); if (g) say[+g.dataset.i] = g.dataset.v; });
        const f = $('.clb', el); f && f.focus();
      } });
    UI[UI.length - 1].onclose = () => res(out);
  });
}
/* The Recycle Bin cannot take this item (a network drive, too large): deleting it for good is asked separately. */
function askNoBin(path, ops, recycle) {
  const net = path.startsWith('\\\\') || (DRIVES.find(d => d.letter === driveOf(path)) || {}).kind === 4, low = x => x.toLowerCase();
  const same = o => net ? low(driveOf(o.src)) === low(driveOf(path)) : low(o.src) === low(path);   // a network drive has no bin at all: ask once for everything on it
  return api.call('still_there', { paths: ops.map(o => o.src) }).then(here => new Promise(res => {
    const left = ops.filter((o, i) => here[i]), gone = left.filter(same), rest = left.filter(o => !same(o)); let yes = false; if (!gone.length) return res(false);
    dlg({ title: `${T('Видалити назавжди', 'Delete permanently')} ${gone.length === 1 ? `«${esc(base(gone[0].src))}»` : objs(gone.length)}?`, ok: L(53), html: `<div style="opacity:.75">${net ? T('На мережевому диску немає кошика.', 'A network drive has no Recycle Bin.') : T('Елемент завеликий для кошика.', 'The item is too large for the Recycle Bin.')}</div>`, onOk() { yes = true; } });
    UI[UI.length - 1].onclose = async () => { if (!yes) return res(false); const ok = await runOp(gone, [], false); res(rest.length ? await runOp(rest, [], recycle) && ok : ok); };
  }), () => false);
}
function failures(list) {
  dlg({ title: T('Не вдалося', 'Not done') + ': ' + objs(list.length), ok: '', cancel: L(154), html: `<div class="clist">${list.slice(0, 200).map(f => `<div class="cli"><div class="cln"><b title="${esc(f.path)}">${esc(base(f.path) || f.path)}</b><small>${esc(f.why)}</small></div></div>`).join('')}</div>` });
}
const isDir = async path => { try { await api.call('list_dir', { path }); return true; } catch (e) { return false; } };
function transfer(move) {
  const t = A(), o = O(), src = targets(t); if (!src.length) return island(L(71)); if (o.mode === 'trash') return island(L(317)); const one = src.length === 1;
  dlg({ title: (move ? L(72) : L(73)) + (one ? `«${esc(src[0].n)}»` : objs(src.length)), ok: move ? L(51) : L(50),
    html: `<div class="fld" style="grid-template-columns:60px 1fr"><label>${L(74)}</label><input class="in" id="dst" value="${esc(o.path + (isRoot(o.path) ? '' : '\\'))}"></div><div class="hint">${L(75)}</div>`,
    onOk(el) { const txt = $('#dst', el).value; (async () => {
      let dest = resolvePath(txt, t.path), name = '';
      if (one && !/[\\/]\s*$/.test(txt) && !(await isDir(dest))) { name = base(dest); dest = parent(dest) || dest; }
      try { await api.call('mkdirs', { path: dest }); } catch (er) { return fail(er); }
      const ops = src.filter(e => name || e.p.toLowerCase() !== dest.toLowerCase()).map(e => ({ kind: move ? 'move' : 'copy', src: full(e), dst: dest, name }));
      if (!ops.length) return island(L(76));
      fop(ops);
    })(); } });
}
function rename() {
  const t = A(), e = targets(t)[0]; if (!e) return; const i = e.n.lastIndexOf('.');
  dlg({ title: L(77), ok: L(77), html: `<input class="in" id="nn" value="${esc(e.n)}">`, init(el) { const x = $('#nn', el); setTimeout(() => x.setSelectionRange(0, i > 0 && !e.d ? i : e.n.length)); },
    onOk(el) { const v = $('#nn', el).value.trim(); if (!v || /[\\/:*?"<>|]/.test(v)) { island(L(78)); return false; } if (v === e.n) return;
      const c = S.colors[key(e)]; if (c) { delete S.colors[key(e)]; S.colors[join(e.p, v).toLowerCase()] = c; save(); }
      t.focus = v; fop([{ kind: 'rename', src: full(e), name: v }]); } });
}
function mk(isFile, open = true) {
  const t = A(); if (t.mode) return island(L(79)); const e = t.e[t.cur];
  dlg({ title: isFile ? L(80) : L(81), ok: L(82), html: `<input class="in" id="nn" value="${esc(isFile ? (open ? L(83) : L(342)) : (e && !e.up && !e.d ? e.n.replace(/\.[^.]+$/, '') : L(84)))}"><div class="hint">${isFile ? (open ? L(85) : L(341)) : L(86)}</div>`,
    init(el) { const x = $('#nn', el), i = x.value.lastIndexOf('.'); setTimeout(() => x.setSelectionRange(0, isFile && i > 0 ? i : x.value.length)); },
    onOk(el) { const v = $('#nn', el).value.trim(); if (!v) return false; const path = resolvePath(v, t.path);
      (async () => { try { if (isFile) { await api.call('new_file', { path }); if (open) api.call('run_program', { exe: S.cfg.editor || 'notepad.exe', args: [path], cwd: t.path }).catch(fail); } else await api.call('mkdirs', { path }); } catch (er) { return fail(er); }
        t.focus = v.split(/[\\/]/).filter(Boolean)[0]; reload(0); reload(1); })(); } });
}
function del(permanent) {
  const t = A(), src = targets(t); if (!src.length) return; const inBin = t.mode === 'trash', one = src.length === 1, bin = S.cfg.recycle && !permanent && !inBin;
  const run = async () => { await fop(src.map(e => ({ kind: 'delete', src: full(e) })), { recycle: bin }); if (inBin) api.call('trash_forget', { rids: src.map(full) }).catch(() => {}); };
  if (!S.cfg.confirmDel && bin) return run();
  dlg({ title: L(87) + (one ? `«${esc(src[0].n)}»` : objs(src.length)) + '?', ok: L(53), html: `<div style="opacity:.75">${bin ? L(88) : L(89)}${one && src[0].d ? L(90) : ''}</div>`, onOk: run });
}
function selMask(add) {
  dlg({ title: add ? L(91) : L(92), ok: add ? L(93) : L(94), html: `<input class="in" id="mk" value="*.*"><div class="hint">${L(95)}</div>`,
    onOk(el) { const re = maskRe($('#mk', el).value), t = A(); t.e.forEach(e => { if (e.up || !re.test(e.n)) return; add ? t.sel.add(full(e)) : t.sel.delete(full(e)); }); scheduleDraw(); } });
}
function maskRe(m) { const parts = (m.trim() || '*').split(/[;|]+/).filter(Boolean).map(s => { s = s.trim(); if (s === '*.*') s = '*'; const w = /[*?]/.test(s), r = s.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.'); return w ? '^' + r + '$' : r; }); return new RegExp(parts.join('|'), 'i'); }
function toggleSel(i, move) { const t = A(), e = t.e[i]; if (e && !e.up) { const f = full(e); t.sel.has(f) ? t.sel.delete(f) : t.sel.add(f); } if (move) setCur(S.act, i + 1); else scheduleDraw(); }
/* The Recycle Bin opens as a list in the panel: restore, delete for good, empty. */
let TRASH = null;   // the last list read: shown at once on the next opening, then refreshed
async function trash(p = S.act) {
  const t = tabOf(p), t0 = performance.now();
  Object.assign(t, { virt: TRASH || [], mode: 'trash', cur: 0, top: 0, anim: true, busy: true }); const id = ++t.lid; t.sel.clear(); $$('.panel')[p]._tab = null; if (S.cfg.perDir) useLook(t); else if (t.sort.k === 'name') t.sort = { k: 'date', d: -1 };
  build(t); qsClose(); renderPanel(p); renderSide(); renderQV();
  let v; try { v = await api.call('trash_list'); } catch (er) { t.busy = false; return fail(er); }
  TRASH = v; if (t.lid !== id || t.mode !== 'trash') return; t.busy = false; t.virt = v; build(t); if (tabOf(p) === t) { renderPanel(p); renderQV(); }
  const sec = (performance.now() - t0) / 1000; if (sec > 2) island(`${L(32)}: ${sec.toFixed(1)} ${LANG === 'en' ? 's' : 'с'}`);
}
async function trashRestore() {
  const t = A(), src = targets(t).filter(e => e.rid); if (!src.length) return;
  try { for (const d of new Set(src.map(e => e.p))) await api.call('mkdirs', { path: d }); } catch (er) { return fail(er); }
  const done = await fop(src.map(e => ({ kind: 'move', src: e.rid, dst: e.p, name: e.n })));
  api.call('trash_forget', { rids: src.map(e => e.rid) }).catch(() => {}); if (done) island(L(315) + src.length); 
}
/* Empties the bin on all drives with progress, then looks again and says what still remains. */
async function trashEmpty() {
  const t = A(); let v = t.mode === 'trash' && !t.busy ? TRASH : null;   // the list on the screen is enough for the question
  if (!v) { try { v = await api.call('trash_list'); } catch (er) { return fail(er); } }
  if (!v.length) return island(T('Кошик уже порожній', 'The Recycle Bin is already empty'));
  const sum = l => l.reduce((n, e) => n + (e.s || 0), 0), size = sum(v);
  dlg({ title: T('Очистити кошик?', 'Empty the Recycle Bin?'), ok: T('Очистити', 'Empty'), html: `<div style="opacity:.75">${objs(v.length)} · ${fsize(size)}. ${T('Файли буде видалено назавжди, на всіх дисках.', 'The files are deleted for good, on all drives.')}</div>`, onOk() { (async () => {
    const id = ++opN, card = opCard(id, T('Очищаю кошик', 'Emptying the Recycle Bin'), v.length); let left = v, bad = 0;
    try { bad = await api.call('trash_empty', { id }); left = await api.call('trash_list'); } catch (er) { fail(er); } finally { card.close(); }
    TRASH = left; UNDO.splice(0, UNDO.length, ...UNDO.filter(u => u.kind !== 'delete'));
    await Promise.all([reload(0), reload(1)]); refreshDrives(); const freed = fsize(Math.max(0, size - sum(left)));
    island(!left.length ? T(`Кошик порожній, звільнено ${freed}`, `The Recycle Bin is empty, ${freed} freed`) : bad ? T(`Не вдалося видалити: ${left.length}`, `Could not be deleted: ${left.length}`) : T(`Зупинено. Звільнено ${freed}, залишилося: ${left.length}`, `Stopped. ${freed} freed, left: ${left.length}`));
  })(); } });
}
async function trashRestoreAll() { const t = A(); if (t.mode !== 'trash') return; t.e.forEach(e => !e.up && t.sel.add(full(e))); trashRestore(); }
/* The Windows clipboard, shared with File Explorer and every other program, and the other things File Explorer does with a file. */
const realItems = t => targets(t).filter(e => !e.rid);
function clip(verb) { const t = A(), src = realItems(t); if (!src.length || t.mode === 'trash') return; api.call('shell_verb', { paths: src.map(full), verb }).then(() => island(L(verb === 'cut' ? 339 : 338) + src.length)).catch(fail); }
async function clipPaste() {
  const t = A(), dst = t.path; if (t.mode) return island(L(314)); let files = [], cut = false; try { [files, cut] = await api.call('clipboard_files'); } catch (er) { return fail(er); }
  if (!files.length) return api.call('shell_verb', { paths: [dst], verb: 'paste' }).catch(fail);   // not plain files (a mail attachment, for example): Windows knows how
  t.focus = base(files[0]); const done = await fop(files.map(src => ({ kind: cut ? 'move' : 'copy', src, dst, name: '' }))); if (cut && done) api.call('clipboard_clear').catch(() => {});
}
function shellDo(verb) { const t = A(), src = realItems(t); if (!src.length) return; api.call('shell_verb', { paths: src.map(full), verb }).catch(fail); }
const ROTATABLE = /^(jpe?g|png|bmp|gif|tiff?)$/;
async function branch() {
  const t = A(), p = S.act; if (t.mode) return up(p); island(L(96));
  try { t.virt = await api.call('search', { root: t.path, mask: '*', text: '', hidden: S.cfg.hidden, filesOnly: true, gen: ++G }); } catch (er) { return fail(er); }
  t.mode = 'branch'; t.cur = 0; t.top = 0; t.anim = true; t.sel.clear(); build(t); renderPanel(p); island(L(97) + t.virt.length);
}
function search() {
  const t = A(), p = S.act; let res = [], timer, sid = 0;
  const draw = el => { $('#sr', el).innerHTML = `<table class="t"><tr><th>${L(16)}</th><th>${L(52)}</th><th>${L(18)}</th><th>${L(19)}</th></tr>${res.slice(0, 300).map((e, i) => `<tr class="${i === el._on ? 'on' : ''}" data-k="${i}"><td>${esc(e.n)}</td><td>${esc(e.p)}</td><td>${e.d ? L(8) : fsize(e.s)}</td><td>${fdate(e.m)}</td></tr>`).join('')}</table>`; $('#sc', el).textContent = `${L(98)} ${res.length}` + (res.length > 300 ? L(99) : ''); const o = $('tr.on', el); o && o.scrollIntoView({ block: 'nearest' }); };
  const run = async el => { const id = ++sid; $('#sc', el).textContent = L(100); api.call('cancel_below', { gen: G + 1 }).catch(() => {}); sizeQ = [];
    try { const r = await api.call('search', { root: t.path, mask: $('#sm', el).value, text: $('#st', el).value, hidden: S.cfg.hidden, filesOnly: false, gen: ++G }); if (id !== sid || !el.isConnected) return; res = r; el._on = 0; draw(el); } catch (er) { if (id === sid) $('#sc', el).textContent = String(er); } };
  dlg({ title: `${L(101)} <small>${esc(t.path)} ${L(102)}</small>`, cls: 'wide', ok: L(103), cancel: L(69),
    html: `<div class="fld" style="margin-bottom:10px"><label>${L(104)}</label><input class="in" id="sm" value="" placeholder="${L(105)}" autofocus><label>${L(106)}</label><input class="in" id="st" placeholder="${L(107)}"></div><div id="sr" style="height:300px;overflow:auto"></div><div style="display:flex;align-items:center;gap:10px;margin-top:10px"><span id="sc" style="opacity:.65">${L(108)}</span><span style="flex:1"></span><button class="pill" id="feed">${L(109)}<kbd>Alt+L</kbd></button></div>`,
    init(el) { el._on = 0; el.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => run(el), 300); });
      el._feed = () => { closeTop(); t.virt = res; t.mode = 'search'; t.cur = 0; t.top = 0; t.sel.clear(); build(t); renderPanel(p); }; $('#feed', el).onclick = el._feed;
      el.addEventListener('click', e => { const r = e.target.closest('tr[data-k]'); if (r) { el._on = +r.dataset.k; draw(el); } }); el.addEventListener('dblclick', e => { if (e.target.closest('tr[data-k]')) $('[data-ok]', el).click(); }); },
    key(e, el) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { el._on = Math.max(0, Math.min(res.length - 1, el._on + (e.key === 'ArrowDown' ? 1 : -1))); draw(el); return true; } if (e.altKey && e.code === 'KeyL') { el._feed(); return true; } },
    onOk(el) { const e = res[el._on]; if (!e) return false; go(p, e.p, e.n); } });
}
function mrename() {
  const t = A(), src = targets(t); if (!src.length) return island(L(110));
  const calc = el => { const v = id => $('#' + id, el).value, st = parseInt(v('m5')) || 1, dg = parseInt(v('m6')) || 1, d = new Date(), z = n => String(n).padStart(2, '0');
    const rep = (m, N, E, i) => m.replace(/\[N\]/g, N).replace(/\[E\]/g, E).replace(/\[C\]/g, String(st + i).padStart(dg, '0')).replace(/\[YMD\]/g, d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()));
    const out = src.map((e, i) => { const k = e.d ? -1 : e.n.lastIndexOf('.'), N = k > 0 ? e.n.slice(0, k) : e.n, E = k > 0 ? e.n.slice(k + 1) : ''; let a = rep(v('m1'), N, E, i); const b = rep(v('m2'), N, E, i); if (v('m3')) a = a.split(v('m3')).join(v('m4')); return a + (b ? '.' + b : ''); });
    const seen = new Set(), others = new Set(t.e.filter(e => !e.up && !src.includes(e)).map(e => key(e)));
    const bad = out.map((x, i) => { const k = join(src[i].p, x).toLowerCase(), r = !x || /[\\/:*?"<>|]/.test(x) || seen.has(k) || others.has(k); seen.add(k); return r; });
    $('#mp', el).innerHTML = `<table class="t"><tr><th>${L(111)}</th><th>${L(112)}</th></tr>${src.slice(0, 400).map((e, i) => `<tr><td>${esc(e.n)}</td><td class="${bad[i] ? 'bad' : out[i] !== e.n ? 'ok' : ''}">${esc(out[i])}${bad[i] ? L(113) : ''}</td></tr>`).join('')}</table>`; el._out = out; el._bad = bad.some(Boolean); };
  dlg({ title: `${L(114)} <small>${objs(src.length)}</small>`, cls: 'wide', ok: L(77),
    html: `<div class="fld" style="grid-template-columns:130px 1fr 130px 1fr;margin-bottom:12px"><label>${L(115)}</label><input class="in" id="m1" value="[N]"><label>${L(116)}</label><input class="in" id="m2" value="[E]"><label>${L(117)}</label><input class="in" id="m3"><label>${L(118)}</label><input class="in" id="m4"><label>${L(119)}</label><input class="in" id="m5" value="1"><label>${L(120)}</label><input class="in" id="m6" value="2"></div><div class="hint" style="margin:0 0 8px">${L(121)}</div><div id="mp" style="max-height:260px;overflow:auto"></div>`,
    init(el) { el.addEventListener('input', () => calc(el)); calc(el); },
    onOk(el) { if (el._bad) { island(L(122)); return false; } const pairs = src.map((e, i) => [full(e), join(e.p, el._out[i])]).filter(([a, b]) => a !== b);
      api.call('rename_many', { pairs }).then(errs => { if (!errs.length) moveLooks(pairs); island(errs.length ? `${L(123)} ${errs.length}. ${errs[0]}` : L(124) + pairs.length); t.sel.clear(); reload(0); reload(1); }).catch(fail); } });
}
function compare() {
  const a = A(), b = O(); if (a.mode || b.mode) return island(L(125)); a.sel.clear(); b.sel.clear();
  const f = (x, y) => { const m = new Map(y.e.filter(e => !e.up && !e.d).map(e => [e.n.toLowerCase(), e])); x.e.forEach(e => { if (e.up || e.d) return; const o = m.get(e.n.toLowerCase()); if (!o || e.m > o.m + 2000 || (e.s !== o.s && e.m >= o.m)) x.sel.add(full(e)); }); };
  f(a, b); f(b, a); scheduleDraw(); island(`${L(126)} ${a.sel.size}${L(127)} ${b.sel.size}`);
}
function sync() {
  const l = tabOf(0), r = tabOf(1); if (l.mode || r.mode) return island(L(128));
  const fl = new Map(l.e.filter(e => !e.up && !e.d).map(e => [e.n.toLowerCase(), e])), fr = new Map(r.e.filter(e => !e.up && !e.d).map(e => [e.n.toLowerCase(), e]));
  const rows = [...new Set([...fl.keys(), ...fr.keys()])].sort(collator.compare).map(k => { const a = fl.get(k), b = fr.get(k); return { a, b, dir: !b ? '→' : !a ? '←' : a.m > b.m + 2000 ? '→' : b.m > a.m + 2000 ? '←' : a.s !== b.s ? '≠' : '=' }; });
  const todo = rows.filter(x => x.dir === '→' || x.dir === '←');
  dlg({ title: L(129), cls: 'wide', ok: L(130), html: `<div style="opacity:.65;margin-bottom:10px">${esc(l.path)} ⇄ ${esc(r.path)} ${L(131)} ${todo.length}${L(132)}</div><div style="max-height:340px;overflow:auto"><table class="t"><tr><th>${L(133)}</th><th>${L(19)}</th><th></th><th>${L(19)}</th><th>${L(134)}</th></tr>${rows.filter(x => x.dir !== '=').slice(0, 500).map(x => `<tr><td>${x.a ? esc(x.a.n) : ''}</td><td>${x.a ? fdate(x.a.m) : ''}</td><td class="ok" style="font-weight:600;text-align:center">${x.dir}</td><td>${x.b ? fdate(x.b.m) : ''}</td><td>${x.b ? esc(x.b.n) : ''}</td></tr>`).join('') || L(135)}</table></div>`,
    onOk() { fop(todo.map(x => x.dir === '→' ? { kind: 'copy', src: full(x.a), dst: r.path, name: '' } : { kind: 'copy', src: full(x.b), dst: l.path, name: '' }), { replace: true }); } });
}

/* ═════════ archives: NanaZip or 7-Zip ═════════ */
const isArc = e => !e.d && kind(e) === 'arc';
async function zip(mode, toOther) {
  if (!ARCH) return island(L(136));
  const t = A(), src = targets(t); if (!src.length) return; const dir = toOther ? O().path : src[0].p, run = (args, cwd) => api.call('run_program', { exe: ARCH.gui, args, cwd }).catch(fail);
  if (mode === 'open') return api.call('run_program', { exe: ARCH.manager, args: [full(src[0])], cwd: src[0].p }).catch(fail);
  if (mode === 'here' || mode === 'folder' || mode === 'test') { const arcs = src.filter(isArc); if (!arcs.length) return island(L(137));
    for (const e of arcs) run(mode === 'test' ? ['t', full(e)] : ['x', full(e), '-o' + (mode === 'folder' ? join(dir, e.n.replace(/\.[^.]+$/, '')) : dir)], e.p); return; }
  const name = src.length === 1 ? src[0].n.replace(/\.[^.]+$/, '') : (isRoot(src[0].p) ? L(54) : base(src[0].p));
  let list; try { list = await api.call('write_list', { lines: src.map(full) }); } catch (er) { return fail(er); }
  if (mode === 'add') run(['a', '-ad', '-saa', join(dir, name), '@' + list], src[0].p); else run(['a', '-t' + mode, join(dir, name + '.' + mode), '@' + list], src[0].p);
}

/* ═════════ folder colors ═════════ */
function setColor(e, c) { if (c) S.colors[key(e)] = c; else delete S.colors[key(e)]; save(); scheduleDraw(); renderSide(); }
function colorMenu() { const t = A(), e = targets(t)[0]; if (!e || !e.d) return island(L(138)); const src = targets(t).filter(x => x.d);
  pick({ title: L(139), width: 280, items: [{ sw: true, cur: S.colors[key(e)], run: c => src.forEach(x => setColor(x, c)) }] }); }

/* ═════════ file menu ═════════ */
const props = paths => { const t = A(); paths = paths || (targets(t).length ? targets(t).map(full) : [t.path]); api.call('properties', { paths }).catch(fail); };
const inTab = path => { const pn = S.panels[S.act], n = newTab(norm(path)); n.fresh = true; pn.tabs.splice(pn.ti + 1, 0, n); pn.ti++; switchTab(S.act); };
const isProg = e => !e.d && /^(exe|bat|cmd|lnk|com|msc)$/.test(ext(e)), asAdmin = e => api.call('open_path', { path: full(e), verb: 'runas' }).catch(fail);
const PRINTABLE = /^(pdf|docx?|xlsx?|pptx?|rtf|txt|jpe?g|png|bmp|gif|tiff?|html?)$/;
/* The menu of a folder's empty area: what concerns the folder itself. */
function emptyMenu(at) {
  const t = A(), p = S.act, c = id => { const x = CMDS.find(y => y.id === id); return { label: x.title, hint: x.keys, run: x.run, icon: x.icon }; };
  if (t.mode === 'trash') return pick({ at, items: [{ icon: 'back', label: T('Відновити все', 'Restore all'), run: trashRestoreAll }, { icon: 'trash', label: L(312), run: trashEmpty }, { sep: 1 }, c('refresh'), c('binprops')] });
  if (t.mode) return pick({ at, items: [c('selall'), c('refresh')] });
  const w = win.getBoundingClientRect(), by = [['name', L(16)], ['ext', L(17)], ['size', L(18)], ['date', L(19)]];
  pick({ at, items: [c('mkdir'), c('newfile'), { sep: 1 }, c('clippaste'), c('undo'), { sep: 1 }, { icon: 'v_' + t.view, label: L(354), run: () => viewMenu(p) },
    { icon: 'swap', label: T('Сортування', 'Sort by'), run: () => pick({ at, title: T('Сортування', 'Sort by'), items: by.map(([k, l]) => ({ label: l, hint: t.sort.k === k ? (t.sort.d > 0 ? '↑' : '↓') : '', cur: t.sort.k === k, run: () => sortBy(k, p) })) }) },
    c('selall'), c('hidden'), c('refresh'), { sep: 1 }, c('term'), { icon: 'star', label: T('Додати папку в обране', 'Add this folder to favorites'), run: () => { if (!S.hot.includes(t.path)) S.hot.push(t.path); save(); renderSide(); } }, { icon: 'info', label: L(237), run: () => props([t.path]) },
    { icon: 'dots', label: L(150), run: () => api.call('folder_menu', { path: t.path, x: at[0] + w.left, y: at[1] + w.top }).catch(fail) }] });
}
/* The menu of a drive or a folder in the sidebar. */
function placeMenu(at, path, hot) {
  const d = DRIVES.find(x => x.letter + '\\' === path), w = win.getBoundingClientRect(), verb = v => () => api.call('shell_verb', { paths: [path], verb: v }).then(() => setTimeout(refreshDrives, 1500)).catch(fail), items = [
    { icon: 'folder', label: L(140), run: () => go(S.act, path) }, { icon: 'plus', label: T('Відкрити в новій вкладці', 'Open in a new tab'), run: () => inTab(path) }, { icon: 'cols', label: T('Відкрити в іншій панелі', 'Open in the other panel'), run: () => go(1 - S.act, path) }, { sep: 1 }];
  if (d) { if (d.kind === 2 || d.kind === 5) items.push({ icon: 'usb', label: T('Вийняти безпечно', 'Eject'), run: verb('eject') });
    if (d.kind === 4) items.push({ icon: 'x', label: T('Відʼєднати мережевий диск', 'Disconnect the network drive'), run: verb('disconnect') });
    if (d.kind === 3) items.push({ icon: 'trash', label: T('Очищення диска…', 'Disk Cleanup…'), run: () => api.call('run_program', { exe: 'cleanmgr.exe', args: ['/d', d.letter], cwd: '' }).catch(fail) });
    if (d.kind === 2) items.push({ icon: 'drive', label: T('Форматувати…', 'Format…'), run: verb('format') }); }
  items.push({ icon: 'drive', label: T('Аналіз місця', 'Analyse the space'), run: () => analysis(path) });
  if (hot != null) items.push({ icon: 'x', label: T('Прибрати з обраного', 'Remove from favorites'), run: () => { S.hot.splice(hot, 1); save(); renderSide(); } });
  items.push({ icon: 'link', label: L(241), run: () => navigator.clipboard.writeText(path).then(() => island(L(242)), fail) }, { icon: 'info', label: L(237), run: () => props([path]) }, { icon: 'dots', label: L(150), run: () => api.call('shell_menu', { paths: [path], x: at[0] + w.left, y: at[1] + w.top, extended: false }).catch(fail) });
  pick({ at, title: base(path), items });
}
function tabMenu(at, p, i) {
  const pn = S.panels[p], keep = f => { const on = pn.tabs[i]; pn.tabs = pn.tabs.filter((x, k) => f(k)); pn.ti = Math.max(0, pn.tabs.indexOf(on)); switchTab(p); };
  pick({ at, items: [{ icon: 'copy', label: T('Дублювати вкладку', 'Duplicate the tab'), run: () => { S.act = p; pn.ti = i; tabNew(); } }, { sep: 1 }, { icon: 'x', label: L(285), hint: 'Ctrl+W', run: () => tabClose(p, i) },
    ...(pn.tabs.length > 1 ? [{ icon: 'x', label: T('Закрити інші вкладки', 'Close the other tabs'), run: () => keep(k => k === i) }] : []), ...(i < pn.tabs.length - 1 ? [{ icon: 'x', label: T('Закрити вкладки праворуч', 'Close the tabs to the right'), run: () => keep(k => k <= i) }] : [])] });
}
function shellMenu(at) { const t = A(), src = targets(t); if (!src.length) return; const same = src.filter(e => e.p === src[0].p), r = at || [200, 200], w = win.getBoundingClientRect();
  api.call('shell_menu', { paths: same.map(full), x: r[0] + w.left, y: r[1] + w.top, extended: false }).catch(fail); }
function ctxMenu(at) {
  const t = A(), src = targets(t); if (!src.length) return; const e = src[0], c = id => { const x = CMDS.find(y => y.id === id); return { label: x.title, hint: x.keys, run: x.run, icon: x.icon }; };
  if (t.mode === 'trash') return pick({ at, items: [{ icon: 'back', label: L(310), run: trashRestore }, { icon: 'trash', label: L(311), hint: 'F8', run: () => del(true) }, ...(e.d ? [] : [{ sep: 1 }, c('view')]), { sep: 1 }, { icon: 'trash', label: L(312), run: trashEmpty }] });
  const items = [{ icon: e.d ? 'folder' : 'file', label: L(140), hint: 'Enter', run: () => openEntry(S.act) }, ...(e.d && src.length === 1 ? [{ icon: 'plus', label: T('Відкрити в новій вкладці', 'Open in a new tab'), run: () => inTab(full(e)) }, { icon: 'cols', label: T('Відкрити в іншій панелі', 'Open in the other panel'), run: () => go(1 - S.act, full(e)) }] : []), ...(isProg(e) && src.length === 1 ? [{ icon: 'power', label: T('Запустити від адміністратора', 'Run as administrator'), run: () => asAdmin(e) }] : []), { sep: 1 },
    { icon: 'move', label: L(332), hint: 'Ctrl+X', run: () => clip('cut') }, { icon: 'copy', label: L(333), hint: 'Ctrl+C', run: () => clip('copy') }, { icon: 'filep', label: L(334), hint: 'Ctrl+V', run: clipPaste },
    { icon: 'fwd', label: L(335), run: () => shellDo('link') }];
  if (src.every(x => !x.d && ROTATABLE.test(ext(x)))) items.push({ sep: 1 }, { icon: 'refresh', label: L(336), run: () => shellDo('rotate90') }, { icon: 'refresh', label: L(337), run: () => shellDo('rotate270') });
  items.push({ sep: 1 });
  if (src.every(x => !x.d && PRINTABLE.test(ext(x)))) items.push({ icon: 'file', label: T('Друкувати', 'Print'), run: () => cmd('print') });
  if (!e.d) items.push({ icon: 'dots', label: L(141), run: () => api.call('open_path', { path: full(e), verb: 'openas' }).catch(fail) }, c('view'), c('edit'));
  items.push({ sep: 1 }, c('copy'), c('move'), c('rename'), c('delete'), { sep: 1 });
  const az = ARCH ? ARCH.name : L(54);
  if (src.some(isArc)) items.push({ icon: 'arc', label: `${az}${L(142)}`, run: () => zip('here') }, { icon: 'arc', label: `${az}${L(143)}${e.n.replace(/\.[^.]+$/, '')}\\»`, run: () => zip('folder') }, { icon: 'arc', label: `${az}${L(144)}`, run: () => zip('open') }, { icon: 'arc', label: `${az}${L(145)}`, run: () => zip('test') });
  items.push({ icon: 'arc', label: `${az}${L(146)}`, run: () => zip('add') }, { icon: 'arc', label: `${az}${L(147)}`, run: () => zip('zip') }, { icon: 'arc', label: `${az}${L(148)}`, run: () => zip('7z') }, { sep: 1 });
  if (src.some(x => x.d)) items.push({ sw: true, cur: S.colors[key(e)], run: col => src.filter(x => x.d).forEach(x => setColor(x, col)) }, { sep: 1 });
  if (DESK && src.every(x => !x.d && /^(exe|lnk)$/.test(ext(x)))) items.push({ icon: 'pin', label: L(331), run: () => api.call('desk_pin', { paths: src.map(full) }).catch(fail) });
  if (e.d) items.push({ icon: 'star', label: L(149), run: () => { S.hot.push(full(e)); save(); renderSide(); } }, c('term'));
  items.push(c('copypath'), c('props'), { icon: 'dots', label: L(150), hint: 'Shift+F10', run: () => shellMenu(at) });
  pick({ at, items });
}

/* ═════════ other dialogs ═════════ */
/* Self-test of "default file manager": what the registry says and what really happens when Windows is asked to open a folder. */
async function fmTest() {
  const en = LANG === 'en', N = {
    reg_dir: ['Реєстр: відкривання папок', 'Registry: opening folders'], reg_drive: ['Реєстр: відкривання дисків', 'Registry: opening drives'], reg_wine: ['Реєстр: Win+E і нове вікно', 'Registry: Win+E and new window'],
    open_folder: ['Програма просить відкрити папку', 'A program asks to open a folder'], explorer_path: ['Запуск «explorer.exe папка»', 'Running "explorer.exe folder"'],
    reveal: ['«Показати в папці» (з виділенням файла)', '"Show in folder" (with the file selected)'], explorer_select: ['Запуск «explorer.exe /select,файл»', 'Running "explorer.exe /select,file"'],
    new_window: ['Нове вікно Провідника (те, що робить Win+E)', 'New File Explorer window (what Win+E does)'] };
  island(en ? 'Testing, about 10–25 s. File Explorer windows may open.' : 'Перевіряю, 10–25 с. Можуть відкритися вікна Провідника.');
  let r; try { r = await api.call('fm_test'); } catch (er) { return fail(er); }
  closeTop();
  dlg({ title: en ? 'Default file manager: test' : 'Стандартний файловий менеджер: перевірка', cls: 'wide', ok: '', cancel: L(154),
    html: `<table class="t" style="width:100%">${r.map(c => `<tr><td style="width:26px;color:var(--${c.ok ? 'good' : 'warn'})">${c.ok ? '✓' : '✕'}</td><td>${(N[c.id] || [c.id, c.id])[en ? 1 : 0]}</td><td style="opacity:.6;max-width:420px;user-select:text" title="${esc(c.detail)}">${esc(c.detail) || (c.ok ? (en ? 'arrived here' : 'надійшло сюди') : (en ? 'went to File Explorer' : 'пішло до Провідника'))}</td></tr>`).join('')}</table>` });
}
function settings() {
  const c = S.cfg, yn = (id, v, a = L(151), b = L(152)) => seg(id, [['1', a], ['0', b]], v ? 1 : 0);
  dlg({ title: L(153), cls: 'set', ok: '', cancel: L(154), focus: false, html: `<div style="margin-bottom:14px">${seg('tabsel', [['0', ic('eye') + L(43)], ['1', ic('folder') + L(40)], ['2', ic('keyb') + L(186)], ['3', ic('gear') + L(187)], ['4', ic('info') + (LANG === 'en' ? 'About' : 'Про програму')]], '0')}</div>
   <div class="pages"><div class="track">
   <div class="fld page"><label>${LANG === 'en' ? 'Language' : 'Мова'}</label>${seg('c-lang', [['uk', 'Українська'], ['en', 'English']], LANG)}<label>${L(155)}</label>${seg('c-theme', [['auto', L(188)], ['light', L(189)], ['dark', L(190)]], c.theme)}<label>${L(156)}</label>${yn('c-color', c.color, L(199), L(200))}<label>${T('Значок програми', 'App icon')}</label>${seg('c-logo2', [['color', T('Кольоровий', 'Colour')], ['mono', T('Чорно-білий', 'Black and white')]], c.logo2)}<label>${L(157)}</label>${seg('c-glass', [['acrylic', L(157)], ['blur', L(193)], ['mica', 'Mica'], ['none', L(194)]], c.glass)}<label>${L(158)}</label><input type="range" id="c-alpha" min="0" max="100" value="${c.alpha}"><label></label><span class="hint" style="margin:-6px 0 0">${L(159)}</span><label>${L(326)}</label>${seg('c-panes', [['two', T('Авто', 'Auto')], ['both', L(327)], ['one', L(328)]], c.panes)}<label>${L(160)}</label>${seg('c-dense', [['normal', L(195)], ['compact', L(196)]], c.dense)}<label>${L(322)}</label>${seg('c-icons', [['system', L(323)], ['line', L(324)]], c.icons)}<label>${L(343)}</label>${yn('c-fresh', c.fresh, L(344), L(345))}<label>${L(318)}</label>${seg('c-selmark', [['text', L(319)], ['fill', L(320)]], c.selmark)}<label>${L(161)}</label>${yn('c-side', c.side, L(197), L(198))}<label>${L(162)}</label>${yn('c-cmd', c.cmd, L(197), L(198))}<label>${L(163)}</label>${yn('c-fk', c.fk, L(197), L(198))}<label>${L(164)}</label>${yn('c-motion', c.motion, L(199), L(200))}</div>
   <div class="fld page"><label>${L(165)}</label>${yn('c-hidden', c.hidden, L(201), L(202))}<label>${L(166)}</label>${yn('c-system', c.system, L(201), L(202))}<label>${L(167)}</label>${seg('c-dirSize', [['off', L(203)], ['manual', L(204)], ['auto', L(205)]], c.dirSize)}<label>${L(168)}</label>${seg('c-units', [['1024', L(206)], ['1000', L(207)]], c.units)}<label>${L(169)}</label>${yn('c-dirsFirst', c.dirsFirst, L(208), L(209))}<label>${L(170)}</label>${seg('c-date', [['dmy', '27.12.2026'], ['iso', '2026-12-27']], c.date)}<label>${T('Вигляд і сортування', 'View and sorting')}</label>${yn('c-perDir', c.perDir, T('Кожна папка памʼятає свої', 'Each folder keeps its own'), T('Одні на вкладку', 'One per tab'))}<label>${T('Папки із фото', 'Photo folders')}</label>${yn('c-photo', c.photo, T('Великі значки', 'Large icons'), T('Як усі', 'Like the rest'))}</div>
   <div class="fld page"><label>${L(171)}</label>${seg('c-qs', [['letters', L(210)], ['cmd', L(211)]], c.qs)}<label>${T('Розкладка в Ctrl+Shift+P', 'Layout in Ctrl+Shift+P')}</label>${yn('c-palEn', c.palEn !== false, T('Спершу англійська', 'English first'), T('Не змінювати', 'As it was'))}<label>${L(172)}</label>${seg('c-rclick', [['menu', L(212)], ['select', L(213)]], c.rclick)}<label>${L(173)}</label>${yn('c-recycle', c.recycle, L(214), L(215))}<label>${L(174)}</label>${yn('c-confirmDel', c.confirmDel)}<label>${L(175)}</label><input class="in" id="c-editor" value="${esc(c.editor)}" placeholder="${L(176)}"></div>
   <div class="fld page"><label>${L(177)}</label>${yn('c-tray', c.tray, L(216), L(217))}<label>${L(178)}</label>${seg('c-auto', [['1', L(218)], ['0', L(152)]], 0)}<label>${L(179)}</label>${seg('c-deffm', [['1', L(151)], ['0', L(152)]], 0)}<label>${L(180)}</label>${seg('c-wine', [['1', L(151)], ['0', L(152)]], 0)}<label></label><span class="hint" style="margin:-4px 0 0">${L(181)}</span><label></label><span><button class="pill" id="fmtest">${LANG === 'en' ? 'Test…' : 'Перевірити…'}</button></span><label>${L(182)}</label><span id="s-arch">${ARCH ? esc(ARCH.name) + L(219) : L(136)}</span><label>${L(183)}</label><span id="ver">…</span><label>${L(184)}</label><span id="s-file">%LocalAppData%\\SpaceExplore\\state.json</span><label></label><span class="hint" style="margin:0">${L(185)}</span></div>
   <div class="fld page"><label></label><div style="display:flex;align-items:center;gap:12px;margin-bottom:4px"><span class="logo" style="color:var(--acc)">${LOGO.replace('width="24" height="24"', 'width="38" height="38"')}</span><b style="font-size:17px">Space.explore</b></div>
     <label>${L(183)}</label><span style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span id="ab-ver">…</span><button class="pill" id="ab-upd">${T('Перевірити оновлення', 'Check for updates')}</button><a href="#" id="ab-news">${T('Що нового', 'What is new')}</a></span><label>${T('Повідомляти про оновлення', 'Tell me about updates')}</label>${yn('c-upd', c.upd)}<label>${LANG === 'en' ? 'Edition' : 'Варіант'}</label><span id="ab-kind">…</span><label>${LANG === 'en' ? 'Location' : 'Розташування'}</label><span id="ab-path" style="opacity:.7;word-break:break-all;user-select:text">…</span>
     <label>${LANG === 'en' ? 'Developer' : 'Розробник'}</label><span id="s-dev">soobshoob</span><label>${T('Ліцензія', 'License')}</label><span>${T('Безкоштовна, продаж заборонено', 'Free of charge, not for sale')} · <a href="#" id="ab-lic">${T('Умови', 'Terms')}</a></span><label>${T('Команди', 'Commands')}</label><span>${plural(CMDS.filter(x => x.run).length, 'команда', 'команди', 'команд').replace(/ коман.*/, LANG === 'en' ? ' commands' : '$&')}, ${T('з клавішами', 'with keys')}: ${CMDS.filter(x => x.run && x.keys).length} · <a href="#" id="ab-cmds">${T('Переглянути всі', 'See them all')}</a></span><label>GitHub</label><span><button class="pill" id="ab-git">github.com/soobshoob/space.explore</button></span>
     <label></label><span class="hint" style="margin:0">${LANG === 'en' ? 'A two-panel file manager of the Space family.' : 'Двопанельний файловий менеджер родини Space.'}</span></div>
   </div></div>`,
    init(el) {
      const pages = $('.pages', el), track = $('.track', el), show = i => { [...track.children].forEach((pg, k) => { pg.inert = k !== i; }); pages.scrollLeft = 0; track.style.transform = `translateX(${-i * 100}%)`; pages.style.height = track.children[i].offsetHeight + 'px'; };
      // An icon before each name, chosen by the control that follows it.
      $$('.page>label', el).forEach(l => { const n = l.nextElementSibling, id = l.textContent && n && (n.id || ($('[id]', n) || {}).id); if (id) l.insertAdjacentHTML('afterbegin', ic(SET_ICONS[id] || 'dots')); });
      show(0);
      api.call('app_version').then(v => { const x = $('#ver', el); if (x) x.textContent = 'Space.explore ' + v; }).catch(() => { const x = $('#ver', el); if (x) x.textContent = L(220); });
      const setSeg = (id, on) => { const sg = $('#' + id, el); if (!sg) return; sg.dataset.v = on ? '1' : '0'; $$('button', sg).forEach(b => b.classList.toggle('on', b.dataset.v === sg.dataset.v)); segSync(el); };
      api.call('fm_status').then(([a, b]) => { setSeg('c-deffm', a); setSeg('c-wine', b); }).catch(() => {});
      api.call('get_autostart').then(on => { const sg = $('#c-auto', el); if (!sg) return; sg.dataset.v = on ? '1' : '0'; $$('button', sg).forEach(b => b.classList.toggle('on', b.dataset.v === sg.dataset.v)); segSync(el); }).catch(() => {});
      $('#fmtest', el).onclick = fmTest;
      $('#ab-upd', el).onclick = () => updCheck(true);
      $('#ab-news', el).onclick = ev => { ev.preventDefault(); news(NEWS); };
      $('#ab-cmds', el).onclick = ev => { ev.preventDefault(); help(); };
      $('#ab-lic', el).onclick = ev => { ev.preventDefault(); api.call('open_path', { path: 'https://github.com/soobshoob/space.explore/blob/main/' + T('LICENSE.uk.md', 'LICENSE.md'), verb: '' }).catch(fail); };
      $('#ab-git', el).onclick = () => api.call('open_path', { path: 'https://github.com/soobshoob/space.explore', verb: '' }).catch(fail);
      api.call('app_about').then(a => { $('#ab-ver', el).textContent = a.version; $('#ab-path', el).textContent = a.path;
        $('#ab-kind', el).textContent = a.installed ? (LANG === 'en' ? 'Installed' : 'Встановлена') : (LANG === 'en' ? 'Portable (runs from its folder, not installed)' : 'Портативна (працює зі своєї теки, не встановлена)'); }).catch(() => {});
      const upd = ev => {
        const id = ev.target.id; if (id === 'tabsel') return show(+ev.target.dataset.v);
        if (id === 'c-deffm' || id === 'c-wine') { api.call(id === 'c-deffm' ? 'set_default_fm' : 'set_win_e', { on: ev.target.dataset.v === '1' }).then(() => island(ev.target.dataset.v === '1' ? L(221) : L(222)), fail); return; }
        if (id === 'c-lang') { c.lang = ev.target.dataset.v; try { localStorage.setItem('se-lang', c.lang); } catch (e) { /* no storage */ } save(); api.call('set_lang', { en: c.lang === 'en' }).catch(() => {}); setTimeout(() => location.reload(), 600); return; }
        if (id === 'c-auto') { api.call('set_autostart', { on: ev.target.dataset.v === '1' }).catch(fail); return; }
        if (!id.startsWith('c-')) return; const k = id.slice(2), raw = ev.target.dataset.v !== undefined ? ev.target.dataset.v : ev.target.value, was = c[k];
        c[k] = typeof CFG0[k] === 'boolean' ? raw === '1' : typeof CFG0[k] === 'number' ? +raw : raw;
        applyCfg(); save(); if (k === 'alpha' || k === 'editor' || k === 'motion' || k === 'color' || k === 'logo2' || k === 'selmark' || k === 'upd' || was === c[k]) { if (k === 'upd') c.upd ? updCheck() : updShow(''); return; }
        if (k === 'dirSize') { cancelJobs(); autoSize(); }
        [0, 1].forEach(p => S.panels[p].tabs.forEach(build)); render(); if (k === 'side') setTimeout(scheduleDraw, 260);
      };
      el.addEventListener('change', upd); el.addEventListener('input', upd);
    } });
}
function driveMenu(p) { pick({ anchor: $('[data-drv]', $$('.panel')[p]), title: L(223), items: DRIVES.map(d => ({ label: `${d.letter}  ${d.label}`, icon: d.kind === 2 ? 'usb' : d.kind === 4 ? 'net' : 'drive', key: d.letter[0], hint: d.total ? fsize(d.free) + L(224) : '', run() { const last = tabOf(p).hist.slice().reverse().find(h => driveOf(h) === d.letter); go(p, last && driveOf(tabOf(p).path) !== d.letter ? last : d.letter + '\\'); } })) }); refreshDrives(); }
function hotlist() { const p = S.act, t = A(); pick({ anchor: $('[data-hot]', $$('.panel')[p]), title: L(225), items: [...S.hot.map((x, i) => ({ label: x, icon: 'folder', key: i < 9 ? String(i + 1) : '', hint: i < 9 ? String(i + 1) : '', run() { go(p, x); } })), { sep: 1 }, { label: L(36), icon: 'plus', key: 'A', run() { if (!S.hot.includes(t.path)) S.hot.push(t.path); save(); renderSide(); island(L(226)); } }] }); }
function histMenu() { const p = S.act, t = A(); pick({ anchor: $('[data-hist]', $$('.panel')[p]), title: L(227), items: t.hist.map((h, i) => ({ label: h, icon: i === t.hp ? 'chev' : 'hist', run() { t.hp = i; go(p, h, null, true); } })).reverse() }); }
function tabNew() { const pn = S.panels[S.act], t = A(), n = newTab(t.path); n.sort = { ...t.sort }; n.view = t.view; pn.tabs.splice(pn.ti + 1, 0, n); pn.ti++; load(S.act, n); save(); }
function tabClose(p = S.act, i) { const pn = S.panels[p]; if (pn.tabs.length < 2) return island(L(228)); i = i == null ? pn.ti : i; pn.tabs.splice(i, 1); pn.ti = Math.min(pn.ti > i ? pn.ti - 1 : pn.ti, pn.tabs.length - 1); switchTab(p); }
function switchTab(p) { const t = tabOf(p); t.anim = true; $$('.panel')[p]._tab = null; api.call('watch', { panel: p, path: t.path }).catch(() => {}); render(); load(p, t); save(); }
function tabStep(d) { const pn = S.panels[S.act]; pn.ti = (pn.ti + d + pn.tabs.length) % pn.tabs.length; switchTab(S.act); }
function sortBy(k, p = S.act) { const t = tabOf(p); t.sort = t.sort.k === k ? { k, d: -t.sort.d } : { k, d: k === 'name' || k === 'ext' ? 1 : -1 }; keepLook(t); build(t); renderPanel(p); save(); }
function cmdGo() { const i = $('#cmdi'), v = i.value; i.value = ''; runCmdLine(v); }
function runCmdLine(v) { const t = A(); v = v.trim(); if (!v) return; if (v[0] === ':') return runName(v); if (/^cd\s+(%|shell:)/i.test(v)) return openTyped(v.slice(2).trim(), t.path); const m = v.match(/^cd\s+(.+)$/i);
  if (m || /^[a-zA-Z]:\\?$/.test(v) || v === '..' || v.startsWith('\\\\')) go(S.act, resolvePath(m ? m[1] : v, t.path)); else api.call('run_cmd', { command: v, cwd: t.path }).catch(fail); }
function help() { const g = {}; CMDS.filter(c => c.run).forEach(c => (g[c.cat] = g[c.cat] || []).push(c)); dlg({ title: T('Клавіші та команди', 'Keys and commands'), cls: 'wide', ok: '', cancel: L(69), html: `<div class="hint" style="margin:0 0 10px">${T('Назву з двокрапкою можна ввести в командний рядок унизу, в адресу або передати програмі: SpaceExplore.exe :emptybin. Файл запускає SpaceExplore.exe --run "шлях"; код завершення видно в рядку стану', 'A name with a colon can be typed into the command line below, into the address, or passed to the program: SpaceExplore.exe :emptybin. SpaceExplore.exe --run "path" runs a file; its exit code shows in the status line')}</div><div class="keys">${Object.keys(g).map(k => `<h5>${k}</h5>` + g[k].map(c => `<div><span>${esc(c.title)}<code>:${c.id}</code></span><b>${esc(c.keys)}</b></div>`).join('')).join('')}</div>` }); }
function other(side) { const t = A(), e = t.e[t.cur]; if (side === S.act) return go(S.act, O().path); go(side, e && !e.up && e.d ? full(e) : t.path); }
function swap() { S.panels.reverse(); S.act = 1 - S.act; $$('.panel').forEach(e => e._tab = null); [0, 1].forEach(p => api.call('watch', { panel: p, path: tabOf(p).path }).catch(() => {})); render(); save(); }

const SET_ICONS = { 'c-icons': 'img', 'c-lang': 'net', 'c-theme': 'sun', 'c-color': 'paint', 'c-logo2': 'app', 'c-glass': 'layers', 'c-alpha': 'half', 'c-panes': 'cols', 'c-dense': 'rows', 'c-fresh': 'hist', 'c-selmark': 'check', 'c-side': 'side', 'c-cmd': 'term', 'c-fk': 'keyb', 'c-motion': 'motion',
  'c-hidden': 'eye', 'c-system': 'gear', 'c-dirSize': 'folder', 'c-units': 'ruler', 'c-dirsFirst': 'folderp', 'c-date': 'cal', 'c-perDir': 'sort', 'c-photo': 'img', 'c-qs': 'text', 'c-palEn': 'keyb', 'c-rclick': 'mouse', 'c-recycle': 'trash', 'c-confirmDel': 'info', 'c-editor': 'pen',
  'c-tray': 'tray', 'c-auto': 'power', 'c-deffm': 'folder', 'c-wine': 'win', 's-arch': 'arc', ver: 'info', 's-file': 'file', 'ab-ver': 'info', 'c-upd': 'bell', 'ab-kind': 'app', 'ab-path': 'folder', 's-dev': 'user', 'ab-lic': 'file', 'ab-cmds': 'keyb', 'ab-git': 'code' };
const CMD_ICONS = {"open": "play", "analysis": "drive", "update": "down", "news": "info", "undo": "back", "print": "file", "admin": "power", "restoreall": "back", "binprops": "info", "thispc": "usb", "network": "net", "mapdrive": "net", "eject": "usb", "trash": "trash", "emptybin": "trash", "view": "eye", "edit": "pen", "copy": "copy", "move": "move", "rename": "text", "mkdir": "folderp", "mkfile": "filep", "delete": "trash", "wipe": "trash", "props": "info", "openwith": "dots", "pack": "arc", "unpack": "arc", "mrename": "text", "color": "drop", "menu": "dots", "copypath": "link", "exit": "x", "quit": "power", "selall": "check", "selnone": "mask", "selmask": "mask", "unselmask": "mask", "selinv": "swap", "selone": "check", "selsize": "check", "calc": "info", "compare": "eq", "search": "search", "hot": "star", "hist": "hist", "back": "back", "fwd": "fwd", "parent": "up", "root": "drive", "swap": "swap", "same": "cols", "sync": "refresh", "drvL": "drive", "drvR": "drive", "cmdline": "term", "term": "term", "explorer": "folder", "refresh": "refresh", "palette": "search", "findhere": "search", "findall": "search", "reindex": "refresh", "newfile": "filep", "clipcut": "move", "clipcopy": "copy", "clippaste": "filep", "panes": "cols", "addr": "text", "trash": "trash", "emptybin": "trash", "help": "keyb", "settings": "wrench", "sidebar": "side", "full": "list", "brief": "grid", "sname": "sort", "sext": "sort", "sdate": "sort", "ssize": "sort", "qview": "eye", "branch": "list", "hidden": "eye", "tnew": "plus", "tclose": "x", "tnext": "fwd", "tprev": "back"};
/* ═════════ command registry: one list for keys, menus and command search ═════════ */
const NO_TRASH = new Set(['print', 'admin', 'clippaste', 'newfile', 'edit', 'copy', 'move', 'rename', 'mkdir', 'mkfile', 'props', 'openwith', 'pack', 'unpack', 'mrename', 'color', 'calc', 'selsize', 'compare', 'sync', 'term', 'search', 'findhere', 'branch', 'hot', 'copypath']);
const CMDS = [
  ['open', T('Відкрити або запустити', 'Open or run'), L(40), 'Enter', () => openEntry(S.act)],
  ['view', L(48), L(40), 'F3', viewer], ['edit', L(230), L(40), 'F4', edit], ['copy', L(231), L(40), 'F5', () => transfer(false)],
  ['move', L(232), L(40), 'F6', () => transfer(true)], ['rename', L(233), L(40), 'Shift+F6 · F2', rename],
  ['mkdir', L(234), L(40), 'F7 · Ctrl+Shift+N', () => mk(false)], ['newfile', L(340), L(40), 'Ctrl+N', () => mk(true, false)], ['mkfile', L(235), L(40), 'Shift+F4', () => mk(true)],
  ['delete', L(53), L(40), 'F8 · Delete', () => del(false)], ['wipe', L(236), L(40), 'Shift+Delete', () => del(true)],
  ['props', L(237), L(40), 'Alt+Enter', () => props()],
  ['undo', T('Скасувати останню дію з файлами', 'Undo the last file operation'), L(40), 'Ctrl+Alt+Z', undo],
  ['print', T('Друкувати', 'Print'), L(40), '', () => targets(A()).filter(e => !e.d).forEach(e => api.call('open_path', { path: full(e), verb: 'print' }).catch(fail))],
  ['admin', T('Запустити від адміністратора', 'Run as administrator'), L(40), 'Ctrl+Shift+Enter', () => { const e = targets(A())[0]; e && isProg(e) && asAdmin(e); }],
  ['openwith', L(141), L(40), '', () => { const e = targets(A())[0]; e && !e.d && api.call('open_path', { path: full(e), verb: 'openas' }).catch(fail); }],
  ['pack', L(238), L(40), 'Alt+F5', () => zip('add', true)], ['unpack', L(239), L(40), 'Alt+F9', () => zip('here', true)],
  ['mrename', L(114), L(40), 'Ctrl+M', mrename], ['color', L(139), L(40), 'Alt+C', colorMenu],
  ['menu', L(240), L(40), 'Shift+F10', () => { const r = $(`.panel[data-p="${S.act}"] .r.cur`); const w = win.getBoundingClientRect(), b = r ? r.getBoundingClientRect() : w; ctxMenu([b.left - w.left + 40, b.bottom - w.top]); }],
  ['copypath', L(241), L(40), 'Ctrl+Shift+C', () => { const s = targets(A()).map(full).join('\r\n') || A().path; navigator.clipboard.writeText(s).then(() => island(L(242)), fail); }],
  ['exit', L(243), L(40), 'Alt+F4', () => api.call('win_action', { action: 'close' })], ['quit', L(244), L(40), '', () => api.call('win_action', { action: 'quit' })],
  ['selall', L(245), L(41), 'Ctrl+A', () => { const t = A(); t.e.forEach(e => !e.up && t.sel.add(full(e))); scheduleDraw(); }], ['selnone', L(246), L(41), 'Ctrl+Num −', () => { A().sel.clear(); scheduleDraw(); }],
  ['selmask', L(91), L(41), 'Num +', () => selMask(true)], ['unselmask', L(92), L(41), 'Num −', () => selMask(false)],
  ['selinv', L(247), L(41), 'Num *', () => { const t = A(); t.e.forEach(e => { if (e.up) return; const f = full(e); t.sel.has(f) ? t.sel.delete(f) : t.sel.add(f); }); scheduleDraw(); }],
  ['selone', L(248), L(41), 'Insert', () => toggleSel(A().cur, true)], ['selsize', L(249), L(41), L(250), () => { const t = A(), e = t.e[t.cur]; if (e && !e.up && e.d) sizeOne(e); toggleSel(t.cur, false); }],
  ['calc', L(251), L(41), 'Ctrl+L', () => { targets(A()).filter(e => e.d).forEach(sizeOne); island(L(252)); }],
  ['compare', L(253), L(41), 'Shift+F2', compare],
  ['search', L(254), L(42), 'Alt+F7', search], ['hot', L(225), L(42), 'Ctrl+D', hotlist], ['hist', L(227), L(42), 'Alt+↓', histMenu],
  ['back', L(255), L(42), 'Ctrl+Z · Alt+←', () => histStep(-1)], ['fwd', L(256), L(42), 'Ctrl+Shift+Z · Alt+→', () => histStep(1)], ['parent', L(257), L(42), 'Backspace', () => up(S.act)],
  ['root', L(258), L(42), 'Ctrl+\\', () => { let p = A().path; while (parent(p) !== null) p = parent(p); go(S.act, p); }], ['swap', L(259), L(42), 'Ctrl+U', swap],
  ['same', L(260), L(42), 'Alt+Z', () => go(1 - S.act, A().path)], ['sync', L(261), L(42), 'Alt+S', sync],
  ['drvL', L(262), L(42), 'Alt+F1', () => driveMenu(0)], ['drvR', L(263), L(42), 'Alt+F2', () => driveMenu(1)],
  ['cmdline', L(162), L(42), 'Ctrl+↓', () => { S.cfg.cmd = true; applyCfg(); $('#cmdi').focus(); }],
  ['term', L(264), L(42), 'Ctrl+Shift+T', () => { const e = targets(A())[0], d = e && e.d ? full(e) : A().path; api.call('run_program', { exe: 'wt.exe', args: ['-d', d], cwd: d }).catch(() => api.call('run_cmd', { command: '', cwd: d }).catch(fail)); }],
  ['explorer', L(265), L(42), '', () => api.call('open_path', { path: A().mode === 'trash' ? 'shell:RecycleBinFolder' : A().path, verb: '' }).catch(fail)],
  ['refresh', L(266), L(42), 'Ctrl+R', () => { A().e.forEach(e => !e.up && e.d && SZ.delete(key(e))); reload(S.act); refreshDrives(); }],
  ['palette', L(267), L(42), 'Ctrl+Shift+P', () => palette()],
  ['findhere', L(268), L(42), 'Ctrl+Shift+O', () => palette('f ')], ['findall', L(269), L(42), 'Ctrl+Shift+F', () => palette('fa ')],
  ['trash', L(32), L(42), 'Ctrl+Shift+Delete', () => trash()], ['emptybin', L(312), L(42), '', trashEmpty], ['restoreall', T('Відновити все з кошика', 'Restore everything from the Recycle Bin'), L(42), '', trashRestoreAll],
  ['binprops', T('Властивості кошика', 'Recycle Bin properties'), L(42), '', () => api.call('open_path', { path: 'shell:RecycleBinFolder', verb: 'properties' }).catch(fail)],
  ['thispc', T('Цей ПК у Провіднику (телефони, камери)', 'This PC in File Explorer (phones, cameras)'), L(42), '', () => api.call('run_program', { exe: 'explorer.exe', args: ['shell:MyComputerFolder'], cwd: '' }).catch(fail)],
  ['network', T('Мережа у Провіднику', 'Network in File Explorer'), L(42), '', () => api.call('run_program', { exe: 'explorer.exe', args: ['shell:NetworkPlacesFolder'], cwd: '' }).catch(fail)],
  ['mapdrive', T('Підʼєднати мережевий диск…', 'Map a network drive…'), L(42), '', () => api.call('run_program', { exe: 'rundll32.exe', args: ['shell32.dll,SHHelpShortcuts_RunDLL', 'Connect'], cwd: '' }).catch(fail)],
  ['eject', T('Вийняти диск безпечно', 'Eject a drive'), L(42), '', () => { const d = DRIVES.filter(x => x.kind === 2 || x.kind === 5); if (!d.length) return island(T('Немає знімних дисків', 'No removable drives')); pick({ at: [240, 90], title: T('Вийняти диск', 'Eject a drive'), items: d.map(x => ({ icon: 'usb', label: `${x.letter} ${x.label}`, run: () => api.call('shell_verb', { paths: [x.letter + '\\'], verb: 'eject' }).then(() => setTimeout(refreshDrives, 1500)).catch(fail) })) }); }],
  ['addr', L(325), L(42), 'Alt+D', () => editPath(S.act)],
  ['clipcut', L(332), L(40), 'Ctrl+X', () => clip('cut')], ['clipcopy', L(333), L(40), 'Ctrl+C', () => clip('copy')], ['clippaste', L(334), L(40), 'Ctrl+V', clipPaste],
  ['analysis', T('Аналіз диска', 'Drive analysis'), L(42), 'Ctrl+Shift+A', () => AN.on ? anClose() : analysis()],
  ['update', T('Перевірити оновлення', 'Check for updates'), L(42), '', () => updCheck(true)],
  ['news', T('Що нового', 'What is new'), L(42), '', () => news(NEWS)],
  ['reindex', L(270), L(42), '', () => { api.call('index_rebuild').catch(fail); island(L(271)); }], ['help', L(272), L(42), 'F1', help], ['settings', L(153), L(42), 'Ctrl+,', settings],
  ['sidebar', L(161), L(43), 'Ctrl+Shift+B', () => { S.cfg.side = !S.cfg.side; applyCfg(); save(); setTimeout(scheduleDraw, 260); }],
  ...VIEW_IDS.map(v => [v, L(VIEWS[v].n), L(43), 'Ctrl+Shift+' + VIEWS[v].k + (v === 'brief' ? ' · Ctrl+F1' : v === 'full' ? ' · Ctrl+F2' : ''), () => setView(v)]),
  ['sname', L(275), L(43), 'Ctrl+F3', () => sortBy('name')], ['sext', L(276), L(43), 'Ctrl+F4', () => sortBy('ext')], ['sdate', L(277), L(43), 'Ctrl+F5', () => sortBy('date')], ['ssize', L(278), L(43), 'Ctrl+F6', () => sortBy('size')],
  ['panes', L(329), L(43), 'Alt+P', () => { S.cfg.panes = single ? 'both' : 'one'; layout(); if (S.cfg.panes === 'both') { S.cfg.panes = 'two'; layout(); if (single) S.cfg.panes = 'both'; } render(); save(); setTimeout(scheduleDraw, 60); }],
  ['qview', L(279), L(43), 'Ctrl+Q', () => { if (single) return island(L(280)); const o = S.panels[1 - S.act]; o.qv = !o.qv; render(); }], ['branch', L(281), L(43), 'Ctrl+B', branch],
  ['hidden', L(165), L(43), 'Ctrl+H', () => { S.cfg.hidden = !S.cfg.hidden; [0, 1].forEach(p => S.panels[p].tabs.forEach(build)); render(); save(); island(S.cfg.hidden ? L(282) : L(283)); }],
  ['tnew', L(284), L(44), 'Ctrl+T', tabNew], ['tclose', L(285), L(44), 'Ctrl+W', () => tabClose()], ['tnext', L(286), L(44), 'Ctrl+Tab', () => tabStep(1)], ['tprev', L(287), L(44), 'Ctrl+Shift+Tab', () => tabStep(-1)],
  ['tother', L(288), L(44), 'Ctrl+→ / Ctrl+←', null],
].map(([id, title, cat, keys, run]) => ({ id, title, cat, keys, run: run && (() => { if (AN.on && !AN_OK.has(id)) return island(T('Це робиться в панелях. Esc закриває аналіз', 'This is done in the panels. Esc closes the analysis')); if (AN.on && id === 'trash') anClose(); return A().mode === 'trash' && NO_TRASH.has(id) ? island(L(314)) : run(); }), icon: VIEWS[id] ? 'v_' + id : CMD_ICONS[id] || 'none' }));
const cmd = id => { const c = CMDS.find(x => x.id === id); c && c.run && c.run(); };
/* The Ctrl Shift P window: commands, go to path and find files by name.
   "f name" searches the current folder and below, "fa name" the whole computer (in-memory name index). */
/* Typing in the search line starts in English; the earlier keyboard layout comes back when the line closes or another program is in front. */
const palLayout = open => api.call('layout', { open }).catch(() => {});
function palette(initial) {
  const el = document.createElement('div'); el.className = 'palwrap';
  el.innerHTML = `<div class="palette"><label>${ic('search', 21)}<input placeholder="${L(289)}" aria-label="${L(290)}" autocomplete="off" spellcheck="false"></label><div class="plist"></div></div>`;
  win.appendChild(el); const inp = $('input', el), box = $('.plist', el), keys = k => k.replace(/\+/g, ' ').replace(/ · /g, ', '); let rows = [], on = 0, found = [], note = '', fid = 0, timer, poll;
  const mode = () => { const m = inp.value.match(/^\s*(fa|f|знайти всюди|знайти|find all|find)\s+(.*)$/i); return m ? { all: /^(fa|знайти всюди|find all)$/i.test(m[1]), q: m[2].trim() } : null; };
  const draw = () => {
    const raw = inp.value.trim(), q = raw.toLowerCase(), words = q.split(/\s+/).filter(Boolean), fm = mode(); rows = []; let h = '', last = '';
    const add = (g, icon, name, hint, run, alt) => { if (g !== last) { h += `<small>${esc(g)}</small>`; last = g; } const i = rows.push({ run, alt }) - 1; h += `<button class="prow${i === on ? ' sel' : ''}" data-k="${i}">${ic(icon === 'none' ? 'dots' : icon, 21)}<span>${esc(name)}</span><em>${esc(hint)}</em></button>`; };
    if (fm) {
      const where = fm.all ? L(291) : L(292) + A().path;
      if (!fm.q) h = `<small>${esc(where)}${L(293)}</small>`;
      else { for (const e of found) add(`${where} — ${note}`, e.d ? 'folder' : kind(e), e.n, e.p.length > 46 ? '…' + e.p.slice(-45) : e.p, () => go(S.act, e.p, e.n), () => api.call('open_path', { path: full(e), verb: '' }).catch(fail));
        if (!found.length) h = `<small>${esc(where)} — ${esc(note)}</small>`; else h += L(294); }
    } else {
      if (/^%[^%]+%|^shell:/i.test(raw)) add(L(295), 'folder', L(296) + raw, 'Enter', () => openTyped(raw, A().path));
      if (/^[a-zA-Z]:|^\\\\|^\.\./.test(raw)) { const r = resolvePath(raw, A().path); add(L(295), 'folder', L(296) + r, 'Enter', () => openArg(r)); }
      if (!q || L(297).includes(words[0])) { add(L(101), 'search', L(268), L(298), () => palette('f ')); add(L(101), 'search', L(269), L(299), () => palette('fa ')); }
      for (const m of MENUS) for (const c of CMDS) if (c.cat === m && c.run && !['palette', 'findhere', 'findall'].includes(c.id) && words.every(w => (c.title + ' ' + c.cat + ' ' + c.keys).toLowerCase().includes(w))) add(m, c.icon, c.title, keys(c.keys), c.run);
    }
    if (on >= rows.length) on = Math.max(0, rows.length - 1);
    box.innerHTML = h || L(300); $$('.prow', box).forEach((b, i) => b.classList.toggle('sel', i === on));
    const o = $('.prow.sel', box); o && o.scrollIntoView({ block: 'nearest' });
  };
  const find = async () => {
    const fm = mode(); clearTimeout(poll); if (!fm || !fm.q) { found = []; return draw(); } const id = ++fid, root = fm.all ? '' : A().path, t0 = performance.now();
    try {
      const r = await api.call('index_search', { query: fm.q, root, limit: 300 }); if (id !== fid || !el.isConnected) return;
      found = r.items; note = r.ready ? `${r.items.length >= 300 ? L(302) : L(303) + r.items.length} · ${Math.max(1, Math.round(performance.now() - t0))} ${L(301)}` + (r.building ? L(304) : '') : `${L(305)} ${r.count.toLocaleString(LANG === 'en' ? 'en' : 'uk')} ${L(306)}`;
      on = 0; draw(); if (!r.ready) poll = setTimeout(find, 700);
      // In the chosen folder we also walk the disk, so files created after the last index refresh are found too.
      if (!fm.all) { const words = fm.q.toLowerCase().split(/\s+/); const live = await api.call('search', { root, mask: /[*?]/.test(fm.q) ? fm.q : words[0], text: '', hidden: true, filesOnly: false, gen: ++G });
        if (id !== fid || !el.isConnected) return; const lv = live.filter(e => /[*?]/.test(fm.q) || words.every(w => e.n.toLowerCase().includes(w)));
        if (lv.length !== found.length || !r.ready) { const ql = fm.q.toLowerCase(), rk = e => (e.n.toLowerCase() === ql ? 0 : e.n.toLowerCase().startsWith(ql) ? 1 : 2) * 1000 + e.n.length; found = lv.sort((a, b) => rk(a) - rk(b)).slice(0, 300); note = `${lv.length > 300 ? L(308) + lv.length : L(303) + lv.length} ${L(307)}`; draw(); } }
    } catch (er) { if (id === fid) { found = []; note = String(er); draw(); } }
  };
  const run = (i, alt) => { const r = rows[i]; if (!r) return; closeTop(); (alt && r.alt ? r.alt : r.run)(); };
  inp.addEventListener('input', () => { on = 0; if (mode()) { clearTimeout(timer); timer = setTimeout(find, 70); } draw(); });
  box.addEventListener('mousemove', e => { const r = e.target.closest('.prow'); if (r && +r.dataset.k !== on) { on = +r.dataset.k; $$('.prow', box).forEach(x => x.classList.toggle('sel', x === r)); } });
  box.addEventListener('click', e => { const r = e.target.closest('.prow'); r && run(+r.dataset.k, e.ctrlKey); });
  el.addEventListener('mousedown', e => { if (e.target === el) closeTop(); });
  UI.push({ el, onclose() { palLayout(false); }, key(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { on = Math.max(0, Math.min(rows.length - 1, on + (e.key === 'ArrowDown' ? 1 : -1))); draw(); }
    else if (e.key === 'PageDown' || e.key === 'PageUp') { on = Math.max(0, Math.min(rows.length - 1, on + (e.key === 'PageDown' ? 8 : -8))); draw(); }
    else if (e.key === 'Enter') run(on, e.ctrlKey); else if (e.key === 'Escape') { clearTimeout(poll); closeTop(); }
    else if (e.altKey && e.code === 'KeyL' && mode() && found.length) { const t = A(), p = S.act, fm = mode(); closeTop(); t.virt = found.map(x => ({ ...x })); t.mode = 'search'; if (fm.all) t.path = found[0].p.slice(0, 3); t.cur = 0; t.top = 0; t.anim = true; t.sel.clear(); build(t); renderPanel(p); }
    else return true; e.preventDefault(); } });
  if (typeof initial === 'string') { inp.value = initial; }
  draw(); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); if (S.cfg.palEn !== false) palLayout(true);
}
function menu(name, btn) { pick({ anchor: btn, items: CMDS.filter(c => c.cat === name && c.run).map(c => ({ label: c.title, hint: c.keys, run: c.run, icon: c.icon })) }); }

/* ═════════ keyboard ═════════ */
function combo(e) { let k = e.code; const map = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Backslash: '\\', Comma: ',', NumpadAdd: 'Num+', NumpadSubtract: 'Num-', NumpadMultiply: 'Num*', NumpadEnter: 'Enter', Minus: '-', Equal: '=' };
  if (/^Key/.test(k)) k = k.slice(3); else if (/^Digit/.test(k)) k = k.slice(5); else if (map[k]) k = map[k]; return (e.ctrlKey ? 'Ctrl+' : '') + (e.altKey ? 'Alt+' : '') + (e.shiftKey ? 'Shift+' : '') + k; }
const KEYS = { F1: 'help', F2: 'rename', F3: 'view', F4: 'edit', F5: 'copy', F6: 'move', F7: 'mkdir', F8: 'delete', Delete: 'delete', 'Shift+Delete': 'wipe', 'Shift+F8': 'wipe', 'Shift+F6': 'rename', 'Shift+F4': 'mkfile', 'Shift+F2': 'compare', 'Alt+Enter': 'props', 'Ctrl+Alt+Z': 'undo', 'Ctrl+Shift+A': 'analysis', 'Ctrl+Shift+Enter': 'admin', 'Ctrl+Shift+Delete': 'trash', 'Alt+F5': 'pack', 'Alt+F9': 'unpack',
  'Ctrl+M': 'mrename', 'Alt+C': 'color', 'Shift+F10': 'menu', ContextMenu: 'menu', 'Ctrl+Shift+C': 'copypath', 'Ctrl+L': 'calc', 'Ctrl+A': 'selall', 'Ctrl+Num-': 'selnone', 'Ctrl+-': 'selnone', 'Num+': 'selmask', 'Num-': 'unselmask', 'Num*': 'selinv', Insert: 'selone', Space: 'selsize',
  'Alt+F7': 'search', 'Ctrl+D': 'hot', 'Alt+Down': 'hist', 'Alt+Left': 'back', 'Alt+Right': 'fwd', 'Ctrl+Z': 'back', 'Ctrl+Shift+Z': 'fwd', Backspace: 'parent', 'Ctrl+PageUp': 'parent', 'Ctrl+\\': 'root', 'Ctrl+U': 'swap', 'Alt+Z': 'same', 'Alt+S': 'sync', 'Alt+F1': 'drvL', 'Alt+F2': 'drvR',
  'Ctrl+Down': 'cmdline', 'Ctrl+Shift+T': 'term', 'Ctrl+R': 'refresh', 'Ctrl+Shift+P': 'palette', 'Ctrl+Shift+O': 'findhere', 'Ctrl+Shift+F': 'findall', 'Alt+D': 'addr', 'Ctrl+N': 'newfile', 'Ctrl+Shift+N': 'mkdir', 'Ctrl+C': 'clipcopy', 'Ctrl+X': 'clipcut', 'Ctrl+V': 'clippaste', 'Ctrl+,': 'settings', 'Ctrl+Shift+B': 'sidebar', 'Ctrl+F1': 'brief', 'Ctrl+F2': 'full', 'Ctrl+F3': 'sname', 'Ctrl+F4': 'sext', 'Ctrl+F5': 'sdate', 'Ctrl+F6': 'ssize',
  'Ctrl+Q': 'qview', 'Alt+P': 'panes', 'Ctrl+B': 'branch', 'Ctrl+H': 'hidden', 'Ctrl+T': 'tnew', 'Ctrl+W': 'tclose', 'Ctrl+Tab': 'tnext', 'Ctrl+Shift+Tab': 'tprev' };
VIEW_IDS.forEach(v => { KEYS['Ctrl+Shift+' + VIEWS[v].k] = v; });
document.addEventListener('keydown', e => {
  const top = UI[UI.length - 1]; if (top) { top.key(e); return; }
  if (e.target.classList && e.target.classList.contains('addr')) return;
  if (AN.on && anKey(e)) return;
  const c = combo(e), inp = $('#cmdi');
  if (document.activeElement === inp) {
    if (e.key === 'Enter') { cmdGo(); inp.blur(); e.preventDefault(); return; }
    if (e.key === 'Escape' || (e.key === 'ArrowUp' && !inp.value) || e.key === 'Tab') { inp.blur(); e.preventDefault(); return; }
    if (!(e.ctrlKey || e.altKey || /^F\d/.test(e.key)) || !KEYS[c] || /^Ctrl\+[ACVXZ]$/.test(c)) return;
  }
  const p = S.act, t = A(), n = t.e.length, box = $('.list', $$('.panel')[p]), g = box && geo(t, box), page = g ? Math.max(1, Math.floor(box.clientHeight / g.ch) - 1) * g.per : 10, per = g && g.col ? g.lines : 0, wide = g && !g.col && g.per > 1 ? g.per : 0;   // wide: a grid, where the arrows go in four directions
  const mv = i => { i = Math.max(0, Math.min(i, n - 1)); if (e.shiftKey) { const a = Math.min(t.cur, i), b = Math.max(t.cur, i); for (let k = a; k <= b; k++) { if (k === i && i !== t.cur) continue; if (!t.e[k].up) t.sel.add(full(t.e[k])); } } setCur(p, i); };
  const plain = !e.ctrlKey && !e.altKey; let done = true;
  switch (e.code) {
    case 'ArrowUp': if (!plain) { done = false; break; } mv(wide ? (t.cur >= wide ? t.cur - wide : t.cur) : t.cur - 1); break;
    case 'ArrowDown': if (!plain) { done = false; break; } mv(wide ? (Math.floor(t.cur / wide) < Math.floor((n - 1) / wide) ? t.cur + wide : t.cur) : t.cur + 1); break;
    case 'Home': mv(0); break; case 'End': mv(n - 1); break;
    case 'PageUp': if (!plain) { done = false; break; } mv(t.cur - (per ? per * 2 : page)); break;
    case 'PageDown': if (!plain) { done = false; break; } mv(t.cur + (per ? per * 2 : page)); break;
    case 'ArrowLeft': if (e.altKey) { done = false; break; } if (e.ctrlKey) { other(0); break; } if (per || wide) mv(t.cur - (per || 1)); else done = false; break;
    case 'ArrowRight': if (e.altKey) { done = false; break; } if (e.ctrlKey) { other(1); break; } if (per || wide) mv(t.cur + (per || 1)); else done = false; break;
    case 'Tab': if (!plain) { done = false; break; } activate(1 - p); break;
    case 'Enter': case 'NumpadEnter': if (e.altKey) { done = false; break; }
      if (e.ctrlKey) { const x = t.e[t.cur]; if (x && !x.up) { S.cfg.cmd = true; applyCfg(); inp.value += (/\s/.test(x.n) ? `"${x.n}"` : x.n) + ' '; inp.focus(); } break; }
      qsClose(); openEntry(p); break;
    case 'Escape': if (qs) qsClose(); else if (t.sel.size) { t.sel.clear(); scheduleDraw(); } break;
    default: done = false;
  }
  if (!done) {
    if (c === 'Ctrl+P') { S.cfg.cmd = true; applyCfg(); inp.value += t.path + (isRoot(t.path) ? '' : '\\'); inp.focus(); done = true; }
    else if (c === 'Space' && qs) { qsType(' '); done = true; }
    else if (c === 'Backspace' && qs) { const q = qs.slice(0, -1); qs = ''; if (q) { const i = t.e.findIndex(x => !x.up && x.n.toLowerCase().startsWith(q)); qs = q; if (i >= 0) setCur(p, i, true); } drawFoot(p); done = true; }
    else if (KEYS[c]) { cmd(KEYS[c]); done = true; }
    else if (plain && e.key.length === 1) {
      if (e.key === '+') cmd('selmask'); else if (e.key === '-' && !qs) cmd('unselmask'); else if (e.key === '*') cmd('selinv');
      else if (S.cfg.qs === 'letters') qsType(e.key); else { S.cfg.cmd = true; applyCfg(); inp.focus(); return; }
      done = true;
    } else if (e.ctrlKey && e.altKey && e.key.length === 1) { qsType(e.key); done = true; }
    else if (/^(F\d+|Ctrl\+[FGJNOPSU]|Ctrl\+Shift\+[IJ])$/.test(c)) done = true; // keep reload, print and find away from the embedded browser
  }
  if (done) e.preventDefault();
});

/* ═════════ mouse ═════════ */
/* Pressed through UI Automation, not with the mouse: Windows then sends a press with the count zero and no release,
   so whatever the press has begun (dragging, a selection rectangle) is called off at once. */
let outside = false;
document.addEventListener('mousedown', e => { outside = e.isTrusted && e.detail === 0; if (outside) window.dispatchEvent(new PointerEvent('pointercancel')); }, true);
document.addEventListener('mousedown', e => { const top = UI[UI.length - 1]; if (top && top.pop && !top.el.contains(e.target)) { closeTop(); if (e.target.closest('[data-menu],[data-drv],[data-hot],[data-hist],#pal')) { window._skip = true; setTimeout(() => window._skip = false, 0); } } }, true);
win.addEventListener('click', e => {
  if (window._skip || window._marq || UI.length) return; const q = s => e.target.closest(s); let x;
  if (x = q('[data-menu]')) return menu(x.dataset.menu, x);
  if (x = q('[data-cmd]')) return cmd(x.dataset.cmd);
  if (x = q('[data-win]')) return api.call('win_action', { action: x.dataset.win }).catch(fail);
  if (x = q('[data-hotrm]')) { S.hot.splice(+x.dataset.hotrm, 1); save(); return renderSide(); }
  if (x = q('[data-sechide]')) { S.side.hidden.push(x.dataset.sechide); save(); return renderSide(true); }
  if (x = q('[data-plrm]')) { S.side.places.push(x.dataset.plrm); save(); return renderSide(true); }
  if (x = q('[data-secmenu]')) return sectionsMenu(x);
  if (q('[data-hotadd]')) { if (!S.hot.includes(A().path)) S.hot.push(A().path); save(); return renderSide(); }
  if (x = q('[data-go]')) return go(S.act, x.dataset.go);
  if (x = q('[data-file]')) return openArg(x.dataset.file);
  if (q('[data-trash]')) return trash();
  if (q('[data-run]')) { runGone = true; drawFoot(0); drawFoot(1); return; }
  if (x = q('[data-shell]')) return api.call('open_path', { path: x.dataset.shell, verb: '' }).catch(fail);
  const pe = q('.panel'); if (!pe) return; const p = +pe.dataset.p, t = tabOf(p);
  if (x = q('[data-close]')) return tabClose(p, +x.dataset.close);
  if (x = q('[data-tab]')) { S.panels[p].ti = +x.dataset.tab; S.act = p; return switchTab(p); }
  if (S.act !== p) { S.act = p; render(); }
  if (q('[data-newtab]')) return tabNew(); if (q('[data-drv]')) return driveMenu(p); if (q('[data-view]')) return viewMenu(p); if (q('[data-hot]')) return hotlist(); if (q('[data-hist]')) return histMenu();
  if (q('.addr')) return;
  if (x = q('[data-cr]')) return go(p, x.dataset.cr);
  if (q('.crumbs')) return editPath(p);
  if (x = q('[data-sort]')) return sortBy(x.dataset.sort, p);
  if (!q('.r') && q('.list')) { if (e.detail >= 2) return up(p); if (t.sel.size) { t.sel.clear(); scheduleDraw(); } return; }
  // A screen reader or another program pressed the name: that opens it.
  if ((outside || e.detail === 0) && (x = q('.r')) && q('[role=link]')) { t.cur = +x.dataset.i; setCur(p, t.cur); return openEntry(p); }
  if (x = q('.r')) { const i = +x.dataset.i; if (e.ctrlKey) { const n = t.e[i]; if (!n.up) { const f = full(n); t.sel.has(f) ? t.sel.delete(f) : t.sel.add(f); } }
    else if (e.shiftKey) { const a = Math.min(t.cur, i), b = Math.max(t.cur, i); for (let k = a; k <= b; k++) if (!t.e[k].up) t.sel.add(full(t.e[k])); }
    // Double click: counted on the second press, because the first one redraws the row.
    else if (e.detail >= 2) { t.cur = i; return openEntry(p); }
    else t.sel.clear();   // a plain click drops the selection, as in File Explorer
    setCur(p, i); }
});
/* Selecting by dragging a rectangle over the list, as in File Explorer. Ctrl or Shift adds to what is selected. */
let marq = null;
function marqDraw() {
  const m = marq, t = tabOf(m.p), pe = $$('.panel')[m.p];
  if (!m.el.isConnected) { m.box = $('.list', pe); if (!m.box) return; m.box.firstElementChild.insertBefore(m.el, m.box.firstElementChild.lastElementChild); }
  const b = m.box, r = b.getBoundingClientRect();
  const x1 = Math.max(0, Math.min(m.mx - r.left, b.clientWidth)) + b.scrollLeft, y1 = Math.max(0, Math.min(m.my - r.top, b.clientHeight)) + b.scrollTop;
  const x = Math.min(m.x0, x1), y = Math.min(m.y0, y1), w = Math.abs(x1 - m.x0), h = Math.abs(y1 - m.y0);
  m.el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const hit = new Set(m.base), add = i => { const e = t.e[i]; if (e && !e.up) hit.add(full(e)); };
  const g = geo(t, b), c0 = Math.max(0, Math.floor(x / g.cw)), c1 = Math.floor((x + w) / g.cw), r0 = Math.max(0, Math.floor(y / g.ch)), r1 = Math.floor((y + h) / g.ch);
  for (let c = c0; c <= c1; c++) { if (x > c * g.cw + g.w) continue; if (!g.col && c >= g.per) break;
    for (let k = r0; k <= (g.col ? Math.min(g.lines - 1, r1) : Math.min(r1, Math.floor((t.e.length - 1) / g.per))); k++) { if (y > k * g.ch + g.h) continue; add(g.col ? c * g.lines + k : k * g.per + c); } }
  t.sel = hit; drawList(m.p); drawFoot(m.p);
}
function marqScroll() {
  const m = marq; if (!m || !m.on) return; const b = m.box, r = b.getBoundingClientRect(), far = (v, lo, hi) => v < lo + 18 ? -Math.min(30, (lo + 18 - v) / 2 + 4) : v > hi - 18 ? Math.min(30, (v - hi + 18) / 2 + 4) : 0;
  const dy = far(m.my, r.top, r.top + b.clientHeight), dx = far(m.mx, r.left, r.left + b.clientWidth);
  if (tabOf(m.p).view === 'brief') { if (dx) { b.scrollLeft += dx; marqDraw(); } } else if (dy) { b.scrollTop += dy; marqDraw(); }
  requestAnimationFrame(marqScroll);
}
win.addEventListener('pointerdown', e => {
  if (e.button !== 0 || UI.length) return; const box = e.target.closest('.list'); if (!box) return; const r = box.getBoundingClientRect();
  if (e.clientX - r.left >= box.clientWidth || e.clientY - r.top >= box.clientHeight) return; // the scrollbar
  // Pressed on a file's name or icon: the files are dragged out, as in File Explorer. Elsewhere a selection rectangle starts.
  const row = e.target.closest('.r'), grab = row && e.target.closest('.c-n span, .c-n svg, .c-n img'), pp = +box.closest('.panel').dataset.p;
  if (grab && !e.ctrlKey && !e.shiftKey) { const t = tabOf(pp), en = t.e[+row.dataset.i]; if (en && !en.up && !en.rid) { dragOut = { p: pp, i: +row.dataset.i, cx: e.clientX, cy: e.clientY }; return; } }
  marq = { p: +box.closest('.panel').dataset.p, box, id: e.pointerId, x0: e.clientX - r.left + box.scrollLeft, y0: e.clientY - r.top + box.scrollTop, cx: e.clientX, cy: e.clientY, mx: e.clientX, my: e.clientY, on: false, add: e.ctrlKey || e.shiftKey };
});
const dropHint = () => { $$('.drop').forEach(x => x.classList.remove('drop')); const b = document.getElementById('drophint'); b && b.remove(); };
let dragPaths = [], dragOut = null, dragOwn = false;   // dragOwn: what is being dragged started in this window
window.addEventListener('pointermove', e => {
  if (dragOut && Math.abs(e.clientX - dragOut.cx) + Math.abs(e.clientY - dragOut.cy) >= 6) {
    const d = dragOut, t = tabOf(d.p), en = t.e[d.i]; dragOut = null; if (!en) return;
    if (!t.sel.has(full(en))) { t.sel.clear(); t.cur = d.i; } if (S.act !== d.p) { S.act = d.p; render(); } else scheduleDraw();
    const paths = (t.sel.size ? t.e.filter(x => !x.up && t.sel.has(full(x))) : [en]).map(full);
    window._marq = true; setTimeout(() => { window._marq = false; }, 4000);   // the click that ends the drag is not a click on a row
    dragOwn = true; dragPaths = paths; api.call('drag_out', { paths }).catch(er => { window._marq = false; fail(er); }); return;
  }
  const m = marq; if (!m) return; m.mx = e.clientX; m.my = e.clientY;
  if (!m.on) {
    if (Math.abs(e.clientX - m.cx) + Math.abs(e.clientY - m.cy) < 6) return; m.on = true; qsClose();
    if (S.act !== m.p) { S.act = m.p; render(); m.box = $('.list', $$('.panel')[m.p]); }
    m.base = m.add ? new Set(tabOf(m.p).sel) : new Set(); m.el = document.createElement('i'); m.el.className = 'marq';
    m.box.firstElementChild.insertBefore(m.el, m.box.firstElementChild.lastElementChild);
    try { m.box.setPointerCapture(m.id); } catch (er) { /* the pointer is already gone */ }
    requestAnimationFrame(marqScroll);
  }
  marqDraw();
});
const marqEnd = () => { dragOut = null; const m = marq; if (!m) return; marq = null; if (!m.on) return; m.el.remove(); window._marq = true; setTimeout(() => { window._marq = false; }, 0); };
window.addEventListener('pointerup', marqEnd); window.addEventListener('pointercancel', marqEnd);
/* Tabs are dragged by their title: along the strip to reorder, onto the other panel to move there. */
let tabDrag = null;
win.addEventListener('pointerdown', e => {
  const tb = e.target.closest('.tab'); if (!tb || e.button !== 0 || e.target.closest('[data-close]') || UI.length) return;
  tabDrag = { p: +tb.closest('.panel').dataset.p, i: +tb.dataset.tab, cx: e.clientX, cy: e.clientY, on: false, label: tb.querySelector('span').textContent };
});
const tabSpot = (x, y) => {   // which panel and which place in its strip the pointer is over
  const at = document.elementFromPoint(x, y), pe = at && at.closest('.panel'); if (!pe) return null; const tabs = $$('.tab', pe); let i = tabs.length;
  for (let k = 0; k < tabs.length; k++) { const r = tabs[k].getBoundingClientRect(); if (x < r.left + r.width / 2) { i = k; break; } }
  const ref = tabs[Math.min(i, tabs.length - 1)].getBoundingClientRect(); return { p: +pe.dataset.p, i, x: i < tabs.length ? ref.left - 3 : ref.right + 1, y: ref.top, h: ref.height };
};
window.addEventListener('pointermove', e => {
  const d = tabDrag; if (!d) return;
  if (!d.on) { if (Math.abs(e.clientX - d.cx) + Math.abs(e.clientY - d.cy) < 8) return; d.on = true;
    d.ghost = document.createElement('div'); d.ghost.className = 'tabghost'; d.ghost.textContent = d.label; d.mark = document.createElement('i'); d.mark.className = 'tabmark'; document.body.append(d.ghost, d.mark); }
  d.ghost.style.transform = `translate(${e.clientX + 10}px, ${e.clientY + 8}px)`; const s = tabSpot(e.clientX, e.clientY); d.spot = s;
  d.mark.style.cssText = s ? `left:${s.x}px;top:${s.y}px;height:${s.h}px` : 'display:none';
});
const tabDrop = () => {
  const d = tabDrag; tabDrag = null; if (!d || !d.on) return; d.ghost.remove(); d.mark.remove(); window._marq = true; setTimeout(() => { window._marq = false; }, 0);
  const s = d.spot; if (!s) return; const from = S.panels[d.p], to = S.panels[s.p];
  if (s.p !== d.p && from.tabs.length < 2) return island(L(228));
  if (s.p === d.p && (s.i === d.i || s.i === d.i + 1)) return;
  const tab = from.tabs.splice(d.i, 1)[0]; let at = s.i; if (s.p === d.p && at > d.i) at--;
  to.tabs.splice(at, 0, tab); to.ti = at; if (s.p !== d.p) from.ti = Math.min(from.ti > d.i ? from.ti - 1 : from.ti, from.tabs.length - 1);
  S.act = s.p; [0, 1].forEach(p => { $$('.panel')[p]._tab = null; api.call('watch', { panel: p, path: tabOf(p).path }).catch(() => {}); });
  render(); load(0, tabOf(0)); load(1, tabOf(1)); save();
};
window.addEventListener('pointerup', tabDrop); window.addEventListener('pointercancel', tabDrop);
/* Ctrl and the wheel step through the views, as in File Explorer; in the list, which runs sideways, the wheel scrolls it. */
let wheelAt = 0;
win.addEventListener('wheel', e => {
  if (e.ctrlKey) e.preventDefault(); const box = e.target.closest('.list'); if (!box || UI.length || !e.deltaY) return; const p = +box.closest('.panel').dataset.p, t = tabOf(p);
  if (e.ctrlKey) { if (Date.now() - wheelAt < 90) return; wheelAt = Date.now(); const v = VIEW_IDS[VIEW_IDS.indexOf(t.view) + (e.deltaY > 0 ? 1 : -1)]; if (v) setView(v, p); }
  else if (t.view === 'brief' && !e.shiftKey && !e.deltaX) { e.preventDefault(); box.scrollLeft += e.deltaY; }
}, { passive: false });
win.addEventListener('auxclick', e => { const x = e.target.closest('[data-tab]'), y = e.button === 1 && !x && !UI.length && (e.target.closest('.r') || e.target.closest('[data-go]'));
  if (y) { const p = y.closest('.panel') ? +y.closest('.panel').dataset.p : S.act, en = y.dataset.go ? null : tabOf(p).e[+y.dataset.i], path = y.dataset.go || (en && en.d && !en.up && !en.rid ? full(en) : ''); if (path) { S.act = p; inTab(path); } return; }
  if (x && e.button === 1) tabClose(+x.closest('.panel').dataset.p, +x.dataset.tab); });
win.addEventListener('contextmenu', e => {
  if (e.target.closest('input,textarea')) return; e.preventDefault(); if (UI.length) return; const r = e.target.closest('.r'), w0 = win.getBoundingClientRect(), at0 = [e.clientX - w0.left, e.clientY - w0.top];
  if (!r || tabOf(+r.closest('.panel').dataset.p).e[+r.dataset.i]?.up) {
    let x; if (x = e.target.closest('.tab')) return tabMenu(at0, +x.closest('.panel').dataset.p, +x.dataset.tab);
    if (e.target.closest('[data-trash]')) return pick({ at: at0, items: [{ icon: 'trash', label: L(140), run: () => trash() }, { icon: 'trash', label: L(312), run: trashEmpty }, { sep: 1 }, { icon: 'info', label: L(237), run: () => cmd('binprops') }] });
    if (x = e.target.closest('[data-go]')) { const rm = x.querySelector('[data-hotrm]'); return placeMenu(at0, x.dataset.go, rm ? +rm.dataset.hotrm : null); }
    if ((x = e.target.closest('.list')) && x.closest('.panel')) { const p = +x.closest('.panel').dataset.p; if (S.act !== p) { S.act = p; render(); } A().sel.clear(); scheduleDraw(); return emptyMenu(at0); }
    return; }
  const p = +r.closest('.panel').dataset.p, i = +r.dataset.i, t = tabOf(p), w = win.getBoundingClientRect(); if (S.act !== p) { S.act = p; render(); }
  if (S.cfg.rclick === 'select') { t.cur = i; return toggleSel(i, false), setCur(p, i); }
  const en = t.e[i]; if (en && !en.up && !t.sel.has(full(en))) t.sel.clear(); setCur(p, i); if (en && !en.up) ctxMenu([e.clientX - w.left, e.clientY - w.top]);
});
$('#cmdi').addEventListener('focus', () => qsClose());
$('#cmdgo').addEventListener('click', () => { if ($('#cmdi').value.trim()) cmdGo(); else $('#cmdi').focus(); });
window.addEventListener('resize', () => scheduleDraw());
window.addEventListener('focus', () => { refreshDrives(); deskCheck(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyCfg);

/* ═════════ analysis of a drive ═════════ */
/* A map of the space on a drive with advice beside it. The colour says what can be done: green can be cleaned, blue can be moved to
   another drive, grey is better left alone. The numbers come from usage.rs; here they are only drawn. */
const AN = { on: false, root: '', node: 0, sum: null, adv: null, view: null, tab: 'tips', sel: null, off: new Set(), exact: false, busy: '', gen: 0, dropT: 0 };
const AN_NAMES = { bin: [T('Кошик', 'Recycle Bin'), T('уже видалені файли', 'files deleted already')], temp: [T('Тимчасові файли', 'Temporary files'), T('старші за добу', 'older than a day')], winupdate: [T('Кеш оновлень Windows', 'Windows Update cache'), T('Windows завантажить знову, якщо треба', 'Windows downloads it again if needed')],
  dev: [T('Кеш розробки', 'Developer caches'), 'npm, pip, cargo, NuGet, Gradle'], web: [T('Кеш браузерів', 'Browser caches'), T('паролі, історія й вкладки лишаються', 'passwords, history and tabs stay')], video: [T('Кеш відеокарти', 'Graphics card cache'), T('ігри й програми створять його знову', 'games and programs make it again')],
  crash: [T('Звіти про збої програм', 'Program crash reports'), 'CrashDumps, WER'], wintemp: [T('Тимчасові файли Windows', 'Windows temporary files'), T('старші за добу', 'older than a day')], windumps: [T('Звіти про збої Windows', 'Windows crash reports'), 'Minidump, WER'],
  downloads: [T('Завантаження', 'Downloads')], videos: [T('Відео', 'Videos')], documents: [T('Документи', 'Documents')], pictures: [T('Зображення', 'Pictures')], music: [T('Музика', 'Music')],
  winold: [T('Попередня Windows', 'Previous Windows'), T('Windows.old: прибирає «Очищення диска»', 'Windows.old: Disk Cleanup removes it')], sleep: [T('Файл глибокого сну', 'Hibernation file'), 'hiberfil.sys'] };
const anCall = (c, a = {}) => api.call('usage_' + c, { root: AN.root, ...a });
const anPct = (a, b) => b ? Math.round(a / b * 100) + ' %' : '';
const anDrive = () => /^[A-Z]:\\$/i.test(AN.root);
/* Opens the analysis: of the drive the active panel is on, or of the given place. */
async function analysis(where) {
  const root = where || driveOf(A().path) + '\\'; clearTimeout(AN.dropT);
  if (!AN.on) { AN.on = true; document.body.classList.add('an'); const el = document.createElement('div'); el.id = 'an'; $('#panes').after(el); qsClose(); anTop(); }
  AN.root = root; const ask = S.cfg.scanAdmin !== 'no' && !AN.asked && !AN.exact && anDrive();
  if (ask) { AN.asked = true; if (S.cfg.scanAdmin === 'yes') return anExact(); setTimeout(anAsk, 60); }   // the ordinary calculation goes on behind the question
  return anOpen(root);
}
function anClose() {
  if (!AN.on) return; AN.on = false; AN.gen++; document.body.classList.remove('an'); const el = $('#an'); el && el.remove(); anTip(); anTop(); layout(); scheduleDraw(); renderSide();
  AN.dropT = setTimeout(() => { api.call('usage_drop').catch(() => {}); AN.exact = false; }, 600000);   // a million names is a lot of memory to keep for nothing
}
const anTop = () => { const b = $('#top [data-cmd="analysis"]'); b && b.classList.toggle('on', AN.on); };
async function anOpen(root, fresh = false) {
  const gen = ++AN.gen; Object.assign(AN, { root, node: 0, sum: null, adv: null, view: null, sel: null, busy: T('Читаю диск', 'Reading the drive') }); anDraw(); const stop = anWatch(gen);
  try { const s = await anCall('open', { fresh }); if (gen !== AN.gen) return; AN.sum = s; AN.exact = s.exact; AN.busy = ''; await anGo(0); }
  catch (er) { if (gen === AN.gen) { AN.busy = ''; AN.err = String(er); anDraw(); } return; } finally { stop(); }
  anAdvice(gen);
}
async function anAdvice(gen = AN.gen) { try { const v = await anCall('advice'); if (gen !== AN.gen) return; AN.adv = v; anSide(); } catch (er) { if (gen === AN.gen) { AN.adv = { items: [], target: null }; anSide(); } } }
/* While the drive is read, how many files have been counted. */
function anWatch(gen) {
  const h = setInterval(async () => { const n = await api.call('usage_progress').catch(() => 0), el = $('#anbusy'); if (gen === AN.gen && el && n) el.textContent = `${AN.busy}: ${n.toLocaleString(LANG === 'en' ? 'en' : 'uk')}`; }, 150);
  return () => clearInterval(h);
}
function anAsk() {
  dlg({ title: T('Дати права адміністратора?', 'Give administrator rights?'), ok: T('Дати права', 'Give rights'), cancel: T('Без прав', 'Without'), html: `<div class="hint" style="margin:0 0 10px;opacity:.85">${T('З ними Space.explore прочитає таблицю файлів диска напряму: набагато швидше, видно все, а розміри точні. Windows покаже своє запитання.', 'With them Space.explore reads the file table of the drive directly: much faster, everything is visible and the sizes are exact. Windows will show its own question.')}</div>
    <div class="hint" style="margin:0 0 12px;opacity:.85">${T('Якщо відмовитися, розрахунок продовжиться, але з обмеженнями: закриті системні папки будуть одним блоком «Недоступно», розмір WinSxS приблизний, а перший розрахунок триває довше.', 'If you refuse, the calculation goes on, but with limits: closed system folders are one block, "Not accessible", the size of WinSxS is approximate, and the first calculation takes longer.')}</div><label class="anck"><input type="checkbox" id="an-keep"> ${T('Запамʼятати вибір', 'Remember the choice')}</label>`,
    onOk(el) { if ($('#an-keep', el).checked) { S.cfg.scanAdmin = 'yes'; save(); } setTimeout(anExact, 0); },
    init(el) { $('[data-x]', el).addEventListener('click', () => { if ($('#an-keep', el).checked) { S.cfg.scanAdmin = 'no'; save(); } island(T('Рахую без прав адміністратора: системні папки приблизно', 'Without administrator rights: system folders are approximate')); }); } });
}
async function anExact() {
  if (AN.reading) return; AN.reading = true; const gen = ++AN.gen, roots = [AN.root, ...DRIVES.filter(d => d.kind === 3 && d.letter + '\\' !== AN.root).map(d => d.letter + '\\')];
  AN.busy = T('Читаю таблицю файлів', 'Reading the file table'); anDraw(); const stop = anWatch(gen);
  try { const done = await api.call('usage_exact', { roots }); AN.reading = false; stop(); if (gen !== AN.gen) return; AN.busy = ''; if (!done.includes(AN.root)) island(T('Цей диск без таблиці файлів NTFS, розрахунок звичайний', 'This drive has no NTFS file table, the ordinary calculation is used')); await anOpen(AN.root); }
  catch (er) { AN.reading = false; stop(); if (gen !== AN.gen) return; AN.busy = ''; if (AN.view) { anDraw(); if (!AN.adv) anAdvice(); } else anOpen(AN.root); island(String(er) === 'refused' ? T('Прав не надано. Розрахунок лишається приблизним для системних папок', 'No rights given. System folders stay approximate') : String(er)); }
}
async function anGo(node) {
  const gen = AN.gen; let v; try { v = await anCall('view', { node, max: 340 }); } catch (er) { return fail(er); } if (gen !== AN.gen) return;
  Object.assign(AN, { node, view: v, sel: null }); anDraw(); if (AN.tab !== 'tips') anSide();
}
const anUp = () => { const c = AN.view && AN.view.crumbs; if (c && c.length > 1) anGo(c[c.length - 2].id); };

/* ── drawing ── */
function anDraw() {
  const el = $('#an'); if (!el) return; anTip(); const s = AN.sum, used = s ? s.total - s.free : 0;
  const pills = DRIVES.filter(d => d.total && (d.kind === 2 || d.kind === 3)).map(d => `<button class="pill${d.letter + '\\' === AN.root ? ' on' : ''}" data-anroot="${d.letter}\\">${d.letter} ${T('вільно', 'free')} ${fsize(d.free)}</button>`).join('') + `<button class="pill${anDrive() ? '' : ' on'}" data-anfolder title="${T('Проаналізувати папку активної панелі', 'Analyse the folder of the active panel')}">${anDrive() ? T('Папка з панелі', 'Folder of the panel') : esc(base(AN.root))}</button>`;
  let bar = '';
  if (s && s.total) {
    const rest = Math.max(0, used - s.clean - s.moves - s.system - s.hidden), seg = [['c', T('Можна очистити', 'Can be cleaned'), s.clean], ['m', T('Можна перенести', 'Can be moved'), s.moves], ['o', T('Програми й файли', 'Programs and files'), rest], ['s', T('Система', 'System'), s.system], ['h', T('Недоступно', 'Not accessible'), s.hidden > 5e8 ? s.hidden : 0], ['f', T('Вільно', 'Free'), s.free]].filter(x => x[2] > 0);
    bar = `<div class="cap">${seg.map(([k, , v]) => `<i class="k-${k}" style="flex:${v / s.total}"></i>`).join('')}</div><div class="lg">${seg.map(([k, n, v]) => `<span><i class="k-${k}"></i>${n} <b>${fsize(v)}</b></span>`).join('')}</div>`;
  }
  const c = AN.view ? AN.view.crumbs : [];
  el.innerHTML = `<section class="pn"><div class="anh">${pills}<span class="sp"></span>${AN.busy ? `<small id="anbusy">${AN.busy}</small><i class="spin"></i>` : s ? `<small>${s.files.toLocaleString(LANG === 'en' ? 'en' : 'uk')} ${T('файлів', 'files')}${s.exact ? '' : ', ' + T('приблизно', 'approximate')}</small>${s.exact || !anDrive() ? '' : `<button class="pill" data-anexact title="${T('Прочитати таблицю файлів з правами адміністратора', 'Read the file table with administrator rights')}">${T('Точніше', 'Exact')}</button>`}<button class="flat" data-anfresh title="${T('Порахувати знову', 'Calculate again')}">${ic('refresh')}</button>` : ''}<button class="flat" data-anclose title="Esc">${ic('x')}</button></div>${bar}
    <div class="ancr">${c.map((x, i) => i < c.length - 1 ? `<button class="flat" data-annode="${x.id}">${esc(x.n)}</button><i>›</i>` : `<b>${esc(x.n)}</b>`).join('')}${AN.view ? `<small>${fsize(AN.view.map.s)}${s && s.total && c.length === 1 ? ` ${T('із', 'of')} ${fsize(s.total)}` : ''}</small>` : ''}</div><div id="tm">${AN.err ? `<p>${esc(AN.err)}</p>` : ''}</div></section><section class="pn" id="anside"></section>`;
  AN.err = ''; anSide(); anMap();
}
/* Squarified treemap: rows of tiles as close to squares as they come. */
function squares(items, x, y, w, h, out) {
  let i = 0, left = items.reduce((n, t) => n + t.s, 0); if (!left || w <= 0 || h <= 0) return out;
  while (i < items.length) {
    const side = Math.min(w, h), k = w * h / left; let row = 0, best = Infinity, j = i, big = 0, small = Infinity; if (!(k > 0) || side <= 0) break;
    for (; j < items.length; j++) { const a = items[j].s * k, r = row + a, b = Math.max(big, a), m = Math.min(small, a), worst = Math.max(side * side * b / (r * r), r * r / (side * side * m)); if (worst > best) break; best = worst; row = r; big = b; small = m; }
    const deep = row / side; let p = 0; for (; i < j; i++) { const len = items[i].s * k / deep; out.push(w >= h ? [items[i], x, y + p, deep, len] : [items[i], x + p, y, len, deep]); p += len; left -= items[i].s; }
    if (w >= h) { x += deep; w -= deep; } else { y += deep; h -= deep; }
  }
  return out;
}
const anName = t => t.id < 0 ? T('інше', 'other') : t.n;
function anMap() {
  const tm = $('#tm'); if (!tm || !AN.view) return; const html = [], W = tm.clientWidth, H = tm.clientHeight, map = AN.view.map, hid = AN.sum && AN.sum.hidden > 5e8 && AN.node === 0 ? [{ id: -2, n: T('Недоступно', 'Not accessible'), s: AN.sum.hidden, f: 0, d: false, k: 'h' }] : [];
  AN.tiles = new Map();
  const put = (t, x, y, w, h) => {
    // A folder with practically one thing inside is drawn together with it.
    let name = anName(t); while (t.c && t.c.length && t.c[0].d && t.c[0].s > t.s * .97) { t = t.c[0]; name += ' › ' + anName(t); }
    x += 1; y += 1; w -= 2; h -= 2; if (w < 3 || h < 3) return; AN.tiles.set(t.id, t); const at = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`, id = `data-t="${t.id}"`;
    if (t.c && t.c.length && w > 74 && h > 52) { html.push(`<div class="g" ${id} style="${at}"><span>${esc(name)} · ${fsize(t.s)}</span></div>`); squares(t.c, x + 3, y + 21, w - 6, h - 24, []).forEach(a => put(...a)); return; }
    html.push(`<div class="k-${t.k || 'o'}" ${id} style="${at}">${w > 46 && h > 20 ? `<span>${esc(name)}</span>${h > 38 ? `<small>${fsize(t.s)}</small>` : ''}` : ''}</div>`);
  };
  const top = map.c && map.c.length ? [...map.c, ...hid].sort((a, b) => b.s - a.s) : [map];
  squares(top, 0, 0, W, H, []).forEach(a => put(...a)); tm.innerHTML = html.join(''); if (AN.sel != null) anPick(AN.sel);
}
function anPick(id) { AN.sel = id; $$('#tm .hv,#anside .ls.hv').forEach(x => x.classList.remove('hv')); if (id == null || id < 0) return; const e = $(`#tm [data-t="${id}"]`); e && e.classList.add('hv'); const r = $(`#anside [data-row="${id}"]`); r && r.classList.add('hv'); }
function anTip(t, x, y) {
  let el = $('#antip'); if (!t) return el && el.remove(); if (!el) { el = document.createElement('div'); el.id = 'antip'; el.className = 'glass'; win.append(el); }
  const why = { c: T('можна очистити', 'can be cleaned'), m: T('можна перенести', 'can be moved'), s: T('системне, краще не чіпати', 'system, better left alone'), h: T('видно лише з правами адміністратора', 'visible only with administrator rights') }[t.k];
  el.innerHTML = `<b>${esc(anName(t))}</b><span>${fsize(t.s)}${AN.view ? ', ' + anPct(t.s, AN.view.map.s) : ''}${t.f > 1 ? ' · ' + t.f.toLocaleString(LANG === 'en' ? 'en' : 'uk') + ' ' + T('файлів', 'files') : ''}</span>${why ? `<span>${why}</span>` : ''}${t.d ? `<span class="q">${T('двічі клацнути: зайти', 'double-click: go inside')}</span>` : ''}`;
  const w = win.getBoundingClientRect(); el.style.left = Math.min(x - w.left + 16, w.width - el.offsetWidth - 10) + 'px'; el.style.top = Math.min(y - w.top + 18, w.height - el.offsetHeight - 10) + 'px';
}
/* ── the right side: advice, contents, kinds of files ── */
function anSide() {
  const el = $('#anside'); if (!el) return; const tabs = [['tips', T('Поради', 'Advice')], ['big', T('Найбільші', 'Largest')], ['types', T('Типи файлів', 'File types')]];
  el.innerHTML = `<div class="anh">${seg('antab', tabs, AN.tab)}</div><div class="anb"></div>`; segSync(el); const box = $('.anb', el);
  if (AN.tab === 'tips') return anTips(box); if (!AN.view) return; const gen = AN.gen, node = AN.node, all = AN.view.map.s, ok = () => gen === AN.gen && node === AN.node && box.isConnected;
  if (AN.tab === 'big') anCall('lists', { node }).then(v => { if (!ok()) return; const top = v.kids.length ? v.kids[0].s : 1, what = { c: T('можна очистити', 'can be cleaned'), m: T('можна перенести', 'can be moved'), s: T('системне', 'system') };
    box.innerHTML = `<h6>${esc(AN.view.path)}</h6>` + v.kids.map(k => `<div class="ls" data-row="${k.id}" data-dir="${+k.d}"><span>${esc(k.n)}</span><em>${fsize(k.s)}</em><u><i class="k-${k.k || 'o'}" style="width:${(k.s / top * 100).toFixed(1)}%"></i></u><small>${what[k.k] || (k.d ? objs(k.f) : '')}</small><small>${anPct(k.s, all)}</small></div>`).join('') + (v.more ? `<h6>${T('і ще', 'and')} ${objs(v.more)}</h6>` : '')
      + (v.files.length ? `<h6 style="margin-top:16px">${T('Найбільші файли всередині', 'The largest files inside')}</h6>` + v.files.map(f => `<div class="lf" data-file="${esc(f.path)}" title="${esc(f.path)}"><span>${esc(base(f.path))}<small>${esc(parent(f.path) || '')}</small></span><em>${fsize(f.s)}</em></div>`).join('') : ''); }).catch(() => {});
  else anCall('types', { node }).then(v => { if (!ok()) return; const top = v.length ? v[0].s : 1; box.innerHTML = `<h6>${esc(AN.view.path)}</h6>` + v.map(k => `<div class="ls"><span>${k.ext ? '.' + esc(k.ext) : T('без розширення', 'no extension')}</span><em>${fsize(k.s)}</em><u><i class="k-o" style="width:${(k.s / top * 100).toFixed(1)}%"></i></u><small>${objs(k.f)}</small><small>${anPct(k.s, all)}</small></div>`).join(''); }).catch(() => {});
}
const anPicked = () => (AN.adv ? AN.adv.items : []).filter(a => a.group === 'c' && !AN.off.has(a.id));
function anTips(box) {
  const v = AN.adv; if (!v) { box.innerHTML = AN.busy ? '' : `<h6>${T('Шукаю, що можна звільнити…', 'Looking for what can be freed…')}</h6>`; return; }
  const by = g => v.items.filter(a => a.group === g), sum = l => l.reduce((n, a) => n + a.s, 0), c = by('c'), m = by('m'), h = by('h'), to = v.target ? v.target[0].slice(0, 2) : '', name = a => AN_NAMES[a.id] ? AN_NAMES[a.id][0] : base(a.path), chosen = anPicked();
  const sec = (k, t, n) => `<div class="sec"><i class="k-${k}"></i>${t}<span class="sp"></span>${n ? `<em>${fsize(n)}</em>` : ''}</div>`;
  if (!v.items.length) { box.innerHTML = `<h6>${T('Радити нічого: великого зайвого тут немає.', 'No advice: there is nothing large to spare here.')}</h6>`; return; }
  box.innerHTML = `<div class="big">${fsize(sum(c) + (to ? sum(m) : 0))}</div><div class="sub">${T('можна звільнити на', 'can be freed on')} ${esc(AN.root.replace(/\\$/, ''))}</div>`
    + (c.length ? sec('c', T('Очистити', 'Clean'), sum(c)) + c.map(a => `<label class="rw"><input type="checkbox" data-ck="${a.id}"${AN.off.has(a.id) ? '' : ' checked'}><span class="t">${name(a)}<small>${esc(AN_NAMES[a.id][1])}${a.admin ? ', ' + T('потрібні права', 'needs rights') : ''}</small></span><em>${fsize(a.s)}</em></label>`).join('') + `<button class="pill on wide" data-anclean${chosen.length ? '' : ' disabled'}>${T('Очистити', 'Clean')} ${chosen.length ? fsize(sum(chosen)) : ''}</button>` : '')
    + (m.length && to ? sec('m', T('Перенести на', 'Move to') + ' ' + to, sum(m)) + m.map(a => `<div class="rw" title="${esc(a.path)}"><span class="t" data-anfind="${esc(a.path)}">${esc(name(a))}<small>${a.id === 'folder' ? esc(a.path) : T('Windows запамʼятає нове місце', 'Windows remembers the new place')}</small></span><em>${fsize(a.s)}</em><button class="pill" data-anmove="${v.items.indexOf(a)}">${T('Перенести', 'Move')}</button></div>`).join('') : '')
    + (h.length ? sec('o', T('Лише вручну', 'By hand only'), 0) + h.map(a => `<div class="rw" title="${esc(a.path)}"><span class="t" data-anfind="${esc(a.path)}">${esc(name(a))}<small>${a.id === 'program' ? T('програма: перевстановити на', 'a program: install it again on') + ' ' + (to || T('інший диск', 'another drive')) : AN_NAMES[a.id][1]}</small></span><em>${fsize(a.s)}</em><button class="pill" data-anhand="${a.id}">${a.id === 'sleep' ? T('Докладніше', 'More') : T('Відкрити', 'Open')}</button></div>`).join('') : '');
}

/* ── actions ── */
/* After something was freed: the numbers and the map again, without reading the drive. */
async function anAfter() { await refreshDrives(); if (!AN.on) return; const gen = AN.gen; try { AN.sum = await anCall('open', { fresh: false }); } catch (er) { return; } if (gen !== AN.gen) return; await anGo(AN.node); anAdvice(); [0, 1].forEach(p => reload(p)); }
function anClean() {
  const l = anPicked(), ids = l.filter(a => a.id !== 'bin').map(a => a.id), bin = l.some(a => a.id === 'bin'), size = l.reduce((n, a) => n + a.s, 0), root = AN.root; if (!l.length) return;
  dlg({ title: T('Очистити?', 'Clean?'), ok: T('Очистити', 'Clean') + ' ' + fsize(size), html: `<div class="hint" style="margin:0 0 8px;opacity:.85">${l.map(a => `${AN_NAMES[a.id][0]}: ${fsize(a.s)}`).join('<br>')}</div><div class="hint" style="margin:0">${T('Файли видаляються назавжди, повз кошик. Те, що зараз відкрите в програмах, лишиться.', 'The files are deleted for good, not to the Recycle Bin. What programs have open now stays.')}${l.some(a => a.admin) ? ' ' + T('Для частини Windows запитає права адміністратора; якщо відмовити, решту буде очищено.', 'For some of it Windows asks for administrator rights; if refused, the rest is cleaned.') : ''}</div>`, onOk() { (async () => {
    const id = ++opN, card = opCard(id, T('Очищення', 'Cleaning'), l.length), free = d => { const x = DRIVES.find(y => y.letter + '\\' === d); return x ? x.free : 0; }, was = free(root); let refused = false; FOPS++;
    try { if (ids.length) { const r = await api.call('usage_clean', { id, root, ids, size: size || 1 }); refused = r.refused; } if (bin) await api.call('trash_empty', { id }); } catch (er) { fail(er); } finally { FOPS--; card.close(); }
    if (bin) { TRASH = null; UNDO.splice(0, UNDO.length, ...UNDO.filter(u => u.kind !== 'delete')); await api.call('usage_gone', { root, paths: [root + '$Recycle.Bin'] }).catch(() => {}); }
    await anAfter(); const n = Math.max(0, free(root) - was); island(T('Звільнено ', 'Freed ') + fsize(n) + (refused ? T('. Без прав адміністратора системне лишилося', '. Without administrator rights the system part stayed') : ''));
  })(); } });
}
/* A folder goes to another drive. Downloads, Videos and so on are registered in Windows at the new place; any other folder may leave
   a link behind, so that programs which remember the old path still find it. */
function anMove(a) {
  const to = AN.adv.target; if (!to) return; const own = a.id !== 'folder', dst0 = to[0] + base(a.path), root = AN.root;
  if (to[1] < a.s * 1.05) return island(T('На диску ' + to[0].slice(0, 2) + ' мало місця: вільно ', 'Not enough space on ' + to[0].slice(0, 2) + ': free ') + fsize(to[1]));
  dlg({ title: `${T('Перенести', 'Move')} «${esc(own ? AN_NAMES[a.id][0] : base(a.path))}», ${fsize(a.s)}`, ok: T('Перенести', 'Move'), html: `<div class="fld"><label>${T('Звідки', 'From')}</label><span style="opacity:.7;word-break:break-all">${esc(a.path)}</span><label>${T('Куди', 'To')}</label><input class="in" id="an-to" value="${esc(dst0)}" spellcheck="false">${own ? '' : `<label></label><label class="anck"><input type="checkbox" id="an-link" checked> ${T('Лишити посилання на старому місці', 'Leave a link at the old place')}</label>`}</div>
    <div class="hint">${own ? T('Файли перейдуть у нову папку, а Windows і програми вважатимуть її своєю: нові файли одразу йтимуть туди.', 'The files go to the new folder, and Windows and programs take it for their own: new files go there at once.') : T('Із посиланням програми, які памʼятають старий шлях, далі знаходитимуть файли. Закрийте їх перед перенесенням.', 'With the link, programs that remember the old path still find the files. Close them before moving.')}</div>`,
    onOk(el) { const dst = norm($('#an-to', el).value.trim()), link = !own && $('#an-link', el).checked; if (!/^[A-Z]:\\./i.test(dst) || driveOf(dst).toUpperCase() === driveOf(a.path).toUpperCase()) { island(T('Потрібна папка на іншому диску', 'A folder on another drive is needed')); return false; } anMoveRun(a, dst, own, link, root); } });
}
async function anMoveRun(a, dst, own, link, root) {
  let done = false;
  try {
    if (own) {
      await api.call('mkdirs', { path: dst }); const items = await api.call('list_dir', { path: a.path });
      done = !items.length || await fop(items.map(x => ({ kind: 'move', src: join(a.path, x.n), dst, name: '' })));
      if (done) { const left = await api.call('list_dir', { path: a.path }).catch(() => []); done = !left.length; }   // something was skipped: the old folder stays the right one
      if (done) { await api.call('usage_redirect', { id: a.id, from: a.path, to: dst }); PLACES = await api.call('known_folders').catch(() => PLACES); }
    } else {
      if (await isDir(dst)) return island(T('Така папка там уже є', 'There is such a folder already'));
      await api.call('mkdirs', { path: parent(dst) }); done = await fop([{ kind: 'move', src: a.path, dst: parent(dst), name: base(dst) }]);
      if (done && link) await api.call('usage_link', { from: a.path, to: dst });
    }
  } catch (er) { fail(er); done = false; }
  await api.call('usage_gone', { root, paths: [a.path] }).catch(() => {}); await anAfter();
  if (done) island(T('Перенесено до ', 'Moved to ') + dst); else dlg({ title: T('Перенесено не все', 'Not everything was moved'), ok: '', cancel: L(154), html: `<div class="hint" style="margin:0;opacity:.85">${own ? T('Частина файлів лишилася на старому місці, тому Windows далі вважає своєю стару папку. Закрийте програми, які їх тримають, і перенесіть ще раз: файли зберуться в тій самій новій папці.', 'Some files stayed at the old place, so Windows keeps the old folder as its own. Close the programs that hold them and move again: the files come together in the same new folder.') : T('Перевірте обидві папки: те, що перенесено, лежить у ', 'Check both folders: what was moved is in ') + esc(dst)}</div>` });
}
function anHand(id) {
  if (id === 'program') return api.call('open_path', { path: 'ms-settings:appsfeatures', verb: '' }).catch(fail);
  if (id === 'winold') return api.call('run_program', { exe: 'cleanmgr.exe', args: ['/d', AN.root.slice(0, 2)], cwd: '' }).catch(fail);
  const a = AN.adv.items.find(x => x.id === 'sleep'), root = AN.root;
  dlg({ title: T('Вимкнути глибокий сон?', 'Turn hibernation off?'), ok: T('Вимкнути', 'Turn off'), html: `<div class="hint" style="margin:0;opacity:.85">${T(`Файл hiberfil.sys займає ${fsize(a.s)}. Windows зберігає в ньому памʼять, коли компʼютер засинає надовго. Якщо вимкнути, файл зникне, але зникнуть і режим глибокого сну, і швидкий запуск, а ноутбук із розрядженою батареєю втратить відкрите. Звичайний сон працюватиме. Повернути: powercfg /hibernate on від адміністратора.`, `The file hiberfil.sys takes ${fsize(a.s)}. Windows keeps the memory in it when the computer sleeps for long. Turned off, the file goes, but so do hibernation and fast startup, and a laptop with an empty battery loses what was open. Ordinary sleep still works. To bring it back: powercfg /hibernate on as administrator.`)}</div>`,
    onOk() { (async () => { try { await api.call('usage_sleep_off'); await api.call('usage_gone', { root, paths: [a.path] }).catch(() => {}); await anAfter(); island(T('Глибокий сон вимкнено', 'Hibernation is off')); } catch (er) { island(String(er) === 'refused' ? T('Прав не надано, нічого не змінено', 'No rights given, nothing was changed') : String(er)); } })(); } });
}
/* A place of the map in the panel: a folder opens, a file is shown in its folder. */
async function anShow(path, dir) { anClose(); if (dir) go(S.act, path); else go(S.act, parent(path), base(path)); }
async function anMenu(at, id, path) {
  const t = id != null ? AN.tiles.get(id) : null; if (!path) { if (id == null || id < 0) return; path = await anCall('path', { node: id }).catch(() => ''); } if (!path) return; const dir = t ? t.d : false, sys = t && t.k === 's', root = AN.root, w = win.getBoundingClientRect();
  pick({ at, title: base(path) || path, items: [...(dir ? [{ icon: 'folder', label: T('Зайти на карті', 'Go inside on the map'), run: () => anGo(id) }] : []), { icon: 'cols', label: T('Показати в панелі', 'Show in the panel'), run: () => anShow(path, dir) }, { sep: 1 },
    ...(sys ? [] : [{ icon: 'trash', label: T('Видалити в кошик', 'Delete to the Recycle Bin'), run: () => anDelete(path) }]), { icon: 'link', label: L(241), run: () => navigator.clipboard.writeText(path).then(() => island(L(242)), fail) }, { icon: 'info', label: L(237), run: () => props([path]) }, { icon: 'dots', label: L(150), run: () => api.call('shell_menu', { paths: [path], x: at[0] + w.left, y: at[1] + w.top, extended: false }).catch(fail) }] });
  function anDelete(p) { dlg({ title: T('Видалити в кошик?', 'Delete to the Recycle Bin?'), ok: T('Видалити', 'Delete'), html: `<div class="hint" style="margin:0;opacity:.85;word-break:break-all">${esc(p)}${t ? `<br>${fsize(t.s)}` : ''}</div><div class="hint">${T('Місце звільниться, коли кошик буде очищено.', 'The space is freed when the Recycle Bin is emptied.')}</div>`, onOk() { (async () => { await fop([{ kind: 'delete', src: p }], { recycle: true }); await api.call('usage_gone', { root, paths: [p] }).catch(() => {}); await anAfter(); })(); } }); }
}
/* Mouse and keys belong to the analysis while it is open. */
const AN_OK = new Set(['palette', 'help', 'settings', 'sidebar', 'analysis', 'update', 'trash', 'emptybin', 'reindex', 'exit', 'quit', 'cmdline', 'eject', 'undo']);
function anKey(e) {
  const c = combo(e); if (document.activeElement === $('#cmdi')) return false;
  if (e.key === 'Escape') anClose(); else if (e.key === 'Backspace' || c === 'Alt+ArrowUp' || c === 'Ctrl+PageUp') anUp(); else if (c === 'Ctrl+R' || c === 'F5') anOpen(AN.root, true);
  else if (e.key === 'Enter' && AN.sel > 0) { const t = AN.tiles.get(AN.sel); if (t && t.d) anGo(AN.sel); }
  else if (KEYS[c] && AN_OK.has(KEYS[c])) cmd(KEYS[c]); else if (!(e.ctrlKey || e.altKey || /^F\d|^Tab$/.test(e.key))) return true;
  e.preventDefault(); return true;
}
$('#main').addEventListener('mousemove', e => { const x = AN.on && !UI.length && e.target.closest('#tm [data-t]'); anTip(x ? AN.tiles.get(+x.dataset.t) : null, e.clientX, e.clientY); });
$('#main').addEventListener('mouseleave', () => anTip());
$('#main').addEventListener('click', e => {
  const q = s => e.target.closest('#an ' + s); let x; if (!AN.on) return;
  if (x = q('[data-t]')) return anPick(+x.dataset.t);
  if (x = q('[data-anroot]')) return anOpen(x.dataset.anroot).then(() => AN.on);
  if (q('[data-anfolder]')) return anOpen(A().path);
  if (q('[data-anclose]')) return anClose(); if (q('[data-anexact]')) return anExact(); if (q('[data-anfresh]')) return anOpen(AN.root, true);
  if (x = q('[data-annode]')) return anGo(+x.dataset.annode);
  if (x = q('#antab button')) { AN.tab = x.dataset.v; return anSide(); }
  if (q('[data-anclean]')) return anClean(); if (x = q('[data-anmove]')) return anMove(AN.adv.items[+x.dataset.anmove]); if (x = q('[data-anhand]')) return anHand(x.dataset.anhand);
  if (x = q('[data-anfind]')) return anCall('find', { path: x.dataset.anfind }).then(n => n != null && anGo(n)).catch(() => {});
  if (x = q('[data-row]')) return anPick(+x.dataset.row);
});
$('#main').addEventListener('change', e => { const x = e.target.closest('#an [data-ck]'); if (!x) return; x.checked ? AN.off.delete(x.dataset.ck) : AN.off.add(x.dataset.ck); const b = $('.anb'), y = b.scrollTop; anTips(b); b.scrollTop = y; });
$('#main').addEventListener('dblclick', e => { if (!AN.on) return; let x = e.target.closest('#tm [data-t]'); if (x) { const t = AN.tiles.get(+x.dataset.t); if (t.id < 0) return; return t.d ? anGo(t.id) : anCall('path', { node: t.id }).then(p => anShow(p, false)).catch(fail); }
  if (x = e.target.closest('#an [data-row]')) return +x.dataset.dir ? anGo(+x.dataset.row) : anCall('path', { node: +x.dataset.row }).then(p => anShow(p, false)).catch(fail); if (x = e.target.closest('#an [data-file]')) anShow(x.dataset.file, false); });
$('#main').addEventListener('contextmenu', e => { if (!AN.on || !e.target.closest('#an')) return; e.preventDefault(); e.stopPropagation(); const x = e.target.closest('[data-t],[data-row]'), f = e.target.closest('[data-file]'), w = win.getBoundingClientRect(), at = [e.clientX - w.left, e.clientY - w.top]; anTip();
  if (f) return anMenu(at, null, f.dataset.file); if (!x) return; const id = +(x.dataset.t ?? x.dataset.row); if (x.dataset.row && !AN.tiles.has(id)) return anCall('path', { node: id }).then(p => anMenu(at, null, p)).catch(() => {}); anPick(id); anMenu(at, id); });
new ResizeObserver(() => { if (AN.on) requestAnimationFrame(anMap); }).observe($('#main'));

/* ═════════ updates ═════════ */
/* Once a day GitHub is asked for the number of the latest release. A notice put aside comes back in a day. The number found is
   remembered, so after a restart the notice comes up without a network too. The same behaviour as in Space.pdf. */
const DAY = 864e5, HOUR = 36e5, RELEASE_PAGE = 'https://github.com/soobshoob/Space.explore/releases/latest';
let ABOUT = { version: '0', installed: false, trial: true }, updBusy = false, updRetry = 0, updGone = null;
const short = v => v.replace(/^(\d+\.\d+)\.0$/, '$1');
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const updLater = () => { S.upd.later = Date.now() + DAY; save(); };
/* A notice that stays until it is answered or pushed aside with the mouse in any direction; a small shift brings it back. */
function swipe(el, shut) {
  const gone = (dx, dy) => { el.style.transition = 'transform .25s,opacity .25s'; el.style.transform = `translate(calc(-50% + ${dx}px),${dy}px)`; el.style.opacity = 0; el.inert = true; setTimeout(() => { el.remove(); updRoom(); }, 260); shut(); };
  let from = null; const back = () => { from = null; el.style.transition = 'transform .2s'; el.style.transform = ''; };
  el.onpointerdown = e => { el._moved = false; if (e.button || e.target.closest('button')) return; from = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; };
  el.onpointermove = e => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 4) el._moved = true; if (from) el.style.transform = `translate(calc(-50% + ${e.clientX - from[0]}px),${e.clientY - from[1]}px)`; };
  el.onpointercancel = back;
  el.onpointerup = e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (Math.hypot(dx, dy) > 50) { from = null; gone(dx * 5, dy * 5); } else back(); };
  return gone;
}
const updRoom = () => document.body.classList.toggle('hasupd', !!$('#upd'));
/* buttons: [title, action, main]; without buttons it is the progress and cannot be put aside. */
function updShow(text, buttons = [], shut = updLater, tap) {
  let el = $('#upd:not([inert])'); if (el && text && !buttons.length && !$('button', el)) { $('span', el).textContent = text; return; }
  if (el) el.remove(); updGone = null; if (!text) return updRoom();
  el = document.createElement('div'); el.id = 'upd'; el.innerHTML = `<span>${esc(text)}</span>`;
  for (const [title, run, main] of buttons) { const b = document.createElement('button'); b.className = 'pill' + (main ? ' on' : ''); b.textContent = title; b.onclick = run; el.append(b); }
  // The press must not reach the window: it closes menus there and takes the focus away from the list.
  for (const ev of ['mousedown', 'click', 'dblclick', 'auxclick', 'contextmenu']) el.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'mousedown' || ev === 'contextmenu') e.preventDefault(); });
  if (tap) { const s = $('span', el); s.className = 'tap'; s.setAttribute('role', 'button'); s.title = T('Що нового', 'What is new'); el.addEventListener('click', e => { if (!e.target.closest('button') && !el._moved) tap(); }); }
  win.append(el); if (buttons.length) updGone = swipe(el, shut); updRoom();
}
const updAside = () => updGone && updGone(0, -50), LATER = () => [T('Пізніше', 'Later'), updAside];
const updPage = main => [T('Завантажити', 'Download'), () => { updLater(); updShow(''); api.call('open_path', { path: RELEASE_PAGE, verb: '' }).catch(fail); }, main];
function updOffer() {
  const v = S.upd.found; if (!v || updBusy) return;
  const act = ABOUT.installed ? [T('Оновити', 'Update'), updGo, true] : updPage(true);
  updShow(T('Вийшла версія ', 'New version ') + short(v), [LATER(), act], updLater, () => { const n = S.upd.news || []; if (n.length) news(n, act); else api.call('open_path', { path: RELEASE_PAGE, verb: '' }).catch(fail); });
}
/* What is new: in the version offered (then with the button that installs it), after an update, or the whole list. */
function news(list, act) {
  const item = n => `<section><h4>${T('Версія ', 'Version ')}${esc(short(n.v))}</h4><ul>${(LANG === 'en' ? n.en : n.uk).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
  dlg({ title: T('Що нового', 'What is new'), cls: 'news', focus: false, html: list.map(item).join(''), cancel: act ? T('Закрити', 'Close') : '', ok: act ? act[0] : undefined, onOk: () => { if (act) setTimeout(act[1]); } });
}
/* The first start of a new version, however it was installed. If something is open or being typed, a notice waits instead of the window. */
function newsAfter(old) {
  const now = ABOUT.version, was = S.upd.seen; if (ABOUT.trial || was === now) return false;
  S.upd.seen = now; save(); if (!old || was && !newer(now, was)) return false;
  const list = NEWS.filter(n => !newer(n.v, now) && (was ? newer(n.v, was) : n.v === now)); if (!list.length) return false;
  const shut = () => updShow('');
  if (UI.length || document.activeElement.value) updShow(T('Програму оновлено до версії ', 'Updated to version ') + short(now), [[T('Що нового', 'What is new'), () => { shut(); news(list); }, true]], () => {}, () => { shut(); news(list); });
  else news(list);
  return true;
}
const updWhy = er => /HTTP (403|429)/.test(er) ? T('GitHub просить зачекати: забагато запитів. Спробуйте за годину', 'GitHub asks to wait: too many requests. Try again in an hour') : T('Не вдалося перевірити оновлення: ', 'Could not check for updates: ') + er.replace(/\s+/g, ' ').slice(0, 140);
async function updCheck(asked) {
  if (updBusy) return; const u = S.upd;
  if (!asked) {
    if (!S.cfg.upd || ABOUT.trial) return;
    if (u.found && !newer(u.found, ABOUT.version)) { u.found = null; save(); }
    if (u.found && Date.now() > (u.later || 0) && !$('#upd')) updOffer();
    if (Date.now() < Math.max(u.next || 0, updRetry)) return;
  }
  try {
    const r = await api.call('update_check'); if (updBusy) return; u.next = Date.now() + DAY; u.found = r.newer ? r.version : null; u.news = r.newer ? r.news || [] : []; save();
    if (r.newer) { if (asked || Date.now() > (u.later || 0)) updOffer(); } else { updShow(''); if (asked) island(T('У вас найновіша версія: ', 'You have the latest version: ') + short(ABOUT.version)); }
  } catch (er) { updRetry = Date.now() + HOUR; if (asked) island(updWhy(String(er))); }
}
const updFail = () => updShow(T('Не вдалося оновити', 'The update did not work'), [LATER(), updPage(false), [T('Ще раз', 'Try again'), updGo, true]]);
/* The installer is here and checked. File operations are waited for; if a dialog is open or something is being typed, the user is asked. */
async function updClear() {
  while (UI.length && $('.dlg.set', UI[UI.length - 1].el)) closeTop();
  const work = () => FOPS || UNDOING || CARDS.size, typing = () => UI.length || $('#cmdi').value || (/INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.value);
  let shown = '', later = false, now = false;
  while (work() || (typing() && !now)) {
    const kind = work() ? 'work' : 'typing';
    if (kind !== shown) { shown = kind; const shut = () => { later = true; };
      if (kind === 'work') updShow(T('Оновлю, коли завершаться операції з файлами', 'Will update when the file operations are done'), [LATER()], shut);
      else updShow(T('Оновлення готове. Програма перезапуститься', 'The update is ready. The app will restart'), [LATER(), [T('Оновити', 'Update'), () => { now = true; }, true]], shut); }
    await new Promise(r => setTimeout(r, 250)); if (later) return false;
  }
  return true;
}
async function updGo() {
  if (updBusy) return; updBusy = true; const load = T('Завантаження', 'Downloading'); let h;
  try {
    updShow(''); updShow(load); h = setInterval(async () => { const n = await api.call('update_progress').catch(() => 0); if (h) updShow(`${load} ${n} %`); }, 300);
    const v = await api.call('update_load'); clearInterval(h); h = null;
    for (;;) {
      if (!await updClear()) { updLater(); updBusy = false; return api.call('update_forget').catch(() => {}); }
      updShow(''); updShow(T('Встановлення', 'Installing')); S.upd.tried = { v, at: Date.now() }; await saveNow();
      try { await api.call('update_apply'); return; } catch (er) { if (String(er) !== 'busy') throw er; await new Promise(r => setTimeout(r, 500)); }
    }
  } catch (er) { console.error(er); clearInterval(h); h = null; updBusy = false; S.upd.tried = null; save(); api.call('update_forget').catch(() => {}); updFail(); }
}
/* The first start after an update says how it went. While the installer may still be waiting for the app to close, nothing is said. */
function updDone() {
  const x = S.upd.tried; if (!x) return;
  if (!newer(x.v, ABOUT.version)) { S.upd.tried = S.upd.found = null; S.upd.news = []; save(); return island(T('Програму оновлено до версії ', 'Updated to version ') + short(ABOUT.version)); }
  setTimeout(() => { S.upd.tried = null; save(); updFail(); }, Math.max(0, x.at + 180000 - Date.now()));
}
async function updStart(old) {
  ABOUT = await api.call('app_about').catch(() => ABOUT); setTimeout(() => { updDone(); newsAfter(old); }, 700);
  setTimeout(updCheck, 5000); setInterval(updCheck, HOUR);
}

/* ═════════ startup ═════════ */
(async function start() {
  let st = null; try { st = JSON.parse(await api.call('load_state') || 'null'); } catch (e) { /* first run */ }
  if (st) { Object.assign(S.cfg, st.cfg || {}); if (S.cfg.logo) { if (S.cfg.logo === 'mono' && !(st.cfg && 'color' in st.cfg)) S.cfg.color = false; delete S.cfg.logo; } S.hot = st.hot || []; S.recent = st.recent || S.recent; S.colors = st.colors || {}; S.folders = st.folders || {}; S.look = st.look || null; S.upd = st.upd || {}; S.act = st.act ? 1 : 0; if (st.side) { Object.assign(S.side, st.side); for (const k of Object.keys(SECT)) if (!S.side.order.includes(k)) S.side.order.push(k); }
    (st.panels || []).slice(0, 2).forEach((pn, i) => { S.panels[i].tabs = (pn.tabs || []).map(x => Object.assign(newTab(x.path), { sort: x.sort || { k: 'name', d: 1 }, view: VIEWS[x.view] ? x.view : 'full' })); S.panels[i].ti = Math.min(pn.ti || 0, Math.max(0, S.panels[i].tabs.length - 1)); });
    if (!st.folders) S.panels.forEach(pn => pn.tabs.forEach(t => { if (t.view !== 'full' || t.sort.k !== 'name' || t.sort.d < 0) keepLook(t); })); }   // the first start of a version that remembers
  if (st && st.cfg && st.cfg.lang && st.cfg.lang !== LANG && !sessionStorage.getItem('se-lang-sync')) { try { localStorage.setItem('se-lang', st.cfg.lang); sessionStorage.setItem('se-lang-sync', '1'); } catch (e) { /* no storage */ } return location.reload(); }
  S.cfg.lang = LANG; api.call('set_lang', { en: LANG === 'en' }).catch(() => {}); document.documentElement.lang = LANG;
  { const b = $('#cmdgo'); b.innerHTML = ic('play', 13); b.title = T('Виконати команду', 'Run the command'); b.setAttribute('aria-label', b.title); $('#cmdi').setAttribute('aria-label', T('Командний рядок', 'Command line')); }
  $('#cmdi').placeholder = LANG === 'en' ? 'command or path — Ctrl+↓' : 'команда або шлях — Ctrl+↓';
  renderChrome(); applyCfg(); deskCheck();
  [DRIVES, PLACES, ARCH] = await Promise.all([api.call('drives').catch(() => []), api.call('known_folders').catch(() => []), api.call('find_archiver').catch(() => null)]);
  const home = (PLACES[0] && PLACES[0].path) || (DRIVES[0] ? DRIVES[0].letter + '\\' : 'C:\\');
  for (const pn of S.panels) { if (!pn.tabs.length) pn.tabs = [newTab(home)]; for (const t of pn.tabs) if (!(await isDir(t.path))) { t.path = home; t.hist = [home]; } }
  if (!st && !S.hot.length) S.hot = PLACES.slice(1, 4).map(x => x.path);
  render(); await Promise.all([load(0), load(1)]);
  [0, 1].forEach(p => api.call('watch', { panel: p, path: tabOf(p).path }).catch(() => {}));
  api.on('fs-changed', p => { if (!tabOf(p).mode) reload(p); });
  api.on('open-path', openArg); api.on('run-state', runNews); api.call('run_last').then(r => r && runNews(r)).catch(() => {});
  api.on('drag-done', () => { setTimeout(() => { window._marq = false; }, 0); setTimeout(() => { dragOwn = false; dropHint(); }, 200); });
  // The bin fills in while it is being read, so the newest items are there at once.
  api.on('trash-part', v => [0, 1].forEach(p => { const t = tabOf(p); if (t.mode !== 'trash' || !t.busy || v.length <= t.virt.length) return; t.virt = v; build(t); renderPanel(p); }));
  api.on('op-progress', x => { const c = CARDS.get(x.id); c && c.set(x.part, x.path); });
  // Files dropped into the window go into the folder under the pointer. Dragged inside the window they are moved within a drive
  // and copied to another one, as in File Explorer; from another program they are copied. Ctrl always copies, Shift always moves.
  const dropAt = (d, paths) => {
    if (!d || !d.position || UI.length) return null; const k = window.devicePixelRatio || 1, at = document.elementFromPoint(d.position.x / k, d.position.y / k), pe = at && at.closest('.panel'); if (!pe) return null;
    const p = +pe.dataset.p, t = tabOf(p), low = x => x.toLowerCase(), cr = at.closest('[data-cr]'), tb = at.closest('[data-tab]'), row = at.closest('.r'), en = row && t.e[+row.dataset.i]; let into = t.path, mark = null;
    if (cr) { into = cr.dataset.cr; mark = cr; } else if (tb) { const x = S.panels[p].tabs[+tb.dataset.tab]; if (x.mode) return { p, no: true }; into = x.path; mark = tb; } else if (t.mode) return { p, no: true };
    else if (en && en.d && !en.rid && !(paths || dragOwn && dragPaths || []).some(x => low(norm(x)) === low(full(en)))) { into = en.up ? parent(t.path) || t.path : full(en); mark = row; }
    return { p, into, mark };
  };
  const dropMove = (paths, into, keys) => keys[0] ? false : keys[1] ? true : dragOwn && paths.every(x => driveOf(norm(x)).toLowerCase() === driveOf(into).toLowerCase());
  let keysAt = 0, keysNow = [false, false];
  const over = d => {
    const h = dropAt(d); dropHint(); if (!h || h.no) return; if (h.mark) h.mark.classList.add('drop');
    if (Date.now() - keysAt > 90) { keysAt = Date.now(); api.call('drag_keys').then(k => { keysNow = k; }).catch(() => {}); }
    if (!dragOwn) return; const b = document.createElement('div'); b.id = 'drophint'; const k = window.devicePixelRatio || 1;
    b.textContent = `${dropMove(dragPaths, h.into, keysNow) ? T('Перемістити до', 'Move to') : T('Копіювати до', 'Copy to')} «${base(h.into) || h.into}»`; b.style.transform = `translate(${d.position.x / k + 18}px, ${d.position.y / k + 26}px)`; document.body.append(b);
  };
  api.on('tauri://drag-enter', over); api.on('tauri://drag-over', over); api.on('tauri://drag-leave', () => dropHint());
  api.on('tauri://drag-drop', async d => {
    dropHint(); if (!d || !d.paths || !d.paths.length) return; const own = dragOwn, h = dropAt(d, d.paths); if (!h) return; if (h.no) return island(L(314));
    const keys = await api.call('drag_keys').catch(() => [false, false]); dragOwn = own; const move = dropMove(d.paths, h.into, keys), into = h.into.toLowerCase();
    const src = d.paths.map(norm).filter(x => (parent(x) || '').toLowerCase() !== into && x.toLowerCase() !== into); if (!src.length) return;
    if (S.act !== h.p) { S.act = h.p; render(); }
    await fop(src.map(x => ({ kind: move ? 'move' : 'copy', src: x, dst: h.into, name: '' })));
  });
  const arg = await api.call('startup_path').catch(() => null); if (arg) openArg(arg);
  if (!st) setTimeout(() => island(L(309)), 600);
  updStart(!!st);
})();

window.__gc = { news, newsAfter, ABOUT_: () => ABOUT, AN, analysis, anClose, updCheck, CARDS_: CARDS, S, tabOf, UI, A, go, trash, photos, moveLooks };
})();
