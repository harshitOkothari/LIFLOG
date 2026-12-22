# LIFLOG: project guide for Claude

Personal life + health tracker with XP. One website (`web/index.html`, also the Android app's UI) plus a Kotlin shell that reads Health Connect.

## Structure
- `web/index.html`: whole app, single file, no build step. State in `localStorage` key `liflog` (old `me2027` data is migrated on first load). `web/logo.svg` is the logo (also inlined as the Android adaptive icon in `app/src/main/res`).
- `app/`: Android WebView shell (`com.liflog.app`). `MainActivity.kt` reads Health Connect and calls `window.onHealthData(json)`.
- `server.js`: optional zero-dependency Node server for Oura OAuth2 on web.
- `.github/workflows`: `build-apk.yml` (debug APK) and `pages.yml` (website).

## XP system (keep stable, users' progress depends on it)
- Level = floor(sqrt(xp/40)) + 1. Ranks by level: F1, E3, D6, C10, B15, A21, A+28, S36, S+45, SS55.
- Habit 10/20/35 by effort, perfect day +50, daily quest +40, check-in +15, water 8 glasses +5, move 30 min +10, task 10/20/35 by priority, weekly challenge 10-500, study 15/hour, pages/2, finish book +150, mock +30, weekly score +20, goal done +100.
- Focus session of 25+ min +10 (max 4 a day, Study).
- Device data: 8,000 steps +10, 7 h sleep +10, synced workout +20 (once per day each).
- XP also fills per-category totals (`cx`) and the daily log (`xpl`). Undoing a habit removes its XP.

## Plan tab (calendar, week, pinboard, focus)
- State: `S.notes` [{id,text,color,date,pin,done}], `S.fs` finished focus sessions [{id,d,min,label}], `S.ft` running timer {min,label,end,left} (`end` null = paused). Tasks with a due date show on the calendar and week; tapping one completes it (normal task XP).
- `sheetOutline()` draws the seeded torn edge of each month sheet; "Tear off" moves to the next month. Month art is inline SVG (`scene()`), no external images.
- One `setInterval` ticks the timer, updates `.ftime` and the dial, and calls `fDone()` at zero.

## Three interfaces + reading view
- `S.ui`: `'classic'` (dark, left sidebar), `'float'` (light, pill menu on top, bottom pill on phones), `'garden'` (pastel, slim icon rail, garden banner that changes with the time of day). `render()` sets `body` to `lt fl`, `lt gd` or nothing. `body.lt` holds the shared light styles, `body.fl` and `body.gd` the layout of each. Screens and logic are shared; check any new screen in all three.
- Switch with the UI button (menu) or Data > Profile and testing > Interface (opens `uiPick()`).
- `S.bk`: `'3d'` (default) or `'plain'`. In Life, `libView()` draws the 3D library (wooden shelf, standing books for unfinished, spines for finished, tap to open `openBook()`), and `readPlain()` is the original Reading card. Switch with the Normal view / 3D shelf buttons or Data > Reading. The library looks identical in every UI. Every book (reading and finished) has its title on a spine; books in progress have a red ribbon. `openBoard()` is the Reading board (chalkboard on the shelf, or the Reading board button): all books with % complete, filters, and tap-to-expand details (dates, pace, takeaway). Book size follows `book.total` pages through `bsz()`: thicker books are taller, wider and deeper (standing books and spines).
- Open book: page slider and +1/+10/+25 use `addPages()` (same XP as Log pages: pages / 2), finishing calls `finishBook()`. Notes ("What stayed with you?") save to `book.jot`.

## Motion layer (same design, only motion changes)
All of it lives in the `motion` block of `web/index.html` (CSS block `motion layer`, JS block `motion layer`). Everything respects `prefers-reduced-motion` (a global rule removes animations and transitions, and JS checks `rm()`).
- Button press (scale .96, spring back), magnetic buttons (max 10px, desktop only), mouse spotlight on cards (desktop only).
- Sliding tab indicator (`placeNvi`, one persistent `#nvi` that moves between tabs in all three UIs).
- Number counters (`runCounts`, `.big` numbers) and progress bars (`runBars`) animate from their previous value.
- Slide direction (`slideDir`): forward slides in from the right, back from the left (tabs, Plan sub-views, calendar months).
- Animated sorting / drag and drop: rows with `data-flip="key"` move with FLIP (`flipSnap`/`flipPlay`). Pinboard notes can be dragged by their grip (`dragStart`, sort "My order" saves the order into `S.notes`).
- Animated undo: `undoable(label,fn,key)` snapshots `S`, runs the delete, shows an Undo toast; any later `save()` hides it. Swipe left on note or task rows in Plan (`data-sw`), hold-to-delete (1.2 s) in every edit form (`holdBind`).
- Input feedback in forms (`formLive`), elastic overscroll on the Reading board (`elastic`), particle burst when completing something (`burst`), empty-state rise, expanding "Add a book" button, expanding board rows, circular reveal when switching UI (`setUI`, View Transitions API with fallback).
- Not built because LIFLOG has nothing to hang them on: skeleton loading, floating text toolbar, multi-selection stacking.

## Study timer
`stCard()` (Life tab) is a stopwatch: subject (College, Book, Exam prep, Self-study, Other), optional label or a chosen book, Start / Pause / Resume / Stop and save / Discard (undoable). State: `S.sst` = running session {subj,label,bid,since,acc}, `S.ss` = saved sessions {id,d,min,subj,label,bid}. Stopping calls `finishSess()`: adds hours to `day().hrs` and gives +15 XP per hour (same rule as Log hours, so nothing is counted twice); for a Book session it also asks for pages read and adds them with the normal page XP. Under 1 minute is not logged, a single session is capped at 12 hours. Sessions can be edited, deleted (hold or swipe, with undo; hours and XP are reversed) or added after the fact. A small "Studying" pill follows you to other tabs while the timer runs, and the tab title shows the time.

## Calendar (Plan > Calendar)
- The month sheet is always the same size: 6 rows x 7 columns (42 cells, days of the neighbouring months faded) and a fixed art header, so no month changes the layout.
- Each cell shows tiny stickers (top right, from `S.stk[date]`, max 3, SVG icons in `STK`) and up to two mini sticky notes (from `S.notes` with that date). Tap a day to open the day zoom (`openDay`): big date, stickers, and handwritten pin notes you can type on, recolour, pin and delete (undoable). Empty stickies are never saved (`purgeNotes` runs on `closeOv`).
- Smooth tear (`tearOff`): the current sheet is cloned into a fixed overlay (`mkTear`) that peels off from its spiral with perspective and falls, with paper bits, while the next month is already rendered underneath. Previous month (`calPrev`) settles back in. Both skip under reduced motion.

## Floating to-do notebook
`nbInit()` creates one small button + notebook panel on `body` (so it is on every tab and UI, below overlays at z-index 15/16). Items live in `S.todo` [{id,text,done}]. Ruled lines, margin line and spiral holes are CSS; the checkbox tick draws itself and the text gets a line cut through it (animated `background-size` on `.nbt`). Edit text in place, Enter adds, hover x deletes (undoable), Clear done. Colours come from per-UI variables on `#nb`.

## Polish rules
- Native `<select>` and `<input type=number>` are enhanced automatically (MutationObserver, `uxScan`) into a custom dropdown (`.dd`, menu `#ddm`) and a stepper (`.stp`); the real element stays in the DOM, so existing code that reads `.value` or listens for `change` keeps working.
- Scrollbars are slim and arrow-free everywhere; the library rows hide them and fade at the edges instead.
- Tooltips are always white on dark and show friendly dates; the cursor glow strength is `S.glow` (0 = off) under Appearance (UI button).
- Voice input (`mic`) replaces the live transcript instead of appending, and ignores a repeated restart.

## Premium library
`libView()` draws a cabinet (wood grain from an inline SVG filter, brass plaque, planks with contact shadow), foil-stamped covers with linen texture (`--t1/--t2/--ts` switch to dark ink on light covers), gold-banded spines, brass bookend, flickering candle, chalkboard with brass screws. The open book has paper grain, a gold edge and a ribbon.

## Data
Samsung Health, Google Fit and Oura sync into Health Connect; Google Fit's own API is retired. JSON: `{pulled, source, days:[{date,steps,sleepMin,restHr,weightKg,kcal,distKm}], workouts:[{date,title,min,distKm,run}]}`.

## Rules
- Real data only, labeled with source. Never invent numbers; sample data must say so.
- No `alert/confirm/prompt` (they fail in the WebView): use `form()`/`ov()`.
- Dates are LOCAL (`ds()`), never `toISOString()`.
- Every chart has a hover/tap tooltip. Respect `prefers-reduced-motion`. No emojis.
- Health data stays on the device unless the user signs in; then it syncs to their own Supabase row (RLS). Keep the in-app Privacy Policy accurate.

## Next ideas
Exam topic trees, native notifications, cloud backup, rank-evolving character, Garmin/WHOOP/Strava connectors.
