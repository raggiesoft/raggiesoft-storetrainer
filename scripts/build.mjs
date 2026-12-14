/**
 * @license MIT
 * ============================================================================
 * scripts/build.mjs — RaggieSoft StoreTrainer (storetrainer.raggiesoft.com)
 * ============================================================================
 * READ-ALONG TEACHING OVERVIEW (JavaScript 101 — Node.js Static Site Generator):
 *
 * What is this file, and what is a Static Site Generator (SSG)?
 *   Normally, JavaScript runs inside a visitor's web browser. However, with
 *   Node.js (`npm run build`, which runs `node scripts/build.mjs`), JavaScript
 *   can also run directly on your computer at *build time*—reading files from
 *   disk, transforming data, and writing finished `.html`, `.css`, `.js`, and
 *   `.xml` files into an output folder (`./dist`).
 *
 *   That pattern is called a **Static Site Generator (SSG)**. Instead of
 *   running a database or server-side script every time a visitor requests a
 *   web page, this script pre-builds the entire `storetrainer.raggiesoft.com`
 *   website once ahead of time into ultra-fast static files!
 *
 * What is RaggieSoft StoreTrainer (`v2.0` Modern, `v1.1` Retro, and `v1.0` Pre-AI)?
 *   - Back in **1998**, StoreTrainer was the very first application Michael P.
 *     Ragsdale ever started writing in Visual Basic 6.0. That 1998 source code
 *     was lost long ago; **Version 1.0 (`2018–2020`)** was reconstructed by
 *     hand from memory in Visual Basic 6.0 inside a Windows 2000 Professional
 *     SP4 virtual machine before AI tools existed.
 *   - **Version 1.1** continues that authentic Visual Basic 6.0 SP6 + classic
 *     ANSI NSIS (`InstallSpiderUI`) line for vintage Windows 95 (`4.0.950`)
 *     through modern PCs (`tssetup110.exe` and `tspatch110.exe`).
 *   - **Version 2.0** evolves StoreTrainer into a zero-dependency native C++20
 *     desktop organizer with `.stfx` game profiles, embedded **StoreScript**
 *     save-game boosters, `.NFO` ASCII art viewing, a Floating Cheat Card, and
 *     a nostalgic **1998 Compact Mode (`Ctrl+M`)** toggle.
 *
 * How does this compiler build the website?
 *   1. Data Ingestion (`loadStoreTrainerSourceFiles`):
 *      Reads the C++20, StoreScript (`.rssc`), Visual Basic 6.0 (`.vbp`, `.frm`,
 *      `.bas`), and setup (`.nsi`) files across `cpp-v2.0/`, `vb6-v1.1/`, and
 *      untouched `archive/pre-ai-vb6/`, snapshotting them into
 *      `src/data/storetrainer-source.json` so remote server builds succeed.
 *   2. Safe HTML Escaping (`escapeHtml`):
 *      Converts `&`, `<`, `>`, `"`, `'` into HTML entities so source code never
 *      breaks HTML layout or introduces Cross-Site Scripting (XSS) bugs.
 *   3. Shared Retro Window Layout (`renderNetscapeShell`) & Route Renderers:
 *      Wraps `/`, `/screenshots`, `/source`, `/installer`, and `/404` inside a
 *      1998–2000 Netscape Communicator 4.78 / Windows 2000 SP4 window shell.
 *   4. Asset Sync (`buildStoreTrainerSite`):
 *      Mirrors `win98-netscape.css`, `netscape-ui.js`, and screenshots into
 *      `./dist/assets/` and `raggiesoft-assets/storetrainer/`.
 * ============================================================================
 */

/*
 * ============================================================================
 * SECTION 1: Node.js ES Module (`import`) Statements & Path Setup
 * ============================================================================
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');
const sourceSnapshotPath = path.join(projectRoot, 'src', 'data', 'storetrainer-source.json');

/*
 * ============================================================================
 * SECTION 2: Safe HTML Escaping & Disk File Helper Functions
 * ============================================================================
 */

/**
 * Escapes `&`, `<`, `>`, `"`, and `'` for safe interpolation inside HTML text
 * and quoted HTML attributes (`&` MUST be escaped first to prevent double-escaping).
 *
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Writes a static UTF-8 file inside `./dist`, creating parent folders if needed.
 *
 * @param {string} relPath
 * @param {string} content
 */
function writeDistFile(relPath, content) {
  const fullPath = path.join(distDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
}

/*
 * ============================================================================
 * SECTION 3: Screenshot Catalog & Multi-Generation Source Snapshot Loader
 * ============================================================================
 */

/**
 * Canonical catalog of real StoreTrainer 2.0 PNG screenshots hosted under
 * `https://assets.raggiesoft.com/storetrainer/screenshots/`.
 */
const SCREENSHOT_ITEMS = [
  {
    file: 'storetrainer-v2-library-light.png',
    title: 'Two-Column Game & Trainer Library (Daylight Silver & Teal)',
    badge: 'StoreTrainer 2.0 • Daylight Theme',
    wide: true,
    caption:
      'Organize all of your PC games in a searchable left-hand library while configuring multiple companion trainers, launch timing, save-game backup folders, and shortcut cheat sheets on the right.'
  },
  {
    file: 'storetrainer-v2-library-dark.png',
    title: 'Two-Column Game & Trainer Library (Midnight Teal Dark)',
    badge: 'StoreTrainer 2.0 • Dark Theme',
    wide: true,
    caption:
      'High-contrast Midnight Teal Dark theme designed for comfortable late-night gaming sessions, keeping every group header, button, and shortcut table crisp and easy to read.'
  },
  {
    file: 'storetrainer-v2-compact-1998.png',
    title: 'Classic 1998 Single-Window Compact Mode (Ctrl+M)',
    badge: '1998 Nostalgia Layout',
    wide: false,
    caption:
      'Press Ctrl+M at any time to fold StoreTrainer 2.0 down into a streamlined single-window launcher inspired directly by the original 1998 Visual Basic 6.0 layout.'
  },
  {
    file: 'storetrainer-v2-storescript.png',
    title: 'StoreScript Save-Game Patcher & Safety Check',
    badge: 'StoreScript Booster',
    wide: false,
    caption:
      'Built-in save-game booster that checks script safety, runs self-tests, and writes an automatic backup copy of your save file before applying campaign gold or supply boosts.'
  },
  {
    file: 'storetrainer-v2-nfo-viewer.png',
    title: 'Classic Trainer .NFO & ASCII Art Reader',
    badge: 'IBM PC Art Decoder',
    wide: false,
    caption:
      'Displays classic MS-DOS box-drawing trainer readme and .NFO files cleanly without garbled symbols, and imports detected shortcut keys straight into your profile in one click.'
  },
  {
    file: 'storetrainer-v2-cheat-card.png',
    title: 'Pinned Always-On-Top Shortcut Cheat Card',
    badge: 'Second-Monitor Helper',
    wide: false,
    caption:
      'Float a compact shortcut key reference card on a second monitor or beside a windowed game so you never have to pause and switch windows to remember which key activates an option.'
  }
];

/**
 * Loads the real C++20, StoreScript, Visual Basic 6.0, and setup source files
 * from `$HOME/Developer/desktop-apps/storetrainer` when building locally, and
 * writes `src/data/storetrainer-source.json` so remote builds work identically.
 *
 * @returns {Array<{id: string, title: string, category: string, path: string, description: string, code: string}>}
 */
function loadStoreTrainerSourceFiles() {
  const multiEraRepoDir = path.resolve(projectRoot, '../../../../desktop-apps/storetrainer');

  const multiEraSpecs = [
    {
      id: 'v2-ids-hpp',
      title: 'StoreTrainerIds.hpp (StoreTrainer 2.0 — Command IDs, Shortcuts & Help Context Constants)',
      category: 'StoreTrainer 2.0 (Modern)',
      relPath: 'cpp-v2.0/src/StoreTrainerIds.hpp',
      description: 'Defines menu commands, keyboard accelerators (F5, Ctrl+M, F1), control identifiers, and shared application constants.'
    },
    {
      id: 'v2-model-hpp',
      title: 'StoreTrainerModel.hpp (StoreTrainer 2.0 — .stfx Profile Reader, Classic .stf Importer & .NFO Decoder)',
      category: 'StoreTrainer 2.0 (Modern)',
      relPath: 'cpp-v2.0/src/StoreTrainerModel.hpp',
      description: 'Reads and writes modern .stfx game profiles, imports classic v1.0/v1.1 .stf files non-destructively, and decodes classic IBM PC .NFO ASCII box art.'
    },
    {
      id: 'v2-engine-hpp',
      title: 'StoreTrainerEngine.hpp (StoreTrainer 2.0 — Save Backups, ZIP Unpacker, StoreScript & Dual Launcher)',
      category: 'StoreTrainer 2.0 (Modern)',
      relPath: 'cpp-v2.0/src/StoreTrainerEngine.hpp',
      description: 'Implements pre-launch save-game .zip backups, trainer .zip archive unpacking, sandboxed StoreScript save patching, processor core limiting, and auto-closing trainers on game exit.'
    },
    {
      id: 'v2-dialogs-hpp',
      title: 'StoreTrainerDialogs.hpp (StoreTrainer 2.0 — Adaptive Themes, Cheat Card, .NFO Reader & Upgrade Wizard)',
      category: 'StoreTrainer 2.0 (Modern)',
      relPath: 'cpp-v2.0/src/StoreTrainerDialogs.hpp',
      description: 'Implements Daylight & Midnight Dark palettes, the Floating Cheat Card, .NFO Viewer, StoreScript Save-Game Patcher, 3-Step Classic .stf Upgrade Wizard, and 1998 Origin Story dialog.'
    },
    {
      id: 'v2-main-cpp',
      title: 'StoreTrainerMain.cpp (StoreTrainer 2.0 — Two-Column Library & 1998 Compact Mode Controller)',
      category: 'StoreTrainer 2.0 (Modern)',
      relPath: 'cpp-v2.0/src/StoreTrainerMain.cpp',
      description: 'Main desktop window controller supporting instant switching between the Two-Column Library View and Classic 1998 Single-Window Compact Mode (Ctrl+M).'
    },
    {
      id: 'v2-sample-orbital-rssc',
      title: 'orbital-command-credits.rssc (Sample StoreScript — Campaign Credits & Fuel Booster)',
      category: 'StoreTrainer 2.0 (Modern)',
      relPath: 'cpp-v2.0/samples/storescripts/orbital-command-credits.rssc',
      description: 'Example StoreScript save-game booster with built-in self-tests for Ad Astra: Orbital Command.'
    },
    {
      id: 'v2-sample-ironstone-rssc',
      title: 'ironstone-tactics-party-save.rssc (Sample StoreScript — Binary RPG Save-Slot Stamina Booster)',
      category: 'StoreTrainer 2.0 (Modern)',
      relPath: 'cpp-v2.0/samples/storescripts/ironstone-tactics-party-save.rssc',
      description: 'Example binary save-file StoreScript demonstrating signature verification and checksum recalculation.'
    },
    {
      id: 'v11-tstore-bas',
      title: 'vb6-v1.1/TStore.bas (StoreTrainer 1.1 — /l, /g, /e Command Parser, 1998 Origin About Box & Mutex)',
      category: 'Classic v1.1 (Retro)',
      relPath: 'vb6-v1.1/TStore.bas',
      description: 'Updated Visual Basic 6.0 startup module supporting silent launch (/l), play game unassisted (/g), editor handoff (/e), and Explorer .stf double-click launching.'
    },
    {
      id: 'v11-sfile-bas',
      title: 'vb6-v1.1/SFile.bas (StoreTrainer 1.1 — Unassisted Game Launch, Parent Working Dir & Launch Delay)',
      category: 'Classic v1.1 (Retro)',
      relPath: 'vb6-v1.1/SFile.bas',
      description: 'Adds LaunchGameOnly(), fixes parent-folder working directory resolution and multi-flag switches, and preserves full Word 97-style .stf forward compatibility with v1.0.'
    },
    {
      id: 'v11-frmmain-frm',
      title: 'vb6-v1.1/frmMain.frm (StoreTrainer 1.1 — Play Game Only Button, Exclusive Modes & Recent Menu)',
      category: 'Classic v1.1 (Retro)',
      relPath: 'vb6-v1.1/frmMain.frm',
      description: 'Updated Visual Basic 6.0 main form adding the Play Game Only button (Ctrl+G), mutually-exclusive launch checkboxes, and the File -> Recent StoreFiles menu.'
    },
    {
      id: 'tstore-vbp',
      title: 'archive/pre-ai-vb6/TStore.vbp (Frozen Pre-AI v1.0 Project Manifest, 2018–2020)',
      category: 'Pre-AI v1.0 Archive',
      relPath: 'archive/pre-ai-vb6/TStore.vbp',
      description: 'Untouched original Visual Basic 6.0 project file reconstructing the lost 1998 utility inside a Windows 2000 Professional SP4 virtual machine.'
    },
    {
      id: 'frmmain-frm',
      title: 'archive/pre-ai-vb6/frmMain.frm (Frozen Pre-AI v1.0 Form UI)',
      category: 'Pre-AI v1.0 Archive',
      relPath: 'archive/pre-ai-vb6/frmMain.frm',
      description: 'Untouched pre-AI application form managing PC game and trainer paths and launch triggers.'
    },
    {
      id: 'tstore-bas',
      title: 'archive/pre-ai-vb6/TStore.bas (Frozen Pre-AI v1.0 Entrypoint)',
      category: 'Pre-AI v1.0 Archive',
      relPath: 'archive/pre-ai-vb6/TStore.bas',
      description: 'Untouched pre-AI Visual Basic 6.0 startup module.'
    },
    {
      id: 'sfile-bas',
      title: 'archive/pre-ai-vb6/SFile.bas (Frozen Pre-AI v1.0 StoreFile Module)',
      category: 'Pre-AI v1.0 Archive',
      relPath: 'archive/pre-ai-vb6/SFile.bas',
      description: 'Untouched pre-AI StoreFile configuration and process launcher module.'
    },
    {
      id: 'detectosbits-bas',
      title: 'archive/pre-ai-vb6/DetectOSBits.bas (Frozen Pre-AI Dynamic OS Detector)',
      category: 'Pre-AI v1.0 Archive',
      relPath: 'archive/pre-ai-vb6/DetectOSBits.bas',
      description: 'Dynamically probes system functions at runtime so TStore.exe runs safely on vintage Windows 95 and 98 PCs without missing-function crashes.'
    },
    {
      id: 'osversioninfo-bas',
      title: 'archive/pre-ai-vb6/OSVersionInfo.bas (Frozen Pre-AI Windows Version Inspector)',
      category: 'Pre-AI v1.0 Archive',
      relPath: 'archive/pre-ai-vb6/OSVersionInfo.bas',
      description: 'Identifies classic Windows 95/98/ME and Windows NT/2000/XP releases.'
    },
    {
      id: 'inifile-bas',
      title: 'archive/pre-ai-vb6/INIFile.bas (Frozen Pre-AI INI Configuration Reader/Writer)',
      category: 'Pre-AI v1.0 Archive',
      relPath: 'archive/pre-ai-vb6/INIFile.bas',
      description: 'Classic INI profile helper module.'
    },
    {
      id: 'specialfolder-bas',
      title: 'archive/pre-ai-vb6/SpecialFolder.bas (Frozen Pre-AI My StoreFiles Folder Resolver)',
      category: 'Pre-AI v1.0 Archive',
      relPath: 'archive/pre-ai-vb6/SpecialFolder.bas',
      description: 'Resolves My Documents\\My StoreFiles and user settings folders across classic and modern PCs.'
    },
    {
      id: 'v2-storetrainer-rsip',
      title: 'storetrainer.rsip (StoreTrainer 2.0 — FullScreenTeal ACME Wizard & Feature Manifest)',
      category: 'Setup & Upgrade Scripts',
      relPath: 'cpp-v2.0/installer-prep/storetrainer.rsip',
      description: 'RaggieSoft Installer Studio v0.1.0 manifest configuring the #008080 classic ACME full-screen backdrop, Typical/Compact/Complete/Custom setup types, offline F1 Help, and StoreScript samples.'
    },
    {
      id: 'v2-setup-rssc',
      title: 'storetrainer-setup.rssc (StoreTrainer 2.0 — Office 97 -> Office 2000 Seamless Upgrade Script)',
      category: 'Setup & Upgrade Scripts',
      relPath: 'cpp-v2.0/installer-prep/storetrainer-setup.rssc',
      description: 'RaggieSoft Installer Studio upgrade script that detects classic StoreTrainer v1.0/v1.1 and quietly assimilates its old program files during setup—with automatic rollback if canceled—while keeping My StoreFiles untouched.'
    },
    {
      id: 'v11-tssetup-nsi',
      title: 'vb6-v1.1/Installer/TSSetup.nsi (Classic v1.1 Full Retro Setup — Windows 95 Compatible)',
      category: 'Setup & Upgrade Scripts',
      relPath: 'vb6-v1.1/Installer/TSSetup.nsi',
      description: 'Classic InstallSpiderUI Wizard95 setup script compiling tssetup110.exe for Windows 95 through modern PCs, with signed uninstaller and .stf Explorer context-menu verbs.'
    },
    {
      id: 'v11-tssetup-patch-nsi',
      title: 'vb6-v1.1/Installer/TSSetup-Patch.nsi (Classic v1.1 Lightweight Update Patcher)',
      category: 'Setup & Upgrade Scripts',
      relPath: 'vb6-v1.1/Installer/TSSetup-Patch.nsi',
      description: 'Compact in-place update utility (tspatch110.exe) upgrading StoreTrainer v1.0 installations to v1.1.'
    },
    {
      id: 'tssetup-nsi',
      title: 'archive/pre-ai-vb6/Installer/TSSetup.nsi (Frozen Pre-AI v1.0 Wizard95 Setup Script)',
      category: 'Setup & Upgrade Scripts',
      relPath: 'archive/pre-ai-vb6/Installer/TSSetup.nsi',
      description: 'Untouched pre-AI NSIS Wizard95 setup script preserved byte-for-byte for historical reference.'
    }
  ];

  if (fs.existsSync(multiEraRepoDir)) {
    const loaded = [];
    for (const spec of multiEraSpecs) {
      const full = path.join(multiEraRepoDir, spec.relPath);
      if (fs.existsSync(full)) {
        const raw = fs.readFileSync(full, 'utf-8').replace(/\r\n/g, '\n');
        loaded.push({
          id: spec.id,
          title: spec.title,
          category: spec.category,
          path: spec.relPath,
          description: spec.description,
          code: raw
        });
      }
    }
    if (loaded.length > 0) {
      fs.mkdirSync(path.dirname(sourceSnapshotPath), { recursive: true });
      fs.writeFileSync(sourceSnapshotPath, JSON.stringify(loaded, null, 2), 'utf-8');
      return loaded;
    }
  }

  if (fs.existsSync(sourceSnapshotPath)) {
    return JSON.parse(fs.readFileSync(sourceSnapshotPath, 'utf-8'));
  }

  return [];
}

/*
 * ============================================================================
 * SECTION 4: Client-Side Browser Script Generator (`netscape-ui.js`)
 * ============================================================================
 */

/**
 * Generates `netscape-ui.js` (two-state Light/Dark desktop theme toggle,
 * Quantum OS 98 Holiday desktop chrome sync, and live taskbar clock).
 *
 * @returns {string}
 */
function buildNetscapeClientJs() {
  return `/**
 * @license MIT
 * ============================================================================
 * netscape-ui.js — Client-Side Progressive Enhancement (storetrainer.raggiesoft.com)
 * ============================================================================
 * READ-ALONG TEACHING OVERVIEW (JavaScript 101 — Browser DOM & Theme State):
 *   1. Two-State Desktop Theme Toggle (#theme-toggle): Switches between
 *      "Windows 98 Classic" (Light) and "Windows 2000 Dark" (Dark), saving
 *      manual overrides and unpinning automatically when matched back to OS.
 *   2. Quantum OS 98 Holiday Desktop Sync: Updates the Netscape title bar,
 *      Start button icon, and Holiday tray badge during the holiday window.
 *   3. Live Windows 98 System Tray Clock (#win98-clock): Displays local time
 *      in the bottom-right taskbar tray and refreshes every 30 seconds.
 * ============================================================================
 */
(function () {
  var meta = document.querySelector('meta[name="color-scheme"]');
  var toggleBtn = document.getElementById('theme-toggle');
  var toggleLabel = document.getElementById('theme-toggle-label');
  var titleCaption = document.getElementById('win-titlebar-caption');
  var startIcon = document.getElementById('win98-start-icon');
  var holidayTray = document.getElementById('win98-holiday-tray');
  var clockEl = document.getElementById('win98-clock');

  function isHolidayActive() {
    return document.documentElement.classList.contains('rs-holiday-season');
  }

  function getSystemScheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function getRenderedScheme() {
    var stored = null;
    try {
      stored = localStorage.getItem('color-scheme');
    } catch (e) {}
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return getSystemScheme();
  }

  function syncQuantumHolidayChrome() {
    var holiday = isHolidayActive();
    if (titleCaption) {
      var baseTitle = titleCaption.getAttribute('data-base-title') || 'RaggieSoft StoreTrainer';
      titleCaption.textContent = holiday
        ? baseTitle + ' - Netscape Communicator 4.78 [Quantum OS 98 — Holiday Desktop]'
        : baseTitle + ' - Netscape Communicator 4.78 [Windows 2000 Professional SP4]';
    }
    if (startIcon) {
      startIcon.textContent = holiday ? '🎄' : '🪟';
    }
    if (holidayTray) {
      holidayTray.hidden = !holiday;
    }
  }

  function updateLabel() {
    var current = getRenderedScheme();
    var holiday = isHolidayActive();
    document.documentElement.setAttribute('data-theme', current);
    syncQuantumHolidayChrome();
    if (!toggleLabel) return;
    var stored = null;
    try {
      stored = localStorage.getItem('color-scheme');
    } catch (e) {}
    if (holiday) {
      if (stored === 'light' || stored === 'dark') {
        toggleLabel.textContent = current === 'dark' ? '🎄 Holiday Dark (Pinned)' : '🎄 Holiday Pine (Pinned)';
      } else {
        toggleLabel.textContent = current === 'dark' ? '🎄 Quantum Holiday Dark' : '🎄 Quantum Holiday Pine';
      }
      return;
    }
    if (stored === 'light' || stored === 'dark') {
      toggleLabel.textContent = current === 'dark' ? '🖥️ Win2000 Dark (Pinned)' : '🖥️ Win98 Classic (Pinned)';
    } else {
      toggleLabel.textContent = current === 'dark' ? '🖥️ System (Win2000 Dark)' : '🖥️ System (Win98 Classic)';
    }
  }

  function updateTaskbarClock() {
    if (!clockEl) return;
    try {
      var now = new Date();
      clockEl.textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch (e) {}
  }

  updateLabel();
  updateTaskbarClock();
  setInterval(updateTaskbarClock, 30000);

  window.addEventListener('raggiesoft:holidaychange', updateLabel);
  window.addEventListener('load', updateLabel);

  if (toggleBtn && meta) {
    toggleBtn.addEventListener('click', function () {
      var current = getRenderedScheme();
      var target = current === 'dark' ? 'light' : 'dark';
      var sys = getSystemScheme();
      try {
        if (target === sys) {
          localStorage.removeItem('color-scheme');
          meta.content = 'light dark';
        } else {
          localStorage.setItem('color-scheme', target);
          meta.content = target;
        }
      } catch (e) {
        meta.content = target;
      }
      updateLabel();
    });
  }
})();
`;
}

/*
 * ============================================================================
 * SECTION 5: Reusable HTML Document Shell (`renderNetscapeShell`)
 * ============================================================================
 */

/**
 * Wraps route-specific HTML content inside the shared Netscape Communicator 4.78
 * / Windows 2000 Professional SP4 application window shell.
 *
 * @param {Object} opts
 * @param {string} opts.title
 * @param {string} opts.description
 * @param {string} opts.canonicalPath
 * @param {boolean} [opts.noindex=false]
 * @param {string} opts.bodyHtml
 * @returns {string}
 */
function renderNetscapeShell({ title, description, canonicalPath, noindex = false, bodyHtml }) {
  const safeTitle = escapeHtml(title.slice(0, 60));
  const safeDesc = escapeHtml(description.slice(0, 155));

  const isErrorPage = canonicalPath === '/404';
  const canonicalUrl = `https://storetrainer.raggiesoft.com${canonicalPath === '/' ? '' : canonicalPath}`;
  const robotsMetaHtml = noindex
    ? '\n    <meta name="robots" content="noindex, follow" />'
    : '';
  const canonicalLinkHtml = isErrorPage
    ? ''
    : `\n    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  const ogImage = 'https://assets.raggiesoft.com/storetrainer/screenshots/storetrainer-v2-library-dark.png';

  const navItems = [
    { href: '/', label: '🏠 Home & 1998 Story' },
    { href: '/screenshots', label: '🖼️ Screenshots & Tour' },
    { href: '/source', label: '💾 Source Archive (v1.0 • v1.1 • v2.0)' },
    { href: '/installer', label: '📦 Downloads & Upgrade Guide' }
  ];

  const navHtml = navItems
    .map((item) => {
      const isCurrent = item.href === canonicalPath;
      return `<li><a href="${item.href}" class="win-btn"${isCurrent ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a></li>`;
    })
    .join('\n            ');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <script>
      try {
        var storedScheme = localStorage.getItem('color-scheme');
        document.querySelector('meta[name="color-scheme"]').content = storedScheme ?? 'light dark';
        var resolvedTheme = (storedScheme === 'light' || storedScheme === 'dark')
          ? storedScheme
          : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', resolvedTheme);
      } catch (e) {}
    </script>
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />${robotsMetaHtml}${canonicalLinkHtml}
    <meta property="og:locale" content="en_US" />
    <meta property="og:logo" content="https://assets.raggiesoft.com/common/images/favicons/web-app-manifest-512x512.png" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:image" content="${escapeHtml(ogImage)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(ogImage)}" />
    <meta property="og:image:type" content="${String(ogImage).split(/[?#]/)[0].toLowerCase().endsWith('.png') ? 'image/png' : (String(ogImage).split(/[?#]/)[0].toLowerCase().endsWith('.webp') ? 'image/webp' : 'image/jpeg')}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${safeTitle}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="RaggieSoft StoreTrainer" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
    <meta name="twitter:image:alt" content="${safeTitle}" />
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          '@id': 'https://storetrainer.raggiesoft.com/#software',
          name: 'RaggieSoft StoreTrainer',
          alternateName: 'StoreTrainer.exe / TStore.exe',
          url: 'https://storetrainer.raggiesoft.com',
          downloadUrl: 'https://assets.raggiesoft.com/desktop-apps/windows/apps/storetrainer/releases/v2.0.0/raggiesoft-storetrainer-v2.0.0-setup.exe',
          softwareVersion: '2.0.0',
          applicationCategory: 'UtilitiesApplication, GameApplication',
          operatingSystem: 'Windows',
          license: 'https://opensource.org/licenses/MIT',
          author: {
            '@type': 'Person',
            '@id': 'https://michaelpragsdale.com/#michael-ragsdale',
            name: 'Michael P. Ragsdale',
            url: 'https://michaelpragsdale.com'
          },
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD'
          }
        },
        {
          '@type': 'WebSite',
          '@id': 'https://storetrainer.raggiesoft.com/#website',
          url: 'https://storetrainer.raggiesoft.com',
          name: 'RaggieSoft StoreTrainer Portal'
        },
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: title,
          description: description,
          isPartOf: { '@id': 'https://storetrainer.raggiesoft.com/#website' },
          about: { '@id': 'https://storetrainer.raggiesoft.com/#software' }
        }
      ]
    })}</script>
    <link rel="icon" type="image/png" href="https://assets.raggiesoft.com/raggiesoft-corporate/images/logos/raggiesoft-logo.png" />
    <link rel="stylesheet" href="https://assets.raggiesoft.com/storetrainer/css/win98-netscape.css?v=20261213a" />
    <link rel="stylesheet" href="https://assets.raggiesoft.com/common/css/raggiesoft-network.css?v=20261214b" />
    <!-- Google Analytics 4 (GA4) Telemetry Integration (G-P9RG9JVYB6) + Social Click-ID Attribution -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-P9RG9JVYB6"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      (function () {
        var cfg = {};
        var socialEvt = null;
        try {
          var u = new URL(window.location.href);
          var sp = u.searchParams;
          var ref = (document.referrer || '').toLowerCase();
          var fbSrc = ref.indexOf('instagram.com') !== -1 ? 'instagram' : (ref.indexOf('threads.net') !== -1 ? 'threads' : 'facebook');
          var clickMap = [['fbclid', fbSrc, 'social'], ['mibextid', 'facebook', 'social'], ['sfnsn', 'facebook', 'social'], ['fb_source', 'facebook', 'social'], ['fb_ref', 'facebook', 'social'], ['igshid', 'instagram', 'social'], ['igsh', 'instagram', 'social'], ['ttclid', 'tiktok', 'social'], ['li_fat_id', 'linkedin', 'social'], ['twclid', 'x', 'social'], ['rdt_cid', 'reddit', 'social'], ['msclkid', 'bing', 'cpc']];
          for (var i = 0; i < clickMap.length; i++) {
            if (sp.has(clickMap[i][0])) {
              if (!sp.has('utm_source')) cfg.campaign_source = clickMap[i][1];
              if (!sp.has('utm_medium')) cfg.campaign_medium = clickMap[i][2];
              if (!sp.has('utm_campaign')) cfg.campaign_name = clickMap[i][1] + '_share';
              socialEvt = { social_network: clickMap[i][1], click_id_param: clickMap[i][0], landing_path: u.pathname || '/' };
              break;
            }
          }
          var noiseKeys = ['fbclid', 'mibextid', 'sfnsn', 'fb_action_ids', 'fb_action_types', 'fb_source', 'fb_ref', 'igshid', 'igsh', 'ttclid', 'li_fat_id', 'twclid', 'rdt_cid', 'msclkid'];
          var stripped = false;
          for (var j = 0; j < noiseKeys.length; j++) { if (sp.has(noiseKeys[j])) { sp.delete(noiseKeys[j]); stripped = true; } }
          if (stripped) {
            var cleanQuery = sp.toString();
            var cleanRel = u.pathname + (cleanQuery ? '?' + cleanQuery : '') + u.hash;
            cfg.page_location = u.origin + cleanRel;
            var cleanBar = function () { try { if (window.history && typeof window.history.replaceState === 'function') window.history.replaceState(window.history.state, '', cleanRel); } catch (e2) {} };
            if (document.readyState === 'complete') cleanBar(); else window.addEventListener('load', cleanBar, { once: true });
          }
        } catch (e) {}
        gtag('config', 'G-P9RG9JVYB6', cfg);
        if (socialEvt) gtag('event', 'social_click_arrival', socialEvt);
      })();
    </script>
  </head>
  <body>
    <a href="#content" class="skip-link">Skip to main document content</a>

    <nav class="rs-network-bar" aria-label="RaggieSoft Ecosystem Network">
      <div class="rs-network-bar-inner">
        <span class="rs-network-label">✦ RaggieSoft Network:</span>
        <ul class="rs-network-links">
          <li><a href="https://raggiesoft.com">🌐 Hub</a></li>
          <li><a href="https://nebulae.raggiesoft.com">🌌 Nebulae</a></li>
          <li><a href="https://music.raggiesoft.com">🎧 Music</a></li>
          <li><a href="https://books.raggiesoft.com">📚 Books</a></li>
          <li><a href="https://stardust.raggiesoft.com">🚀 Stardust</a></li>
          <li><a href="https://engineroom.raggiesoft.com">⚙️ Engine Room</a></li>
          <li><a href="https://corporate.raggiesoft.com">🏢 Corporate</a></li>
          <li><a href="https://storetrainer.raggiesoft.com" aria-current="page" class="is-active">💾 StoreTrainer</a></li>
          <li><a href="https://michaelpragsdale.com">👔 Portfolio &amp; Resume</a></li>
        </ul>
      </div>
    </nav>

    <div class="win98-desktop-workspace">
      <div class="netscape-window win-outset" role="region" aria-label="Netscape Communicator 4.78 — RaggieSoft StoreTrainer Portal">
        <!-- Win2000 / Quantum OS 98 Title Bar -->
        <header class="win-titlebar" role="banner">
          <div class="win-titlebar-left">
            <span aria-hidden="true">🖳</span>
            <span id="win-titlebar-caption" class="win-titlebar-text" data-base-title="${safeTitle}">${safeTitle} - Netscape Communicator 4.78 [Windows 2000 Professional SP4]</span>
          </div>
          <button
            type="button"
            class="win-btn win-mobile-menu-btn"
            data-rs-mobile-toggle
            data-open-label="Open StoreTrainer menu"
            data-close-label="Close StoreTrainer menu"
            aria-expanded="false"
            aria-controls="header-navigation-panel"
            aria-label="Open StoreTrainer menu"
          >
            <span aria-hidden="true">☰</span>
            <span>Menu</span>
          </button>
          <div class="win-titlebar-controls" aria-hidden="true">
            <span class="win-ctrl-box">_</span>
            <span class="win-ctrl-box">□</span>
            <span class="win-ctrl-box">×</span>
          </div>
        </header>

        <div id="header-navigation-panel" data-rs-collapsible="true" class="netscape-chrome-drawer">
          <!-- Menu Bar -->
          <div class="netscape-menubar" role="navigation" aria-label="Application Menu Bar">
            <ul class="netscape-menu-items">
              <li><a href="/"><u>F</u>ile</a></li>
              <li><a href="/screenshots"><u>S</u>creenshots</a></li>
              <li><a href="/source"><u>E</u>dit / Source</a></li>
              <li><a href="/installer"><u>D</u>ownloads</a></li>
              <li class="menu-item-crosssite"><a href="https://raggiesoft.com"><u>H</u>ub</a></li>
              <li class="menu-item-crosssite"><a href="https://music.raggiesoft.com"><u>M</u>usic</a></li>
              <li class="menu-item-crosssite"><a href="https://books.raggiesoft.com"><u>B</u>ooks</a></li>
              <li class="menu-item-crosssite"><a href="https://stardust.raggiesoft.com"><u>S</u>tardust</a></li>
              <li class="menu-item-crosssite"><a href="https://engineroom.raggiesoft.com"><u>L</u>abel</a></li>
              <li class="menu-item-crosssite"><a href="https://corporate.raggiesoft.com/projects/storetrainer"><u>C</u>orporate</a></li>
              <li class="menu-item-crosssite"><a href="https://michaelpragsdale.com"><u>A</u>rchitect</a></li>
              <li class="menu-item-crosssite"><a href="https://nebulae.raggiesoft.com"><u>N</u>ebulae Sitemap</a></li>
            </ul>
            <span class="netscape-era-note">Born in 1998 • v1.0 Pre-AI • v1.1 Retro PC • v2.0 Modern Desktop</span>
          </div>

          <!-- Navigation Toolbar -->
          <nav class="netscape-toolbar" aria-label="Primary StoreTrainer Navigation">
            <ul class="netscape-nav-list">
              ${navHtml}
              <li>
                <button
                  type="button"
                  id="theme-toggle"
                  class="win-btn"
                  aria-label="Toggle between classic light desktop theme and dark desktop theme"
                >
                  <span id="theme-toggle-label">🖥️ Theme</span>
                </button>
              </li>
              <li class="nav-item-primary-download">
                <a href="https://github.com/raggiesoft/storetrainer" target="_blank" rel="noopener noreferrer" class="win-btn win-btn-primary">
                  🗂️ GitHub Repository (v1.0 • v1.1 • v2.0)
                </a>
              </li>
            </ul>
            <div class="netscape-throbber" aria-hidden="true" title="Netscape Communicator">N</div>
          </nav>

          <!-- Location / Address Bar -->
          <div class="netscape-locationbar">
            <strong>Netsite:</strong>
            <div class="location-input win-inset" aria-label="Current URL">${escapeHtml(canonicalUrl)}</div>
            <a href="https://raggiesoft.com" class="win-btn location-hub-btn">🌐 RaggieSoft Hub</a>
          </div>
        </div>

        <!-- Sunken Document Viewport -->
        <main id="content" class="netscape-viewport win-inset" tabindex="-1">
          <div class="quantum-holiday-callout" role="note" aria-label="Quantum OS 98 Holiday Desktop Theme">
            <span><strong>🎄 Quantum OS 98 — Holiday Desktop Pack:</strong> Evergreen Pine &amp; Holly Crimson desktop colors are active for the holiday season.</span>
            <span>Happy Holidays from RaggieSoft!</span>
          </div>
          ${bodyHtml}
        </main>

        <!-- Netscape Status Bar & Global Legal Footer -->
        <footer class="netscape-statusbar" role="contentinfo">
          <div class="status-cell">🔒 Secure Connection • Document: Done</div>
          <div class="status-cell">
            Code: <a href="https://opensource.org/licenses/MIT" target="_blank" rel="noopener noreferrer">MIT License</a> |
            Docs: <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
          </div>
        </footer>
      </div>

      <!-- Global Fictitious Disclaimer & Network Links Outside Window Frame -->
      <div class="netscape-window win-outset netscape-footer-card">
        <p style="margin: 0 0 0.5rem;">
          <strong>RaggieSoft Ecosystem Links:</strong>
          <a href="https://raggiesoft.com">RaggieSoft Hub</a> •
          <a href="https://launcher.raggiesoft.com">RaggieSoft Launcher</a> •
          <a href="https://corporate.raggiesoft.com">RaggieSoft Media</a> •
          <a href="https://michaelpragsdale.com">Michael P. Ragsdale Portfolio</a> •
          <a href="https://music.raggiesoft.com">The Listening Room</a> •
          <a href="https://books.raggiesoft.com">RaggieSoft Book Reader</a> •
          <a href="https://backstage.raggiesoft.com">RaggieSoft Backstage</a> •
          <a href="https://lore.raggiesoft.com">Lore Omnibus</a> •
          <a href="https://engineroom.raggiesoft.com">Engine Room Records</a> •
          <a href="https://stardust.raggiesoft.com">The Stardust Engine</a> •
          <a href="https://nebulae.raggiesoft.com">The RaggieSoft Nebulae</a> •
          <a href="https://raggiesoft.com/about/privacy">Privacy Policy</a> •
          <a href="https://raggiesoft.com/about/terms">Terms of Service</a> •
          <a href="https://raggiesoft.com/about/ai-disclaimer">AI &amp; Creative Process | RaggieSoft Governance</a>
        </p>
        <p style="margin: 0;">
          <strong>Fictitious Persons &amp; Entities Disclaimer:</strong> While <strong>RaggieSoft StoreTrainer</strong> is a real-world desktop utility authored by <strong>Michael P. Ragsdale</strong>, all narrative characters, bands, biographies, universities (including Commonwealth Polytechnic Institute / CPI, Virginia Dominion University / VDU, The Forgers, and The Crucible), corporations (including OmniCorp, Apex Records, Prairie Coachworks, and Sainte-Claire), transit agencies (Blue Ridge Transit and Coastal Virginia Transit Authority), in-universe legal filings, and any entity with <strong>&ldquo;LLC&rdquo;</strong>, <strong>&ldquo;Trust&rdquo;</strong>, or <strong>&ldquo;Holdings&rdquo;</strong> in its name across the wider RaggieSoft network are works of fiction. Any resemblance to actual persons (living or dead), businesses, institutions, or events is purely coincidental.
        </p>
      </div>
    </div>

    <!-- Classic Desktop Taskbar -->
    <div class="win98-taskbar win-outset" role="region" aria-label="Classic Desktop Taskbar">
      <div class="win98-taskbar-left">
        <a href="/" class="win-btn win98-start-btn">
          <span id="win98-start-icon" aria-hidden="true">🪟</span>
          <span>Start</span>
        </a>
        <span class="win98-task-tab win-inset">
          <span aria-hidden="true">💾</span>
          <span>RaggieSoft StoreTrainer (1998–2026)</span>
        </span>
      </div>
      <div class="win98-systray win-inset" aria-label="Desktop Status Tray">
        <span id="win98-holiday-tray" hidden><span aria-hidden="true">🎄</span> <span class="win98-holiday-tray-label">Holiday Desktop</span></span>
        <span id="win98-clock">12:00 PM</span>
      </div>
    </div>

    <script src="https://assets.raggiesoft.com/storetrainer/js/netscape-ui.js?v=20261202a" defer></script>
    <script src="https://assets.raggiesoft.com/common/js/raggiesoft-portal-i18n.js?v=20261214b" defer></script>
    <script src="https://assets.raggiesoft.com/common/js/raggiesoft-network.js?v=20261214b" defer></script>
  </body>
</html>`;
}

/*
 * ============================================================================
 * SECTION 6: Route Page Renderers (`/`, `/screenshots`, `/source`, `/installer`)
 * ============================================================================
 */

/**
 * Helper rendering a screenshot `<figure>` card pointing to the shared assets host.
 *
 * @param {{file: string, title: string, badge: string, wide: boolean, caption: string}} item
 * @returns {string}
 */
function renderScreenshotCard(item) {
  const imgUrl = `https://assets.raggiesoft.com/storetrainer/screenshots/${item.file}`;
  return `
      <figure class="retro-dialog-card screenshot-card${item.wide ? ' screenshot-card-wide' : ''}">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem;">
          <strong style="color: var(--doc-heading);">${escapeHtml(item.title)}</strong>
          <span class="roadmap-badge">${escapeHtml(item.badge)}</span>
        </div>
        <a href="${escapeHtml(imgUrl)}" target="_blank" rel="noopener noreferrer" class="screenshot-frame" aria-label="Open full-resolution screenshot: ${escapeHtml(item.title)}">
          <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)} — ${escapeHtml(item.caption)}" loading="lazy" />
        </a>
        <figcaption class="screenshot-caption">${escapeHtml(item.caption)}</figcaption>
      </figure>`;
}

/**
 * Compiles `/index.html` — The main StoreTrainer portal featuring the 1998
 * Visual Basic 6.0 origin story, live screenshots preview, edition matrix,
 * `.stfx` / `.stf` overview, feature wishlist, and multi-track roadmap.
 *
 * @param {Array<{id: string, title: string, category: string, path: string, description: string, code: string}>} sourceFiles
 * @returns {string}
 */
function renderHomePage(sourceFiles) {
  const heroShotsHtml = [SCREENSHOT_ITEMS[1], SCREENSHOT_ITEMS[2], SCREENSHOT_ITEMS[3]]
    .map(renderScreenshotCard)
    .join('\n');

  const bodyHtml = `
    <div class="retro-banner">
      <h1>RaggieSoft StoreTrainer — Born in 1998, Built for Classic &amp; Modern PC Gaming</h1>
      <p style="margin: 0 0 0.85rem; font-size: 1.02rem;">
        <strong>RaggieSoft StoreTrainer</strong> is a free desktop game and companion trainer organizer created by <strong>Michael P. Ragsdale</strong>. Pair your favorite classic and modern PC games with their companion <strong>game trainers (cheat utilities)</strong>, downloaded <code>.zip</code> trainer archives, <strong>StoreScript</strong> save-game boosters, automatic save-game backups, classic <code>.NFO</code> ASCII art readmes, and floating Always-On-Top shortcut cheat cards.
      </p>
      <div class="hero-cta-row">
        <a href="https://assets.raggiesoft.com/desktop-apps/windows/apps/storetrainer/releases/v2.0.0/raggiesoft-storetrainer-v2.0.0-setup.exe" class="win-btn win-btn-primary">
          📥 Download StoreTrainer 2.0 Setup (2.2 MB)
        </a>
        <a href="https://assets.raggiesoft.com/storetrainer/tssetup110.exe" class="win-btn">
          💾 Classic Retro Setup: tssetup110.exe (v1.1 • Windows 95+)
        </a>
        <a href="/screenshots" class="win-btn">
          🖼️ View All 6 App Screenshots →
        </a>
        <a href="/installer" class="win-btn">
          📦 Offline &amp; All Downloads →
        </a>
      </div>
    </div>

    <section class="retro-dialog-card" style="margin-bottom: 1.5rem;" aria-labelledby="origin-story-heading">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0.5rem;">
        <h2 id="origin-story-heading" style="margin-top: 0; border: 0;">The 1998 Visual Basic 6.0 Origin Story</h2>
        <span class="roadmap-badge">1998 → 2020 → Today</span>
      </div>
      <p style="margin-top: 0.25rem;">
        Back in <strong>1998</strong>, <strong>StoreTrainer</strong> was the very first computer program Michael P. Ragsdale ever started building in <strong>Microsoft Visual Basic 6.0</strong> — born out of a simple everyday annoyance: keeping downloaded single-player PC game trainers matched up with the right game folders and command-line flags without cluttering the desktop.
      </p>
      <p>
        That original 1998 source code was lost to old hard drives long ago. Between <strong>2018 and 2020</strong> — years before modern AI coding tools existed — Michael sat down inside a <strong>Windows 2000 Professional SP4</strong> setup and rebuilt <strong>StoreTrainer Version 1.0</strong> completely by hand from memory in Visual Basic 6.0, right down to the classic wrench icon from Visual Studio 6.0&rsquo;s graphics library.
      </p>
      <p style="margin-bottom: 0;">
        Today, StoreTrainer honors every chapter of that history: <strong>Version 1.0</strong> remains frozen forever as a byte-for-byte pre-AI historical archive; <strong>Version 1.1</strong> continues the genuine Visual Basic 6.0 SP6 + Wizard95-style setup line for retro gaming PCs all the way back to <strong>Windows 95</strong>; and <strong>Version 2.0</strong> brings StoreTrainer to modern Windows desktops with zero extra software prerequisites, automatic non-destructive StoreFile upgrades, and a <strong>1998 Compact Mode (<code>Ctrl+M</code>)</strong> toggle that brings back that original single-window spirit in one keystroke.
      </p>
    </section>

    <section aria-labelledby="home-screenshots-heading">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0.5rem;">
        <h2 id="home-screenshots-heading" style="margin-top: 0;">Inside StoreTrainer 2.0 — Live Desktop Tour</h2>
        <a href="/screenshots" class="win-btn">🖼️ Open Full 6-Photo Screenshot Gallery →</a>
      </div>
      <div class="screenshot-grid">
        ${heroShotsHtml}
      </div>
    </section>

    <div class="retro-grid-2">
      <section class="retro-dialog-card" aria-labelledby="editions-heading">
        <h2 id="editions-heading" style="margin-top: 0;">Office 97 → Office 2000 Seamless Upgrade</h2>
        <p>
          <strong>Upgrading from StoreTrainer 1.0 or 1.1 to 2.0:</strong> Modeled after how Microsoft Office 2000 smoothly upgraded Office 97 without making you run an old uninstaller first, StoreTrainer 2.0&rsquo;s setup wizard automatically detects classic v1.0 or v1.1 installations, quietly replaces the old program files with full automatic rollback protection if you cancel, and leaves shared classic system components untouched.
        </p>
        <p style="margin-bottom: 0;">
          <strong>Non-Destructive StoreFile Upgrade Wizard:</strong> Just like <code>.doc</code> evolved into <code>.docx</code>, StoreTrainer 2.0 imports your classic <code>My StoreFiles\\*.stf</code> profiles into modern <code>Documents\\StoreFiles\\*.stfx</code> profiles while keeping every original <code>.stf</code> file 100% intact.
        </p>
      </section>

      <section class="retro-dialog-card" aria-labelledby="sfile-spec-heading">
        <h2 id="sfile-spec-heading" style="margin-top: 0;">Modern <code>.stfx</code> &amp; Classic <code>.stf</code> Profiles</h2>
        <p>
          Each modern <code>.stfx</code> profile stores multiple trainer slots, StoreScript save-game boosters, save backup settings, classic processor core limits, and shortcut cheat sheets in clean, readable text:
        </p>
        <pre class="code-viewer" style="max-height: 215px; margin: 0;">{
  "schemaVersion": "2.0",
  "displayName": "Ad Astra: Orbital Command",
  "category": "Space Strategy",
  "autoCloseTrainerOnGameExit": true,
  "backupSavesBeforeLaunch": true,
  "gamePath": "C:\\\\Games\\\\AdAstraOrbital\\\\OrbitalCommand.exe",
  "trainers": [
    { "label": "+8 Campaign &amp; Fleet Trainer", "path": "C:\\\\Games\\\\AdAstraOrbital\\\\OrbitalTrn.exe" }
  ],
  "hotkeys": [
    { "keys": "Numpad 1", "effect": "Unlimited Campaign Credits" }
  ]
}</pre>
      </section>
    </div>

    <section aria-labelledby="os-matrix-heading">
      <h2 id="os-matrix-heading">Choose the Right Edition for Your PC</h2>
      <div class="table-wrapper" style="--label-2: 'Supported PCs'; --label-3: 'Highlights &amp; Downloads';">
        <table class="retro-table">
          <thead>
            <tr>
              <th scope="col">StoreTrainer Edition</th>
              <th scope="col">Supported PCs</th>
              <th scope="col">Highlights &amp; Downloads</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>StoreTrainer 2.0 (Modern Native Edition)</strong></td>
              <td>Modern Windows Desktops &amp; Laptops (Standalone Setup or via <a href="https://launcher.raggiesoft.com"><strong>RaggieSoft Launcher</strong></a>)</td>
              <td>Zero extra runtime downloads required! Includes searchable Two-Column Library, <code>Ctrl+M</code> 1998 Compact Mode, <strong>StoreScript</strong> save-game patcher, Trainer <code>.ZIP</code> unpacker, Save-Game Backup insurance, <code>.NFO</code> ASCII art viewer, Floating Cheat Card, offline <code>F1</code> User Guide, and automatic upgrade from v1.0/v1.1. Download <a href="https://assets.raggiesoft.com/desktop-apps/windows/apps/storetrainer/releases/v2.0.0/raggiesoft-storetrainer-v2.0.0-setup.exe"><strong>StoreTrainer 2.0 Setup (2.2 MB)</strong></a> or <a href="https://assets.raggiesoft.com/desktop-apps/windows/apps/storetrainer/releases/v2.0.0/raggiesoft-storetrainer-v2.0.0-offline-setup.exe"><strong>Offline Full Setup (6.7 MB)</strong></a>.</td>
            </tr>
            <tr>
              <td><strong>StoreTrainer 1.1 (Classic Retro Edition)</strong></td>
              <td>Windows 95, 98, ME, NT 4.0 SP3+, Windows 2000 SP4, XP, Vista, 7, 8.1, and newer</td>
              <td>Compiled natively in Visual Basic 6.0 SP6 with InstallSpiderUI Wizard95 setup! Adds <strong>Play Game Only</strong> (<code>Ctrl+G</code> &amp; <code>/g</code>), <code>/l</code> &amp; <code>/e</code> switches, 0–30s launch delay, and Recent StoreFiles. Download <a href="https://assets.raggiesoft.com/storetrainer/tssetup110.exe"><strong>tssetup110.exe</strong></a> (full setup) or <a href="https://assets.raggiesoft.com/storetrainer/tspatch110.exe"><strong>tspatch110.exe</strong></a> (v1.0 → v1.1 patch).</td>
            </tr>
            <tr>
              <td><strong>StoreTrainer 1.0 (Pre-AI Historical Archive)</strong></td>
              <td>Preserved byte-for-byte on <a href="https://github.com/raggiesoft/storetrainer" target="_blank" rel="noopener noreferrer">GitHub</a> &amp; <a href="https://assets.raggiesoft.com/storetrainer/tssetup100.exe">tssetup100.exe</a></td>
              <td>100% untouched 2018–2020 memory reconstruction of Michael&rsquo;s lost 1998 first Visual Basic 6.0 program (annotated tag <code>v1.0.0-pre-ai</code>).</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section aria-labelledby="roadmap-heading">
      <h2 id="roadmap-heading">Multi-Track Roadmap &amp; Upcoming Feature Ideas</h2>
      <div class="retro-grid-2">
        <div class="retro-dialog-card">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
            <h3 style="margin: 0;">Modern Desktop Track (v2.0 → v2.x+)</h3>
            <span class="roadmap-badge">Active Flagship</span>
          </div>
          <ul style="margin: 0; padding-left: 1.2rem;">
            <li><strong>Shipped in v2.0:</strong> Native instant-launch desktop engine, Two-Column Library + <code>Ctrl+M</code> 1998 Compact Mode, 3-Step <code>.stf</code> Upgrade Wizard, <strong>StoreScript</strong> save-game patcher, Trainer <code>.ZIP</code> unpacker, rolling Save-Game Backups, <code>.NFO</code> ASCII box-art reader, Floating Cheat Card, processor core limiter for classic games, and offline <code>F1</code> User Guide.</li>
            <li><strong>Planned for v2.1 — Portable Game-Drive Mode:</strong> Store relative paths when your games and StoreFiles live together on an external USB SSD so profiles move seamlessly between desktop and laptop PCs.</li>
            <li><strong>Planned for v2.2 — Gamepad Cheat Card &amp; Display Restore:</strong> Optional controller button notes on the Floating Cheat Card plus automatic desktop screen-resolution restore if an early-2000s fullscreen game exits at 800&times;600.</li>
            <li><strong>Planned for v2.3 — Starter StoreScript Templates:</strong> Built-in wizard templates for creating safe JSON, INI, and binary save-file boosters with automatic checksum updates.</li>
          </ul>
        </div>

        <div class="retro-dialog-card">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
            <h3 style="margin: 0;">Classic Retro PC Track (v1.1 → v1.x)</h3>
            <span class="roadmap-badge">Windows 95–2000 Preservation</span>
          </div>
          <ul style="margin: 0; padding-left: 1.2rem;">
            <li><strong>Shipped in v1.1:</strong> Native Visual Basic 6.0 SP6 build preserving Windows 95 compatibility, <em>Play Game Only</em> button &amp; <code>/g</code> Explorer verb, <code>/l</code> silent launch, 0–30s launch delay, Recent StoreFiles menu, and digitally signed <code>tssetup110.exe</code> &amp; <code>tspatch110.exe</code> installers.</li>
            <li><strong>Planned for v1.2 — Drive-Letter Batch Relocator:</strong> Update <code>C:\\Games</code> to <code>D:\\Games</code> across an entire folder of classic <code>.stf</code> StoreFiles when swapping retro hard drives or CompactFlash cards.</li>
            <li><strong>Planned for v1.2 — Classic Offline Help File:</strong> Companion vintage <code>.hlp</code> topic guide for offline Windows 95, Windows 98 SE, and Windows 2000 retro gaming rigs.</li>
            <li><strong>Permanent Pledge:</strong> Version 1.0 (<code>tssetup100.exe</code> and <code>archive/pre-ai-vb6/</code>) will never be modified, standing permanently as hand-coded pre-AI proof.</li>
          </ul>
        </div>
      </div>
    </section>
  `;

  return renderNetscapeShell({
    title: 'RaggieSoft StoreTrainer | Born in 1998 • Game & Trainer Hub',
    description: 'Born in 1998 in Visual Basic 6.0: organize PC games, companion trainers, StoreScript save boosters, save backups, and cheat cards on retro and modern PCs.',
    canonicalPath: '/',
    bodyHtml
  });
}

/**
 * Compiles `/screenshots/index.html` — Full 6-photo visual tour of StoreTrainer 2.0
 * (Daylight & Midnight Dark themes, 1998 Compact Mode, StoreScript Save-Game Patcher,
 * Classic .NFO ASCII Art Reader, and Floating Cheat Card).
 *
 * @returns {string}
 */
function renderScreenshotsPage() {
  const allShotsHtml = SCREENSHOT_ITEMS.map(renderScreenshotCard).join('\n');

  const bodyHtml = `
    <h1>StoreTrainer 2.0 Screenshots &amp; Visual Feature Tour</h1>
    <p>
      Explore real desktop screenshots captured directly from <strong>RaggieSoft StoreTrainer 2.0</strong> — showcasing both the modern searchable Two-Column Library (in Daylight Silver &amp; Teal and Midnight Teal Dark), the nostalgic <strong>Classic 1998 Single-Window Compact Mode (<code>Ctrl+M</code>)</strong>, the built-in <strong>StoreScript Save-Game Patcher</strong>, the <strong>Classic <code>.NFO</code> ASCII Art Reader</strong>, and the <strong>Always-On-Top Shortcut Cheat Card</strong>. Click any screenshot to open its full-resolution image.
    </p>
    <div class="retro-banner">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem;">
        <span><strong>Tip:</strong> Every game title shown in these screenshots (<em>Ad Astra: Orbital Command</em>, <em>Ironstone Tactics &rsquo;99</em>, <em>Prairie Coachworks Dispatch</em>, and <em>Starlight Drift 2000</em>) hails from original RaggieSoft creative worlds!</span>
        <a href="/installer" class="win-btn win-btn-primary">📦 Downloads &amp; Upgrade Guide →</a>
      </div>
    </div>
    <div class="screenshot-grid">
      ${allShotsHtml}
    </div>
  `;

  return renderNetscapeShell({
    title: 'Screenshots & Visual Tour | RaggieSoft StoreTrainer',
    description: 'See real screenshots of RaggieSoft StoreTrainer 2.0: Daylight & Dark themes, 1998 Compact Mode, StoreScript save patcher, .NFO reader, and Cheat Card.',
    canonicalPath: '/screenshots',
    bodyHtml
  });
}

/**
 * Compiles `/source/index.html` — Multi-generation open-source code browser
 * spanning StoreTrainer 2.0, Classic v1.1, and the untouched Pre-AI v1.0 Archive.
 *
 * @param {Array<{id: string, title: string, category: string, path: string, description: string, code: string}>} sourceFiles
 * @returns {string}
 */
function renderSourcePage(sourceFiles) {
  const appFiles = sourceFiles.filter((f) => f.category !== 'Setup & Upgrade Scripts');

  const tocHtml = appFiles
    .map(
      (f) =>
        `<li><a href="#${escapeHtml(f.id)}"><strong>${escapeHtml(f.path)}</strong></a> — ${escapeHtml(f.description)}</li>`
    )
    .join('\n          ');

  const filesHtml = appFiles
    .map(
      (f) => `
      <section id="${escapeHtml(f.id)}" class="retro-dialog-card" style="margin-bottom: 1.5rem;" aria-labelledby="heading-${escapeHtml(f.id)}">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0.5rem;">
          <h2 id="heading-${escapeHtml(f.id)}" style="margin: 0; border: 0;">${escapeHtml(f.title)}</h2>
          <span class="roadmap-badge">${escapeHtml(f.category)}</span>
        </div>
        <p style="margin: 0.4rem 0 0.75rem;">${escapeHtml(f.description)}</p>
        <pre class="code-viewer"><code>${escapeHtml(f.code)}</code></pre>
      </section>`
    )
    .join('\n');

  const bodyHtml = `
    <h1>StoreTrainer Source Code Archive (v2.0 Modern • v1.1 Retro • v1.0 Pre-AI)</h1>
    <p>
      Explore the complete open-source evolution of <strong>RaggieSoft StoreTrainer</strong> — from the untouched 2018–2020 pre-AI Visual Basic 6.0 reconstruction of Michael P. Ragsdale&rsquo;s first 1998 program, to Classic Retro Edition v1.1, to StoreTrainer 2.0 and its sample <strong>StoreScript</strong> save-game boosters. Browse the full repository on <a href="https://github.com/raggiesoft/storetrainer" target="_blank" rel="noopener noreferrer">GitHub (raggiesoft/storetrainer)</a> under the <a href="https://opensource.org/licenses/MIT" target="_blank" rel="noopener noreferrer">MIT License</a>.
    </p>
    <div class="retro-banner">
      <h2 style="margin-top: 0;">Source File Index (${appFiles.length} Modules &amp; Sample Scripts)</h2>
      <ul style="margin: 0; padding-left: 1.25rem;">
        ${tocHtml}
      </ul>
    </div>
    ${filesHtml}
  `;

  return renderNetscapeShell({
    title: 'Source Code Archive (1998–2026) | RaggieSoft StoreTrainer',
    description: 'Inspect the open-source C++20, StoreScript, and Visual Basic 6.0 code across StoreTrainer 2.0, Classic Retro v1.1, and the Pre-AI v1.0 Archive.',
    canonicalPath: '/source',
    bodyHtml
  });
}

/**
 * Compiles `/installer/index.html` — Downloads, Office 97 -> Office 2000
 * upgrade explanation, and setup scripts across v2.0, Classic v1.1, and Pre-AI v1.0.
 *
 * @param {Array<{id: string, title: string, category: string, path: string, description: string, code: string}>} sourceFiles
 * @returns {string}
 */
function renderInstallerPage(sourceFiles) {
  const setupFiles = sourceFiles.filter((f) => f.category === 'Setup & Upgrade Scripts');

  const filesHtml = setupFiles
    .map(
      (f) => `
      <section id="${escapeHtml(f.id)}" class="retro-dialog-card" style="margin-bottom: 1.5rem;" aria-labelledby="heading-${escapeHtml(f.id)}">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0.5rem;">
          <h2 id="heading-${escapeHtml(f.id)}" style="margin: 0; border: 0;">${escapeHtml(f.title)}</h2>
          <span class="roadmap-badge">${escapeHtml(f.category)}</span>
        </div>
        <p style="margin: 0.4rem 0 0.75rem;">${escapeHtml(f.description)}</p>
        <pre class="code-viewer"><code>${escapeHtml(f.code)}</code></pre>
      </section>`
    )
    .join('\n');

  const bodyHtml = `
    <h1>Downloads, Setup &amp; Seamless Upgrade Scripts (v2.0 • Classic v1.1 • Pre-AI v1.0)</h1>
    <p>
      Download the right edition of <strong>RaggieSoft StoreTrainer</strong> for your computer and inspect how StoreTrainer handles both vintage Windows 95–compatible retro installations and automatic in-place upgrades to StoreTrainer 2.0.
    </p>
    <div class="retro-banner">
      <h2 style="margin-top: 0;">Direct Downloads &amp; Seamless Upgrade Paths</h2>
      <p style="margin-bottom: 0.75rem;">
        <strong>Modern Windows PCs (StoreTrainer 2.0):</strong> Features a classic teal full-screen setup wizard with Typical, Compact, Complete, and Custom options — and automatically upgrades existing StoreTrainer 1.0 or 1.1 installations in place while keeping your saved <code>My StoreFiles</code> untouched!<br />
        <strong>Retro Gaming PCs (Windows 95, 98, ME, NT 4.0 &amp; Windows 2000):</strong> Download digitally signed <strong>StoreTrainer 1.1</strong> below, or grab the untouched 2020 pre-AI <strong>v1.0</strong> setup for historical preservation.
      </p>
      <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
        <a href="https://assets.raggiesoft.com/desktop-apps/windows/apps/storetrainer/releases/v2.0.0/raggiesoft-storetrainer-v2.0.0-setup.exe" class="win-btn win-btn-primary">
          📥 Download StoreTrainer 2.0 Setup (2.2 MB)
        </a>
        <a href="https://assets.raggiesoft.com/desktop-apps/windows/apps/storetrainer/releases/v2.0.0/raggiesoft-storetrainer-v2.0.0-offline-setup.exe" class="win-btn">
          📦 StoreTrainer 2.0 Offline Full Setup (6.7 MB)
        </a>
        <a href="https://assets.raggiesoft.com/desktop-apps/windows/apps/storetrainer/releases/v2.0.0/raggiesoft-storetrainer-installer-vpat-2.5.html" class="win-btn">
          📋 Accessibility Report (v2.0)
        </a>
        <a href="https://assets.raggiesoft.com/storetrainer/tssetup110.exe" class="win-btn">
          💾 Classic v1.1 Full Setup: tssetup110.exe (4.2 MB)
        </a>
        <a href="https://assets.raggiesoft.com/storetrainer/tspatch110.exe" class="win-btn">
          🔧 Classic v1.0 → v1.1 Patcher: tspatch110.exe (196 KB)
        </a>
        <a href="https://assets.raggiesoft.com/storetrainer/tssetup100.exe" class="win-btn">
          🏛️ Frozen Pre-AI Archive: tssetup100.exe (v1.0 • 2020)
        </a>
      </div>
    </div>
    ${filesHtml}
  `;

  return renderNetscapeShell({
    title: 'Downloads & Upgrade Scripts | RaggieSoft StoreTrainer',
    description: 'Download RaggieSoft StoreTrainer v0.1.0, Classic Retro v1.1 (tssetup110.exe & tspatch110.exe), or the frozen v1.0 archive, and inspect the upgrade scripts.',
    canonicalPath: '/installer',
    bodyHtml
  });
}

/*
 * ============================================================================
 * SECTION 7: Master Build Orchestrator & Local Preview Server
 * ============================================================================
 */

/**
 * Builds the complete static site into `./dist` and syncs shared CSS/JS/screenshots.
 */
function buildStoreTrainerSite() {
  const sourceFiles = loadStoreTrainerSourceFiles();

  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });

  const cssContent = fs.readFileSync(
    path.join(projectRoot, 'src', 'styles', 'win98-netscape.css'),
    'utf-8'
  );
  const clientJsContent = buildNetscapeClientJs();
  writeDistFile('assets/win98-netscape.css', cssContent);
  writeDistFile('assets/netscape-ui.js', clientJsContent);

  const workspaceRoot = path.resolve(projectRoot, '..', '..', '..');
  const sharedCdnCssDir = path.join(workspaceRoot, 'raggiesoft-assets', 'storetrainer', 'css');
  const sharedCdnJsDir = path.join(workspaceRoot, 'raggiesoft-assets', 'storetrainer', 'js');
  const sharedShotsDir = path.join(workspaceRoot, 'raggiesoft-assets', 'storetrainer', 'screenshots');
  fs.mkdirSync(sharedCdnCssDir, { recursive: true });
  fs.mkdirSync(sharedCdnJsDir, { recursive: true });
  fs.writeFileSync(path.join(sharedCdnCssDir, 'win98-netscape.css'), cssContent, 'utf-8');
  fs.writeFileSync(path.join(sharedCdnJsDir, 'netscape-ui.js'), clientJsContent, 'utf-8');

  // Mirror PNG screenshots into `./dist/assets/screenshots/` for offline `--serve` previews
  if (fs.existsSync(sharedShotsDir)) {
    const localShotsOut = path.join(distDir, 'assets', 'screenshots');
    fs.mkdirSync(localShotsOut, { recursive: true });
    for (const item of SCREENSHOT_ITEMS) {
      const srcPng = path.join(sharedShotsDir, item.file);
      if (fs.existsSync(srcPng)) {
        fs.copyFileSync(srcPng, path.join(localShotsOut, item.file));
      }
    }
  }

  writeDistFile('index.html', renderHomePage(sourceFiles));
  writeDistFile('screenshots/index.html', renderScreenshotsPage());
  writeDistFile('source/index.html', renderSourcePage(sourceFiles));
  writeDistFile('installer/index.html', renderInstallerPage(sourceFiles));
  writeDistFile(
    '404.html',
    renderNetscapeShell({
      title: 'Page Not Found | RaggieSoft StoreTrainer',
      description: 'The requested RaggieSoft StoreTrainer page could not be found.',
      canonicalPath: '/404',
      noindex: true,
      bodyHtml: `
        <div class="retro-banner">
          <h1>Page Not Found — RaggieSoft StoreTrainer</h1>
          <p style="margin: 0 0 0.85rem;">
            The StoreTrainer page or link you requested could not be found. Choose one of the sections below to explore StoreTrainer&rsquo;s 1998 origin story, screenshots, downloads, or open-source code archive.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
            <a href="/" class="win-btn win-btn-primary">🏠 Home &amp; 1998 Origin Story</a>
            <a href="/screenshots" class="win-btn">🖼️ Screenshots &amp; Tour</a>
            <a href="/source" class="win-btn">💾 Source Code Archive</a>
            <a href="/installer" class="win-btn">📦 Downloads &amp; Upgrade Guide</a>
          </div>
        </div>`
    })
  );

  const todayIso = new Date().toISOString().split('T')[0];
  const canonicalRoutes = ['/', '/screenshots', '/installer', '/source'];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${canonicalRoutes
    .map((route) => {
      const loc = `https://storetrainer.raggiesoft.com${route === '/' ? '/' : route}`;
      return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${todayIso}</lastmod>\n  </url>`;
    })
    .join('\n')}\n</urlset>\n`;
  writeDistFile('sitemap.xml', sitemapXml);
  writeDistFile(
    'robots.txt',
    `User-agent: *\nAllow: /\n\nSitemap: https://storetrainer.raggiesoft.com/sitemap.xml\n`
  );
  writeDistFile('726167676965736f6674696e6465786e.txt', '726167676965736f6674696e6465786e\n');

  console.log(
    `✅ Built storetrainer.raggiesoft.com static bundle in ${distDir} (4 routes + sitemap/404 + ${SCREENSHOT_ITEMS.length} screenshots + ${sourceFiles.length} source files indexed).`
  );
}

buildStoreTrainerSite();

if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT || 4323);
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    let filePath = path.join(distDir, urlPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    } else if (!path.extname(filePath) && fs.existsSync(`${filePath}/index.html`)) {
      filePath = `${filePath}/index.html`;
    }
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath);
    const mime =
      ext === '.css'
        ? 'text/css; charset=utf-8'
        : ext === '.js'
          ? 'application/javascript; charset=utf-8'
          : ext === '.png'
            ? 'image/png'
            : 'text/html; charset=utf-8';
    res.writeHead(200, { 'Content-Type': mime });
    res.end(fs.readFileSync(filePath));
  });
  server.listen(port, () => {
    console.log(`🚀 RaggieSoft StoreTrainer preview server running at http://localhost:${port}`);
  });
}
