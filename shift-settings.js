/* =====================================================
   NBO WORKSPACE
   SHIFT SETTINGS AND AUTOMATIC COUNTDOWN

   Features:
   - Customizable shift schedule
   - Customizable break schedules
   - Automatic overnight shift detection
   - Philippine time zone
   - Persistent browser preferences
   - Optional rest day scheduling
   - Automatic break reminders
   - Sticky header countdown
   - Light and dark mode support
   - Mobile responsiveness

   Load after script.js and case-timer.js
===================================================== */

;(() => {

    "use strict";


    /* =====================================================
       01. INITIALIZATION
    ===================================================== */

    const settingsPage = document.getElementById("settings");

    const topBar = document.querySelector(".top-bar");

    const awakeButton = document.getElementById("awakeToggle");


    // Prevent duplicate initialization

    if (
        !settingsPage ||
        !topBar ||
        document.getElementById("shiftSettingsBox")
    ) {
        return;
    }


    const get = id => document.getElementById(id);

    const STORAGE_KEY = "nboShiftPreferencesV1";

    const TIME_ZONE = "Asia/Manila";

    const MINUTE = 60 * 1000;

    const DAY = 24 * 60 * MINUTE;


    /* =====================================================
       02. DEFAULT SCHEDULE

       All times use 24-hour format internally.
       The browser determines how time inputs appear.
    ===================================================== */

    const DEFAULT_SCHEDULE = {

        shiftStart: "22:00",

        shiftEnd: "07:00",

        firstBreak: "00:00",
        firstDuration: 15,

        lunchBreak: "02:00",
        lunchDuration: 60,

        lastBreak: "05:00",
        lastDuration: 15,

        showCountdown: true,

        enableReminders: true,

        reminderMinutes: 5,

        enableRestDays: false,

        restDays: []

    };


    const DAY_NAMES = [

        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"

    ];


    /* =====================================================
       03. LOCAL STORAGE
    ===================================================== */

    function loadSchedule() {

        try {

            const saved = localStorage.getItem(
                STORAGE_KEY
            );

            if (!saved) {

                return {

                    ...DEFAULT_SCHEDULE,

                    restDays: []

                };

            }

            const parsed = JSON.parse(saved);

            const loaded = {

                ...DEFAULT_SCHEDULE,

                ...parsed

            };

            if (!Array.isArray(loaded.restDays)) {

                loaded.restDays = [];

            }

            loaded.restDays = [
                ...new Set(

                    loaded.restDays.filter(day =>

                        Number.isInteger(day) &&
                        day >= 0 &&
                        day <= 6

                    )

                )
            ];

            return loaded;

        } catch (error) {

            console.warn(
                "Unable to load shift preferences:",
                error
            );

            return {

                ...DEFAULT_SCHEDULE,

                restDays: []

            };

        }

    }


    function saveSchedulePreferences(data) {

        try {

            localStorage.setItem(

                STORAGE_KEY,

                JSON.stringify(data)

            );

            return true;

        } catch (error) {

            console.error(
                "Unable to save shift preferences:",
                error
            );

            return false;

        }

    }


    let schedule = loadSchedule();


    /* =====================================================
       04. TIME UTILITY FUNCTIONS
    ===================================================== */


    // Convert HH:MM to minutes

    function timeToMinutes(time) {

        if (
            typeof time !== "string" ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
        ) {

            return NaN;

        }

        const [hours, minutes] = time
            .split(":")
            .map(Number);

        return hours * 60 + minutes;

    }


    // Convert minutes to readable hours and minutes

    function formatDuration(minutes) {

        const hours = Math.floor(minutes / 60);

        const remainingMinutes = minutes % 60;

        return `${hours}h ${String(
            remainingMinutes
        ).padStart(2, "0")}m`;

    }


    // Format countdown as HH:MM:SS

    function formatCountdown(milliseconds) {

        const totalSeconds = Math.max(

            0,

            Math.ceil(milliseconds / 1000)

        );

        const days = Math.floor(
            totalSeconds / 86400
        );

        const hours = Math.floor(
            (totalSeconds % 86400) / 3600
        );

        const minutes = Math.floor(
            (totalSeconds % 3600) / 60
        );

        const seconds = totalSeconds % 60;

        const formatted = [

            hours,
            minutes,
            seconds

        ].map(value =>

            String(value).padStart(2, "0")

        ).join(":");

        return days > 0
            ? `${days}d ${formatted}`
            : formatted;

    }


    /*
       Get the current calendar date in Manila.

       This keeps shift scheduling independent of
       the Eastern date used by CopyPaste.
    */

    const manilaFormatter = new Intl.DateTimeFormat(

        "en-CA",

        {

            timeZone: TIME_ZONE,

            year: "numeric",

            month: "2-digit",

            day: "2-digit"

        }

    );


    function getManilaMidnight(now = Date.now()) {

        const parts = manilaFormatter.formatToParts(
            new Date(now)
        );

        const values = Object.fromEntries(

            parts.map(part => [

                part.type,
                part.value

            ])

        );

        // Manila uses UTC+8

        return Date.UTC(

            Number(values.year),

            Number(values.month) - 1,

            Number(values.day)

        ) - 8 * 60 * MINUTE;

    }


    // Determine Manila weekday

    function getManilaWeekday(midnight) {

        return new Date(

            midnight + 8 * 60 * MINUTE

        ).getUTCDay();

    }


    /* =====================================================
       05. CALCULATE SHIFT DURATION
    ===================================================== */

    function calculateShiftMinutes(data) {

        const start = timeToMinutes(
            data.shiftStart
        );

        const end = timeToMinutes(
            data.shiftEnd
        );

        if (start === end) {
            return 0;
        }

        return end > start
            ? end - start
            : 1440 - start + end;

    }


    function calculateBreakMinutes(data) {

        return (

            Number(data.firstDuration) +

            Number(data.lunchDuration) +

            Number(data.lastDuration)

        );

    }


    /*
       Convert a break time into minutes
       relative to the start of the shift.

       Example:
       Shift starts at 10 PM.
       First break at midnight = 120 minutes.
    */

    function getRelativeMinutes(time, startTime) {

        const value = timeToMinutes(time);

        const start = timeToMinutes(startTime);

        return (value - start + 1440) % 1440;

    }


    /* =====================================================
       06. SCHEDULE VALIDATION
    ===================================================== */

    function validateSchedule(data) {

        const times = [

            data.shiftStart,
            data.shiftEnd,
            data.firstBreak,
            data.lunchBreak,
            data.lastBreak

        ];

        if (

            times.some(time =>

                !Number.isFinite(timeToMinutes(time))

            )

        ) {

            return "Please complete all time fields.";

        }


        const shiftMinutes = calculateShiftMinutes(data);


        if (shiftMinutes <= 0) {

            return "Shift start and end cannot be the same.";

        }


        const durations = [

            data.firstDuration,
            data.lunchDuration,
            data.lastDuration

        ];


        if (

            durations.some(duration =>

                !Number.isInteger(duration) ||
                duration < 1 ||
                duration > 180

            )

        ) {

            return "Break durations must be between 1 and 180 minutes.";

        }


        const firstStart = getRelativeMinutes(

            data.firstBreak,

            data.shiftStart

        );

        const lunchStart = getRelativeMinutes(

            data.lunchBreak,

            data.shiftStart

        );

        const lastStart = getRelativeMinutes(

            data.lastBreak,

            data.shiftStart

        );


        const firstEnd = firstStart + data.firstDuration;

        const lunchEnd = lunchStart + data.lunchDuration;

        const lastEnd = lastStart + data.lastDuration;


        if (

            firstStart >= shiftMinutes ||

            lunchStart >= shiftMinutes ||

            lastStart >= shiftMinutes ||

            lastEnd > shiftMinutes

        ) {

            return "All breaks must be within your shift.";

        }


        if (

            firstEnd > lunchStart ||

            lunchEnd > lastStart

        ) {

            return "Break schedules must be in order and cannot overlap.";

        }


        if (

            calculateBreakMinutes(data) >= shiftMinutes

        ) {

            return "Total break duration must be shorter than the shift.";

        }


        if (

            data.enableRestDays &&

            data.restDays.length === 7

        ) {

            return "Please leave at least one working day.";

        }


        if (

            !Number.isInteger(data.reminderMinutes) ||

            data.reminderMinutes < 1 ||

            data.reminderMinutes > 60

        ) {

            return "Reminder time must be between 1 and 60 minutes.";

        }

        return null;

    }


    // Recover safely from invalid saved preferences

    if (validateSchedule(schedule)) {

        schedule = {

            ...DEFAULT_SCHEDULE,

            restDays: []

        };

    }


    /* =====================================================
       07. SHIFT SETTINGS CSS
    ===================================================== */

    const css = document.createElement("style");

    css.textContent = `

        /* =====================================
           SHIFT SETTINGS CONTAINER
        ====================================== */

        #shiftSettingsBox {
            border-left: 4px solid var(--accent);
        }

        #shiftSettingsBox h2 {
            font-size: 20px;
            font-weight: 750;

            margin-bottom: 6px;
        }

        #shiftSettingsBox .ss-description {
            margin-bottom: 20px;

            color: var(--muted);

            font-size: 13px;
        }

        #shiftSettingsBox .ss-heading {
            margin: 22px 0 12px;

            font-size: 15px;
            font-weight: 750;

            color: var(--text);
        }


        /* =====================================
           SHIFT INPUTS
        ====================================== */

        #shiftSettingsBox .ss-grid {
            display: grid;

            grid-template-columns: repeat(2, minmax(0, 1fr));

            gap: 14px;
        }

        #shiftSettingsBox .ss-field {
            display: flex;
            flex-direction: column;

            gap: 7px;

            min-width: 0;

            font-size: 14px;
            font-weight: 600;
        }

        #shiftSettingsBox input[type="time"],
        #shiftSettingsBox input[type="number"] {
            width: 100%;
            min-width: 0;

            padding: 11px 12px;

            background: var(--input);

            color: var(--text);

            border: 1px solid var(--border);

            border-radius: 9px;

            font-size: 16px;
            font-weight: 600;
        }


        /* =====================================
           BREAK SCHEDULE
        ====================================== */

        #shiftSettingsBox .ss-break-header,
        #shiftSettingsBox .ss-break-row {
            display: grid;

            grid-template-columns:
                1.2fr
                1fr
                1fr;

            gap: 14px;

            align-items: center;
        }

        #shiftSettingsBox .ss-break-header {
            padding: 8px 0;

            font-size: 12px;
            font-weight: 700;

            color: var(--muted);
        }

        #shiftSettingsBox .ss-break-row {
            padding: 12px 0;

            border-top: 1px solid var(--border);
        }

        #shiftSettingsBox .ss-break-name {
            font-size: 14px;
            font-weight: 650;

            color: var(--text);
        }


        /* =====================================
           SHIFT SUMMARY CARDS
        ====================================== */

        #shiftSettingsBox .ss-summary {
            display: grid;

            grid-template-columns: repeat(3, minmax(0, 1fr));

            gap: 12px;

            margin-top: 20px;
        }

        #shiftSettingsBox .ss-summary-card {
            display: flex;
            flex-direction: column;

            gap: 6px;

            padding: 15px;

            background: var(--raised);

            border: 1px solid var(--border);
            border-radius: 10px;
        }

        #shiftSettingsBox .ss-summary-card span {
            color: var(--muted);

            font-size: 12px;
            font-weight: 600;
        }

        #shiftSettingsBox .ss-summary-card strong {
            font-size: 21px;
            font-weight: 750;

            font-variant-numeric: tabular-nums;
        }

        #ssWorkingHours {
            color: var(--success);
        }

        #ssTotalBreaks {
            color: var(--accent);
        }


        /* =====================================
           CHECKBOX OPTIONS
        ====================================== */

        #shiftSettingsBox .ss-options {
            display: flex;
            flex-direction: column;

            gap: 12px;

            margin-top: 22px;
        }

        #shiftSettingsBox .ss-checkbox {
            display: flex;
            align-items: center;

            gap: 10px;

            cursor: pointer;

            color: var(--text);

            font-size: 14px;
        }

        #shiftSettingsBox .ss-checkbox input {
            flex-shrink: 0;

            width: 18px;
            height: 18px;

            accent-color: var(--primary);
        }

        #shiftSettingsBox .ss-reminder-row {
            display: flex;
            align-items: center;

            gap: 10px;
            flex-wrap: wrap;

            color: var(--muted);

            font-size: 13px;
        }

        #shiftSettingsBox #ssReminderMinutes {
            width: 85px;
        }


        /* =====================================
           OPTIONAL REST DAY SETTINGS
        ====================================== */

        #shiftSettingsBox .ss-advanced {
            margin-top: 20px;

            padding: 15px 0;

            border-top: 1px solid var(--border);
            border-bottom: 1px solid var(--border);
        }

        #shiftSettingsBox .ss-advanced summary {
            cursor: pointer;

            color: var(--muted);

            font-size: 13px;
            font-weight: 600;
        }

        #shiftSettingsBox .ss-advanced summary:hover {
            color: var(--accent);
        }

        #shiftSettingsBox .ss-advanced-content {
            margin-top: 16px;
        }

        #shiftSettingsBox .ss-days {
            display: flex;
            flex-wrap: wrap;

            gap: 8px;

            margin-top: 14px;
        }

        #shiftSettingsBox .ss-day-btn {
            flex: 1 0 55px;

            padding: 10px;

            min-height: 40px;

            font-size: 13px;
            font-weight: 700;

            background: var(--raised);

            color: var(--muted);

            border: 1px solid var(--border);

            border-radius: 8px;
        }

        #shiftSettingsBox .ss-day-btn.selected {
            background: var(--active);

            color: var(--accent);

            border-color: var(--accent);
        }

        #shiftSettingsBox .ss-rest-description {
            margin-top: 12px;

            color: var(--muted);

            font-size: 12px;

            line-height: 1.6;
        }


        /* =====================================
           SAVE AND RESET BUTTONS
        ====================================== */

        #shiftSettingsBox .ss-actions {
            display: flex;

            justify-content: flex-end;
            align-items: center;

            gap: 10px;
            flex-wrap: wrap;

            margin-top: 20px;
        }

        #ssValidation {
            margin-top: 12px;

            font-size: 13px;
            font-weight: 600;

            color: var(--danger);
        }


        /* =====================================
           STICKY HEADER COUNTDOWN
        ====================================== */

        #shiftHeaderCountdown {
            display: inline-flex;
            align-items: center;

            gap: 9px;

            padding: 7px 13px;

            background: var(--raised);

            border: 1px solid var(--border);
            border-radius: 9px;

            white-space: nowrap;

            color: var(--text);
        }

        #shiftHeaderCountdown .ss-dot {
            width: 7px;
            height: 7px;

            flex-shrink: 0;

            border-radius: 50%;

            background: currentColor;
        }

        #ssCountdownLabel {
            font-size: 12px;
            font-weight: 600;
        }

        #ssCountdownTime {
            font-family:
                "Consolas",
                "Courier New",
                monospace;

            font-size: 15px;
            font-weight: 700;

            font-variant-numeric: tabular-nums;
        }


        /* Working */

        #shiftHeaderCountdown[data-status="working"] {
            color: #7dd3fc;
            background: #172d40;
            border-color: #28516c;
        }


        /* Break or lunch */

        #shiftHeaderCountdown[data-status="break"] {
            color: #6ee7b7;
            background: #16382d;
            border-color: #28604e;
        }


        /* End of shift or upcoming shift */

        #shiftHeaderCountdown[data-status="shift"] {
            color: #a5b4fc;
            background: #292b48;
            border-color: #454a79;
        }


        /* Upcoming reminder */

        #shiftHeaderCountdown[data-status="warning"] {
            color: #fcd34d;
            background: #382e19;
            border-color: #715b29;
        }


        /* Rest day */

        #shiftHeaderCountdown[data-status="rest"] {
            color: var(--muted);
            background: var(--raised);
            border-color: var(--border);
        }


        /* =====================================
           LIGHT MODE COUNTDOWN
        ====================================== */

        :root[data-theme="light"]
        #shiftHeaderCountdown[data-status="working"] {
            color: #0369a1;
            background: #e0f2fe;
            border-color: #bae6fd;
        }

        :root[data-theme="light"]
        #shiftHeaderCountdown[data-status="break"] {
            color: #047857;
            background: #d1fae5;
            border-color: #a7f3d0;
        }

        :root[data-theme="light"]
        #shiftHeaderCountdown[data-status="shift"] {
            color: #4338ca;
            background: #e0e7ff;
            border-color: #c7d2fe;
        }

        :root[data-theme="light"]
        #shiftHeaderCountdown[data-status="warning"] {
            color: #92400e;
            background: #fef3c7;
            border-color: #fde68a;
        }


        /* =====================================
           SHIFT ASSISTANT SCHEDULE SUMMARY
        ====================================== */

        #ssSchedulePreview {
            border-left: 4px solid var(--accent);
        }

        #ssSchedulePreview .ss-preview-row {
            display: flex;

            justify-content: space-between;
            align-items: center;

            gap: 12px;

            padding: 12px 0;

            border-bottom: 1px solid var(--border);
        }

        #ssSchedulePreview .ss-preview-row:last-child {
            border-bottom: none;
        }

        #ssSchedulePreview .ss-preview-row span {
            color: var(--muted);
        }

        #ssSchedulePreview .ss-preview-row strong {
            font-variant-numeric: tabular-nums;
        }

        #ssSchedulePreview .ss-current {
            color: var(--success);
        }


        /* =====================================
           TABLET RESPONSIVENESS
        ====================================== */

        @media (max-width: 1000px) {

            #shiftHeaderCountdown {
                margin-left: auto;
            }

            .top-bar:has(#shiftHeaderCountdown:not([hidden]))
            .top-clock {
                display: none;
            }

        }


        /* =====================================
           MOBILE RESPONSIVENESS
        ====================================== */

        @media (max-width: 650px) {

            .top-bar:has(#shiftHeaderCountdown) {
                flex-wrap: wrap;
            }

            #shiftHeaderCountdown {
                order: 10;

                width: 100%;

                justify-content: center;

                padding: 5px 10px;
            }

            #ssCountdownTime {
                font-size: 14px;
            }

            #shiftSettingsBox .ss-grid {
                gap: 10px;
            }

            #shiftSettingsBox .ss-break-row,
            #shiftSettingsBox .ss-break-header {
                grid-template-columns:
                    1fr
                    1.3fr
                    0.8fr;

                gap: 8px;
            }

            #shiftSettingsBox .ss-break-name {
                font-size: 12px;
            }

            #shiftSettingsBox input[type="time"],
            #shiftSettingsBox input[type="number"] {
                font-size: 14px;
                padding: 9px 6px;
            }

            #shiftSettingsBox .ss-summary {
                gap: 7px;
            }

            #shiftSettingsBox .ss-summary-card {
                padding: 10px;
            }

            #shiftSettingsBox .ss-summary-card strong {
                font-size: 16px;
            }

            #shiftSettingsBox .ss-summary-card span {
                font-size: 11px;
            }

            #shiftSettingsBox .ss-actions button {
                flex: 1;
            }

        }

    `;

    document.head.appendChild(css);


    /* =====================================================
       08. CREATE SETTINGS CONTAINER
    ===================================================== */

    const settingsBox = document.createElement("div");

    settingsBox.id = "shiftSettingsBox";

    settingsBox.className = "template-box";


    settingsBox.innerHTML = `

        <h2>Shift Preferences</h2>

        <p class="ss-description">
            Configure your regular working hours and breaks.
            All schedules use Philippine time.
        </p>


        <!-- SHIFT START AND END -->

        <div class="ss-grid">

            <label class="ss-field">

                Shift start

                <input
                    type="time"
                    id="ssShiftStart"
                >

            </label>

            <label class="ss-field">

                End of shift

                <input
                    type="time"
                    id="ssShiftEnd"
                >

            </label>

        </div>


        <!-- BREAK SCHEDULE -->

        <h3 class="ss-heading">
            Break Schedule
        </h3>


        <div class="ss-break-header">

            <span>Activity</span>
            <span>Start time</span>
            <span>Minutes</span>

        </div>


        <!-- FIRST BREAK -->

        <div class="ss-break-row">

            <span class="ss-break-name">
                First break
            </span>

            <input
                type="time"
                id="ssFirstBreak"
                aria-label="First break start"
            >

            <input
                type="number"
                id="ssFirstDuration"
                min="1"
                max="180"
                aria-label="First break duration"
            >

        </div>


        <!-- LUNCH BREAK -->

        <div class="ss-break-row">

            <span class="ss-break-name">
                Lunch break
            </span>

            <input
                type="time"
                id="ssLunchBreak"
                aria-label="Lunch start"
            >

            <input
                type="number"
                id="ssLunchDuration"
                min="1"
                max="180"
                aria-label="Lunch duration"
            >

        </div>


        <!-- LAST BREAK -->

        <div class="ss-break-row">

            <span class="ss-break-name">
                Last break
            </span>

            <input
                type="time"
                id="ssLastBreak"
                aria-label="Last break start"
            >

            <input
                type="number"
                id="ssLastDuration"
                min="1"
                max="180"
                aria-label="Last break duration"
            >

        </div>


        <!-- SHIFT SUMMARY -->

        <div class="ss-summary">

            <div class="ss-summary-card">

                <span>Total Shift</span>

                <strong id="ssTotalShift">
                    9h 00m
                </strong>

            </div>

            <div class="ss-summary-card">

                <span>Total Breaks</span>

                <strong id="ssTotalBreaks">
                    1h 30m
                </strong>

            </div>

            <div class="ss-summary-card">

                <span>Working Hours</span>

                <strong id="ssWorkingHours">
                    7h 30m
                </strong>

            </div>

        </div>


        <!-- COUNTDOWN AND REMINDER OPTIONS -->

        <div class="ss-options">

            <label class="ss-checkbox">

                <input
                    type="checkbox"
                    id="ssShowCountdown"
                >

                Show countdown in header

            </label>

            <label class="ss-checkbox">

                <input
                    type="checkbox"
                    id="ssEnableReminders"
                >

                Enable break reminders

            </label>

            <div
                class="ss-reminder-row"
                id="ssReminderRow"
            >

                <span>Remind me</span>

                <input
                    type="number"
                    id="ssReminderMinutes"
                    min="1"
                    max="60"
                    aria-label="Reminder minutes"
                >

                <span>minutes before each break</span>

            </div>

        </div>


        <!-- OPTIONAL REST DAY SETTINGS -->

        <details class="ss-advanced">

            <summary>
                Additional schedule options
            </summary>

            <div class="ss-advanced-content">

                <label class="ss-checkbox">

                    <input
                        type="checkbox"
                        id="ssEnableRestDays"
                    >

                    Enable rest day scheduling

                </label>

                <div id="ssRestContainer" hidden>

                    <div
                        class="ss-days"
                        id="ssRestDays"
                    ></div>

                    <p class="ss-rest-description">

                        Select your rest days.
                        Overnight shifts follow the day
                        on which the shift begins.

                    </p>

                </div>

            </div>

        </details>


        <!-- VALIDATION MESSAGE -->

        <p
            id="ssValidation"
            role="status"
            hidden
        ></p>


        <!-- SAVE AND RESET BUTTONS -->

        <div class="ss-actions">

            <button
                type="button"
                id="ssRestore"
            >
                Restore Defaults
            </button>

            <button
                type="button"
                id="ssSave"
                class="primary"
            >
                Save Schedule
            </button>

        </div>

    `;


    // Insert below the existing Preferences container

    const existingPreferences = settingsPage.querySelector(
        ".template-box"
    );

    if (existingPreferences) {

        existingPreferences.after(settingsBox);

    } else {

        settingsPage.appendChild(settingsBox);

    }


    /* =====================================================
       09. CREATE REST DAY BUTTONS
    ===================================================== */

    const restDaysContainer = get("ssRestDays");


    DAY_NAMES.forEach((day, index) => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "ss-day-btn";

        button.dataset.day = index;

        button.textContent = day.slice(0, 3);

        button.title = day;

        button.setAttribute(
            "aria-pressed",
            "false"
        );


        button.addEventListener("click", () => {

            const selected = button.classList.toggle(
                "selected"
            );

            button.setAttribute(

                "aria-pressed",

                String(selected)

            );

            updateSummary();

        });

        restDaysContainer.appendChild(button);

    });


    /* =====================================================
       10. POPULATE SETTINGS INPUTS
    ===================================================== */

    function populateSettings(data) {

        get("ssShiftStart").value = data.shiftStart;

        get("ssShiftEnd").value = data.shiftEnd;


        get("ssFirstBreak").value = data.firstBreak;

        get("ssFirstDuration").value = data.firstDuration;


        get("ssLunchBreak").value = data.lunchBreak;

        get("ssLunchDuration").value = data.lunchDuration;


        get("ssLastBreak").value = data.lastBreak;

        get("ssLastDuration").value = data.lastDuration;


        get("ssShowCountdown").checked =
            data.showCountdown;


        get("ssEnableReminders").checked =
            data.enableReminders;


        get("ssReminderMinutes").value =
            data.reminderMinutes;


        get("ssEnableRestDays").checked =
            data.enableRestDays;


        // Restore selected rest days

        restDaysContainer
            .querySelectorAll(".ss-day-btn")
            .forEach(button => {

                const selected = data.restDays.includes(

                    Number(button.dataset.day)

                );

                button.classList.toggle(
                    "selected",
                    selected
                );

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );

            });


        updateOptionalFields();

        updateSummary();

    }


    /* =====================================================
       11. READ SETTINGS INPUTS
    ===================================================== */

    function readSettings() {

        const selectedRestDays = Array.from(

            restDaysContainer.querySelectorAll(
                ".ss-day-btn.selected"
            )

        ).map(button =>

            Number(button.dataset.day)

        );


        return {

            shiftStart: get("ssShiftStart").value,

            shiftEnd: get("ssShiftEnd").value,


            firstBreak: get("ssFirstBreak").value,

            firstDuration: Number(
                get("ssFirstDuration").value
            ),


            lunchBreak: get("ssLunchBreak").value,

            lunchDuration: Number(
                get("ssLunchDuration").value
            ),


            lastBreak: get("ssLastBreak").value,

            lastDuration: Number(
                get("ssLastDuration").value
            ),


            showCountdown:
                get("ssShowCountdown").checked,


            enableReminders:
                get("ssEnableReminders").checked,


            reminderMinutes: Number(
                get("ssReminderMinutes").value
            ),


            enableRestDays:
                get("ssEnableRestDays").checked,


            restDays: selectedRestDays

        };

    }


    /* =====================================================
       12. SHOW AND HIDE OPTIONAL SETTINGS
    ===================================================== */

    function updateOptionalFields() {

        get("ssRestContainer").hidden =
            !get("ssEnableRestDays").checked;


        get("ssReminderRow").hidden =
            !get("ssEnableReminders").checked;

    }


    /* =====================================================
       13. LIVE SHIFT SUMMARY
    ===================================================== */

    function updateSummary() {

        const data = readSettings();

        const error = validateSchedule(data);

        const validation = get("ssValidation");


        if (error) {

            validation.hidden = false;

            validation.textContent = error;


            get("ssTotalShift").textContent = "—";

            get("ssTotalBreaks").textContent = "—";

            get("ssWorkingHours").textContent = "—";

            return;

        }


        validation.hidden = true;

        validation.textContent = "";


        const totalShift = calculateShiftMinutes(data);

        const totalBreaks = calculateBreakMinutes(data);

        const workingHours = totalShift - totalBreaks;


        get("ssTotalShift").textContent =
            formatDuration(totalShift);


        get("ssTotalBreaks").textContent =
            formatDuration(totalBreaks);


        get("ssWorkingHours").textContent =
            formatDuration(workingHours);

    }


    // Update summary automatically while editing

    settingsBox.querySelectorAll("input")
        .forEach(input => {

            input.addEventListener("input", () => {

                updateOptionalFields();

                updateSummary();

            });

        });


    /* =====================================================
       14. CREATE HEADER COUNTDOWN
    ===================================================== */

    const countdown = document.createElement("div");

    countdown.id = "shiftHeaderCountdown";

    countdown.dataset.status = "working";

    countdown.innerHTML = `

        <span
            class="ss-dot"
            aria-hidden="true"
        ></span>

        <span id="ssCountdownLabel">
            Next break in
        </span>

        <strong id="ssCountdownTime">
            00:00:00
        </strong>

    `;


    // Place countdown before Stay Awake button

    if (awakeButton) {

        awakeButton.before(countdown);

    } else {

        topBar.appendChild(countdown);

    }


    /* =====================================================
       15. GENERATE A SHIFT FOR A SPECIFIC DATE
    ===================================================== */

    function buildShift(midnight) {

        const weekday = getManilaWeekday(midnight);


        // Skip configured rest days

        if (

            schedule.enableRestDays &&

            schedule.restDays.includes(weekday)

        ) {

            return null;

        }


        const start = midnight +

            timeToMinutes(schedule.shiftStart) * MINUTE;


        const end = start +

            calculateShiftMinutes(schedule) * MINUTE;


        const firstStart = start +

            getRelativeMinutes(

                schedule.firstBreak,

                schedule.shiftStart

            ) * MINUTE;


        const lunchStart = start +

            getRelativeMinutes(

                schedule.lunchBreak,

                schedule.shiftStart

            ) * MINUTE;


        const lastStart = start +

            getRelativeMinutes(

                schedule.lastBreak,

                schedule.shiftStart

            ) * MINUTE;


        return {

            start,

            end,

            weekday,

            breaks: [

                {

                    name: "First break",

                    start: firstStart,

                    end: firstStart +
                        schedule.firstDuration * MINUTE

                },

                {

                    name: "Lunch",

                    start: lunchStart,

                    end: lunchStart +
                        schedule.lunchDuration * MINUTE

                },

                {

                    name: "Last break",

                    start: lastStart,

                    end: lastStart +
                        schedule.lastDuration * MINUTE

                }

            ]

        };

    }


    /* =====================================================
       16. FIND CURRENT OR NEXT SHIFT

       Checks yesterday first to support overnight
       schedules that continue past midnight.
    ===================================================== */

    function findShift(now) {

        const midnight = getManilaMidnight(now);


        for (let offset = -1; offset <= 7; offset++) {

            const candidate = buildShift(

                midnight + offset * DAY

            );

            if (!candidate) {
                continue;
            }


            // Current active shift

            if (

                now >= candidate.start &&

                now < candidate.end

            ) {

                return {

                    type: "active",

                    shift: candidate

                };

            }


            // Upcoming shift

            if (candidate.start > now) {

                return {

                    type: "upcoming",

                    shift: candidate

                };

            }

        }

        return null;

    }


    /* =====================================================
       17. BREAK REMINDERS

       Uses the workspace's existing toast notification.
       System notifications are used only if permission
       has already been granted.
    ===================================================== */

    const sentReminders = new Set();


    function notifyOnce(key, message) {

        if (!schedule.enableReminders) {
            return;
        }

        if (sentReminders.has(key)) {
            return;
        }


        // Prevent duplicate notifications after refresh

        try {

            if (sessionStorage.getItem(key)) {
                return;
            }

            sessionStorage.setItem(key, "1");

        } catch {

            // Continue with in-memory reminders

        }


        sentReminders.add(key);


        // Existing workspace notification

        if (typeof toast === "function") {
            toast(message);
        }


        // Browser notification, if permitted

        if (

            document.hidden &&

            "Notification" in window &&

            Notification.permission === "granted"

        ) {

            try {

                new Notification("NBO Workspace", {

                    body: message,

                    tag: key

                });

            } catch (error) {

                console.warn(
                    "Unable to display notification:",
                    error
                );

            }

        }

    }


    function checkReminders(now, currentShift) {

        if (!schedule.enableReminders) {
            return;
        }


        const reminderWindow =
            schedule.reminderMinutes * MINUTE;


        currentShift.breaks.forEach(item => {

            const remaining = item.start - now;


            // Upcoming break reminder

            if (

                remaining > 0 &&

                remaining <= reminderWindow

            ) {

                const minutes = Math.ceil(
                    remaining / MINUTE
                );

                notifyOnce(

                    "nboReminderBefore-" + item.start,

                    `${item.name} starts in ` +
                    `${minutes} minute(s).`

                );

            }


            // Break has started

            if (

                now >= item.start &&

                now < item.start + MINUTE

            ) {

                notifyOnce(

                    "nboReminderStart-" + item.start,

                    `${item.name} has started.`

                );

            }


            // Break has ended

            if (

                now >= item.end &&

                now < item.end + MINUTE

            ) {

                notifyOnce(

                    "nboReminderEnd-" + item.end,

                    `${item.name} has ended.`

                );

            }

        });

    }


    /* =====================================================
       18. UPDATE HEADER COUNTDOWN DISPLAY
    ===================================================== */

    function displayCountdown(

        label,

        milliseconds,

        status

    ) {

        get("ssCountdownLabel").textContent = label;


        get("ssCountdownTime").textContent =
            formatCountdown(milliseconds);


        countdown.dataset.status = status;

        countdown.hidden = !schedule.showCountdown;

    }


    /* =====================================================
       19. AUTOMATIC COUNTDOWN DETECTION
    ===================================================== */
    /* =====================================================
   LIVE SHIFT PROGRESS

   Automatically synchronizes the Shift Assistant
   with the saved Shift Preferences.

   Features:
   - Philippine time
   - Overnight shift support
   - Optional rest days
   - Live shift progress
   - Scheduled break deduction
   - Productive time calculation
   - Dashboard synchronization
===================================================== */


/* =========================================
   FORMAT SHIFT TIME
========================================= */

function formatLiveShiftTime(timestamp) {

    return new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE,
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    }).format(new Date(timestamp));

}


/* =========================================
   CALCULATE LIVE SHIFT INFORMATION
========================================= */

function getLiveShiftData(now = Date.now()) {

    const result = findShift(now);

    if (!result) {
        return null;
    }

    const currentShift = result.shift;

    const start = currentShift.start;
    const end = currentShift.end;

    const isActive = result.type === "active";

    const totalDuration = end - start;


    // Calculate elapsed shift time

    const elapsed = Math.max(
        0,
        Math.min(now, end) - start
    );


    // Calculate remaining shift time

    const remaining = isActive
        ? Math.max(0, end - now)
        : Math.max(0, start - now);


    // Calculate total scheduled breaks

    let totalBreakDuration = 0;

    let elapsedBreakDuration = 0;

    let activeBreak = null;


    currentShift.breaks.forEach(item => {

        const duration = item.end - item.start;

        totalBreakDuration += duration;


        // Deduct only the break time already elapsed

        if (now > item.start) {

            elapsedBreakDuration += Math.max(
                0,
                Math.min(now, item.end) - item.start
            );

        }


        // Identify the current scheduled break

        if (now >= item.start && now < item.end) {

            activeBreak = item;

        }

    });


    // Calculate productive working time

    const workingDuration = Math.max(
        0,
        totalDuration - totalBreakDuration
    );


    const productiveElapsed = Math.max(
        0,
        elapsed - elapsedBreakDuration
    );


    // Calculate percentage of shift completed

    const progress = totalDuration > 0
        ? Math.min(
            100,
            Math.max(0, (elapsed / totalDuration) * 100)
        )
        : 0;


    // Check whether today is a configured rest day

    const today = getManilaWeekday(
        getManilaMidnight(now)
    );

    const isRestDay =
        !isActive &&
        schedule.enableRestDays &&
        schedule.restDays.includes(today);


    return {

        start,
        end,

        isActive,
        isRestDay,

        activeBreak,

        totalDuration,
        elapsed,
        remaining,

        totalBreakDuration,
        elapsedBreakDuration,

        workingDuration,
        productiveElapsed,

        progress,

        breaks: currentShift.breaks

    };

}


    /* =========================================
    UPDATE LIVE SHIFT DISPLAY
    ========================================= */

    function updateLiveShiftProgress(now = Date.now()) {

        const data = getLiveShiftData(now);


        // Safely update text elements

        function setText(id, value) {

            const target = get(id);

            if (target) {
                target.textContent = value;
            }

        }


        // Handle unavailable schedules

        if (!data) {

            setText("shiftStatus", "No schedule available");
            setText("shiftCountdown", "—");
            setText("shiftCountdownLabel", "Schedule unavailable");
            setText("shiftProgressPercent", "0%");
            setText("metricShift", "—");

            [
                "liveShiftStart",
                "liveShiftEnd",
                "liveShiftElapsed",
                "liveWorkingHours",
                "liveProductiveTime",
                "liveBreakDuration"
            ].forEach(id => setText(id, "—"));

            const progress = get("shiftProgress");

            if (progress) {
                progress.style.width = "0%";
            }

            return;

        }


        /* =====================================
        SHIFT STATUS
        ====================================== */

        let status = "Upcoming shift";

        if (data.isActive) {

            status = data.activeBreak
                ? data.activeBreak.name + " in progress"
                : "Shift in progress";

        } else if (data.isRestDay) {

            status = "Rest day";

        }


        setText("shiftStatus", status);


        /* =====================================
        COUNTDOWN
        ====================================== */

        setText(
            "shiftCountdownLabel",
            data.isActive
                ? "Time remaining"
                : "Next shift starts in"
        );


        setText(
            "shiftCountdown",
            formatCountdown(data.remaining)
        );


        /* =====================================
        PROGRESS BAR
        ====================================== */

        const progressBar = get("shiftProgress");

        if (progressBar) {

            progressBar.style.width =
                data.progress + "%";

        }


        setText(
            "shiftProgressPercent",
            Math.round(data.progress) + "%"
        );


        /* =====================================
        SHIFT START AND END
        ====================================== */

        setText(
            "liveShiftStart",
            formatLiveShiftTime(data.start)
        );


        setText(
            "liveShiftEnd",
            formatLiveShiftTime(data.end)
        );


        /* =====================================
        ELAPSED SHIFT TIME
        ====================================== */

        setText(
            "liveShiftElapsed",
            formatCountdown(data.elapsed)
        );


        /* =====================================
        TOTAL WORKING HOURS
        ====================================== */

        setText(
            "liveWorkingHours",
            formatDuration(
                data.workingDuration / MINUTE
            )
        );


        /* =====================================
        PRODUCTIVE TIME
        ====================================== */

        setText(
            "liveProductiveTime",
            formatCountdown(data.productiveElapsed)
        );


        /* =====================================
        TOTAL SCHEDULED BREAKS
        ====================================== */

        setText(
            "liveBreakDuration",
            formatDuration(
                data.totalBreakDuration / MINUTE
            )
        );


        /* =====================================
        DASHBOARD SHIFT REMAINING
        ====================================== */

        setText(
            "metricShift",
            data.isActive
                ? formatCountdown(data.remaining).slice(0, 5)
                : data.isRestDay
                    ? "Rest day"
                    : "Upcoming"
        );

    }


    /* =========================================
    SHARE SHIFT INFORMATION WITH SCRIPT.JS

    Allows other workspace features to use
    the same schedule calculations.
    ========================================= */

    window.NBOShift = Object.freeze({

        getData: getLiveShiftData,

        refresh: updateLiveShiftProgress

    });


    function updateShiftCountdown() {

    const now = Date.now();


    // Synchronize Shift Assistant and Dashboard

    updateLiveShiftProgress(now);


    // Continue existing header countdown

    const result = findShift(now);


        if (!result) {

            countdown.hidden = true;

            return;

        }


        const currentShift = result.shift;


        /* =====================================
           BEFORE SHIFT OR REST DAY
        ====================================== */

        if (result.type === "upcoming") {

            const remaining = currentShift.start - now;

            const today = getManilaWeekday(
                getManilaMidnight(now)
            );

            const restDay =

                schedule.enableRestDays &&

                schedule.restDays.includes(today);


            displayCountdown(

                restDay
                    ? "Next shift in"
                    : "Shift starts in",

                remaining,

                restDay
                    ? "rest"
                    : "shift"

            );

            return;

        }


        // Process scheduled break notifications

        checkReminders(
            now,
            currentShift
        );


        /* =====================================
           CHECK EACH BREAK
        ====================================== */

        for (const item of currentShift.breaks) {


            // Before the next break

            if (now < item.start) {

                const remaining = item.start - now;

                const warning = remaining <=

                    schedule.reminderMinutes * MINUTE;


                displayCountdown(

                    `${item.name} in`,

                    remaining,

                    warning
                        ? "warning"
                        : "working"

                );

                return;

            }


            // Currently on break

            if (

                now >= item.start &&

                now < item.end

            ) {

                const remaining = item.end - now;


                displayCountdown(

                    item.name === "Lunch"
                        ? "Lunch ends in"
                        : "Break ends in",

                    remaining,

                    remaining <= MINUTE
                        ? "warning"
                        : "break"

                );

                return;

            }

        }


        /* =====================================
           AFTER LAST BREAK
        ====================================== */

        const remainingShift = currentShift.end - now;


        displayCountdown(

            "EOS in",

            remainingShift,

            remainingShift <= 5 * MINUTE
                ? "warning"
                : "shift"

        );

    }


    /* =====================================================
       20. SHIFT ASSISTANT SCHEDULE PREVIEW

       Adds a schedule summary to the existing
       Shift Assistant page.

       Existing manual controls remain available.
    ===================================================== */

    const shiftAssistant = get("shiftAssistant");


    function formatTime12(time) {

        const [hours, minutes] = time
            .split(":")
            .map(Number);

        const period = hours >= 12
            ? "PM"
            : "AM";

        const displayHour = hours % 12 || 12;

        return `${displayHour}:${String(
            minutes
        ).padStart(2, "0")} ${period}`;

    }


    function formatBreakEnd(time, duration) {

        const total = (

            timeToMinutes(time) + duration

        ) % 1440;


        const hours = Math.floor(total / 60);

        const minutes = total % 60;


        return formatTime12(

            `${String(hours).padStart(2, "0")}:` +
            `${String(minutes).padStart(2, "0")}`

        );

    }


    function renderSchedulePreview() {

        if (!shiftAssistant) {
            return;
        }


        let preview = get("ssSchedulePreview");


        if (!preview) {

            preview = document.createElement("div");

            preview.id = "ssSchedulePreview";

            preview.className = "template-box";


            const heading = shiftAssistant.querySelector(
                ".page-heading"
            );


            if (heading) {

                heading.after(preview);

            } else {

                shiftAssistant.prepend(preview);

            }

        }


        const workingMinutes =

            calculateShiftMinutes(schedule) -

            calculateBreakMinutes(schedule);


        preview.innerHTML = `

            <div class="box-header">

                <h2>My Regular Schedule</h2>

                <button
                    type="button"
                    id="ssEditSchedule"
                >
                    Edit Schedule
                </button>

            </div>

            <p class="muted">
                Philippine Time
            </p>


            <div class="ss-preview-row">

                <span>Start of shift</span>

                <strong>
                    ${formatTime12(schedule.shiftStart)}
                </strong>

            </div>


            <div class="ss-preview-row">

                <span>First break</span>

                <strong>

                    ${formatTime12(schedule.firstBreak)}

                    –

                    ${formatBreakEnd(
                        schedule.firstBreak,
                        schedule.firstDuration
                    )}

                </strong>

            </div>


            <div class="ss-preview-row">

                <span>Lunch break</span>

                <strong>

                    ${formatTime12(schedule.lunchBreak)}

                    –

                    ${formatBreakEnd(
                        schedule.lunchBreak,
                        schedule.lunchDuration
                    )}

                </strong>

            </div>


            <div class="ss-preview-row">

                <span>Last break</span>

                <strong>

                    ${formatTime12(schedule.lastBreak)}

                    –

                    ${formatBreakEnd(
                        schedule.lastBreak,
                        schedule.lastDuration
                    )}

                </strong>

            </div>


            <div class="ss-preview-row">

                <span>End of shift</span>

                <strong>
                    ${formatTime12(schedule.shiftEnd)}
                </strong>

            </div>


            <div class="ss-preview-row">

                <span>Working hours</span>

                <strong class="ss-current">

                    ${formatDuration(workingMinutes)}

                </strong>

            </div>

        `;


        // Open Settings directly from Shift Assistant

        get("ssEditSchedule").addEventListener(
            "click",
            () => {

                const settingsButton = document.querySelector(
                    '.nav-btn[data-section="settings"]'
                );

                if (settingsButton) {

                    settingsButton.click();

                    settingsBox.scrollIntoView({

                        behavior: "instant",

                        block: "start"

                    });

                }

            }
        );

    }


    /* =====================================================
       21. SAVE SCHEDULE BUTTON
    ===================================================== */

    get("ssSave").addEventListener("click", () => {

        const data = readSettings();

        const error = validateSchedule(data);


        if (error) {

            get("ssValidation").hidden = false;

            get("ssValidation").textContent = error;

            return;

        }


        if (!saveSchedulePreferences(data)) {

            get("ssValidation").hidden = false;

            get("ssValidation").textContent =
                "Unable to save preferences. Check browser storage.";

            return;

        }


        schedule = data;


        // Refresh all schedule displays

        updateSummary();

        updateShiftCountdown();

        renderSchedulePreview();


        // Show confirmation

        if (typeof toast === "function") {

            toast("Shift preferences saved.");

        }

    });


    /* =====================================================
       22. RESTORE DEFAULT SCHEDULE

       Defaults are loaded into the input fields.
       The user must click Save Schedule to apply them.
    ===================================================== */

    get("ssRestore").addEventListener("click", () => {

        const confirmed = confirm(

            "Restore the default shift schedule? " +
            "Click Save Schedule afterward to apply it."

        );


        if (!confirmed) {
            return;
        }


        populateSettings({

            ...DEFAULT_SCHEDULE,

            restDays: []

        });


        if (typeof toast === "function") {

            toast("Defaults restored. Click Save Schedule.");

        }

    });


    /* =====================================================
       23. INITIALIZE SHIFT PREFERENCES
    ===================================================== */

    populateSettings(schedule);

    renderSchedulePreview();

    updateShiftCountdown();


    // Refresh countdown every second

    setInterval(

        updateShiftCountdown,

        1000

    );


    // Immediately refresh after returning to the tab

    document.addEventListener("visibilitychange", () => {

        if (document.visibilityState === "visible") {

            updateShiftCountdown();

        }

    });

})();