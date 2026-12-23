NBO SALES ENTRY WORKSPACE
========================

Installation (Windows / VS Code)
1. Back up the current D:\intouchcx dev folder or at least index.html, style.css and script.js.
2. Extract every file in this ZIP directly into your existing project folder. All files belong at the same level as index.html. Allow replacement of the three main files and the local libraries. Keep your existing .git and .gitignore.
3. Open the folder in VS Code. Start Live Server, or use Node/Python to serve the folder locally. If Python is installed, run: python -m http.server 8000
   Then open http://localhost:8000/ in your browser. GitHub Pages (HTTPS) is also supported.
4. Test with non-confidential sample data. Clipboard and Stay Awake depend on browser permissions and a secure context (HTTPS or localhost). Do not rely on double-clicking index.html for these APIs.
5. Commit/push only after testing. No backend, secrets or confidential datasets are included. Do not commit real case information or user-generated exports.

What's included
- index.html, style.css, script.js: static workspace; no framework or build command.
- Local libraries: jsPDF 4.2.1, heic2any 0.0.4, pdf-lib 1.17.1. No runtime CDN requests. License files accompany them.
- CopyPaste retains the original templates and INTJMUNAR initial agent name. Date follows US Eastern time and refreshes at Eastern midnight. Custom templates support {agent} and {date}.
- Sticky top tracker remains present in every view and while scrolling. Count is saved under the existing nboDailyCaseCount key. Manual +/- buttons, configurable goal, progress and reset. A new shift archives the previous aggregate total and resets the log. No automatic midnight reset.
- Case Log starts with 25 rows. Add rows (up to 500), bulk paste lines (optional tab-separated descriptions), undo, repeat highlighting, custom generic description presets, copy row/all, plain/numbered/report formats. Repeated numbers appear in reports but increment the count only once in the current log. Descriptions are optional. Manual count corrections still work.
- Notes are saved as you type, including deletion. Generic custom templates/presets are also saved locally.
- Overview shows elapsed-time case rate, approximate time per case, net counts by shift hour, shift time and archived aggregate history. Case rate is based on elapsed shift time, including breaks.
- US zones plus Manila, live clocks, preferred zone, and DST-aware time conversion. Ambiguous fall-back times are both shown; nonexistent spring-forward times are rejected.
- Shift schedule and countdown, 15/30/60-minute and custom break timer, optional notifications. Timer notifications are best effort, require the page to remain open, and depend on OS/browser settings. Break timer is not restored after refresh.
- Stay Awake uses the Screen Wake Lock API, requires a compatible secure browser context, and pauses when the page is hidden. It never simulates activity or overrides managed policies.
- Image Compiler supports upload/drop/paste, order, rotate, percentage crop, JPG compression, and configurable PDF quality. Each image is one centered A4 page. Compression trades image quality for size; inspect small text before sending.
- HEIC/JPG converter supports HEIC/HEIF files supported by the included library. Not every HEIC variant is convertible.
- PDF Tools can merge, remove and rearrange pages of uploaded unencrypted PDFs. It lists page numbers, not rendered page thumbnails. Existing PDF merge is not a PDF compression feature, and interactive PDF features may not be preserved.
- Settings: theme, density, target, agent, preferred time zone and display-preference export/import.

Privacy and storage
This is a static website, not a login-protected service. It does not contain any scraped company directory data. The included JS executes in the browser; selected images/PDFs are processed locally. Clicking Open Google Keep navigates to Google Keep, but no case content is automatically sent there. The copy buttons place content on your clipboard.
Case log entries, images and PDFs are in memory, not persisted. Refreshing or closing clears them. Copy case entries to a company-approved destination first. The numerical counter persists after refresh; because identifiers are cleared, re-entering cases from an earlier tab/session can count them again. Use manual corrections as needed. A warning appears when leaving a page with case entries where the browser supports it.
Browser-local notes, templates and description presets are intended only for generic, non-confidential content. Settings, aggregate counts, shift schedule and recent aggregate history are also stored locally. Browser storage is not encrypted and does not sync between devices. Clearing site data removes it. Review your employer's policies before using the workspace at work, and never put confidential data in a public GitHub repository.

Recommended checks before publishing
- Open CopyPaste and change agent; copy a template.
- Add/subtract a case, refresh, confirm count persists. Scroll down and verify tracker stays at top.
- Open Case Log, enter dummy numbers and duplicate numbers, add descriptions, copy results, undo, reset. Check the counter.
- Test theme and notes after refresh. Test mobile width.
- Use test images for paste, upload, drop, crop, rotate and PDF/JPG downloads.
- Convert a real (non-confidential) HEIC file and test PDF merge/reorder.
- Check clocks, date conversion, shift schedule and break timer.
- Test Stay Awake with your own browser and company settings.
