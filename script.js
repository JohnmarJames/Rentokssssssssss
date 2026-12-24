/* =====================================================
   NBO SALES ENTRY WORKSPACE
   MAIN JAVASCRIPT

   Table of Contents:

   01. Shared utilities
   02. CopyPaste templates
   03. Page navigation
   04. HEIC viewer and JPG converter
   05. Agreement image compiler
   06. CopyPaste initialization
   07. Workspace preferences and sidebar
   08. Daily tracker and shift state
   09. Overview and shift history
   10. Case Log and undo history
   11. Persistent notes
   12. Custom templates
   13. Live clocks and time zone conversion
   14. Manual shift schedule
   15. Manual breaks and notifications
   16. Clock and countdown updates
   17. Stay Awake
   18. Image editing and compression
   19. PDF merging and page rearrangement
   20. Workspace initialization
   21. CopyPaste quick navigation

   Additional JavaScript files:
   - case-timer.js
   - shift-settings.js

   Required libraries:
   - heic2any.min.js
   - jspdf.umd.min.js
   - pdf-lib.min.js
===================================================== */


/* =====================================================
   01. SHARED UTILITIES
===================================================== */


/* -----------------------------------------------------
   GET HTML ELEMENT BY ID
----------------------------------------------------- */

const $ = id => document.getElementById(id);


/* -----------------------------------------------------
   GET CURRENT EASTERN DATE

   Used by the CopyPaste templates.

   The date always follows Eastern Time regardless
   of the computer's local time zone.
----------------------------------------------------- */

function easternToday() {

    return new Intl.DateTimeFormat(

        "en-US",

        {
            timeZone: "America/New_York",
            month: "2-digit",
            day: "2-digit",
            year: "numeric"
        }

    ).format(new Date());

}


/* -----------------------------------------------------
   READ LOCAL STORAGE

   Returns a fallback value when the requested
   information does not exist or cannot be read.
----------------------------------------------------- */

function readLocal(key, fallback) {

    try {

        const value = localStorage.getItem(key);

        return value === null
            ? fallback
            : JSON.parse(value);

    } catch {

        return fallback;

    }

}


/* -----------------------------------------------------
   SAVE TO LOCAL STORAGE
----------------------------------------------------- */

function saveLocal(key, value) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch {

        return false;

    }

}


/* -----------------------------------------------------
   TOAST NOTIFICATION

   Displays a temporary notification at the
   bottom of the workspace.
----------------------------------------------------- */

let toastTimer;

function toast(message) {

    const el = $("toast");

    el.textContent = message;

    el.classList.add("visible");


    // Remove any previous notification timer

    clearTimeout(toastTimer);


    // Automatically hide after 2.5 seconds

    toastTimer = setTimeout(() => {

        el.classList.remove("visible");

    }, 2500);

}


/* -----------------------------------------------------
   COPY TEXT TO CLIPBOARD

   Uses the Clipboard API when available.
   Includes a fallback for older browser environments.
----------------------------------------------------- */

async function copyValue(value) {

    if (!value) {

        return toast("Nothing to copy.");

    }

    try {

        if (

            navigator.clipboard &&
            window.isSecureContext

        ) {

            await navigator.clipboard.writeText(value);

        } else {

            // Create a temporary text area

            const input = document.createElement(
                "textarea"
            );

            input.value = value;

            input.style.position = "fixed";

            input.style.opacity = "0";


            // Temporarily add it to the document

            document.body.append(input);

            input.select();


            // Execute legacy copy command

            const ok = document.execCommand("copy");


            // Remove temporary text area

            input.remove();


            if (!ok) {

                throw Error("Copy failed");

            }

        }


        // Successful clipboard operation

        toast("Copied to clipboard");

    } catch {

        toast(
            "Copy failed. Check clipboard permissions."
        );

    }

}


/* -----------------------------------------------------
   DOWNLOAD A GENERATED FILE

   Used for exporting files generated inside
   the workspace.
----------------------------------------------------- */

function downloadBlob(blob, name) {

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");


    a.href = url;

    a.download = name;


    document.body.append(a);

    a.click();

    a.remove();


    // Release temporary object URL

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1500);

}


/* -----------------------------------------------------
   REUSABLE BUTTON GENERATOR
----------------------------------------------------- */

function makeButton(label, handler, className = "") {

    const el = document.createElement("button");

    el.type = "button";

    el.textContent = label;

    el.className = className;

    el.addEventListener("click", handler);

    return el;

}


/* -----------------------------------------------------
   REUSABLE HTML ELEMENT GENERATOR
----------------------------------------------------- */

function element(tag, text, cls = "") {

    const el = document.createElement(tag);

    el.textContent = text;

    el.className = cls;

    return el;

}


/* =====================================================
   02. COPYPASTE TEMPLATES

   Modify the template sentences inside
   updateTemplates() whenever necessary.

   Available dynamic values:

   agent       = Current agent name
   currentDate = Current Eastern date
===================================================== */


/* -----------------------------------------------------
   GET AGENT NAME
----------------------------------------------------- */

function getAgentName() {

    return document
        .getElementById("agentName")
        .value
        .trim();

}


/* -----------------------------------------------------
   GENERATE COPYPASTE TEMPLATES
----------------------------------------------------- */

function updateTemplates() {

    const agent = getAgentName() || "";

    const currentDate = easternToday();


    /* =========================================
       PESTPAC
       CONFIRMATION OF ENTRY
    ========================================== */


    // Scheduled

    $("scheduled").textContent =
        `Scheduled for SCHEDULEDATE -- ${agent} -- ${currentDate} -- CASE#`;


    // Scheduled prior to sales entry audit

    $("scheduled prior").textContent =
        `Scheduled for SCHEDULEDATE prior to sales entry audit -- ${agent} -- ${currentDate} -- CASE#`;


    // Placed for today

    $("PlacedToday").textContent =
        `Placed for today, ${currentDate} as requested  -- ${agent} -- ${currentDate} -- CASE#`;


    // Placed for a past schedule date

    $("PlacedPast").textContent =
        `Placed for PASTSCHEDULEDATE as requested  -- ${agent} -- ${currentDate} -- CASE#`;


    /* =========================================
       PESTPAC ID
    ========================================== */

    $("INT").textContent =
        `${agent} -- ${currentDate} -- CASE#`;


    /* =========================================
       PESTPAC
       SCHEDULING ASSISTANCE
    ========================================== */


    // Unable to best fit

    $("Unable1").textContent =
        `Unable to best fit sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;


    // Unable to schedule

    $("Unable2").textContent =
        `Unable to schedule sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;


    // Same-day scheduling

    $("Unable same day").textContent =
        `Unable to schedule (same day scheduling) sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;


    // Weekend scheduling

    $("Unable weekend").textContent =
        `Unable to schedule (weekend scheduling) sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;


    /* =========================================
       PESTPAC
       WDIR
    ========================================== */


    // Final treatment sticker

    $("WDO1").textContent =
        `Final treatment sticker has been placed at`;


    // WDO inspection

    $("WDO2").textContent =
        `WDO INSPECTION PERFORMED`;


    /* =========================================
       SALESFORCE COPYPASTE
    ========================================== */


    // Weekend scheduling message

    $("weekend").textContent =
        `We are unable to schedule the following order (weekend scheduling), therefore the order has been placed under house account. Planners/Branch, can you please contact the customer for available time and date.`;


    // Same-day scheduling message

    $("same-day").textContent =
        `We are unable to schedule the following order (same day scheduling), therefore the order has been placed under house account. Planners/Branch, can you place it for today, ${currentDate}.`;


    /* =========================================
       SALESFORCE CLOSING COPYPASTE
    ========================================== */


    // Unable to schedule

    $("closing1").textContent =
        `Unable to schedule sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate}`;


    // Confirmation of entry

    $("closing2").textContent =
        `Confirmation of entry -- ${agent} -- ${currentDate}`;


    // WDO posted

    $("closing3").textContent =
        `WDO POSTED -- ${agent} -- ${currentDate}`;


    // Planners and branch internal communications

    $("closing4").textContent =
        `Planners/Branch Internal Comms-- ${agent} -- ${currentDate}`;

}


/* =====================================================
   03. PAGE NAVIGATION

   Controls switching between workspace pages.
===================================================== */


/* -----------------------------------------------------
   SHOW SELECTED WORKSPACE SECTION
----------------------------------------------------- */

function showSection(sectionId, button) {

    const target = $(sectionId);


    // Stop when the requested page does not exist

    if (!target) {
        return;
    }


    // Show selected page and hide other pages

    document.querySelectorAll(".page-section")
        .forEach(section => {

            section.classList.toggle(

                "active",

                section === target

            );

        });


    // Update active sidebar button

    document.querySelectorAll(".nav-btn")
        .forEach(btn => {

            const active =
                btn.dataset.section === sectionId;


            btn.classList.toggle(
                "active",
                active
            );


            // Update accessibility attributes

            if (active) {

                btn.setAttribute(
                    "aria-current",
                    "page"
                );

            } else {

                btn.removeAttribute("aria-current");

            }

        });


    // Return to the top of the selected page

    $("workspaceContent").scrollTop = 0;


    // Close sidebar on mobile

    document.body.classList.remove(
        "mobile-menu-open"
    );


    if (window.innerWidth <= 650) {

        $("menuToggle").setAttribute(

            "aria-expanded",

            "false"

        );

    }

}


/* -----------------------------------------------------
   COPY TEMPLATE TEXT

   Called by the Copy buttons inside index.html.
----------------------------------------------------- */

function copyText(elementId) {

    copyValue(

        $(elementId).textContent

    );

}


/* =====================================================
   04. HEIC VIEWER AND JPG CONVERTER

   Required library:
   heic2any.min.js

   Features:
   - Multiple file selection
   - Drag and drop
   - Individual conversion
   - Batch conversion
   - Image preview
   - JPG download
   - Remove individual images
===================================================== */


/* -----------------------------------------------------
   HEIC VARIABLES
----------------------------------------------------- */

// Stores uploaded HEIC files in memory

let heicFiles = [];


// Prevents loading the library multiple times

let heicLibraryPromise = null;


// HTML elements

const heicInput = document.getElementById(
    "heicInput"
);

const heicUploadArea = document.getElementById(
    "heicUploadArea"
);

const heicPreviewContainer = document.getElementById(
    "heicPreviewContainer"
);


/* -----------------------------------------------------
   LOAD LOCAL HEIC LIBRARY

   The library is loaded only when a conversion
   is requested.
----------------------------------------------------- */

function loadHEICLibrary() {


    // Return existing library if already loaded

    if (window.heic2any) {

        return Promise.resolve(
            window.heic2any
        );

    }


    // Reuse an existing loading request

    if (heicLibraryPromise) {

        return heicLibraryPromise;

    }


    heicLibraryPromise = (async () => {


        // Local library source

        const sources = [

            "./heic2any.min.js"

        ];


        for (const source of sources) {

            try {

                await new Promise((resolve, reject) => {

                    const script =
                        document.createElement("script");


                    script.src = source;

                    script.async = true;


                    // Successfully loaded

                    script.onload = resolve;


                    // Failed to load

                    script.onerror = () => reject(

                        new Error(
                            "Unable to load " + source
                        )

                    );


                    document.head.appendChild(script);

                });


                // Verify that the converter is available

                if (
                    typeof window.heic2any === "function"
                ) {

                    return window.heic2any;

                }

            } catch (error) {

                console.warn(

                    "HEIC library failed:",

                    source,

                    error

                );

            }

        }


        throw new Error(
            "All HEIC library sources failed."
        );

    })();


    return heicLibraryPromise;

}


/* -----------------------------------------------------
   OPEN HEIC FILE SELECTOR
----------------------------------------------------- */

heicUploadArea.addEventListener("click", event => {

    if (event.target !== heicInput) {

        heicInput.click();

    }

});


/* -----------------------------------------------------
   HANDLE HEIC FILE SELECTION
----------------------------------------------------- */

heicInput.addEventListener("change", event => {

    addHEICFiles(

        event.target.files

    );


    // Allow selecting the same file again

    heicInput.value = "";

});


/* -----------------------------------------------------
   HEIC DRAG AND DROP
----------------------------------------------------- */


// File dragged over upload area

heicUploadArea.addEventListener("dragover", event => {

    event.preventDefault();

    heicUploadArea.classList.add(
        "dragging"
    );

});


// File dragged away from upload area

heicUploadArea.addEventListener("dragleave", () => {

    heicUploadArea.classList.remove(
        "dragging"
    );

});


// File dropped inside upload area

heicUploadArea.addEventListener("drop", event => {

    event.preventDefault();

    heicUploadArea.classList.remove(
        "dragging"
    );


    addHEICFiles(

        event.dataTransfer.files

    );

});


/* -----------------------------------------------------
   ADD HEIC FILES

   Accepts HEIC and HEIF image formats.
----------------------------------------------------- */

function addHEICFiles(files) {


    // Filter supported image formats

    const validFiles = Array.from(files)
        .filter(file => {

            return (

                /\.(heic|heif)$/i.test(file.name) ||

                /image\/(heic|heif)/i.test(file.type)

            );

        });


    // Reject unsupported files

    if (validFiles.length === 0) {

        alert(
            "Please select HEIC or HEIF images."
        );

        return;

    }


    // Add each valid file to the HEIC queue

    validFiles.forEach(file => {

        heicFiles.push({

            id:
                globalThis.crypto?.randomUUID?.() ||
                String(Date.now() + Math.random()),

            file: file,

            converted: null,

            preview: null,

            status: "Waiting for conversion",

            converting: false

        });

    });


    // Refresh the HEIC preview container

    renderHEICFiles();

}


/* -----------------------------------------------------
   RENDER HEIC FILES

   Generates a preview card for every uploaded file.
----------------------------------------------------- */

function renderHEICFiles() {


    // Clear previous preview cards

    heicPreviewContainer.innerHTML = "";


    heicFiles.forEach((item, index) => {


        /* =====================================
           CREATE IMAGE CARD
        ====================================== */

        const card = document.createElement("div");

        card.className = "heic-card";


        /* =====================================
           CREATE PREVIEW CONTAINER
        ====================================== */

        const preview = document.createElement("div");

        preview.className = "heic-card-preview";


        // Display converted image when available

        if (item.preview) {

            const img = document.createElement("img");

            img.src = item.preview;

            img.alt = item.file.name;

            preview.appendChild(img);

        } else {


            // Display a placeholder before conversion

            const placeholder =
                document.createElement("div");

            placeholder.className = "heic-placeholder";

            placeholder.textContent = "🖼️";

            preview.appendChild(placeholder);

        }


        /* =====================================
           FILE INFORMATION
        ====================================== */

        const info = document.createElement("div");

        info.className = "heic-card-info";


        // File name

        const name = document.createElement("strong");

        name.textContent = item.file.name;


        // Current conversion status

        const status = document.createElement("small");

        status.textContent = item.status;


        info.append(

            name,

            status

        );


        /* =====================================
           CARD ACTION BUTTONS
        ====================================== */

        const actions = document.createElement("div");

        actions.className = "heic-card-actions";


        /* =====================================
           CONVERT TO JPG BUTTON
        ====================================== */

        const convertButton =
            document.createElement("button");

        convertButton.className = "heic-convert-btn";

        convertButton.dataset.convert = index;


        // Update button label according to status

        convertButton.textContent = item.converting

            ? "Converting..."

            : item.converted

                ? "Converted"

                : "Convert to JPG";


        // Prevent duplicate conversions

        convertButton.disabled =

            item.converting ||

            !!item.converted;


        /* =====================================
           DOWNLOAD JPG BUTTON
        ====================================== */

        const downloadButton =
            document.createElement("button");

        downloadButton.className =
            "heic-download-btn";

        downloadButton.dataset.download = index;

        downloadButton.textContent = "Download JPG";


        // Enable only after successful conversion

        downloadButton.disabled = !item.converted;


        /* =====================================
           REMOVE IMAGE BUTTON
        ====================================== */

        const removeButton =
            document.createElement("button");

        removeButton.className = "heic-remove-btn";

        removeButton.dataset.remove = index;

        removeButton.textContent = "Remove";


        /* =====================================
           ASSEMBLE IMAGE CARD
        ====================================== */

        actions.append(

            convertButton,

            downloadButton,

            removeButton

        );


        card.append(

            preview,

            info,

            actions

        );


        heicPreviewContainer.appendChild(card);

    });


    /* =========================================
       UPDATE TOTAL UPLOADED IMAGES
    ========================================== */

    $("heicStatus").textContent =
        `${heicFiles.length} image(s) uploaded`;


    // Enable Convert All when files are available

    $("convertAllBtn").disabled =
        heicFiles.length === 0;

}


/* -----------------------------------------------------
   CONVERT INDIVIDUAL HEIC FILE
----------------------------------------------------- */

async function convertHEIC(index) {

    const item = heicFiles[index];


    // Prevent invalid or repeated conversions

    if (

        !item ||

        item.converted ||

        item.converting

    ) {

        return;

    }


    // Set initial conversion status

    item.converting = true;

    item.status = "Loading converter...";


    renderHEICFiles();


    try {


        /* =====================================
           LOAD HEIC CONVERSION LIBRARY
        ====================================== */

        const heic2any = await loadHEICLibrary();


        // Stop if the user already removed the image

        if (!heicFiles.includes(item)) {

            return;

        }


        item.status = "Converting image...";

        renderHEICFiles();


        /* =====================================
           CONVERT HEIC TO JPEG
        ====================================== */

        const result = await heic2any({

            blob: item.file,

            toType: "image/jpeg",

            quality: 0.9

        });


        // Some HEIC files contain multiple images.
        // Use the first converted image.

        const convertedBlob = Array.isArray(result)

            ? result[0]

            : result;


        /* =====================================
           VALIDATE CONVERSION RESULT
        ====================================== */

        if (!(convertedBlob instanceof Blob)) {

            throw new Error(

                "The converter did not return a valid image."

            );

        }


        // Stop if removed during conversion

        if (!heicFiles.includes(item)) {

            return;

        }


        /* =====================================
           SAVE CONVERTED IMAGE IN MEMORY
        ====================================== */

        item.converted = convertedBlob;


        item.preview = URL.createObjectURL(
            convertedBlob
        );


        item.status =
            "Successfully converted to JPG";


        item.converting = false;


        // Refresh preview container

        renderHEICFiles();

    } catch (error) {


        /* =====================================
           HANDLE CONVERSION ERRORS
        ====================================== */

        console.error(

            "HEIC conversion error:",

            error

        );


        item.status =

            "Failed: " +

            (error.message || "Unknown error");


        item.converting = false;


        renderHEICFiles();

    }

}


/* -----------------------------------------------------
   CONVERT ALL HEIC FILES

   Processes the images sequentially.
----------------------------------------------------- */

async function convertAllHEIC() {

    const button = $("convertAllBtn");


    button.disabled = true;

    button.textContent = "Converting...";


    try {

        for (

            let index = 0;

            index < heicFiles.length;

            index++

        ) {

            const item = heicFiles[index];


            // Skip previously converted images

            if (

                !item.converted &&

                !item.converting

            ) {

                await convertHEIC(index);

            }

        }

    } finally {


        // Restore button after processing

        button.textContent = "Convert All to JPG";

        button.disabled = heicFiles.length === 0;

    }

}


/* -----------------------------------------------------
   DOWNLOAD CONVERTED JPG
----------------------------------------------------- */

function downloadHEIC(index) {

    const item = heicFiles[index];


    if (!item || !item.converted) {

        return;

    }


    // Generate temporary download URL

    const url = URL.createObjectURL(
        item.converted
    );


    const link = document.createElement("a");


    link.href = url;


    // Replace HEIC or HEIF extension with JPG

    link.download = item.file.name.replace(

        /\.(heic|heif)$/i,

        ".jpg"

    );


    // Trigger browser download

    document.body.appendChild(link);

    link.click();

    link.remove();


    // Release temporary object URL

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);

}


/* -----------------------------------------------------
   REMOVE UPLOADED HEIC FILE
----------------------------------------------------- */

function removeHEIC(index) {

    const item = heicFiles[index];


    if (!item) {

        return;

    }


    // Release image preview from browser memory

    if (item.preview) {

        URL.revokeObjectURL(
            item.preview
        );

    }


    // Remove image from queue

    heicFiles.splice(index, 1);


    // Refresh image previews

    renderHEICFiles();

}


/* -----------------------------------------------------
   HEIC BUTTON EVENT HANDLERS

   Uses event delegation because image cards
   are generated dynamically.
----------------------------------------------------- */

heicPreviewContainer.addEventListener(
    "click",

    event => {


        // Identify selected action

        const convertButton = event.target.closest(
            "[data-convert]"
        );

        const downloadButton = event.target.closest(
            "[data-download]"
        );

        const removeButton = event.target.closest(
            "[data-remove]"
        );


        // Convert selected image

        if (convertButton) {

            convertHEIC(

                Number(convertButton.dataset.convert)

            );

        }


        // Download selected image

        if (downloadButton) {

            downloadHEIC(

                Number(downloadButton.dataset.download)

            );

        }


        // Remove selected image

        if (removeButton) {

            removeHEIC(

                Number(removeButton.dataset.remove)

            );

        }

    }
);


/* =====================================================
   END OF PART 1

   NEXT SECTION:
   05. AGREEMENT IMAGE COMPILER
===================================================== */

/* =====================================================
   05. AGREEMENT IMAGE COMPILER

   Features:
   - Multiple image uploads
   - Drag and drop
   - Clipboard image pasting
   - Image preview
   - Image removal
   - Image rearrangement
   - Image rotation
   - Image cropping
   - JPEG compression
   - PDF generation

   Required library:
   jspdf.umd.min.js

   Image editing functions are defined in Section 18.
===================================================== */


/* -----------------------------------------------------
   IMAGE COMPILER VARIABLES
----------------------------------------------------- */

// Stores uploaded images temporarily in memory

let pastedImages = [];


// Image compiler HTML elements

const imageSlots = document.getElementById(
    "image-slots"
);

const compilerImageInput = document.getElementById(
    "compilerImageInput"
);

const uploadCompilerImagesBtn = document.getElementById(
    "uploadCompilerImagesBtn"
);


/* -----------------------------------------------------
   OPEN IMAGE FILE SELECTOR
----------------------------------------------------- */

uploadCompilerImagesBtn.addEventListener("click", () => {

    compilerImageInput.click();

});


/* -----------------------------------------------------
   READ AN IMAGE FILE

   Converts an uploaded image into a data URL
   that can be displayed inside the browser.
----------------------------------------------------- */

function readCompilerImage(file) {

    return new Promise((resolve, reject) => {


        // Reject unsupported file types

        if (!file.type.startsWith("image/")) {

            reject(
                new Error("Invalid image file.")
            );

            return;

        }


        // Create file reader

        const reader = new FileReader();


        // Successfully read the image

        reader.onload = () => {

            resolve(reader.result);

        };


        // Handle file reading errors

        reader.onerror = () => {

            reject(
                new Error("Unable to read image.")
            );

        };


        // Convert the file into a data URL

        reader.readAsDataURL(file);

    });

}


/* -----------------------------------------------------
   ADD IMAGES TO THE COMPILER

   Supports uploaded, dropped and pasted images.
----------------------------------------------------- */

async function addCompilerImages(files) {


    // Filter image files only

    const imageFiles = Array.from(files)
        .filter(file =>

            file.type.startsWith("image/")

        );


    // Stop when no supported images are selected

    if (imageFiles.length === 0) {

        alert("Please select valid image files.");

        return;

    }


    let addedCount = 0;


    // Process images sequentially

    for (const file of imageFiles) {

        try {

            const imageData = await readCompilerImage(
                file
            );


            // Add image to the compilation queue

            pastedImages.push(imageData);

            addedCount++;

        } catch (error) {

            console.error(
                "Image upload error:",
                error
            );

        }

    }


    // Refresh image previews

    renderImageSlots();


    // Notify user if all images failed

    if (addedCount === 0) {

        alert(
            "Unable to load the selected images."
        );

    }

}


/* -----------------------------------------------------
   HANDLE IMAGE FILE SELECTION
----------------------------------------------------- */

compilerImageInput.addEventListener(
    "change",

    async event => {

        await addCompilerImages(
            event.target.files
        );


        // Allow selecting the same image again

        compilerImageInput.value = "";

    }

);


/* -----------------------------------------------------
   IMAGE DRAG AND DROP
----------------------------------------------------- */


/* =========================================
   DRAG ENTER

   Highlight the image compiler when a file
   enters the upload area.
========================================= */

imageSlots.addEventListener("dragenter", event => {

    event.preventDefault();

    imageSlots.classList.add(
        "compiler-dragging"
    );

});


/* =========================================
   DRAG OVER

   Prevent the browser from opening the image
   while dragging it over the compiler.
========================================= */

imageSlots.addEventListener("dragover", event => {

    event.preventDefault();

    event.dataTransfer.dropEffect = "copy";

    imageSlots.classList.add(
        "compiler-dragging"
    );

});


/* =========================================
   DRAG LEAVE

   Remove the highlight when leaving
   the image upload area.
========================================= */

imageSlots.addEventListener("dragleave", event => {

    if (!imageSlots.contains(event.relatedTarget)) {

        imageSlots.classList.remove(
            "compiler-dragging"
        );

    }

});


/* =========================================
   DROP IMAGE FILES
========================================= */

imageSlots.addEventListener("drop", async event => {

    event.preventDefault();

    event.stopPropagation();


    // Remove drag highlight

    imageSlots.classList.remove(
        "compiler-dragging"
    );


    // Retrieve dropped files

    const files = event.dataTransfer.files;


    if (files && files.length > 0) {

        await addCompilerImages(files);

    }

});


/* -----------------------------------------------------
   RENDER IMAGE SLOTS

   Rebuilds the image compiler whenever an image
   is added, removed, rotated, cropped or moved.
----------------------------------------------------- */

function renderImageSlots() {


    // Clear previously generated image slots

    imageSlots.innerHTML = "";


    /* =========================================
       CREATE PERMANENT DROP AREA
    ========================================== */

    const zone = document.createElement("div");

    zone.className = "image-slot";


    const drop = document.createElement("div");

    drop.className = "paste-area placeholder";

    drop.tabIndex = 0;

    drop.textContent = "Drop or paste images here";


    // Create image selection button

    const chooseImagesButton = makeButton(

        "Choose images",

        () => compilerImageInput.click()

    );


    zone.append(

        drop,

        chooseImagesButton

    );


    imageSlots.append(zone);


    /* =========================================
       DISPLAY UPLOADED IMAGES
    ========================================== */

    pastedImages.forEach((image, index) => {


        // Create image slot

        const slot = document.createElement("div");

        slot.className = "image-slot";


        // Image number

        const heading = document.createElement("h3");

        heading.textContent = `Image ${index + 1}`;


        /* =====================================
           CREATE IMAGE PREVIEW
        ====================================== */

        const pasteArea = document.createElement("div");

        pasteArea.className = "paste-area";


        const preview = document.createElement("img");

        preview.className = "preview-image";

        preview.src = image;

        preview.alt = `Agreement Image ${index + 1}`;


        pasteArea.appendChild(preview);


        /* =====================================
           REMOVE IMAGE BUTTON
        ====================================== */

        const removeButton =
            document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "clear-btn";

        removeButton.dataset.remove = index;

        removeButton.textContent = "Remove Image";


        /* =====================================
           IMAGE EDITING CONTROLS
        ====================================== */

        const tools = document.createElement("div");

        tools.className = "image-slot-actions";


        // Move image to an earlier page

        const up = makeButton(

            "↑ Earlier",

            () => moveImage(index, -1)

        );


        // Disable if already the first image

        up.disabled = index === 0;


        // Move image to a later page

        const down = makeButton(

            "↓ Later",

            () => moveImage(index, 1)

        );


        // Disable if already the last image

        down.disabled =
            index === pastedImages.length - 1;


        // Rotate selected image

        const rotateButton = makeButton(

            "Rotate",

            () => rotateImage(index)

        );


        // Crop selected image

        const cropButton = makeButton(

            "Crop",

            () => openCrop(index)

        );


        // Download compressed JPG

        const saveButton = makeButton(

            "Save JPG",

            () => saveImage(index)

        );


        // Assemble image editing controls

        tools.append(

            up,

            down,

            rotateButton,

            cropButton,

            saveButton,

            removeButton

        );


        /* =====================================
           ASSEMBLE IMAGE SLOT
        ====================================== */

        slot.append(

            heading,

            pasteArea,

            tools

        );


        imageSlots.appendChild(slot);

    });


    /* =========================================
       CREATE THE NEXT EMPTY IMAGE SLOT

       Always provides an additional slot for
       pasting another image.
    ========================================== */

    const nextSlot = document.createElement("div");

    nextSlot.className = "image-slot";


    // Empty slot heading

    const nextHeading = document.createElement("h3");

    nextHeading.textContent =
        `Image ${pastedImages.length + 1}`;


    // Focusable clipboard area

    const nextPasteArea = document.createElement("div");

    nextPasteArea.className = "paste-area";

    nextPasteArea.tabIndex = 0;


    // Empty image placeholder

    const placeholder = document.createElement("div");

    placeholder.className = "placeholder";


    placeholder.innerHTML = `

        <span>📋</span>

        <p>
            Click here and paste an image
        </p>

        <small>
            CTRL + V
        </small>

    `;


    nextPasteArea.appendChild(placeholder);


    nextSlot.append(

        nextHeading,

        nextPasteArea

    );


    imageSlots.appendChild(nextSlot);


    // Refresh total image count

    updateImageStatus();

}


/* -----------------------------------------------------
   CLIPBOARD IMAGE PASTING

   Only accepts clipboard images when an image
   paste area is currently focused.
----------------------------------------------------- */

imageSlots.addEventListener("paste", async event => {


    // Identify currently selected paste area

    const activeSlot = document.activeElement.closest(
        ".paste-area"
    );


    // Prevent clipboard handling outside the compiler

    if (

        !activeSlot ||

        !imageSlots.contains(activeSlot)

    ) {

        return;

    }


    // Retrieve clipboard items

    const items = event.clipboardData?.items;


    if (!items) {

        return;

    }


    // Search for an image in the clipboard

    for (const item of items) {

        if (item.type.startsWith("image/")) {

            const file = item.getAsFile();


            if (file) {

                event.preventDefault();

                await addCompilerImages([file]);

            }


            // Process the first clipboard image

            break;

        }

    }

});


/* -----------------------------------------------------
   IMAGE SLOT CLICK EVENTS

   Handles:
   - Selecting an empty paste area
   - Removing an uploaded image
----------------------------------------------------- */

imageSlots.addEventListener("click", event => {


    /* =========================================
       FOCUS SELECTED PASTE AREA
    ========================================== */

    const pasteArea = event.target.closest(
        ".paste-area"
    );


    if (pasteArea) {

        pasteArea.focus();

    }


    /* =========================================
       REMOVE SELECTED IMAGE
    ========================================== */

    const removeButton = event.target.closest(
        "[data-remove]"
    );


    if (removeButton) {

        const index = Number(
            removeButton.dataset.remove
        );


        // Remove image from compilation queue

        pastedImages.splice(index, 1);


        // Refresh image slots

        renderImageSlots();

    }

});


/* -----------------------------------------------------
   UPDATE IMAGE STATUS

   Updates the image counter and controls the
   availability of the Download PDF button.
----------------------------------------------------- */

function updateImageStatus() {


    // Display total number of images

    $("imageStatus").textContent =
        `${pastedImages.length} image(s) added`;


    // Disable PDF download when no images exist

    $("downloadPdfBtn").disabled =
        pastedImages.length === 0;

}


/* -----------------------------------------------------
   LOAD LOCAL JSPDF LIBRARY

   Required file:
   jspdf.umd.min.js

   The library is loaded only when needed.
----------------------------------------------------- */

async function loadJsPDF() {


    // Return existing library if already loaded

    if (

        window.jspdf &&

        window.jspdf.jsPDF

    ) {

        return window.jspdf.jsPDF;

    }


    // Local library source

    const sources = [

        "./jspdf.umd.min.js"

    ];


    for (const source of sources) {

        try {

            await new Promise((resolve, reject) => {

                const script =
                    document.createElement("script");


                script.src = source;

                script.onload = resolve;

                script.onerror = reject;


                document.head.appendChild(script);

            });


            // Verify successful initialization

            if (

                window.jspdf &&

                window.jspdf.jsPDF

            ) {

                return window.jspdf.jsPDF;

            }

        } catch (error) {

            console.warn(

                "Could not load PDF library:",

                source

            );

        }

    }


    throw new Error(
        "PDF library could not be loaded."
    );

}


/* -----------------------------------------------------
   COMPRESS IMAGE BEFORE PDF GENERATION

   Default image settings:
   Maximum dimension: 1800 pixels
   JPEG quality: 68%

   The selected quality preference may override
   these default values.
----------------------------------------------------- */

function compressImageForPDF(

    imageData,

    maxDimension = 1800,

    quality = 0.68

) {

    return new Promise((resolve, reject) => {


        // Create temporary image

        const img = new Image();


        img.onload = () => {


            /* =====================================
               CALCULATE IMAGE SCALE

               Preserve the original aspect ratio.
               Prevent enlargement of small images.
            ====================================== */

            const scale = Math.min(

                1,

                maxDimension / Math.max(

                    img.naturalWidth,

                    img.naturalHeight

                )

            );


            /* =====================================
               CREATE TEMPORARY CANVAS
            ====================================== */

            const canvas = document.createElement(
                "canvas"
            );


            // Calculate compressed image width

            canvas.width = Math.max(

                1,

                Math.round(
                    img.naturalWidth * scale
                )

            );


            // Calculate compressed image height

            canvas.height = Math.max(

                1,

                Math.round(
                    img.naturalHeight * scale
                )

            );


            const context = canvas.getContext("2d");


            /* =====================================
               APPLY WHITE BACKGROUND

               Prevent transparent areas from
               appearing black after JPEG conversion.
            ====================================== */

            context.fillStyle = "#ffffff";


            context.fillRect(

                0,

                0,

                canvas.width,

                canvas.height

            );


            /* =====================================
               DRAW RESIZED IMAGE
            ====================================== */

            context.drawImage(

                img,

                0,

                0,

                canvas.width,

                canvas.height

            );


            /* =====================================
               CONVERT TO COMPRESSED JPEG
            ====================================== */

            const compressedData = canvas.toDataURL(

                "image/jpeg",

                quality

            );


            // Return compressed image and dimensions

            resolve({

                data: compressedData,

                width: canvas.width,

                height: canvas.height

            });

        };


        // Handle unsupported or corrupted image data

        img.onerror = () => reject(

            new Error(
                "Unable to process an image."
            )

        );


        // Load image data

        img.src = imageData;

    });

}


/* -----------------------------------------------------
   DOWNLOAD COMPRESSED PDF

   PDF configuration:
   - A4 paper
   - Portrait orientation
   - 10 mm margins
   - One image per page
   - Centered image placement
   - Configurable JPEG quality
----------------------------------------------------- */

async function downloadPDF() {


    // Prevent empty PDF generation

    if (pastedImages.length === 0) {

        alert(
            "Please add at least one image."
        );

        return;

    }


    const downloadButton = $("downloadPdfBtn");


    // Preserve the selected image order while exporting

    const snapshot = pastedImages.slice();


    // Retrieve selected compression settings

    const [dimension, quality] = imageQuality();


    // Disable download button while processing

    downloadButton.disabled = true;

    downloadButton.textContent =
        "Compressing images...";


    try {


        /* =====================================
           LOAD JSPDF
        ====================================== */

        const jsPDF = await loadJsPDF();


        /* =====================================
           CREATE PDF DOCUMENT
        ====================================== */

        const pdf = new jsPDF({

            orientation: "portrait",

            unit: "mm",

            format: "a4",

            compress: true

        });


        /* =====================================
           A4 PAGE CONFIGURATION
        ====================================== */

        const pageWidth = 210;

        const pageHeight = 297;

        const margin = 10;


        /* =====================================
           PROCESS EACH IMAGE
        ====================================== */

        for (

            let index = 0;

            index < snapshot.length;

            index++

        ) {


            // Display PDF generation progress

            downloadButton.textContent =
                `Processing ${index + 1} of ${snapshot.length}...`;


            // Compress current image

            const compressed = await compressImageForPDF(

                snapshot[index],

                dimension,

                quality

            );


            // Create additional pages when needed

            if (index > 0) {

                pdf.addPage();

            }


            /* =================================
               CALCULATE AVAILABLE PAGE SPACE
            ================================== */

            const maxWidth =
                pageWidth - margin * 2;


            const maxHeight =
                pageHeight - margin * 2;


            /* =================================
               PRESERVE IMAGE ASPECT RATIO
            ================================== */

            const ratio = Math.min(

                maxWidth / compressed.width,

                maxHeight / compressed.height

            );


            const finalWidth =
                compressed.width * ratio;


            const finalHeight =
                compressed.height * ratio;


            /* =================================
               CENTER IMAGE ON PDF PAGE
            ================================== */

            const x =
                (pageWidth - finalWidth) / 2;


            const y =
                (pageHeight - finalHeight) / 2;


            /* =================================
               INSERT IMAGE INTO PDF
            ================================== */

            pdf.addImage(

                compressed.data,

                "JPEG",

                x,

                y,

                finalWidth,

                finalHeight,

                undefined,

                "FAST"

            );

        }


        /* =====================================
           DOWNLOAD FINAL PDF
        ====================================== */

        pdf.save("Agreement.pdf");

    } catch (error) {


        /* =====================================
           HANDLE PDF GENERATION ERRORS
        ====================================== */

        console.error(

            "PDF Error:",

            error

        );


        alert(

            "Unable to create PDF. Please check " +
            "the selected images and local jsPDF file."

        );

    } finally {


        /* =====================================
           RESTORE DOWNLOAD BUTTON
        ====================================== */

        downloadButton.disabled =
            pastedImages.length === 0;


        downloadButton.textContent =
            "Download PDF";

    }

}


/* -----------------------------------------------------
   INITIALIZE IMAGE COMPILER

   Start with an empty image slot.
----------------------------------------------------- */

renderImageSlots();


/* =====================================================
   06. COPYPASTE INITIALIZATION
===================================================== */


/* -----------------------------------------------------
   AGENT NAME INPUT
----------------------------------------------------- */

const agentNameInput = document.getElementById(
    "agentName"
);


/* -----------------------------------------------------
   INITIALIZE TEMPLATE GENERATION

   Automatically update the templates whenever
   the agent name changes.
----------------------------------------------------- */

if (agentNameInput) {


    // Listen for agent name changes

    agentNameInput.addEventListener(

        "input",

        updateTemplates

    );


    // Generate templates on initial page load

    updateTemplates();

}


/* =====================================================
   07. WORKSPACE PREFERENCES AND SIDEBAR

   Features:
   - Local storage configuration
   - Default agent name
   - Default daily target
   - Preferred time zone
   - Light and dark mode
   - Compact and comfortable layout
   - Export and import preferences
   - Responsive sidebar navigation
===================================================== */


/* -----------------------------------------------------
   LOCAL STORAGE KEYS

   These names identify saved workspace information.

   IMPORTANT:
   Changing these keys will prevent the workspace
   from locating previously saved information.
----------------------------------------------------- */

const KEYS = {

    prefs: "nboWorkspacePrefsV1",

    count: "nboDailyCaseCount",

    shift: "nboShiftV1",

    history: "nboHistoryV1",

    notes: "nboNotesV1",

    templates: "nboTemplatesV1",

    presets: "nboPresetsV1",

    sidebar: "nboSidebarV1"

};


/* -----------------------------------------------------
   SUPPORTED TIME ZONES

   Format:
   [Display name, IANA time zone identifier]

   Additional clock cards may also be generated
   by the time zone script inside index.html.
----------------------------------------------------- */

const ZONES = [

    [
        "Eastern • New York",
        "America/New_York"
    ],

    [
        "Central • Chicago",
        "America/Chicago"
    ],

    [
        "Mountain • Denver",
        "America/Denver"
    ],

    [
        "Pacific • Los Angeles",
        "America/Los_Angeles"
    ],

    [
        "Arizona • Phoenix",
        "America/Phoenix"
    ],

    [
        "Alaska • Anchorage",
        "America/Anchorage"
    ],

    [
        "Hawaii • Honolulu",
        "Pacific/Honolulu"
    ],

    [
        "Philippines • Manila",
        "Asia/Manila"
    ]

];


/* -----------------------------------------------------
   DEFAULT WORKSPACE PREFERENCES

   Modify these values to change the defaults
   for users without previously saved preferences.
----------------------------------------------------- */

const defaults = {

    // Default PestPac agent name

    agent: "INTJMUNAR",


    // Default daily case target

    target: 20,


    // Default header clock time zone

    zone: "America/New_York",


    // Default workspace theme

    theme: "dark",


    // Default layout density

    density: "comfortable"

};


/* -----------------------------------------------------
   VALIDATE WORKSPACE PREFERENCES

   Prevent invalid imported or corrupted settings
   from affecting the workspace.
----------------------------------------------------- */

function validatePrefs(v) {


    // Ensure preference data is an object

    v = v && typeof v === "object"

        ? v

        : {};


    return {


        /* =====================================
           VALIDATE AGENT NAME

           Maximum length: 80 characters
        ====================================== */

        agent: typeof v.agent === "string"

            ? v.agent.slice(0, 80)

            : defaults.agent,


        /* =====================================
           VALIDATE DAILY CASE TARGET

           Minimum: 1
           Maximum: 9999
        ====================================== */

        target:

            Number.isInteger(Number(v.target)) &&

            Number(v.target) >= 1 &&

            Number(v.target) <= 9999

                ? Number(v.target)

                : 20,


        /* =====================================
           VALIDATE TIME ZONE
        ====================================== */

        zone: ZONES.some(zone =>

            zone[1] === v.zone

        )

            ? v.zone

            : defaults.zone,


        /* =====================================
           VALIDATE THEME
        ====================================== */

        theme: v.theme === "light"

            ? "light"

            : "dark",


        /* =====================================
           VALIDATE LAYOUT DENSITY
        ====================================== */

        density: v.density === "compact"

            ? "compact"

            : "comfortable"

    };

}


/* -----------------------------------------------------
   LOAD SAVED PREFERENCES
----------------------------------------------------- */

let prefs = validatePrefs(

    readLocal(

        KEYS.prefs,

        defaults

    )

);


/* -----------------------------------------------------
   POPULATE TIME ZONE DROPDOWNS

   Used by:
   - Time zone converter
   - Personal workspace settings
----------------------------------------------------- */

function fillZones() {


    // Time zone dropdown element IDs

    const dropdowns = [

        "zoneFrom",

        "zoneTo",

        "settingZone"

    ];


    for (const id of dropdowns) {

        const sel = $(id);


        ZONES.forEach(([label, value]) => {


            // Create dropdown option

            const opt = element(

                "option",

                label

            );


            opt.value = value;


            sel.append(opt);

        });

    }


    // Default source time zone

    $("zoneFrom").value =
        "America/New_York";


    // Default destination time zone

    $("zoneTo").value =
        "Asia/Manila";

}


// Initialize time zone dropdowns

fillZones();


/* -----------------------------------------------------
   APPLY WORKSPACE PREFERENCES
----------------------------------------------------- */

function applyPrefs() {


    /* =========================================
       APPLY THEME AND LAYOUT DENSITY
    ========================================== */

    document.documentElement.dataset.theme =
        prefs.theme;


    document.documentElement.dataset.density =
        prefs.density;


    /* =========================================
       UPDATE THEME TOGGLE ICON
    ========================================== */

    $("themeToggle").textContent =

        prefs.theme === "dark"

            ? "☀"

            : "☾";


    /* =========================================
       UPDATE AGENT NAME
    ========================================== */

    $("agentName").value =
        prefs.agent;


    $("settingAgent").value =
        prefs.agent;


    /* =========================================
       UPDATE SETTINGS INPUTS
    ========================================== */

    $("settingTarget").value =
        prefs.target;


    $("settingZone").value =
        prefs.zone;


    $("settingTheme").value =
        prefs.theme;


    $("settingDensity").value =
        prefs.density;


    /* =========================================
       REFRESH COPYPASTE TEMPLATES
    ========================================== */

    updateTemplates();


    /* =========================================
       SAVE CURRENT PREFERENCES
    ========================================== */

    saveLocal(

        KEYS.prefs,

        prefs

    );

}


// Apply preferences during initial page load

applyPrefs();


/* -----------------------------------------------------
   LIGHT AND DARK MODE TOGGLE
----------------------------------------------------- */

$("themeToggle").onclick = () => {


    // Switch between light and dark mode

    prefs.theme = prefs.theme === "dark"

        ? "light"

        : "dark";


    // Apply and save the selected theme

    applyPrefs();

};


/* -----------------------------------------------------
   AUTOMATIC AGENT NAME SAVING

   Updates the agent preference immediately when
   the agent name changes on the CopyPaste page.
----------------------------------------------------- */

$("agentName").addEventListener("input", () => {


    // Limit the agent name to 80 characters

    prefs.agent = $("agentName")
        .value
        .slice(0, 80);


    // Synchronize with Settings page

    $("settingAgent").value = prefs.agent;


    // Save updated agent name

    saveLocal(

        KEYS.prefs,

        prefs

    );


    // Refresh custom templates

    renderTemplates();

});


/* -----------------------------------------------------
   SAVE PERSONAL SETTINGS
----------------------------------------------------- */

$("saveSettings").onclick = () => {


    // Retrieve selected daily case target

    const target = Number(

        $("settingTarget").value

    );


    /* =========================================
       VALIDATE DAILY TARGET
    ========================================== */

    if (

        !Number.isInteger(target) ||

        target < 1 ||

        target > 9999

    ) {

        return toast(

            "Enter a target from 1 to 9999."

        );

    }


    /* =========================================
       COLLECT AND VALIDATE SETTINGS
    ========================================== */

    prefs = validatePrefs({

        agent: $("settingAgent").value,

        target: target,

        zone: $("settingZone").value,

        theme: $("settingTheme").value,

        density: $("settingDensity").value

    });


    /* =========================================
       APPLY UPDATED SETTINGS
    ========================================== */

    applyPrefs();


    // Refresh daily case counter

    updateDailyTracker();


    // Refresh custom templates

    renderTemplates();


    // Refresh clocks and countdowns

    tick();


    // Display confirmation

    toast("Preferences saved.");

};


/* -----------------------------------------------------
   EXPORT WORKSPACE PREFERENCES

   Exports personal display preferences only.

   Excluded:
   - Case Log entries
   - Notes
   - Custom templates
   - Uploaded images
   - Productivity history
----------------------------------------------------- */

$("exportPrefs").onclick = () => {


    // Convert workspace preferences into JSON

    const preferencesJSON = JSON.stringify(

        prefs,

        null,

        2

    );


    // Create downloadable JSON file

    const preferencesBlob = new Blob(

        [preferencesJSON],

        {
            type: "application/json"
        }

    );


    // Download preferences

    downloadBlob(

        preferencesBlob,

        "nbo-preferences.json"

    );

};


/* -----------------------------------------------------
   OPEN PREFERENCES FILE SELECTOR
----------------------------------------------------- */

$("importPrefs").onclick = () => {

    $("prefsFile").click();

};


/* -----------------------------------------------------
   IMPORT WORKSPACE PREFERENCES

   Reads and validates a previously exported
   JSON preferences file.
----------------------------------------------------- */

$("prefsFile").onchange = async event => {

    try {


        // Retrieve selected preferences file

        const selectedFile = event.target.files[0];


        // Read file contents

        const fileContents = await selectedFile.text();


        // Convert JSON text into a JavaScript object

        const data = JSON.parse(fileContents);


        /* =====================================
           VALIDATE IMPORTED FILE
        ====================================== */

        if (

            !data ||

            typeof data !== "object" ||

            !Object.hasOwn(data, "target")

        ) {

            throw Error(
                "Invalid preferences file."
            );

        }


        /* =====================================
           APPLY IMPORTED PREFERENCES
        ====================================== */

        prefs = validatePrefs(data);


        applyPrefs();


        // Refresh daily tracker

        updateDailyTracker();


        // Refresh custom templates

        renderTemplates();


        // Refresh clocks

        tick();


        // Display confirmation

        toast("Preferences imported.");

    } catch {

        toast("Invalid preferences file.");

    } finally {


        // Allow importing the same file again

        event.target.value = "";

    }

};


/* =====================================================
   SIDEBAR NAVIGATION CONTROLS

   Desktop:
   - Expand sidebar
   - Collapse sidebar
   - Remember sidebar preference

   Mobile:
   - Open navigation menu
   - Close navigation menu
   - Automatically close after selecting a page
===================================================== */


/* -----------------------------------------------------
   RESTORE PREVIOUS SIDEBAR STATE
----------------------------------------------------- */

document.body.classList.toggle(

    "sidebar-collapsed",

    readLocal(KEYS.sidebar, false) === true

);


/* -----------------------------------------------------
   SYNCHRONIZE SIDEBAR ACCESSIBILITY STATE
----------------------------------------------------- */

function syncMenu() {


    // Check whether the current screen is mobile

    const isMobile = window.innerWidth <= 650;


    // Determine whether the sidebar is expanded

    const expanded = isMobile

        ? document.body.classList.contains(
            "mobile-menu-open"
        )

        : !document.body.classList.contains(
            "sidebar-collapsed"
        );


    // Update accessibility attribute

    $("menuToggle").setAttribute(

        "aria-expanded",

        String(expanded)

    );

}


/* -----------------------------------------------------
   SIDEBAR TOGGLE BUTTON
----------------------------------------------------- */

$("menuToggle").onclick = () => {


    /* =========================================
       MOBILE SIDEBAR
    ========================================== */

    if (window.innerWidth <= 650) {

        document.body.classList.toggle(

            "mobile-menu-open"

        );

    } else {


        /* =====================================
           DESKTOP SIDEBAR
        ====================================== */

        document.body.classList.toggle(

            "sidebar-collapsed"

        );


        // Save desktop sidebar preference

        saveLocal(

            KEYS.sidebar,

            document.body.classList.contains(
                "sidebar-collapsed"
            )

        );

    }


    // Refresh sidebar accessibility state

    syncMenu();

};


/* -----------------------------------------------------
   HANDLE WINDOW RESIZING
----------------------------------------------------- */

window.addEventListener("resize", () => {


    // Close the mobile navigation when switching
    // back to a desktop-sized display

    if (window.innerWidth > 650) {

        document.body.classList.remove(

            "mobile-menu-open"

        );

    }


    syncMenu();

});


/* -----------------------------------------------------
   INITIALIZE SIDEBAR STATE
----------------------------------------------------- */

syncMenu();


/* -----------------------------------------------------
   CLOSE MOBILE SIDEBAR WHEN CLICKING OUTSIDE
----------------------------------------------------- */

$("workspaceContent").addEventListener(
    "pointerdown",

    () => {

        if (

            document.body.classList.contains(
                "mobile-menu-open"
            )

        ) {

            document.body.classList.remove(
                "mobile-menu-open"
            );


            syncMenu();

        }

    }

);


/* -----------------------------------------------------
   HANDLE INTERNAL WORKSPACE NAVIGATION BUTTONS

   Example:
   The Open Case Log button inside Overview.
----------------------------------------------------- */

document.querySelectorAll("[data-go]")
    .forEach(button => {

        button.onclick = () => {

            showSection(

                button.dataset.go

            );

        };

    });


/* -----------------------------------------------------
   DEFAULT WORKSPACE PAGE

   Change "copypaste" to another section ID
   if you want a different startup page.
----------------------------------------------------- */

showSection("copypaste");


/* =====================================================
   END OF PART 2

   NEXT SECTION:
   08. DAILY TRACKER AND SHIFT STATE
===================================================== */

/* =====================================================
   08. DAILY TRACKER AND SHIFT STATE

   Features:
   - Persistent daily case counter
   - Manual addition and subtraction
   - Automatic progress percentage
   - Daily target completion detection
   - Hourly productivity tracking
   - Manual shift reset
   - Shift history integration
===================================================== */


/* -----------------------------------------------------
   LOAD SAVED DAILY CASE COUNT

   Only the numerical case count is saved.
   Individual case numbers remain in memory.
----------------------------------------------------- */

let dailyCaseCount = Math.max(

    0,

    Math.trunc(

        Number(readLocal(KEYS.count, 0)) || 0

    )

);


/* -----------------------------------------------------
   LOAD EXISTING SHIFT INFORMATION
----------------------------------------------------- */

let shift = readLocal(KEYS.shift, null);


/* -----------------------------------------------------
   VALIDATE SAVED SHIFT INFORMATION

   If no valid shift information exists,
   initialize a default nine-hour shift.
----------------------------------------------------- */

if (
    !shift ||
    !Number.isFinite(shift.start) ||
    !Number.isFinite(shift.hours) ||
    shift.hours <= 0 ||
    shift.hours > 24 ||
    !Array.isArray(shift.buckets)
) {

    shift = {

        start: Date.now(),

        hours: 9,

        buckets: []

    };

}


/* -----------------------------------------------------
   VALIDATE HOURLY PRODUCTIVITY DATA

   Each position in the buckets array represents
   one elapsed hour of the current shift.
----------------------------------------------------- */

shift.buckets = shift.buckets

    .map(value =>

        Number.isFinite(value)
            ? value
            : 0

    )

    .slice(0, 24);


/* -----------------------------------------------------
   LOAD PREVIOUS SHIFT HISTORY
----------------------------------------------------- */

let history = readLocal(KEYS.history, []);


if (!Array.isArray(history)) {

    history = [];

}


/* -----------------------------------------------------
   MANUAL BREAK TIMER VARIABLE
----------------------------------------------------- */

let breakEnd = 0;


/* -----------------------------------------------------
   RECORD PRODUCTIVITY CHANGES

   Records the number of cases added or subtracted
   during the current shift hour.

   Examples:

   +1 = One completed case
   -1 = One removed case
   +5 = Five cases added through bulk input
----------------------------------------------------- */

function recordDelta(delta) {

    if (!delta) {
        return;
    }


    // Determine the current elapsed shift hour

    const hour = Math.max(

        0,

        Math.floor(

            (Date.now() - shift.start) / 3600000

        )

    );


    // Record changes within the first 24 hours

    if (hour < 24) {

        shift.buckets[hour] =

            (shift.buckets[hour] || 0) + delta;

    }


    // Save updated productivity information

    saveLocal(KEYS.shift, shift);

}


/* -----------------------------------------------------
   UPDATE DAILY TRACKER

   Updates:
   - Current case count
   - Daily case target
   - Progress percentage
   - Progress bar width
   - Remaining cases
   - Target completion color
   - Overview dashboard
----------------------------------------------------- */

function updateDailyTracker() {


    // Calculate completion percentage

    const percent = Math.round(

        dailyCaseCount / prefs.target * 100

    );


    // Update current case count

    $("dailyCaseCount").textContent =
        dailyCaseCount;


    // Update daily target

    $("dailyCaseTarget").textContent =
        prefs.target;


    // Display actual completion percentage
    // Allows values greater than 100%

    $("dailyProgressPercent").textContent =
        percent + "%";


    // Prevent progress bar overflow

    $("dailyProgressFill").style.width =
        Math.min(100, percent) + "%";


    // Update progress bar accessibility value

    $("progressBar").setAttribute(

        "aria-valuenow",

        Math.min(100, percent)

    );


    /* =========================================
       TARGET COMPLETION COLOR

       Applies the green completion design
       when the daily target is reached.
    ========================================== */

    $("dailyTracker").classList.toggle(

        "target-completed",

        dailyCaseCount >= prefs.target

    );


    /* =========================================
       REMAINING CASES MESSAGE
    ========================================== */

    if (dailyCaseCount === prefs.target) {

        $("remainingLabel").textContent =
            "Target reached!";

    } else if (dailyCaseCount > prefs.target) {

        const excessCases =
            dailyCaseCount - prefs.target;

        $("remainingLabel").textContent =
            `${excessCases} cases above target`;

    } else {

        const remainingCases =
            prefs.target - dailyCaseCount;

        $("remainingLabel").textContent =
            `${remainingCases} cases remaining`;

    }


    // Save numerical case count

    saveLocal(

        KEYS.count,

        dailyCaseCount

    );


    // Refresh productivity dashboard

    renderOverview();

}


/* -----------------------------------------------------
   ADD OR SUBTRACT DAILY CASES

   This function is also used by case-timer.js.
----------------------------------------------------- */

/* =========================================
   CHANGE DAILY CASE COUNT
========================================= */

function changeDailyCount(amount) {

    // Synchronize before recording a case

    syncCaseSchedule();


    // Preserve the previous count

    const before = dailyCaseCount;


    // Prevent negative case counts

    dailyCaseCount = Math.max(
        0,
        dailyCaseCount + amount
    );


    // Record hourly productivity

    recordDelta(dailyCaseCount - before);


    // Refresh the tracker and dashboard

    updateDailyTracker();

}


/* -----------------------------------------------------
   FORMAT DATE FOR DATETIME-LOCAL INPUT

   Used by the existing manual Shift Assistant.
----------------------------------------------------- */

/* =====================================================
   SHIFT PREFERENCES INTEGRATION

   Uses the saved schedule from shift-settings.js.

   Existing case counts and hourly records are preserved
   when the scheduled shift ends.
===================================================== */

const HOUR_MS = 60 * 60 * 1000;


/* =========================================
   SYNCHRONIZE CASE TRACKING SCHEDULE
========================================= */

function syncCaseSchedule(now = Date.now()) {

    // Wait until shift-settings.js is available

    const live = window.NBOShift?.getData(now);

    if (!live) {
        return;
    }


    // Check whether the current tracker is empty

    const empty =
        dailyCaseCount === 0 &&
        !shift.buckets.some(Boolean);


    /*
       Preserve an existing tracking session.

       This prevents midnight, rest days, or the end
       of a scheduled shift from replacing existing
       productivity records.
    */

    if (!empty && shift.start !== live.start) {
        return;
    }


    // Retrieve the saved schedule

    const hours = live.totalDuration / HOUR_MS;

    const breaks = live.breaks.map(item => [
        item.start,
        item.end
    ]);


    // Avoid unnecessary localStorage updates

    if (
        shift.start === live.start &&
        shift.hours === hours &&
        JSON.stringify(shift.breaks) === JSON.stringify(breaks)
    ) {
        return;
    }


    // Update the tracking schedule

    shift.start = live.start;
    shift.hours = hours;
    shift.breaks = breaks;


    // Save aggregate tracking information

    saveLocal(KEYS.shift, shift);

}


/* =========================================
   CALCULATE PRODUCTIVE WORKING HOURS

   Excludes elapsed scheduled breaks and lunch.

   Stops accumulating scheduled working time
   when the scheduled shift ends.
========================================= */

function productiveHours(now = Date.now()) {

    const scheduledEnd =
        shift.start + shift.hours * HOUR_MS;

    const end = Math.min(now, scheduledEnd);


    // Calculate elapsed shift time

    let milliseconds = Math.max(
        0,
        end - shift.start
    );


    // Deduct elapsed scheduled breaks

    for (const [start, stop] of shift.breaks || []) {

        milliseconds -= Math.max(
            0,
            Math.min(end, stop) - start
        );

    }


    // Return productive time in hours

    return Math.max(0, milliseconds) / HOUR_MS;

}


/* -----------------------------------------------------
   RESET DAILY CASE COUNT

   Clears the current numerical counter and Case Log.

   Does not archive the current shift.
----------------------------------------------------- */

function resetDailyCount() {


    // Check whether any case entries exist

    const hasCaseEntries = caseRows.some(row =>

        row.number.trim() ||

        row.description.trim()

    );


    // Stop if nothing needs to be reset

    if (!dailyCaseCount && !hasCaseEntries) {

        return;

    }


    // Request confirmation

    const confirmed = confirm(

        "Reset count and clear the current case log? " +
        "Copy any needed case entries first."

    );


    if (confirmed) {

        resetShift(false);

    }

}


/* -----------------------------------------------------
   RESET CURRENT SHIFT

   archive = true
   - Save previous shift statistics
   - Start a new shift

   archive = false
   - Reset without archiving

   IMPORTANT:
   case-timer.js extends this function to reset
   handling time statistics as well.
----------------------------------------------------- */

/* =====================================================
   RESET OR START A NEW SHIFT

   Only runs when manually requested by the user.

   Does not automatically reset at midnight,
   during breaks, or at the end of the shift.
===================================================== */

function resetShift(archive) {

    /* =====================================
       SAVE COMPLETED SHIFT HISTORY
    ====================================== */

    if (archive && dailyCaseCount > 0) {

        history.unshift({

            date: new Date(shift.start).toISOString(),

            count: dailyCaseCount,

            target: prefs.target,

            minutes: Math.round(
                productiveHours() * 60
            )

        });


        // Retain the latest 90 shift records

        history = history.slice(0, 90);

        saveLocal(KEYS.history, history);

    }


    /* =====================================
       RESET DAILY COUNTER
    ====================================== */

    dailyCaseCount = 0;


    /* =====================================
       RESET HOURLY PRODUCTIVITY
    ====================================== */

    shift = {

        start: Date.now(),

        hours: shift.hours,

        buckets: [],

        breaks: []

    };


    // Retrieve the current or upcoming schedule

    syncCaseSchedule();

    saveLocal(KEYS.shift, shift);


    /* =====================================
       RESET CASE LOG
    ====================================== */

    caseRows = blankRows(25);

    caseUndo = [];

    caseUnique = 0;


    /* =====================================
       REFRESH WORKSPACE
    ====================================== */

    renderCases();

    renderPresets();

    updateDailyTracker();

    tick();

}


/* =====================================================
   09. OVERVIEW AND SHIFT HISTORY

   Features:
   - Completed case count
   - Remaining case count
   - Cases per hour
   - Estimated shift time per case
   - Hourly productivity chart
   - Previous shift records
===================================================== */


/* -----------------------------------------------------
   CHART UPDATE CACHE

   Prevents unnecessary recreation of the chart
   when no productivity information has changed.
----------------------------------------------------- */

let lastChartSignature = "";



   /* ===============================================f======
   DASHBOARD AND PRODUCTIVITY OVERVIEW
===================================================== */

function renderOverview() {

    // Synchronize saved shift preferences

    syncCaseSchedule();


    /* =====================================
       COMPLETED CASES
    ====================================== */

    $("metricCount").textContent =
        dailyCaseCount;


    /* =====================================
       REMAINING CASES
    ====================================== */

    $("metricRemaining").textContent =
        Math.max(
            0,
            prefs.target - dailyCaseCount
        );


    /* =====================================
       PRODUCTIVE WORKING TIME
    ====================================== */

    const elapsed = productiveHours();


    /* =====================================
       CASES PER PRODUCTIVE HOUR
    ====================================== */

    $("metricRate").textContent =
        elapsed >= 1 / 60
            ? (dailyCaseCount / elapsed).toFixed(1)
            : "—";


    /* =====================================
       ESTIMATED AVERAGE TIME PER CASE
    ====================================== */

    $("metricAverage").textContent =
        dailyCaseCount > 0 && elapsed > 0
            ? (
                elapsed * 60 / dailyCaseCount
            ).toFixed(1) + " min"
            : "—";


    /* =====================================
       HOURLY PRODUCTIVITY CHART
    ====================================== */

    const signature = JSON.stringify([
            shift.hours,
            shift.buckets,
            history
        ]);

        if (signature === lastChartSignature) {
            return;
        }


    lastChartSignature = signature;


    /* =========================================
       HOURLY PRODUCTIVITY CHART
    ========================================== */

    const chart = $("hourlyChart");


    // Clear previously generated chart columns

    chart.replaceChildren();


    // Determine the required number of columns

    const hours = Math.max(

        Math.ceil(shift.hours),

        Math.min(

            24,

            shift.buckets.length

        )

    );


    // Find the highest recorded hourly count

    const max = Math.max(

        1,

        ...shift.buckets.filter(Number.isFinite)

    );


    /* =========================================
       GENERATE CHART COLUMNS
    ========================================== */

    for (let i = 0; i < hours; i++) {


        // Retrieve the number of cases for this hour

        const n = shift.buckets[i] || 0;


        // Create chart column

        const col = element(

            "div",

            "",

            "hour-col"

        );


        // Create vertical bar

        const bar = element(

            "div",

            "",

            "hour-bar"

        );


        // Calculate proportional bar height

        bar.style.height = Math.max(

            2,

            Math.max(0, n) / max * 105

        ) + "px";


        // Assemble chart column

        col.append(

            element(
                "span",
                String(n)
            ),

            bar,

            element(
                "span",
                "H" + (i + 1)
            )

        );


        chart.append(col);

    }


    /* =========================================
       SHIFT HISTORY DISPLAY
    ========================================== */

    const list = $("historyList");


    // Clear previous history rows

    list.replaceChildren();


    // Display empty history message

    if (!history.length) {

        list.append(

            element(

                "p",

                "No completed shifts yet.",

                "muted"

            )

        );

    }


    // Generate previous shift records

    for (const h of history) {


        // Skip invalid records

        if (!h || !Number.isFinite(h.count)) {

            continue;

        }


        // Create history row

        const row = element(

            "div",

            "",

            "history-row"

        );


        // Format the recorded shift date

        const shiftDate = new Date(
            h.date
        ).toLocaleDateString();


        // Format completed cases and target

        const caseResult =
            `${h.count} / ${h.target} cases`;


        // Convert recorded minutes into hours

        const shiftDuration =
            (h.minutes / 60).toFixed(1) + " h";


        // Assemble shift history row

        row.append(

            element(
                "strong",
                shiftDate
            ),

            element(
                "span",
                caseResult
            ),

            element(
                "span",
                shiftDuration,
                "muted"
            )

        );


        list.append(row);

    }

}


/* -----------------------------------------------------
   CLEAR SHIFT HISTORY

   Removes previously archived shift records.
   The current daily counter remains unchanged.
----------------------------------------------------- */

$("clearHistory").onclick = () => {

    const confirmed = confirm(

        "Delete all saved shift history?"

    );


    if (confirmed) {


        // Clear stored history

        history = [];


        saveLocal(

            KEYS.history,

            history

        );


        // Refresh dashboard

        renderOverview();


        // Display confirmation

        toast("History cleared.");

    }

};


/* =====================================================
   10. CASE LOG AND UNDO HISTORY

   Features:
   - 25 default rows
   - Additional rows
   - Optional descriptions
   - Duplicate detection
   - Automatic daily counter integration
   - Undo previous edits
   - Bulk case input
   - Description autocomplete
   - Individual case copying
   - Copy all cases
   - Google Keep-compatible reports

   PRIVACY:
   Case numbers and descriptions remain in memory.
   Refreshing or closing the page clears them.
===================================================== */


/* -----------------------------------------------------
   GENERATE EMPTY CASE ROWS
----------------------------------------------------- */

function blankRows(n) {

    return Array.from(

        { length: n },

        () => ({

            number: "",

            description: ""

        })

    );

}


/* -----------------------------------------------------
   CASE LOG VARIABLES
----------------------------------------------------- */


// Default number of rows

let caseRows = blankRows(25);


// Stores previous Case Log states for Undo

let caseUndo = [];


// Tracks the number of distinct case numbers

let caseUnique = 0;


/* -----------------------------------------------------
   LOAD DESCRIPTION PRESETS

   Only generic reusable descriptions should
   be saved as persistent presets.
----------------------------------------------------- */

let presets = readLocal(

    KEYS.presets,

    [

        "Confirmation of entry",

        "Scheduling assistance",

        "WDO posted"

    ]

);


// Recover from invalid saved presets

if (!Array.isArray(presets)) {

    presets = [];

}


/* -----------------------------------------------------
   CREATE A COPY OF CURRENT CASE ROWS

   Used by the Undo functionality.
----------------------------------------------------- */

function snapshotRows() {

    return caseRows.map(row => ({

        ...row

    }));

}


/* -----------------------------------------------------
   SAVE CURRENT CASE LOG STATE

   Retains up to 40 previous edits.
----------------------------------------------------- */

function rememberCases() {


    // Save a copy of the current entries

    caseUndo.push(

        snapshotRows()

    );


    // Remove the oldest snapshot when necessary

    if (caseUndo.length > 40) {

        caseUndo.shift();

    }

}


/* -----------------------------------------------------
   NORMALIZE CASE NUMBERS

   Removes surrounding spaces and performs
   case-insensitive comparisons.

   Leading zeroes are preserved.
----------------------------------------------------- */

function caseKey(value) {

    return value.trim().toLowerCase();

}


/* -----------------------------------------------------
   UPDATE CASE COUNT

   Synchronizes Case Log entries with the
   permanent daily tracker.

   Repeated case numbers remain visible but
   are counted only once.
----------------------------------------------------- */

function updateCaseCount() {


    // Store each case number and its occurrence count

    const counts = new Map();


    caseRows.forEach(row => {

        const key = caseKey(row.number);


        if (key) {

            counts.set(

                key,

                (counts.get(key) || 0) + 1

            );

        }

    });


    /* =========================================
       CALCULATE UNIQUE CASE DIFFERENCE
    ========================================== */

    const diff = counts.size - caseUnique;


    // Update stored unique case count

    caseUnique = counts.size;


    // Only apply the difference to preserve
    // existing manual case adjustments

    if (diff) {

        changeDailyCount(diff);

    }


    /* =========================================
       IDENTIFY REPEATED CASES
    ========================================== */

    const repeated = caseRows.filter(row =>

        counts.get(

            caseKey(row.number)

        ) > 1

    ).length;


    // Count all non-empty case number rows

    const totalEntries = caseRows.filter(row =>

        row.number.trim()

    ).length;


    /* =========================================
       UPDATE CASE LOG SUMMARY
    ========================================== */

    $("caseSummary").textContent =

        caseUnique + " unique · " +

        totalEntries + " entries" +

        (
            repeated

                ? " · " + repeated + " repeated rows"

                : ""
        );


    /* =========================================
       HIGHLIGHT DUPLICATE CASE NUMBERS
    ========================================== */

    $("caseRows")
        .querySelectorAll(".case-row")
        .forEach((el, index) => {

            const duplicate = counts.get(

                caseKey(caseRows[index].number)

            ) > 1;


            // Apply duplicate CSS styling

            el.classList.toggle(

                "duplicate",

                duplicate

            );


            // Display explanation when hovering

            el.title = duplicate

                ? "Repeated case number; only counted once"

                : "";

        });


    // Disable Undo when no previous edits exist

    $("undoCase").disabled = !caseUndo.length;

}


/* -----------------------------------------------------
   RENDER CASE LOG ROWS

   Dynamically generates the Case Log table
   and its input fields.
----------------------------------------------------- */

function renderCases() {

    const list = $("caseRows");


    // Clear existing rows

    list.replaceChildren();


    caseRows.forEach((row, index) => {


        /* =====================================
           CREATE CASE ROW
        ====================================== */

        const line = element(

            "div",

            "",

            "case-row"

        );


        line.setAttribute("role", "row");


        /* =====================================
           CASE NUMBER INPUT
        ====================================== */

        const num = document.createElement("input");

        num.id = `caseNumber-${index + 1}`;

        num.value = row.number;

        num.placeholder = "Case number";

        num.autocomplete = "off";

        num.spellcheck = false;

        num.className = "case-number";


        num.setAttribute(

            "aria-label",

            "Case number " + (index + 1)

        );


        /* =====================================
           CASE DESCRIPTION INPUT
        ====================================== */

        const desc = document.createElement("input");

        desc.id = `caseDescription-${index + 1}`;

        desc.value = row.description;

        desc.className = "case-description";

        desc.placeholder = "Optional description";

        desc.autocomplete = "off";


        // Connect description autocomplete options

        desc.setAttribute(

            "list",

            "descriptionOptions"

        );


        desc.setAttribute(

            "aria-label",

            "Description " + (index + 1)

        );


        /* =====================================
           HANDLE CASE INPUT CHANGES
        ====================================== */

        const fields = [

            [num, "number"],

            [desc, "description"]

        ];


        for (const [field, key] of fields) {


            // Record one undo snapshot per editing session

            let remembered = false;


            field.addEventListener("focus", () => {

                remembered = false;

            });


            field.addEventListener("input", () => {


                // Save previous values before editing

                if (!remembered) {

                    rememberCases();

                    remembered = true;

                }


                // Update corresponding case information

                row[key] = field.value;


                // Refresh daily counter and duplicates

                updateCaseCount();

            });


            field.addEventListener("change", () => {

                remembered = false;

            });

        }


        /* =====================================
           CASE ROW ACTIONS
        ====================================== */

        const actions = element(

            "div",

            "",

            "row-actions"

        );


        // Copy individual case

        const copy = makeButton(

            "Copy",

            () => copyValue(

                formatCase(row)

            )

        );


        // Clear individual case row

        const clear = makeButton(

            "×",

            () => {


                // Save current state for Undo

                rememberCases();


                // Clear case information

                row.number = "";

                row.description = "";


                // Refresh case table

                renderCases();

            }

        );


        clear.setAttribute(

            "aria-label",

            "Clear row " + (index + 1)

        );


        // Assemble action buttons

        actions.append(

            copy,

            clear

        );


        /* =====================================
           ASSEMBLE COMPLETE CASE ROW
        ====================================== */

        line.append(

            element(

                "span",

                String(index + 1),

                "muted"

            ),

            num,

            desc,

            actions

        );


        list.append(line);

    });


    // Refresh case counts after rendering

    updateCaseCount();

}


/* -----------------------------------------------------
   FORMAT AN INDIVIDUAL CASE

   With description:
   00123456 — Confirmation of entry

   Without description:
   00123456
----------------------------------------------------- */

function formatCase(row) {

    if (!row.number.trim()) {

        return "";

    }


    const number = row.number.trim();

    const description = row.description.trim();


    return number + (

        description

            ? " — " + description

            : ""

    );

}


/* -----------------------------------------------------
   ADD TEN ADDITIONAL CASE ROWS

   Maximum supported rows: 500
----------------------------------------------------- */

$("addRows").onclick = () => {


    // Prevent exceeding the maximum row count

    if (caseRows.length >= 500) {

        return toast(
            "Maximum 500 rows per session."
        );

    }


    // Save current rows for Undo

    rememberCases();


    // Determine available row capacity

    const additionalRows = Math.min(

        10,

        500 - caseRows.length

    );


    // Append empty rows

    caseRows.push(

        ...blankRows(additionalRows)

    );


    // Refresh Case Log

    renderCases();

};


/* -----------------------------------------------------
   UNDO LAST CASE EDIT
----------------------------------------------------- */

$("undoCase").onclick = () => {

    if (caseUndo.length) {


        // Restore previous case snapshot

        caseRows = caseUndo.pop();


        // Refresh Case Log and tracker

        renderCases();


        toast("Last case edit undone.");

    }

};


/* -----------------------------------------------------
   START A NEW SHIFT

   Archives aggregate productivity information
   and clears the existing Case Log.
----------------------------------------------------- */

$("newShift").onclick = () => {

    const confirmed = confirm(

        "Start a new shift? Current aggregate count " +
        "is archived and case entries are erased. " +
        "Copy your case log first."

    );


    if (confirmed) {

        resetShift(true);

        toast("New shift started.");

    }

};


/* -----------------------------------------------------
   BULK CASE INPUT

   Supported input:

   00123456
   00123457
   00123458

   Optional descriptions may be separated
   from case numbers using a tab character.
----------------------------------------------------- */

$("importCases").onclick = () => {


    /* =========================================
       READ AND PROCESS BULK INPUT
    ========================================== */

    const rows = $("bulkCases").value

        .split(/\r?\n/)

        .filter(line => line.trim())

        .map(line => {

            const [number, ...description] =
                line.split("\t");


            return {

                number: number.trim(),

                description: description
                    .join(" ")
                    .trim()

            };

        })

        .filter(row => row.number);


    /* =========================================
       VALIDATE BULK INPUT
    ========================================== */

    if (!rows.length) {

        return toast(
            "Paste at least one case number."
        );

    }


    // Count currently available empty rows

    const free = caseRows.filter(row =>

        !row.number.trim() &&

        !row.description.trim()

    ).length;


    // Prevent exceeding the maximum row limit

    if (rows.length > 500 - caseRows.length + free) {

        return toast(

            "This paste exceeds the 500-row limit."

        );

    }


    // Save previous Case Log state

    rememberCases();


    /* =========================================
       INSERT IMPORTED CASES
    ========================================== */

    for (const row of rows) {


        // Locate the first completely empty row

        const empty = caseRows.findIndex(item =>

            !item.number.trim() &&

            !item.description.trim()

        );


        if (empty >= 0) {


            // Use an existing empty row

            caseRows[empty] = row;

        } else {


            // Create another row when necessary

            caseRows.push(row);

        }

    }


    // Clear the bulk input field

    $("bulkCases").value = "";


    // Refresh Case Log

    renderCases();


    // Display confirmation

    toast(rows.length + " rows added.");

};


/* -----------------------------------------------------
   COPY ALL CASES

   Available formats:
   - Plain text
   - Numbered list
   - Daily report

   The resulting text can be pasted into
   an approved application such as Google Keep.
----------------------------------------------------- */

$("copyAllCases").onclick = () => {


    // Retrieve completed case entries

    const rows = caseRows.filter(row =>

        row.number.trim()

    );


    if (!rows.length) {

        return toast("Add a case first.");

    }


    // Retrieve selected copy format

    const mode = $("copyFormat").value;


    /* =========================================
       FORMAT CASE ENTRIES
    ========================================== */

    const lines = rows.map((row, index) => {


        // Add numbering unless plain text is selected

        const prefix = mode === "plain"

            ? ""

            : (index + 1) + ". ";


        return prefix + formatCase(row);

    });


    /* =========================================
       DAILY REPORT HEADER
    ========================================== */

    if (mode === "report") {

        lines.unshift(

            "NBO Daily Case Report",

            easternToday() + " — " + prefs.agent,

            "Cases logged: " +
            caseUnique +
            " unique / Daily count: " +
            dailyCaseCount,

            ""

        );

    }


    // Copy report to clipboard

    copyValue(

        lines.join("\n")

    );

};


/* -----------------------------------------------------
   RENDER DESCRIPTION PRESETS

   Combines:
   - Saved generic description presets
   - Descriptions entered during the current session
----------------------------------------------------- */

function renderPresets() {


    const list = $("presetList");

    const dl = $("descriptionOptions");


    // Clear existing preset buttons and suggestions

    list.replaceChildren();

    dl.replaceChildren();


    /* =========================================
       DISPLAY SAVED DESCRIPTION PRESETS
    ========================================== */

    presets.forEach((preset, index) => {


        // Skip invalid preset values

        if (typeof preset !== "string") {

            return;

        }


        // Create autocomplete option

        const opt = document.createElement(
            "option"
        );

        opt.value = preset;

        dl.append(opt);


        // Create removable preset button

        const chip = makeButton(

            preset + " ×",

            () => {

                const confirmed = confirm(

                    "Remove this preset?"

                );


                if (confirmed) {


                    // Remove selected preset

                    presets.splice(index, 1);


                    // Save updated preset list

                    saveLocal(

                        KEYS.presets,

                        presets

                    );


                    // Refresh description options

                    renderPresets();

                }

            }

        );


        list.append(chip);

    });


    /* =========================================
       ADD CURRENT SESSION DESCRIPTIONS

       The Set prevents duplicate suggestions.
       These additional descriptions are kept
       in memory only.
    ========================================== */

    const seen = new Set(presets);


    caseRows.forEach(row => {

        const value = row.description.trim();


        if (value && !seen.has(value)) {

            seen.add(value);


            const opt = document.createElement(
                "option"
            );


            opt.value = value;


            dl.append(opt);

        }

    });

}


/* -----------------------------------------------------
   ADD NEW DESCRIPTION PRESET

   Maximum length: 150 characters
----------------------------------------------------- */

$("addPreset").onclick = () => {


    // Retrieve entered description

    const value = $("presetInput").value.trim();


    // Prevent empty or duplicate presets

    if (!value || presets.includes(value)) {

        return;

    }


    // Add description to saved presets

    presets.push(

        value.slice(0, 150)

    );


    // Save updated presets

    saveLocal(

        KEYS.presets,

        presets

    );


    // Clear input field

    $("presetInput").value = "";


    // Refresh displayed presets

    renderPresets();

};


/* -----------------------------------------------------
   UPDATE DESCRIPTION AUTOCOMPLETE

   Refresh suggestions whenever an existing
   case description changes.
----------------------------------------------------- */

$("caseRows").addEventListener(

    "change",

    renderPresets

);


/* -----------------------------------------------------
   INITIALIZE CASE LOG
----------------------------------------------------- */

renderCases();

renderPresets();


/* -----------------------------------------------------
   UNSAVED CASE WARNING

   Request a browser confirmation before leaving
   the workspace while case information exists.

   Browser support and confirmation behavior
   may vary.
----------------------------------------------------- */

window.addEventListener("beforeunload", event => {


    // Check for case numbers or descriptions

    const hasCaseEntries = caseRows.some(row =>

        row.number.trim() ||

        row.description.trim()

    );


    if (hasCaseEntries) {

        event.preventDefault();

        event.returnValue = "";

    }

});


/* =====================================================
   END OF PART 3

   NEXT SECTION:
   11. PERSISTENT NOTES
===================================================== */

/* =====================================================
   11. PERSISTENT NOTES

   Features:
   - Automatically save notes while typing
   - Restore notes after refreshing
   - Copy notes to clipboard
   - Display automatic saving status

   Storage:
   localStorage

   IMPORTANT:
   Only use this feature for non-confidential notes.
===================================================== */


/* -----------------------------------------------------
   LOAD PREVIOUSLY SAVED NOTES
----------------------------------------------------- */

const storedNotes = readLocal(

    KEYS.notes,

    ""

);


// Restore notes when the workspace loads

$("notesInput").value =

    typeof storedNotes === "string"

        ? storedNotes

        : "";


// Display initial storage status

$("notesStatus").textContent =
    "Saved on this browser";


/* -----------------------------------------------------
   AUTOMATICALLY SAVE NOTES

   Every input change is saved immediately.

   This includes:
   - Typing
   - Pasting
   - Backspacing
   - Deleting text
----------------------------------------------------- */

$("notesInput").oninput = () => {


    // Retrieve current notes

    const currentNotes = $("notesInput").value;


    // Save the latest content

    const saved = saveLocal(

        KEYS.notes,

        currentNotes

    );


    // Display the saving status

    $("notesStatus").textContent = saved

        ? "Saved locally"

        : "Storage unavailable — not saved";

};


/* -----------------------------------------------------
   COPY NOTES TO CLIPBOARD
----------------------------------------------------- */

$("copyNotes").onclick = () => {

    copyValue(

        $("notesInput").value

    );

};



/* =====================================================
   12. CUSTOM COPYPASTE TEMPLATES

   Features:
   - Create custom templates
   - Edit existing templates
   - Delete templates
   - Favorite templates
   - Copy generated template text
   - Automatically insert agent name
   - Automatically insert Eastern date
   - Persistent browser storage

   Supported placeholders:

   {agent} = Current agent name
   {date}  = Current Eastern date
===================================================== */


/* -----------------------------------------------------
   CUSTOM TEMPLATE VARIABLES
----------------------------------------------------- */


// Load previously saved custom templates

let customTemplates = readLocal(

    KEYS.templates,

    []

);


// Track the template currently being edited

// -1 means a new template is being created

let editingTemplate = -1;


// Recover from invalid saved template data

if (!Array.isArray(customTemplates)) {

    customTemplates = [];

}


/* -----------------------------------------------------
   EXPAND TEMPLATE PLACEHOLDERS

   Example template:

   Confirmation of entry -- {agent} -- {date}

   Example generated output:

   Confirmation of entry -- INTJMUNAR -- 12/24/2026
----------------------------------------------------- */

function expandTemplate(text) {

    return text

        .replaceAll(

            "{agent}",

            getAgentName()

        )

        .replaceAll(

            "{date}",

            easternToday()

        );

}


/* -----------------------------------------------------
   RENDER CUSTOM TEMPLATES

   Rebuilds the custom template container whenever
   a template is created, edited or deleted.
----------------------------------------------------- */

function renderTemplates() {


    // Retrieve the custom template container

    const root = $("customTemplates");


    // Clear previously displayed templates

    root.replaceChildren();


    /* =========================================
       EMPTY TEMPLATE STATE
    ========================================== */

    if (!customTemplates.length) {

        root.append(

            element(

                "p",

                "No custom templates yet.",

                "muted"

            )

        );

    }


    /* =========================================
       SORT FAVORITE TEMPLATES FIRST

       Preserve the original array index so that
       Edit and Delete affect the correct template.
    ========================================== */

    const order = customTemplates

        .map((template, index) => ({

            t: template,

            i: index

        }))

        .sort((a, b) =>

            Number(!!b.t.favorite) -

            Number(!!a.t.favorite)

        );


    /* =========================================
       GENERATE CUSTOM TEMPLATE ROWS
    ========================================== */

    for (const { t, i } of order) {


        // Skip invalid template entries

        if (!t || typeof t.body !== "string") {

            continue;

        }


        /* =====================================
           CREATE TEMPLATE CONTAINER
        ====================================== */

        const item = element(

            "div",

            "",

            "copy-item"

        );


        /* =====================================
           CREATE TEMPLATE TEXT CONTAINER
        ====================================== */

        const text = element(

            "div",

            "",

            ""

        );


        text.style.flex = "1";


        // Template title

        const title = element(

            "strong",

            t.title

        );


        // Generated template sentence

        const body = element(

            "p",

            expandTemplate(t.body),

            "muted"

        );


        text.append(

            title,

            body

        );


        /* =====================================
           CREATE TEMPLATE ACTION BUTTONS
        ====================================== */

        const actions = element(

            "div",

            "",

            "actions"

        );


        /* =====================================
           FAVORITE TEMPLATE BUTTON
        ====================================== */

        const favoriteButton = makeButton(

            t.favorite ? "★" : "☆",

            () => {


                // Toggle favorite status

                t.favorite = !t.favorite;


                // Save updated template preferences

                saveLocal(

                    KEYS.templates,

                    customTemplates

                );


                // Refresh template order

                renderTemplates();

            }

        );


        /* =====================================
           COPY TEMPLATE BUTTON
        ====================================== */

        const copyButton = makeButton(

            "Copy",

            () => {

                copyValue(

                    expandTemplate(t.body)

                );

            }

        );


        /* =====================================
           EDIT TEMPLATE BUTTON
        ====================================== */

        const editButton = makeButton(

            "Edit",

            () => {

                openTemplate(i);

            }

        );


        /* =====================================
           DELETE TEMPLATE BUTTON
        ====================================== */

        const deleteButton = makeButton(

            "Delete",

            () => {


                // Request confirmation before deletion

                const confirmed = confirm(

                    "Delete this template?"

                );


                if (confirmed) {


                    // Remove selected template

                    customTemplates.splice(i, 1);


                    // Save updated template list

                    saveLocal(

                        KEYS.templates,

                        customTemplates

                    );


                    // Refresh displayed templates

                    renderTemplates();

                }

            },

            "danger"

        );


        /* =====================================
           ASSEMBLE ACTION BUTTONS
        ====================================== */

        actions.append(

            favoriteButton,

            copyButton,

            editButton,

            deleteButton

        );


        /* =====================================
           ASSEMBLE COMPLETE TEMPLATE ROW
        ====================================== */

        item.append(

            text,

            actions

        );


        root.append(item);

    }

}


/* -----------------------------------------------------
   OPEN CUSTOM TEMPLATE EDITOR

   index = -1
   Creates a new template.

   index >= 0
   Opens an existing template for editing.
----------------------------------------------------- */

function openTemplate(index) {


    // Store the selected template index

    editingTemplate = index;


    // Retrieve the selected template

    const template = customTemplates[index];


    // Populate the title input

    $("templateTitle").value =
        template?.title || "";


    // Populate the template body

    $("templateBody").value =
        template?.body || "";


    // Display the template form

    $("templateForm").hidden = false;


    // Automatically focus the title field

    $("templateTitle").focus();

}


/* -----------------------------------------------------
   CREATE NEW TEMPLATE BUTTON
----------------------------------------------------- */

$("newTemplate").onclick = () => {

    openTemplate(-1);

};


/* -----------------------------------------------------
   CANCEL TEMPLATE EDITING
----------------------------------------------------- */

$("cancelTemplate").onclick = () => {

    $("templateForm").hidden = true;

};


/* -----------------------------------------------------
   SAVE CUSTOM TEMPLATE

   Handles both creating and editing templates.
----------------------------------------------------- */

$("templateForm").onsubmit = event => {


    // Prevent the page from refreshing

    event.preventDefault();


    /* =========================================
       RETRIEVE TEMPLATE INPUTS
    ========================================== */

    const title = $("templateTitle")
        .value
        .trim();


    const body = $("templateBody")
        .value
        .trim();


    /* =========================================
       VALIDATE TEMPLATE INPUTS
    ========================================== */

    if (!title || !body) {

        return;

    }


    /* =========================================
       CREATE TEMPLATE OBJECT
    ========================================== */

    const template = {

        title: title,

        body: body,


        // Preserve favorite status while editing

        favorite: !!customTemplates[
            editingTemplate
        ]?.favorite

    };


    /* =========================================
       CREATE OR UPDATE TEMPLATE
    ========================================== */

    if (editingTemplate < 0) {


        // Create a new template

        customTemplates.push(template);

    } else {


        // Replace the existing template

        customTemplates[editingTemplate] = template;

    }


    /* =========================================
       SAVE TEMPLATE INFORMATION
    ========================================== */

    saveLocal(

        KEYS.templates,

        customTemplates

    );


    // Hide the editor

    $("templateForm").hidden = true;


    // Refresh the template list

    renderTemplates();


    // Display confirmation

    toast("Template saved.");

};


/* -----------------------------------------------------
   INITIALIZE CUSTOM TEMPLATES
----------------------------------------------------- */

renderTemplates();



/* =====================================================
   13. LIVE CLOCKS AND TIME ZONE CONVERSION

   Features:
   - Eastern Time
   - Central Time
   - Mountain Time
   - Pacific Time
   - Arizona Time
   - Alaska Time
   - Hawaii Time
   - Philippine Time
   - Automatic daylight saving time handling
   - Time zone conversion
   - Preferred header clock

   The redesigned clock cards and state search
   are extended by the script inside index.html.

   Time zone identifiers are defined in Section 07.
===================================================== */


/* -----------------------------------------------------
   EXTRACT DATE AND TIME COMPONENTS

   Converts a Date object into individual components
   based on the specified time zone.

   Example returned object:

   {
       year: "2026",
       month: "12",
       day: "24",
       hour: "14",
       minute: "30",
       second: "00"
   }

   Additional formatting fields may also be present.
----------------------------------------------------- */

function zonedParts(date, zone) {


    // Configure the time zone formatter

    const formatter = new Intl.DateTimeFormat(

        "en-CA",

        {

            timeZone: zone,

            year: "numeric",

            month: "2-digit",

            day: "2-digit",

            hour: "2-digit",

            minute: "2-digit",

            second: "2-digit",

            hourCycle: "h23"

        }

    );


    // Separate formatted date into individual parts

    const parts = formatter.formatToParts(date);


    // Convert the individual parts into an object

    return Object.fromEntries(

        parts.map(part => [

            part.type,

            part.value

        ])

    );

}


/* -----------------------------------------------------
   FORMAT COMPLETE DATE AND TIME

   Example:

   Thu, Dec 24, 2026, 9:30:00 AM EST
----------------------------------------------------- */

function dateForZone(date, zone) {

    return new Intl.DateTimeFormat(

        "en-US",

        {

            timeZone: zone,

            weekday: "short",

            month: "short",

            day: "numeric",

            year: "numeric",

            hour: "numeric",

            minute: "2-digit",

            second: "2-digit",

            timeZoneName: "short"

        }

    ).format(date);

}


/* -----------------------------------------------------
   FORMAT DIGITAL CLOCK TIME

   Example:

   9:30:00 AM
----------------------------------------------------- */

function clockText(date, zone) {

    return new Intl.DateTimeFormat(

        "en-US",

        {

            timeZone: zone,

            hour: "numeric",

            minute: "2-digit",

            second: "2-digit",

            hour12: true

        }

    ).format(date);

}


/* -----------------------------------------------------
   CLOCK CARD STORAGE

   Retains references to each generated clock card
   so the displayed time can be updated without
   rebuilding the entire page every second.

   IMPORTANT:
   The redesigned time zone script inside index.html
   also accesses this variable.
----------------------------------------------------- */

let clockNodes = [];


/* -----------------------------------------------------
   GENERATE TIME ZONE CLOCK CARDS
----------------------------------------------------- */

ZONES.forEach(([label, zone]) => {


    /* =========================================
       CREATE CLOCK CARD
    ========================================== */

    const card = element(

        "div",

        "",

        "clock-card"

    );


    /* =========================================
       CREATE DIGITAL TIME DISPLAY
    ========================================== */

    const time = element(

        "strong",

        "—"

    );


    /* =========================================
       CREATE DATE DISPLAY
    ========================================== */

    const day = element(

        "small",

        ""

    );


    /* =========================================
       ASSEMBLE CLOCK CARD
    ========================================== */

    card.append(

        element(
            "span",
            label
        ),

        time,

        day

    );


    // Insert the clock into the grid

    $("clockGrid").append(card);


    /* =========================================
       SAVE CLOCK ELEMENT REFERENCES
    ========================================== */

    clockNodes.push({

        zone: zone,

        card: card,

        time: time,

        day: day

    });

});


/* -----------------------------------------------------
   UPDATE ALL LIVE CLOCKS

   Called by the main workspace clock function
   once every second.
----------------------------------------------------- */

function updateClocks(now) {


    /* =========================================
       UPDATE INDIVIDUAL TIME ZONE CARDS
    ========================================== */

    clockNodes.forEach(({

        zone,

        card,

        time,

        day

    }) => {


        // Update digital clock

        time.textContent = clockText(

            now,

            zone

        );


        // Update displayed weekday, date and time zone

        day.textContent = new Intl.DateTimeFormat(

            "en-US",

            {

                timeZone: zone,

                weekday: "short",

                month: "short",

                day: "numeric",

                timeZoneName: "short"

            }

        ).format(now);


        // Highlight the user's preferred clock

        card.classList.toggle(

            "preferred",

            zone === prefs.zone

        );

    });


    /* =========================================
       UPDATE THE PERMANENT HEADER CLOCK
    ========================================== */


    // Retrieve the selected time zone information

    const selectedZone = ZONES.find(zone =>

        zone[1] === prefs.zone

    );


    // Extract the time zone name without its city

    const zoneName = selectedZone[0]
        .split(" • ")[0];


    // Display preferred time zone in the header

    $("topClock").textContent =

        clockText(now, prefs.zone) +

        " · " +

        zoneName;

}


/* -----------------------------------------------------
   USE CURRENT TIME IN TIME ZONE CONVERTER

   Inserts the current date and time based on
   the selected source time zone.
----------------------------------------------------- */

function useZoneNow() {


    // Retrieve selected source time zone

    const sourceZone = $("zoneFrom").value;


    // Retrieve date components for that time zone

    const parts = zonedParts(

        new Date(),

        sourceZone

    );


    // Format for the datetime-local HTML input

    $("zoneDateTime").value =

        parts.year + "-" +

        parts.month + "-" +

        parts.day + "T" +

        parts.hour + ":" +

        parts.minute;

}


/* -----------------------------------------------------
   USE CURRENT TIME BUTTON
----------------------------------------------------- */

$("zoneNow").onclick = useZoneNow;


// Populate the converter on initial page load

useZoneNow();


/* -----------------------------------------------------
   TIME ZONE CONVERTER

   Converts the selected date and time from
   one time zone to another.

   Handles:
   - Standard time
   - Daylight saving time
   - Different calendar dates
   - Nonexistent local times
   - Repeated local times
----------------------------------------------------- */

$("convertZone").onclick = () => {


    /* =========================================
       RETRIEVE USER INPUT
    ========================================== */

    const value = $("zoneDateTime").value;

    const from = $("zoneFrom").value;

    const to = $("zoneTo").value;


    /* =========================================
       VALIDATE SELECTED DATE AND TIME
    ========================================== */

    if (!value) {

        return toast(

            "Choose a date and time."

        );

    }


    // Create a reference UTC timestamp

    const utc = Date.parse(

        value + "Z"

    );


    if (!Number.isFinite(utc)) {

        return toast(

            "Invalid date and time."

        );

    }


    /* =========================================
       FIND VALID TIME ZONE MATCHES

       Possible UTC offsets are checked in
       15-minute increments.

       This allows the converter to recognize
       ambiguous or nonexistent local times
       during daylight saving transitions.
    ========================================== */

    const matches = [];


    for (

        let offset = -14 * 60;

        offset <= 14 * 60;

        offset += 15

    ) {


        // Apply the candidate UTC offset

        const date = new Date(

            utc - offset * 60000

        );


        // Convert the candidate to the source time zone

        const parts = zonedParts(

            date,

            from

        );


        // Reconstruct its local date and time

        const wall =

            parts.year + "-" +

            parts.month + "-" +

            parts.day + "T" +

            parts.hour + ":" +

            parts.minute;


        // Save matching timestamps

        if (wall === value) {

            matches.push(date);

        }

    }


    /* =========================================
       HANDLE NONEXISTENT LOCAL TIMES

       Some local times do not exist when clocks
       move forward during daylight saving time.
    ========================================== */

    if (matches.length === 0) {

        $("zoneResult").textContent =

            "That local time does not exist " +

            "(possible DST transition). " +

            "Choose another time.";

        return;

    }


    /* =========================================
       FORMAT CONVERSION RESULTS

       If multiple valid timestamps exist,
       display each possible conversion.
    ========================================== */

    const convertedTimes = matches.map(

        (date, index) => {


            // Add a label for ambiguous times

            const prefix = matches.length > 1

                ? "Possible time " + (index + 1) + ": "

                : "";


            // Format the destination time

            return prefix + dateForZone(

                date,

                to

            );

        }

    );


    /* =========================================
       DISPLAY FINAL CONVERSION RESULT
    ========================================== */

    $("zoneResult").textContent =

        convertedTimes.join("\n");

};


/* =====================================================
   END OF PART 4

   NEXT SECTION:
   14. MANUAL SHIFT SCHEDULE
===================================================== */

/* =====================================================
   14. MANUAL SHIFT SCHEDULE

   Features:
   - Manual shift starting date and time
   - Custom shift duration
   - Start shift immediately
   - Shift countdown
   - Shift progress calculation

   IMPORTANT:
   This section currently uses the existing manual
   shift configuration.

   It will be synchronized with shift-settings.js
   during the next modification.
===================================================== */


/* -----------------------------------------------------
   FORMAT REMAINING TIME

   Converts milliseconds into HH:MM:SS format.

   Example:
   3600000 milliseconds = 01:00:00
   5400000 milliseconds = 01:30:00
----------------------------------------------------- */

function durationText(ms) {


    // Convert milliseconds into seconds

    const totalSeconds = Math.max(

        0,

        Math.ceil(ms / 1000)

    );


    // Calculate remaining hours

    const hours = Math.floor(

        totalSeconds / 3600

    );


    // Calculate remaining minutes

    const minutes = Math.floor(

        (totalSeconds % 3600) / 60

    );


    // Calculate remaining seconds

    const seconds = totalSeconds % 60;


    // Return formatted countdown

    return [

        hours,

        minutes,

        seconds

    ].map(value =>

        String(value).padStart(2, "0")

    ).join(":");

}



/* =====================================================
   15. MANUAL BREAK AND LUNCH TIMERS

   Features:
   - 15-minute break
   - 30-minute break
   - 60-minute lunch
   - Custom break duration
   - Stop active timer
   - Optional browser notifications

   These manual timers remain independent from
   the automatic scheduled break countdown
   provided by shift-settings.js.
===================================================== */


/* -----------------------------------------------------
   START MANUAL BREAK TIMER

   Parameter:
   minutes = Requested break duration
----------------------------------------------------- */

function beginBreak(minutes) {


    /* =========================================
       VALIDATE BREAK DURATION

       Minimum duration: 1 minute
       Maximum duration: 180 minutes
    ========================================== */

    if (

        !Number.isFinite(minutes) ||

        minutes < 1 ||

        minutes > 180

    ) {

        return toast(

            "Choose 1–180 minutes."

        );

    }


    /* =========================================
       CALCULATE BREAK END TIME
    ========================================== */

    breakEnd =

        Date.now() +

        minutes * 60000;


    /* =========================================
       UPDATE BREAK STATUS
    ========================================== */

    $("breakStatus").textContent =
        "Timer running";


    // Immediately refresh countdown

    tick();

}


/* -----------------------------------------------------
   PRESET BREAK BUTTONS

   Uses the data-break attribute defined in HTML.

   Examples:

   data-break="15"
   data-break="30"
   data-break="60"
----------------------------------------------------- */

document.querySelectorAll("[data-break]")
    .forEach(button => {

        button.onclick = () => {


            // Retrieve preset break duration

            const minutes = Number(

                button.dataset.break

            );


            // Start the selected break timer

            beginBreak(minutes);

        };

    });


/* -----------------------------------------------------
   CUSTOM BREAK TIMER BUTTON

   Retrieves the duration entered by the user.
----------------------------------------------------- */

$("startBreak").onclick = () => {


    const minutes = Number(

        $("customBreak").value

    );


    beginBreak(minutes);

};


/* -----------------------------------------------------
   STOP MANUAL BREAK TIMER
----------------------------------------------------- */

$("stopBreak").onclick = () => {


    // Clear active break end timestamp

    breakEnd = 0;


    // Update displayed timer status

    $("breakStatus").textContent =
        "Timer stopped";


    // Refresh countdown

    tick();

};


/* -----------------------------------------------------
   BROWSER NOTIFICATION PERMISSION

   Requests notification permission when the
   user enables the break reminder checkbox.
----------------------------------------------------- */

$("breakReminder").onchange = async () => {


    // Stop when notifications are disabled

    if (!$("breakReminder").checked) {

        return;

    }


    /* =========================================
       CHECK BROWSER NOTIFICATION SUPPORT
    ========================================== */

    if (!("Notification" in window)) {


        // Disable checkbox if unsupported

        $("breakReminder").checked = false;


        return toast(

            "Notifications are unavailable."

        );

    }


    try {


        /* =====================================
           REQUEST NOTIFICATION PERMISSION
        ====================================== */

        const permission =

            await Notification.requestPermission();


        /* =====================================
           HANDLE DENIED PERMISSION
        ====================================== */

        if (permission !== "granted") {

            $("breakReminder").checked = false;


            toast(

                "Notification permission not granted."

            );

        }

    } catch (error) {


        /* =====================================
           HANDLE NOTIFICATION ERRORS
        ====================================== */

        $("breakReminder").checked = false;


        toast(

            "Notifications are unavailable."

        );

    }

};



/* =====================================================
   16. MAIN WORKSPACE CLOCK AND COUNTDOWN

   This function is responsible for updating:

   - Shift countdown
   - Shift progress bar
   - Shift status
   - Overview remaining shift
   - Overview greeting
   - Preferred time zone clock
   - US time zone clocks
   - Manual break countdown
   - Eastern date
   - Dynamic CopyPaste templates
   - Productivity dashboard

   The main timer is initialized in Section 20.
===================================================== */


/* -----------------------------------------------------
   LAST RECORDED EASTERN DATE

   Used to determine whether the Eastern calendar
   date has changed since the previous update.
----------------------------------------------------- */

let lastEastern = "";


/* -----------------------------------------------------
   MAIN WORKSPACE CLOCK FUNCTION
----------------------------------------------------- */

/* =====================================================
   MAIN WORKSPACE CLOCK

   Updates:
   - Dashboard greeting
   - Dashboard date
   - US time zones
   - Manual break timer
   - Eastern date templates
   - Productivity statistics

   Shift countdown and progress are managed
   separately by shift-settings.js.
===================================================== */

function tick() {

    const now = new Date();


    /* =====================================
       DASHBOARD GREETING
    ====================================== */

    $("greeting").textContent =
        "Hello, " + (prefs.agent || "agent");


    /* =====================================
       DASHBOARD DATE
    ====================================== */

    $("overviewDate").textContent =
        dateForZone(now, prefs.zone);


    /* =====================================
       US TIME ZONES
    ====================================== */

    updateClocks(now);


    /* =====================================
       MANUAL BREAK AND LUNCH TIMER
    ====================================== */

    if (breakEnd) {

        if (now.getTime() >= breakEnd) {

            breakEnd = 0;


            // Update timer status

            $("breakStatus").textContent =
                "Break timer finished";


            // Display workspace notification

            toast("Break timer finished.");


            // Display system notification if allowed

            if (
                $("breakReminder").checked &&
                window.Notification?.permission === "granted"
            ) {

                try {

                    new Notification("NBO Workspace", {

                        body: "Your break timer has finished."

                    });

                } catch (error) {

                    console.warn(
                        "Unable to display break notification:",
                        error
                    );

                }

            }

        } else {

            // Update remaining break duration

            $("breakCountdown").textContent =
                durationText(
                    breakEnd - now.getTime()
                );

        }

    }


    // Reset display when no manual timer is running

    if (!breakEnd) {

        $("breakCountdown").textContent =
            "00:00";

    }


    /* =====================================
       AUTOMATIC EASTERN DATE UPDATE

       Keeps CopyPaste templates accurate
       when the Eastern calendar date changes.
    ====================================== */

    const east = easternToday();

    if (lastEastern !== east) {

        lastEastern = east;

        updateTemplates();

        renderTemplates();

    }


    /* =====================================
       REFRESH DASHBOARD PRODUCTIVITY
    ====================================== */

    renderOverview();

}



/* =====================================================
   17. STAY AWAKE

   Uses the browser Screen Wake Lock API.

   Features:
   - Enable Stay Awake
   - Disable Stay Awake
   - Display current availability
   - Recover when returning to the workspace tab
   - Handle unsupported browsers
   - Handle rejected permission requests

   This feature requests that the screen stay awake
   while the workspace is visible.

   It does not generate artificial mouse activity,
   keyboard activity or override managed policies.
===================================================== */


/* -----------------------------------------------------
   WAKE LOCK VARIABLES
----------------------------------------------------- */


// Whether the user has requested Stay Awake

let wakeRequested = false;


// Currently active wake lock

let wakeLock = null;


// Prevent multiple simultaneous wake lock requests

let wakeBusy = false;


/* -----------------------------------------------------
   UPDATE STAY AWAKE USER INTERFACE

   Synchronizes:

   - Permanent header Stay Awake button
   - Shift Assistant Stay Awake button
   - Wake lock status information
----------------------------------------------------- */

function awakeUI(message) {


    // Determine whether a wake lock is active

    const isActive =

        !!wakeLock &&

        !wakeLock.released;


    /* =========================================
       UPDATE ACCESSIBILITY ATTRIBUTES
    ========================================== */

    $("awakeToggle").setAttribute(

        "aria-pressed",

        String(isActive)

    );


    $("awakePage").setAttribute(

        "aria-pressed",

        String(isActive)

    );


    /* =========================================
       UPDATE HEADER BUTTON TEXT
    ========================================== */

    if (wakeRequested) {

        $("awakeToggle").textContent =

            "Awake · " +

            (isActive ? "On" : "Paused");

    } else {

        $("awakeToggle").textContent =
            "Stay Awake";

    }


    /* =========================================
       UPDATE SHIFT ASSISTANT BUTTON TEXT
    ========================================== */

    $("awakePage").textContent = wakeRequested

        ? "Disable Stay Awake"

        : "Enable Stay Awake";


    /* =========================================
       UPDATE STATUS MESSAGE
    ========================================== */

    $("awakeStatus").textContent = message;

}


/* -----------------------------------------------------
   REQUEST SCREEN WAKE LOCK

   Protects against duplicate requests and checks
   whether the workspace is currently visible.
----------------------------------------------------- */

async function acquireWake() {


    /* =========================================
       VALIDATE WAKE LOCK REQUEST
    ========================================== */

    if (

        wakeBusy ||

        !wakeRequested ||

        document.visibilityState !== "visible" ||

        (wakeLock && !wakeLock.released)

    ) {

        return;

    }


    // Mark request as currently processing

    wakeBusy = true;


    try {


        /* =====================================
           CHECK BROWSER SUPPORT
        ====================================== */

        if (!navigator.wakeLock) {

            throw Error(

                "Screen Wake Lock is unavailable " +
                "in this browser."

            );

        }


        /* =====================================
           REQUEST SCREEN WAKE LOCK
        ====================================== */

        const lock = await navigator.wakeLock.request(

            "screen"

        );


        /* =====================================
           CHECK WHETHER USER CANCELLED

           The user may disable Stay Awake before
           the browser finishes processing the request.
        ====================================== */

        if (!wakeRequested) {

            await lock.release();

            return;

        }


        /* =====================================
           SAVE ACTIVE WAKE LOCK
        ====================================== */

        wakeLock = lock;


        awakeUI(

            "Screen wake lock active while " +
            "this page is visible."

        );


        /* =====================================
           HANDLE AUTOMATIC WAKE LOCK RELEASE

           The browser may release the lock when:

           - Switching to another tab
           - Minimizing the browser
           - Entering battery-saving mode
           - Enforcing system restrictions
        ====================================== */

        lock.addEventListener("release", () => {


            // Remove the released wake lock reference

            if (wakeLock === lock) {

                wakeLock = null;

            }


            // Update the displayed status

            if (wakeRequested) {

                awakeUI(

                    "Paused; will retry when " +
                    "you return to the page."

                );

            } else {

                awakeUI(

                    "Stay Awake disabled."

                );

            }

        });

    } catch (error) {


        /* =====================================
           HANDLE WAKE LOCK ERRORS
        ====================================== */


        // Disable the requested state

        wakeRequested = false;


        // Display browser-provided error message

        awakeUI(

            error.message ||

            "Wake lock not permitted."

        );


        // Display temporary workspace notification

        toast(

            "Screen wake lock unavailable."

        );

    } finally {


        /* =====================================
           ALLOW FUTURE WAKE LOCK REQUESTS
        ====================================== */

        wakeBusy = false;

    }

}


/* -----------------------------------------------------
   ENABLE OR DISABLE STAY AWAKE
----------------------------------------------------- */

async function toggleWake() {


    // Reverse the current requested state

    wakeRequested = !wakeRequested;


    /* =========================================
       ENABLE STAY AWAKE
    ========================================== */

    if (wakeRequested) {


        // Display loading status

        awakeUI(

            "Requesting wake lock…"

        );


        // Request browser wake lock

        await acquireWake();

    } else {


        /* =====================================
           DISABLE STAY AWAKE
        ====================================== */


        // Release the active wake lock

        if (wakeLock) {

            await wakeLock.release();

        }


        // Clear wake lock reference

        wakeLock = null;


        // Update interface

        awakeUI(

            "Stay Awake disabled."

        );

    }

}


/* -----------------------------------------------------
   HEADER STAY AWAKE BUTTON
----------------------------------------------------- */

$("awakeToggle").onclick = toggleWake;


/* -----------------------------------------------------
   SHIFT ASSISTANT STAY AWAKE BUTTON
----------------------------------------------------- */

$("awakePage").onclick = toggleWake;


/* -----------------------------------------------------
   AUTOMATIC WAKE LOCK RECOVERY

   When the user returns to the workspace tab,
   request another wake lock if Stay Awake
   is still enabled.
----------------------------------------------------- */

document.addEventListener(

    "visibilitychange",

    () => {

        if (

            document.visibilityState === "visible" &&

            wakeRequested

        ) {

            acquireWake();

        }

    }

);


/* -----------------------------------------------------
   INITIALIZE STAY AWAKE STATUS

   Stay Awake starts disabled whenever the
   workspace is loaded.
----------------------------------------------------- */

awakeUI(

    "Stay Awake disabled."

);


/* =====================================================
   END OF PART 5

   NEXT SECTION:
   18. IMAGE EDITING AND COMPRESSION
===================================================== */

/* =====================================================
   18. IMAGE EDITING AND COMPRESSION

   Features:
   - Adjustable image compression
   - Image rearrangement
   - Clockwise rotation
   - Percentage-based cropping
   - Live cropping preview
   - Individual JPG downloads
===================================================== */


/* -----------------------------------------------------
   IMAGE QUALITY CONFIGURATION

   Format:
   [Maximum image dimension, JPEG quality]

   Small:
   1200 pixels, 55% quality

   Balanced:
   1800 pixels, 68% quality

   High:
   2500 pixels, 88% quality
----------------------------------------------------- */

const imageQuality = () => {

    const qualityOptions = {

        small: [
            1200,
            0.55
        ],

        balanced: [
            1800,
            0.68
        ],

        high: [
            2500,
            0.88
        ]

    };


    // Retrieve selected image quality

    const selectedQuality = $("pdfQuality").value;


    // Use balanced quality as the fallback

    return qualityOptions[selectedQuality] ||

        [1800, 0.68];

};


/* -----------------------------------------------------
   REARRANGE IMAGE ORDER

   Parameters:

   index = Current image position
   delta = Direction of movement

   -1 = Move earlier
    1 = Move later
----------------------------------------------------- */

function moveImage(index, delta) {


    // Determine destination position

    const to = index + delta;


    // Prevent movement outside the image array

    if (

        to < 0 ||

        to >= pastedImages.length

    ) {

        return;

    }


    // Swap image positions

    [
        pastedImages[index],
        pastedImages[to]
    ] = [
        pastedImages[to],
        pastedImages[index]
    ];


    // Refresh image previews

    renderImageSlots();

}


/* -----------------------------------------------------
   LOAD IMAGE FOR EDITING

   Converts a data URL into an Image object
   that can be processed using a canvas.
----------------------------------------------------- */

function loadImage(data) {

    return new Promise((resolve, reject) => {


        const img = new Image();


        // Successfully loaded image

        img.onload = () => {

            resolve(img);

        };


        // Unsupported or corrupted image

        img.onerror = () => {

            reject(

                Error("Unsupported image")

            );

        };


        // Begin loading the image

        img.src = data;

    });

}


/* -----------------------------------------------------
   ROTATE SELECTED IMAGE

   Rotates an image 90 degrees clockwise
   each time the Rotate button is pressed.
----------------------------------------------------- */

async function rotateImage(index) {


    // Store the original image reference

    const original = pastedImages[index];


    try {


        // Load the selected image

        const img = await loadImage(original);


        /* =====================================
           CREATE ROTATION CANVAS
        ====================================== */

        const canvas = document.createElement(
            "canvas"
        );


        // Swap dimensions for a 90-degree rotation

        canvas.width = img.naturalHeight;

        canvas.height = img.naturalWidth;


        const ctx = canvas.getContext("2d");


        /* =====================================
           APPLY IMAGE ROTATION
        ====================================== */

        ctx.translate(

            canvas.width,

            0

        );


        // Rotate clockwise by 90 degrees

        ctx.rotate(Math.PI / 2);


        // Draw the rotated image

        ctx.drawImage(

            img,

            0,

            0

        );


        /* =====================================
           SAVE ROTATED IMAGE
        ====================================== */

        // Verify that the selected image still exists
        // and has not been changed during processing

        if (pastedImages[index] === original) {


            // Store as PNG to avoid repeated JPEG
            // compression during image editing

            pastedImages[index] = canvas.toDataURL(

                "image/png"

            );


            // Refresh image slots

            renderImageSlots();

        }

    } catch {

        toast("Unable to rotate image.");

    }

}


/* -----------------------------------------------------
   IMAGE CROPPING VARIABLES
----------------------------------------------------- */


// Position of the currently selected image

let cropIndex = -1;


// Original image before cropping

let cropOriginal = "";


// HTML input IDs for crop margins

const cropFields = [

    "cropLeft",

    "cropTop",

    "cropRight",

    "cropBottom"

];


/* -----------------------------------------------------
   RETRIEVE CROP MARGINS

   Values are limited to a range of 0–90%.

   Returned order:
   [Left, Top, Right, Bottom]
----------------------------------------------------- */

function cropValues() {

    return cropFields.map(id =>

        Math.max(

            0,

            Math.min(

                90,

                Number($(id).value) || 0

            )

        )

    );

}


/* -----------------------------------------------------
   OPEN IMAGE CROPPING DIALOG
----------------------------------------------------- */

function openCrop(index) {


    // Store selected image information

    cropIndex = index;

    cropOriginal = pastedImages[index];


    // Display original image inside cropping dialog

    $("cropPreview").src = cropOriginal;


    // Reset all crop margin values

    cropFields.forEach(id => {

        $(id).value = 0;

    });


    // Remove previous crop preview styling

    $("cropPreview").style.clipPath = "none";


    // Open the cropping dialog

    $("editImageDialog").showModal();

}


/* -----------------------------------------------------
   LIVE CROPPING PREVIEW

   Updates the displayed image whenever a crop
   percentage is modified.

   The original image remains unchanged until
   the Apply Crop button is pressed.
----------------------------------------------------- */

cropFields.forEach(id => {

    $(id).addEventListener("input", () => {


        // Retrieve current crop margins

        const [

            left,

            top,

            right,

            bottom

        ] = cropValues();


        // Display the selected crop area

        $("cropPreview").style.clipPath =

            `inset(${top}% ${right}% ${bottom}% ${left}%)`;

    });

});


/* -----------------------------------------------------
   APPLY IMAGE CROP

   Creates a new image containing only the
   selected area of the original image.
----------------------------------------------------- */

$("applyCrop").onclick = async () => {


    // Retrieve crop percentages

    const [

        left,

        top,

        right,

        bottom

    ] = cropValues();


    /* =========================================
       VALIDATE CROP MARGINS

       Prevent removal of the entire image.
    ========================================== */

    if (

        left + right >= 100 ||

        top + bottom >= 100

    ) {

        return toast(

            "Crop margins overlap."

        );

    }


    try {


        // Load original image

        const img = await loadImage(
            cropOriginal
        );


        /* =====================================
           CALCULATE CROP STARTING POSITION
        ====================================== */

        const x = Math.round(

            img.naturalWidth * left / 100

        );


        const y = Math.round(

            img.naturalHeight * top / 100

        );


        /* =====================================
           CALCULATE CROPPED IMAGE WIDTH
        ====================================== */

        const width = Math.max(

            1,

            Math.round(

                img.naturalWidth *

                (100 - left - right) / 100

            )

        );


        /* =====================================
           CALCULATE CROPPED IMAGE HEIGHT
        ====================================== */

        const height = Math.max(

            1,

            Math.round(

                img.naturalHeight *

                (100 - top - bottom) / 100

            )

        );


        /* =====================================
           CREATE CROPPING CANVAS
        ====================================== */

        const canvas = document.createElement(
            "canvas"
        );


        canvas.width = width;

        canvas.height = height;


        const context = canvas.getContext("2d");


        /* =====================================
           DRAW SELECTED IMAGE AREA
        ====================================== */

        context.drawImage(

            img,

            x,

            y,

            width,

            height,

            0,

            0,

            width,

            height

        );


        /* =====================================
           VERIFY ORIGINAL IMAGE
        ====================================== */

        if (

            pastedImages[cropIndex] !== cropOriginal

        ) {

            return toast(

                "Image changed. Open crop again."

            );

        }


        /* =====================================
           SAVE CROPPED IMAGE
        ====================================== */

        pastedImages[cropIndex] = canvas.toDataURL(

            "image/png"

        );


        // Close cropping dialog

        $("editImageDialog").close();


        // Refresh image previews

        renderImageSlots();


        // Display successful crop notification

        toast("Image cropped.");

    } catch {

        toast("Unable to crop image.");

    }

};


/* -----------------------------------------------------
   DOWNLOAD INDIVIDUAL COMPRESSED JPG

   Uses the currently selected image quality.

   Example output:
   Agreement-image-1.jpg
----------------------------------------------------- */

async function saveImage(index) {

    try {


        // Retrieve selected compression settings

        const [

            dimension,

            quality

        ] = imageQuality();


        // Compress the selected image

        const image = await compressImageForPDF(

            pastedImages[index],

            dimension,

            quality

        );


        // Create download link

        const a = document.createElement("a");


        a.href = image.data;


        // Generate individual image file name

        a.download =
            `Agreement-image-${index + 1}.jpg`;


        // Start download

        a.click();

    } catch {

        toast("Unable to compress image.");

    }

}


/* -----------------------------------------------------
   HEIC UPLOAD KEYBOARD ACCESSIBILITY

   Allows the upload area to be activated
   using Enter or Space when focused.
----------------------------------------------------- */

heicUploadArea.addEventListener(
    "keydown",

    event => {

        if (

            event.target === heicUploadArea &&

            (
                event.key === "Enter" ||

                event.key === " "
            )

        ) {

            event.preventDefault();

            heicInput.click();

        }

    }

);



/* =====================================================
   19. PDF MERGING AND PAGE REARRANGEMENT

   Features:
   - Multiple PDF uploads
   - Individual page extraction for merging
   - Page rearrangement
   - Individual page removal
   - PDF merging
   - Download merged document

   Required library:
   pdf-lib.min.js

   Uploaded PDF documents are processed in memory.
===================================================== */


/* -----------------------------------------------------
   PDF MERGER VARIABLES
----------------------------------------------------- */


// Stores loaded PDF documents

let pdfDocs = [];


// Stores the selected order of PDF pages

let pdfPages = [];


// Prevents conflicting PDF operations

let pdfBusy = false;


// Stores an existing PDF library loading request

let pdfLibraryPromise = null;


/* -----------------------------------------------------
   LOAD LOCAL PDF-LIB LIBRARY

   Loads the library only when it is needed.
----------------------------------------------------- */

function loadPdfLib() {


    // Return existing library if already available

    if (window.PDFLib) {

        return Promise.resolve(

            window.PDFLib

        );

    }


    // Reuse an existing loading request

    if (pdfLibraryPromise) {

        return pdfLibraryPromise;

    }


    /* =========================================
       CREATE LIBRARY LOADING REQUEST
    ========================================== */

    pdfLibraryPromise = new Promise(

        (resolve, reject) => {


            const script = document.createElement(
                "script"
            );


            // Local PDF library source

            script.src = "./pdf-lib.min.js";


            /* =================================
               SUCCESSFULLY LOADED LIBRARY
            ================================== */

            script.onload = () => {

                if (window.PDFLib) {

                    resolve(window.PDFLib);

                } else {

                    reject(

                        Error(

                            "PDF library failed to initialize."

                        )

                    );

                }

            };


            /* =================================
               FAILED TO LOAD LIBRARY
            ================================== */

            script.onerror = () => {

                reject(

                    Error("Missing pdf-lib.min.js.")

                );

            };


            // Insert script into the document

            document.head.append(script);

        }

    ).catch(error => {


        // Allow another loading attempt after failure

        pdfLibraryPromise = null;


        throw error;

    });


    return pdfLibraryPromise;

}


/* -----------------------------------------------------
   MOVE PDF PAGE

   Parameters:

   index = Current page position
   delta = Direction of movement

   -1 = Move page earlier
    1 = Move page later
----------------------------------------------------- */

function movePdfPage(index, delta) {


    const to = index + delta;


    // Prevent invalid movement while processing

    if (

        to < 0 ||

        to >= pdfPages.length ||

        pdfBusy

    ) {

        return;

    }


    // Swap the selected PDF pages

    [
        pdfPages[index],
        pdfPages[to]
    ] = [
        pdfPages[to],
        pdfPages[index]
    ];


    // Refresh page list

    renderPdfPages();

}


/* -----------------------------------------------------
   RENDER PDF PAGE LIST

   Generates a row for each selected PDF page
   and provides editing controls.
----------------------------------------------------- */

function renderPdfPages() {


    const root = $("pdfPageList");


    // Clear previous PDF page rows

    root.replaceChildren();


    pdfPages.forEach((page, index) => {


        /* =====================================
           CREATE PDF PAGE ROW
        ====================================== */

        const li = document.createElement("li");


        /* =====================================
           MOVE PAGE EARLIER
        ====================================== */

        const up = makeButton(

            "↑",

            () => movePdfPage(index, -1)

        );


        up.disabled =

            pdfBusy ||

            index === 0;


        up.title = "Move earlier";


        /* =====================================
           MOVE PAGE LATER
        ====================================== */

        const down = makeButton(

            "↓",

            () => movePdfPage(index, 1)

        );


        down.disabled =

            pdfBusy ||

            index === pdfPages.length - 1;


        down.title = "Move later";


        /* =====================================
           REMOVE PDF PAGE
        ====================================== */

        const remove = makeButton(

            "Remove",

            () => {


                // Remove selected page

                pdfPages.splice(index, 1);


                // Refresh page list

                renderPdfPages();

            },

            "danger"

        );


        remove.disabled = pdfBusy;


        /* =====================================
           GENERATE PAGE LABEL

           Example:
           1. Agreement.pdf — page 3
        ====================================== */

        const pageLabel =

            `${index + 1}. ` +

            `${page.name} — page ` +

            `${page.index + 1}`;


        /* =====================================
           ASSEMBLE PDF PAGE ROW
        ====================================== */

        li.append(

            element(

                "span",

                pageLabel

            ),

            up,

            down,

            remove

        );


        root.append(li);

    });


    /* =========================================
       UPDATE PDF TOOL BUTTONS
    ========================================== */


    // Disable merging when processing or empty

    $("mergePdf").disabled =

        pdfBusy ||

        !pdfPages.length;


    // Disable clearing during processing

    $("clearPdf").disabled = pdfBusy;


    // Disable uploading during processing

    $("pdfInput").disabled = pdfBusy;

}


/* -----------------------------------------------------
   HANDLE PDF FILE SELECTION

   Reads each selected document and creates
   references to its individual pages.
----------------------------------------------------- */

$("pdfInput").onchange = async event => {


    // Retrieve selected PDF files

    const files = Array.from(

        event.target.files

    );


    // Allow selecting the same files again

    event.target.value = "";


    // Stop if no files were selected

    if (!files.length) {

        return;

    }


    // Lock PDF controls during processing

    pdfBusy = true;


    renderPdfPages();


    // Track files that cannot be processed

    const failures = [];


    try {


        /* =====================================
           LOAD PDF LIBRARY
        ====================================== */

        const { PDFDocument } = await loadPdfLib();


        /* =====================================
           PROCESS EACH SELECTED PDF
        ====================================== */

        for (const file of files) {

            try {


                // Read the uploaded PDF into memory

                const fileBuffer =
                    await file.arrayBuffer();


                // Load the PDF document

                const documentData =
                    await PDFDocument.load(

                        fileBuffer

                    );


                // Assign the document an internal index

                const id = pdfDocs.length;


                // Store the loaded document

                pdfDocs.push(documentData);


                /* =================================
                   REGISTER INDIVIDUAL PDF PAGES
                ================================== */

                for (

                    let index = 0;

                    index < documentData.getPageCount();

                    index++

                ) {

                    pdfPages.push({

                        doc: id,

                        index: index,

                        name: file.name

                    });

                }

            } catch {


                // Record corrupted, unsupported or
                // password-protected PDF files

                failures.push(file.name);

            }

        }


        /* =====================================
           DISPLAY PDF UPLOAD STATUS
        ====================================== */

        $("pdfStatus").textContent =

            pdfPages.length +

            " pages ready." +

            (

                failures.length

                    ? " Could not read: " +
                      failures.join(", ")

                    : ""

            );

    } catch (error) {


        // Display library or loading errors

        $("pdfStatus").textContent =
            error.message;

    } finally {


        // Unlock PDF controls

        pdfBusy = false;


        // Refresh uploaded pages

        renderPdfPages();

    }

};


/* -----------------------------------------------------
   CLEAR ALL SELECTED PDF DOCUMENTS

   Removes loaded documents and page references
   from the current workspace.
----------------------------------------------------- */

$("clearPdf").onclick = () => {


    // Clear original PDF documents

    pdfDocs = [];


    // Clear selected PDF pages

    pdfPages = [];


    // Clear PDF status message

    $("pdfStatus").textContent = "";


    // Refresh PDF controls

    renderPdfPages();

};


/* -----------------------------------------------------
   MERGE AND DOWNLOAD PDF

   Creates a new PDF document using the exact
   page order displayed in the PDF Tools page.

   Output file:
   Merged.pdf
----------------------------------------------------- */

$("mergePdf").onclick = async () => {


    // Prevent merging while empty or already processing

    if (!pdfPages.length || pdfBusy) {

        return;

    }


    // Lock PDF controls

    pdfBusy = true;


    renderPdfPages();


    // Display processing status

    $("pdfStatus").textContent =
        "Merging pages…";


    try {


        /* =====================================
           LOAD PDF LIBRARY
        ====================================== */

        const { PDFDocument } =
            await loadPdfLib();


        /* =====================================
           CREATE EMPTY OUTPUT DOCUMENT
        ====================================== */

        const output = await PDFDocument.create();


        /* =====================================
           COPY SELECTED PAGES

           Each page is copied from its original
           PDF document into the new document.
        ====================================== */

        for (const page of pdfPages) {


            // Retrieve original PDF document

            const sourceDocument =
                pdfDocs[page.doc];


            // Copy selected page

            const [copied] = await output.copyPages(

                sourceDocument,

                [page.index]

            );


            // Append copied page to output document

            output.addPage(copied);

        }


        /* =====================================
           GENERATE FINAL PDF FILE
        ====================================== */

        const pdfBytes = await output.save();


        const mergedBlob = new Blob(

            [pdfBytes],

            {

                type: "application/pdf"

            }

        );


        /* =====================================
           DOWNLOAD MERGED PDF
        ====================================== */

        downloadBlob(

            mergedBlob,

            "Merged.pdf"

        );


        // Display successful export status

        $("pdfStatus").textContent =

            pdfPages.length +

            " pages exported.";

    } catch (error) {


        /* =====================================
           HANDLE PDF MERGING ERRORS
        ====================================== */

        $("pdfStatus").textContent =

            "Merge failed: " +

            error.message;

    } finally {


        // Unlock PDF controls

        pdfBusy = false;


        // Refresh PDF page list

        renderPdfPages();

    }

};



/* =====================================================
   20. MAIN WORKSPACE INITIALIZATION

   These functions are executed after the main
   workspace functions have been defined.

   IMPORTANT:
   Avoid creating another setInterval for tick()
   elsewhere in script.js.
===================================================== */


/* -----------------------------------------------------
   INITIALIZE DAILY CASE TRACKER

   Restore saved numerical progress and update
   the progress bar.
----------------------------------------------------- */

updateDailyTracker();


/* -----------------------------------------------------
   INITIALIZE WORKSPACE CLOCKS

   Immediately populate:

   - Header clock
   - Time zone clocks
   - Shift countdown
   - Break countdown
   - Overview statistics
   - Eastern date
----------------------------------------------------- */

tick();


/* -----------------------------------------------------
   START MAIN WORKSPACE UPDATE INTERVAL

   Refresh workspace information every second.
----------------------------------------------------- */

setInterval(

    tick,

    1000

);



/* =====================================================
   21. COPYPASTE QUICK NAVIGATION

   Features:
   - Instant category navigation
   - Automatic active button highlighting
   - Dynamic sticky navigation offset
   - Responsive navigation support

   Navigation categories:

   1. Confirmation of Entry
   2. Scheduling Assistance
   3. WDIR
   4. PestPac ID
   5. Salesforce CopyPaste
   6. Salesforce Closing

   The navigation is visible exclusively
   inside the CopyPaste page.
===================================================== */

(() => {


    /* -------------------------------------------------
       RETRIEVE WORKSPACE ELEMENTS
    ------------------------------------------------- */

    const workspace = document.getElementById(

        "workspaceContent"

    );


    const copyPastePage = document.getElementById(

        "copypaste"

    );


    const quickNav = document.getElementById(

        "cpQuickNav"

    );


    /* -------------------------------------------------
       VALIDATE REQUIRED HTML ELEMENTS

       Stop initialization if the quick navigation
       has not been added to index.html.
    ------------------------------------------------- */

    if (

        !workspace ||

        !copyPastePage ||

        !quickNav

    ) {

        return;

    }


    /* -------------------------------------------------
       RETRIEVE STICKY NAVIGATION CONTAINER
    ------------------------------------------------- */

    const stickyContainer = quickNav.parentElement;


    /* -------------------------------------------------
       RETRIEVE QUICK NAVIGATION BUTTONS
    ------------------------------------------------- */

    const quickButtons = Array.from(

        quickNav.querySelectorAll(

            ".cp-quick-btn"

        )

    );


    /* -------------------------------------------------
       MATCH BUTTONS WITH TARGET HEADINGS

       Each data-cp-target attribute must match
       the corresponding heading ID.
    ------------------------------------------------- */

    const navigationItems = quickButtons

        .map(button => {


            // Retrieve target heading

            const target = document.getElementById(

                button.dataset.cpTarget

            );


            return {

                button,

                target

            };

        })


        // Exclude buttons without valid targets

        .filter(item => item.target);


    /* -------------------------------------------------
       SORT ACCORDING TO ACTUAL PAGE ORDER

       The order of navigation buttons may differ
       from the order of template containers.
    ------------------------------------------------- */

    navigationItems.sort((a, b) => {


        if (a.target === b.target) {

            return 0;

        }


        const position =

            a.target.compareDocumentPosition(

                b.target

            );


        return position & Node.DOCUMENT_POSITION_FOLLOWING

            ? -1

            : 1;

    });


    /* -------------------------------------------------
       CALCULATE STICKY NAVIGATION HEIGHT

       An additional 12 pixels provides spacing
       between the navigation bar and target heading.
    ------------------------------------------------- */

    function getNavigationOffset() {

        return stickyContainer.offsetHeight + 12;

    }


    /* -------------------------------------------------
       UPDATE CSS SCROLL OFFSET

       Used when the navigation changes height
       because of resizing or button wrapping.
    ------------------------------------------------- */

    function updateNavigationOffset() {


        // Only calculate while CopyPaste is visible

        if (

            !copyPastePage.classList.contains("active")

        ) {

            return;

        }


        // Update the CSS custom property

        copyPastePage.style.setProperty(

            "--cp-nav-offset",

            `${getNavigationOffset()}px`

        );

    }


    /* -------------------------------------------------
       HIGHLIGHT CURRENT NAVIGATION BUTTON
    ------------------------------------------------- */

    function setActiveButton(selectedButton) {


        quickButtons.forEach(button => {


            // Determine whether this button is active

            const isActive =

                button === selectedButton;


            // Apply or remove active styling

            button.classList.toggle(

                "active",

                isActive

            );


            /* =====================================
               UPDATE ACCESSIBILITY ATTRIBUTES
            ====================================== */

            if (isActive) {

                button.setAttribute(

                    "aria-current",

                    "location"

                );

            } else {

                button.removeAttribute(

                    "aria-current"

                );

            }

        });

    }


    /* -------------------------------------------------
       INSTANT SCROLL TO SELECTED CATEGORY

       Scrolls only the workspace content container.

       The following elements remain stationary:

       - Permanent top header
       - Daily case tracker
       - Desktop sidebar
       - CopyPaste quick navigation
    ------------------------------------------------- */

    function navigateToCategory(item) {


        // Prevent navigation outside CopyPaste

        if (

            !copyPastePage.classList.contains("active")

        ) {

            return;

        }


        /* =========================================
           RETRIEVE CURRENT ELEMENT POSITIONS
        ========================================== */

        const workspaceRect =

            workspace.getBoundingClientRect();


        const targetRect =

            item.target.getBoundingClientRect();


        /* =========================================
           CALCULATE EXACT SCROLL POSITION
        ========================================== */

        const targetPosition =

            workspace.scrollTop +

            targetRect.top -

            workspaceRect.top -

            getNavigationOffset();


        /* =========================================
           SCROLL WITHOUT ANIMATION
        ========================================== */

        workspace.scrollTo({

            top: Math.max(

                0,

                targetPosition

            ),

            behavior: "instant"

        });


        // Immediately highlight selected button

        setActiveButton(item.button);

    }


    /* -------------------------------------------------
       REGISTER NAVIGATION BUTTON CLICK EVENTS
    ------------------------------------------------- */

    navigationItems.forEach(item => {

        item.button.addEventListener(

            "click",

            () => {

                navigateToCategory(item);

            }

        );

    });


    /* -------------------------------------------------
       AUTOMATIC ACTIVE CATEGORY DETECTION

       Identifies the currently viewed template
       category while the user scrolls manually.
    ------------------------------------------------- */

    function detectCurrentCategory() {


        // Stop when CopyPaste is not visible

        if (

            !copyPastePage.classList.contains("active")

        ) {

            return;

        }


        // Stop when no valid navigation items exist

        if (navigationItems.length === 0) {

            return;

        }


        /* =========================================
           DETERMINE CATEGORY DETECTION POSITION
        ========================================== */

        const workspaceRect =

            workspace.getBoundingClientRect();


        const detectionPosition =

            workspaceRect.top +

            getNavigationOffset() +

            10;


        // Default to the first template category

        let currentItem = navigationItems[0];


        /* =========================================
           FIND CURRENTLY VISIBLE CATEGORY
        ========================================== */

        navigationItems.forEach(item => {


            const headingPosition =

                item.target
                    .getBoundingClientRect()
                    .top;


            // Use the latest heading that has reached
            // the sticky navigation area

            if (

                headingPosition <= detectionPosition

            ) {

                currentItem = item;

            }

        });


        /* =========================================
           DETECT BOTTOM OF WORKSPACE

           The final category may not have enough
           content beneath it to reach the top.
        ========================================== */

        const reachedBottom =

            workspace.scrollTop +

            workspace.clientHeight >=

            workspace.scrollHeight - 3;


        if (

            reachedBottom &&

            workspace.scrollTop > 0

        ) {

            currentItem =

                navigationItems[
                    navigationItems.length - 1
                ];

        }


        // Highlight the detected category

        setActiveButton(currentItem.button);

    }


    /* -------------------------------------------------
       WORKSPACE SCROLL EVENT LISTENER

       Uses requestAnimationFrame to avoid performing
       multiple layout calculations during the same
       browser rendering frame.
    ------------------------------------------------- */

    let scrollPending = false;


    workspace.addEventListener(

        "scroll",

        () => {


            // Skip if an update is already scheduled

            if (scrollPending) {

                return;

            }


            scrollPending = true;


            requestAnimationFrame(() => {


                // Update active category

                detectCurrentCategory();


                // Allow another update

                scrollPending = false;

            });

        },

        {

            passive: true

        }

    );


    /* -------------------------------------------------
       WINDOW RESIZE EVENT

       Recalculate the navigation offset when
       the browser window changes dimensions.
    ------------------------------------------------- */

    window.addEventListener("resize", () => {

        updateNavigationOffset();

        detectCurrentCategory();

    });


    /* -------------------------------------------------
       STICKY NAVIGATION RESIZE OBSERVER

       Handles layout changes caused by:

       - Sidebar expansion
       - Sidebar collapse
       - Navigation button wrapping
       - Responsive layout adjustments
    ------------------------------------------------- */

    if ("ResizeObserver" in window) {


        const navigationObserver =
            new ResizeObserver(() => {

                updateNavigationOffset();

                detectCurrentCategory();

            });


        navigationObserver.observe(

            stickyContainer

        );

    }


    /* -------------------------------------------------
       COPYPASTE PAGE VISIBILITY OBSERVER

       Detects when the user returns to CopyPaste
       from another workspace page.
    ------------------------------------------------- */

    const pageObserver = new MutationObserver(() => {


        if (

            copyPastePage.classList.contains("active")

        ) {


            // Wait until the browser has calculated
            // the newly visible page layout

            requestAnimationFrame(() => {

                updateNavigationOffset();

                detectCurrentCategory();

            });

        }

    });


    // Observe changes to the active page class

    pageObserver.observe(

        copyPastePage,

        {

            attributes: true,

            attributeFilter: ["class"]

        }

    );


    /* -------------------------------------------------
       INITIALIZE COPYPASTE QUICK NAVIGATION
    ------------------------------------------------- */

    updateNavigationOffset();

    detectCurrentCategory();


})();



/* =====================================================
   END OF MAIN JAVASCRIPT

   Additional functionality is provided by:

   case-timer.js
   - Start and finish case
   - Pause and resume case
   - Actual average handling time
   - Case timer integration

   shift-settings.js
   - Recurring shift preferences
   - Scheduled break countdown
   - Optional rest day scheduling
   - Philippine time zone support
===================================================== */