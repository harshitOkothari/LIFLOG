# LIFLOG

A personal life tracker: habits, quests, health, growth, study and reading, in one file you can open in a browser. Use it without an account (data stays on your device) or sign in to sync across devices with Supabase. Run `supabase.sql` once in the Supabase SQL Editor.

## Features
- **Three interfaces** (UI button in the menu): Classic (dark, sidebar), Floating (light, pill menu) and Garden (pastel, icon rail, garden banner that follows the time of day).
- **Plan**: tear-off calendar, week planner, pinboard (drag to reorder, swipe to delete) and a focus timer.
- **3D library** for reading: books sized by page count, names on the spines, a chalkboard Reading board with every book's progress, and a 3D open book with a page-flip. Switch back to the plain list any time.
- **Calendar with stickers and sticky notes**: a fixed-size month sheet that tears off smoothly, tiny stickies on each day, and a frosted day card with handwritten pin notes.
- **Floating to-do notebook** on every page: ruled lines, check boxes, and a line that cuts through finished items.
- **Study timer**: start when you start studying (college, a book, exam prep or anything), stop to save it into your study hours, with a history you can edit.
- **Motion polish** with the design unchanged: sliding tab indicator, counters, spring buttons, undo, hold-to-delete and more. Turns itself off when your device asks for reduced motion.

## Try it on your computer (like VS Code "Go Live")
- Open the project folder in VS Code, click **Go Live** (it now serves the `web` folder automatically). Or right-click `web/index.html` > **Open with Live Server**. Go to the **Data** tab > **Load sample** to check every screen (labeled as sample data).
- For Oura on web: register an app at cloud.ouraring.com/oauth/applications with redirect URI `http://localhost:3000/oura/callback`, then run
  `OURA_CLIENT_ID=... OURA_CLIENT_SECRET=... node server.js` and open http://localhost:3000 > Data > Connect.
  (Oura no longer offers personal access tokens, and new apps are limited to 10 users.)
- Other sources on web: import a CSV/JSON file, or add numbers by hand.

## Android app (Samsung Health, Google Fit, Oura via Health Connect)
1. Upload this folder to a GitHub repo (keep `.github`).
2. Actions > **Build APK** > latest run > download **LIFLOG-APK**, install `app-debug.apk`.
3. Enable Health Connect sync in Samsung Health / Google Fit / Oura, open the app, tap **Sync now**.

## Website link
Settings > Pages > Source: GitHub Actions.
