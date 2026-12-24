/* =====================================================
   NBO WORKSPACE
   CASE HANDLING TIMER

   Features:
   - Start case
   - Finish case
   - Pause and resume
   - Cancel case
   - Automatic daily counter integration
   - Optional Case Log integration
   - Average handling time
   - Timer recovery after refreshing
   - Light and dark mode support
   - Mobile responsiveness

   IMPORTANT:
   Load this file AFTER script.js
===================================================== */

;(() => {

    "use strict";


    /* =====================================================
       01. INITIALIZATION
    ===================================================== */

    const actions = document.querySelector(
        "#dailyTracker .tracker-actions"
    );

    // Prevent duplicate initialization

    if (!actions || document.getElementById("caseTimerBar")) {
        return;
    }


    // Shortcut for retrieving HTML elements

    const get = id => document.getElementById(id);


    /* =====================================================
       02. STORAGE CONFIGURATION

       sessionStorage:
       Stores the currently running timer.

       localStorage:
       Stores aggregate handling time statistics.

       Case numbers and descriptions are never saved
       by this timer to browser storage.
    ===================================================== */

    const activeKey = "nbo.timer.active.v1";
    const statsKey = "nbo.timer.stats.v1";


    // Load saved information

    function load(store, key) {

        try {

            return JSON.parse(
                window[store].getItem(key)
            );

        } catch {

            return null;

        }

    }


    // Prevent repeated storage warnings

    let warned = false;


    // Save information

    function save(store, key, value) {

        try {

            if (value === null) {

                window[store].removeItem(key);

            } else {

                window[store].setItem(
                    key,
                    JSON.stringify(value)
                );

            }

        } catch {

            if (!warned) {

                toast(
                    "Browser storage unavailable. " +
                    "Timer changes may be lost on reload."
                );

            }

            warned = true;

        }

    }


    /* =====================================================
       03. TIMER VARIABLES
    ===================================================== */

    // Restore an existing timer after refreshing

    let active = load(
        "sessionStorage",
        activeKey
    );


    // Restore handling time statistics

    let stats = load(
        "localStorage",
        statsKey
    ) || {

        count: 0,
        total: 0,
        last: 0

    };


    // Determine whether the timer was running
    // before opening the Finish Case dialog

    let wasRunning = false;


    /* =====================================================
       04. CALCULATE ELAPSED TIME

       Uses timestamps instead of counting seconds
       to avoid timer drift when switching tabs.
    ===================================================== */

    function elapsed() {

        if (!active) {
            return 0;
        }

        const runningTime = active.start === null
            ? 0
            : Math.max(
                0,
                Date.now() - active.start
            );

        return active.ms + runningTime;

    }


    /* =====================================================
       05. FORMAT TIME

       Example:
       512000 milliseconds = 00:08:32
    ===================================================== */

    function clock(ms) {

        const seconds = Math.floor(ms / 1000);

        const hours = Math.floor(
            seconds / 3600
        );

        const minutes = Math.floor(
            (seconds / 60) % 60
        );

        const remainingSeconds = seconds % 60;

        return [

            hours,
            minutes,
            remainingSeconds

        ].map(value =>

            String(value).padStart(2, "0")

        ).join(":");

    }


    /* =====================================================
       06. CASE TIMER CSS

       Styling is automatically injected into the HTML.
       No changes to style.css are required.
    ===================================================== */

    const css = document.createElement("style");

    css.textContent = `

        /* =========================================
           TRACKER LAYOUT
        ========================================== */

        #dailyTracker .tracker-main {
            flex-wrap: wrap;
            gap: 8px 14px;
        }

        #dailyTracker .tracker-actions {
            flex: 0 1 auto;
            flex-wrap: wrap;
            align-items: center;
        }

        #dailyTracker .tracker-progress {
            min-width: 110px;
        }


        /* =========================================
           CASE TIMER CONTAINER
        ========================================== */

        #caseTimerBar {
            display: flex;
            align-items: center;
            flex-wrap: wrap;

            gap: 6px;
        }


        /* =========================================
           TIMER BUTTONS
        ========================================== */

        #caseTimerBar button {
            min-height: 34px;

            padding: 6px 10px;

            font-size: 13px;
            font-weight: 700;

            border-radius: 8px;

            cursor: pointer;
        }


        /* Start Case button */

        #caseTimerBar #ctMain {
            background: var(--active);

            color: var(--accent);

            border: 1px solid var(--accent);
        }


        /* Finish Case button */

        #caseTimerBar.running #ctMain {
            background: var(--panel);

            color: var(--success);

            border-color: var(--success);
        }


        /* =========================================
           LIVE TIMER DISPLAY
        ========================================== */

        #ctTime {
            font-family:
                "Consolas",
                "Courier New",
                monospace;

            font-size: 15px;
            font-weight: 700;

            font-variant-numeric: tabular-nums;

            color: var(--text);

            padding: 0 4px;
        }


        /* Timer color while paused */

        #caseTimerBar.paused #ctTime {
            color: var(--warning);
        }


        /* =========================================
           FINISH CASE DIALOG
        ========================================== */

        #ctDialog {
            width: min(440px, 94vw);

            padding: 22px;

            background: var(--panel);

            color: var(--text);

            border: 1px solid var(--border);
            border-radius: 16px;

            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
        }

        #ctDialog::backdrop {
            background: rgba(0, 0, 0, 0.65);

            backdrop-filter: blur(4px);
        }

        #ctDialog h2 {
            font-size: 21px;
            font-weight: 800;
        }

        #ctDialog label {
            display: grid;

            gap: 5px;
            margin: 12px 0;

            font-size: 14px;
            font-weight: 600;
        }

        #ctDialog input {
            width: 100%;

            padding: 12px;

            font-size: 16px;
        }

        #ctDialog .actions {
            justify-content: flex-end;

            margin-top: 18px;
        }

        #ctDialog p {
            margin: 10px 0;

            line-height: 1.6;
        }


        /* Recorded handling time */

        #ctFrozen {
            color: var(--accent);

            font-variant-numeric: tabular-nums;
        }


        /* =========================================
           OVERVIEW STATISTICS
        ========================================== */

        #ctStats strong {
            font-size: 21px;
            font-weight: 700;

            font-variant-numeric: tabular-nums;
        }

        #ctStats small {
            font-size: 12px;
        }


        /* =========================================
           TABLET RESPONSIVENESS
        ========================================== */

        @media (max-width: 1050px) {

            #dailyTracker .tracker-actions:has(.running) {
                flex-basis: 100%;

                justify-content: flex-end;
            }

            #caseTimerBar.running {
                margin-right: auto;
            }

        }


        /* =========================================
           MOBILE RESPONSIVENESS
        ========================================== */

        @media (max-width: 650px) {

            #dailyTracker .tracker-main {
                gap: 4px 8px;
            }

            #dailyTracker .tracker-actions {
                gap: 5px;

                justify-content: flex-end;

                margin-left: auto;
            }

            #caseTimerBar.running {
                flex-basis: 100%;

                justify-content: space-between;
            }

            #caseTimerBar button {
                min-height: 31px;

                padding: 5px 7px;

                font-size: 12px;
            }

            #caseTimerBar {
                gap: 4px;
            }

            #ctTime {
                font-size: 13px;
            }

            #ctDialog {
                padding: 18px;
            }

        }

    `;

    document.head.append(css);


    /* =====================================================
       07. CREATE CASE TIMER BUTTONS

       Automatically inserts the timer beside the
       existing daily case counter buttons.
    ===================================================== */

    const bar = document.createElement("div");

    bar.id = "caseTimerBar";

    bar.innerHTML = `

        <!-- Start / Finish Case -->

        <button
            id="ctMain"
            type="button"
        >
            ▶ Start Case
        </button>


        <!-- Live timer -->

        <span
            id="ctTime"
            role="timer"
            hidden
        >
            00:00:00
        </span>


        <!-- Pause / Resume -->

        <button
            id="ctPause"
            type="button"
            hidden
        >
            Pause
        </button>


        <!-- Cancel current case -->

        <button
            id="ctCancel"
            class="danger"
            type="button"
            hidden
        >
            Cancel
        </button>

    `;


    // Place timer before existing tracker buttons

    actions.prepend(bar);


    /* =====================================================
       08. ADD ACTUAL AVERAGE HANDLING TIME
           TO THE OVERVIEW DASHBOARD
    ===================================================== */

    const oldMetric = get("metricAverage")
        ?.closest(".metric");


    // Rename the existing estimated average
    // so it is distinct from actual handling time

    if (oldMetric) {

        oldMetric.querySelector("span").textContent =
            "Shift time per case";

    }


    // Create a new metric card

    const metric = document.createElement("div");

    metric.id = "ctStats";

    metric.className = "metric";

    metric.innerHTML = `

        <span>
            Avg. handling time
        </span>

        <strong id="ctAverage">
            —
        </strong>

        <small class="muted" id="ctSample">
            No timed cases yet
        </small>

    `;


    // Add the metric card to the Overview dashboard

    document.querySelector(
        "#overview .metric-grid"
    )?.append(metric);


    /* =====================================================
       09. CREATE FINISH CASE POPUP

       Both case number and description are optional.

       A description requires a case number because
       it must belong to a Case Log entry.
    ===================================================== */

    const dialog = document.createElement("dialog");

    dialog.id = "ctDialog";

    dialog.setAttribute(
        "aria-labelledby",
        "ctHeading"
    );

    dialog.innerHTML = `

        <form autocomplete="off">

            <!-- Dialog title -->

            <h2 id="ctHeading">

                Finish case ·

                <span id="ctFrozen">
                    00:00:00
                </span>

            </h2>


            <!-- Instructions -->

            <p class="muted">

                Timing has stopped. Leave both fields
                blank to save the count and handling
                time only.

            </p>


            <!-- Optional case number -->

            <label>

                Case number (optional)

                <input
                    id="ctNumber"
                    type="text"
                    autocomplete="off"
                    spellcheck="false"
                    placeholder="Enter case number"
                >

            </label>


            <!-- Optional description -->

            <label>

                Description (optional)

                <input
                    id="ctDescription"
                    type="text"
                    list="descriptionOptions"
                    autocomplete="off"
                    spellcheck="false"
                    placeholder="Enter or select a description"
                >

            </label>


            <!-- Duplicate and validation messages -->

            <p
                id="ctHint"
                class="muted"
                role="status"
            ></p>


            <!-- Dialog controls -->

            <div class="actions">

                <button
                    id="ctBack"
                    type="button"
                >
                    Back to timer
                </button>

                <button
                    class="primary"
                    type="submit"
                    id="ctSave"
                >
                    Save case
                </button>

            </div>

        </form>

    `;

    document.body.append(dialog);


    /* =====================================================
       10. GET DIALOG ELEMENTS
    ===================================================== */

    const form = dialog.querySelector("form");

    const number = get("ctNumber");

    const description = get("ctDescription");


    /* =====================================================
       11. UPDATE TIMER DISPLAY

       Controls:
       - Button labels
       - Timer visibility
       - Current timer state
       - Average handling time
       - Session storage
    ===================================================== */

    function draw() {

        const paused = active?.start === null;


        // Apply timer status classes

        bar.classList.toggle(
            "running",
            !!active
        );

        bar.classList.toggle(
            "paused",
            paused
        );


        // Update Start / Finish button

        get("ctMain").textContent = active
            ? "Finish Case"
            : "▶ Start Case";


        // Update Pause / Resume button

        get("ctPause").textContent = paused
            ? "Resume"
            : "Pause";


        // Show or hide timer controls

        for (const id of [
            "ctPause",
            "ctCancel",
            "ctTime"
        ]) {

            get(id).hidden = !active;

        }


        // Update the timer

        get("ctTime").textContent = clock(
            elapsed()
        );


        // Calculate actual average handling time

        metric.querySelector("strong").textContent =
            stats.count
                ? clock(stats.total / stats.count)
                : "—";


        // Show number of timed cases
        // and most recent handling duration

        metric.querySelector("small").textContent =
            stats.count
                ? stats.count +
                  " timed · Last " +
                  clock(stats.last)
                : "No timed cases yet";


        // Save current timer state

        save(
            "sessionStorage",
            activeKey,
            active
        );

    }


    /* =====================================================
       12. PAUSE TIMER

       Save elapsed time and stop accumulating
       additional handling time.
    ===================================================== */

    function pause() {

        active.ms = elapsed();

        active.start = null;

    }


    /* =====================================================
       13. DUPLICATE CASE DETECTION

       Uses the existing Case Log from script.js.
    ===================================================== */

    function duplicate() {

        return number.value.trim() &&
            caseRows.some(row =>

                caseKey(row.number) ===
                caseKey(number.value)

            );

    }


    /* =====================================================
       14. UPDATE DIALOG INFORMATION
    ===================================================== */

    function hint() {

        const repeated = duplicate();


        // Duplicate case number

        if (repeated) {

            get("ctHint").textContent =
                "Already in this log. A repeated row " +
                "will be saved without increasing " +
                "the daily count.";

            return;

        }


        // New case number

        if (number.value.trim()) {

            get("ctHint").textContent =
                "Adds one Case Log row and one daily case.";

            return;

        }


        // No case number entered

        get("ctHint").textContent =
            "Adds one daily case without a log entry.";

    }


    // Check for duplicates while typing

    number.addEventListener(
        "input",
        hint
    );


    /* =====================================================
       15. START CASE / FINISH CASE BUTTON
    ===================================================== */

    get("ctMain").addEventListener("click", () => {


        /* =====================================
           START A NEW CASE
        ====================================== */

        if (!active) {

            active = {

                ms: 0,

                start: Date.now()

            };

            draw();

            return;

        }


        /* =====================================
           FINISH CURRENT CASE
        ====================================== */

        // Remember whether the timer was running

        wasRunning = active.start !== null;


        // Freeze handling time immediately

        pause();

        draw();


        // Clear previously entered case information

        form.reset();

        hint();


        // Display recorded case duration

        get("ctFrozen").textContent = clock(
            active.ms
        );


        // Open the Finish Case dialog

        dialog.showModal();

    });


    /* =====================================================
       16. PAUSE / RESUME BUTTON
    ===================================================== */

    get("ctPause").addEventListener("click", () => {

        if (!active) {
            return;
        }


        // Resume an existing paused timer

        if (active.start === null) {

            active.start = Date.now();

        } else {

            // Pause a running timer

            pause();

        }

        draw();

    });


    /* =====================================================
       17. CANCEL CURRENT CASE

       Cancelling does not:
       - Increment the daily counter
       - Add a Case Log entry
       - Affect average handling time
    ===================================================== */

    get("ctCancel").addEventListener("click", () => {

        if (!active) {
            return;
        }

        const confirmed = confirm(

            "Discard this timer? " +
            "Your daily count will stay the same."

        );

        if (!confirmed) {
            return;
        }


        // Remove the active timer

        active = null;

        draw();

    });


    /* =====================================================
       18. RETURN TO ACTIVE TIMER

       Used when Finish Case was clicked accidentally.
    ===================================================== */

    function back() {

        // Resume only if previously running

        if (active && wasRunning) {

            active.start = Date.now();

        }

        dialog.close();

        form.reset();

        draw();

    }


    // Back to timer button

    get("ctBack").addEventListener(
        "click",
        back
    );


    // Handle Escape key while the dialog is open

    dialog.addEventListener("cancel", event => {

        event.preventDefault();

        back();

    });


    /* =====================================================
       19. SAVE COMPLETED CASE

       Automatically integrates with:
       - Daily case tracker
       - Case Log
       - Description presets
       - Productivity statistics
    ===================================================== */

    form.addEventListener("submit", event => {

        event.preventDefault();


        // Prevent saving without an active timer

        if (!active || !dialog.open) {
            return;
        }


        // Retrieve entered information

        const id = number.value.trim();

        const text = description.value.trim();


        /* =====================================
           INPUT VALIDATION
        ====================================== */

        if (text && !id) {

            get("ctHint").textContent =
                "Add a case number to log the " +
                "description, or clear the description.";

            number.focus();

            return;

        }


        // Determine whether the case already exists

        const repeated = !!duplicate();


        /* =====================================
           SAVE CASE WITH CASE NUMBER
        ====================================== */

        if (id) {


            // Find the first completely empty row

            const empty = caseRows.findIndex(row =>

                !row.number.trim() &&
                !row.description.trim()

            );


            // Respect the existing Case Log row limit

            if (empty < 0 && caseRows.length >= 500) {

                get("ctHint").textContent =
                    "The log is full. Clear both fields " +
                    "to save the timer only.";

                return;

            }


            // Save previous Case Log state for Undo

            rememberCases();


            // Create the case entry

            const row = {

                number: id,

                description: text

            };


            // Create another row if all existing rows
            // already contain information

            if (empty < 0) {

                caseRows.push(row);

            } else {

                caseRows[empty] = row;

            }


            // IMPORTANT:
            // renderCases() already updates the counter.
            // Do not call changeDailyCount(1) here.

            renderCases();

            renderPresets();

        } else {


            /* =====================================
               SAVE CASE WITHOUT CASE NUMBER
            ====================================== */

            // Increment only the daily case counter

            changeDailyCount(1);

        }


        /* =====================================
           RECORD HANDLING TIME STATISTICS
        ====================================== */

        stats.count++;

        stats.last = active.ms;

        stats.total += active.ms;


        // Save aggregate handling statistics

        save(
            "localStorage",
            statsKey,
            stats
        );


        /* =====================================
           RESET TIMER FOR THE NEXT CASE
        ====================================== */

        active = null;

        dialog.close();

        form.reset();

        draw();


        /* =====================================
           DISPLAY SUCCESS NOTIFICATION
        ====================================== */

        toast(

            clock(stats.last) +

            (
                repeated
                    ? " · Already counted"
                    : " · Case added"
            )

        );

    });


    /* =====================================================
       20. INTEGRATE WITH SHIFT RESET

       Preserve the existing resetShift() function
       and extend it to clear timer statistics.
    ===================================================== */

    const originalReset = resetShift;


    resetShift = function (archive) {


        // Warn if a timer is currently running

        if (active) {

            const confirmed = confirm(

                "Discard the current case timer " +
                "and continue resetting the shift?"

            );

            if (!confirmed) {
                return;
            }

        }


        // Run existing workspace reset functionality

        originalReset(archive);


        // Remove the current timer

        active = null;


        // Reset handling time statistics

        stats = {

            count: 0,

            total: 0,

            last: 0

        };


        // Save cleared statistics

        save(
            "localStorage",
            statsKey,
            stats
        );


        // Refresh timer display

        draw();

    };


    /* =====================================================
       21. LIVE TIMER UPDATE

       Refreshes the displayed timer every
       250 milliseconds while running.
    ===================================================== */

    setInterval(() => {

        if (
            active &&
            active.start !== null
        ) {

            get("ctTime").textContent = clock(
                elapsed()
            );

        }

    }, 250);


    /* =====================================================
       22. INITIALIZE CASE TIMER
    ===================================================== */

    draw();

})();