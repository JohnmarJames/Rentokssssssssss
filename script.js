
const today = new Date();

const easternDate = new Date(
    today.toLocaleString("en-US", {
        timeZone: "America/New_York"
    })
);

const currentDate =
    `${String(easternDate.getMonth() + 1).padStart(2, '0')}/` +
    `${String(easternDate.getDate()).padStart(2, '0')}/` +
    easternDate.getFullYear();

// Get agent name
function getAgentName() {
    return document.getElementById("agentName").value.trim();
}

// Generate templates
function updateTemplates() {
    const agent = getAgentName() || "";

    document.getElementById("scheduled").textContent =
        `Scheduled for SCHEDULEDATE -- ${agent} -- ${currentDate} -- CASE#`;

    document.getElementById("scheduled prior").textContent =
        `Scheduled for SCHEDULEDATE prior to sales entry audit -- ${agent} -- ${currentDate} -- CASE#`;

    document.getElementById("PlacedToday").textContent =
        `Placed for today, ${currentDate} as requested  -- ${agent} -- ${currentDate} -- CASE#`; 

    document.getElementById("PlacedPast").textContent =
        `Placed for PASTSCHEDULEDATE as requested  -- ${agent} -- ${currentDate} -- CASE#`;
    
    document.getElementById("INT").textContent =
        `${agent} -- ${currentDate} -- CASE#`;
    
    document.getElementById("Unable1").textContent =
        `Unable to best fit sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;

    document.getElementById("Unable2").textContent =
        `Unable to schedule sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;

    document.getElementById("Unable same day").textContent =
        `Unable to schedule (same day scheduling) sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;

    document.getElementById("Unable weekend").textContent =
        `Unable to schedule (weekend scheduling) sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;

    document.getElementById("WDO1").textContent =
        `Final treatment sticker has been placed at`;

    document.getElementById("WDO2").textContent =
        `WDO INSPECTION PERFORMED`;
    
    


    document.getElementById("weekend").textContent =
        `We are unable to schedule the following order (weekend scheduling), therefore the order has been placed under house account. Planners/Branch, can you please contact the customer for available time and date.`;

    document.getElementById("same-day").textContent =
        `We are unable to schedule the following order (same day scheduling), therefore the order has been placed under house account. Planners/Branch, can you place it for today, ${currentDate}.`;

    document.getElementById("closing1").textContent =
        `Unable to schedule sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate}`;

    document.getElementById("closing2").textContent =
        `Confirmation of entry -- ${agent} -- ${currentDate}`;

    document.getElementById("closing3").textContent =
        `WDO POSTED -- ${agent} -- ${currentDate}`;

    document.getElementById("closing4").textContent =
        `Planners/Branch Internal Comms-- ${agent} -- ${currentDate}`;
}

function showSection(sectionId, button) {

    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });

    document.getElementById(sectionId).classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    button.classList.add('active');
}

// Copy function
function copyText(elementId) {
    const text = document.getElementById(elementId).textContent;

    navigator.clipboard.writeText(text);
}


/* =================================
   HEIC VIEWER AND JPG CONVERTER
================================= */

let heicFiles = [];
let heicLibraryPromise = null;

const heicInput = document.getElementById("heicInput");
const heicUploadArea = document.getElementById("heicUploadArea");
const heicPreviewContainer = document.getElementById("heicPreviewContainer");


// Load HEIC library with fallback sources
function loadHEICLibrary() {

    if (window.heic2any) {
        return Promise.resolve(window.heic2any);
    }

    if (heicLibraryPromise) {
        return heicLibraryPromise;
    }

    heicLibraryPromise = (async () => {

        const sources = [
            "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js",
            "https://unpkg.com/heic2any@0.0.4/dist/heic2any.min.js",
            "https://cdnjs.cloudflare.com/ajax/libs/heic2any/0.0.4/heic2any.min.js"
        ];

        for (const source of sources) {

            try {

                await new Promise((resolve, reject) => {

                    const script = document.createElement("script");

                    script.src = source;
                    script.async = true;

                    script.onload = resolve;
                    script.onerror = () => reject(
                        new Error("Unable to load " + source)
                    );

                    document.head.appendChild(script);

                });

                if (typeof window.heic2any === "function") {
                    return window.heic2any;
                }

            } catch (error) {
                console.warn("HEIC CDN failed:", source);
            }
        }

        throw new Error("All HEIC library sources failed.");

    })();

    return heicLibraryPromise;
}


// Open file selector
heicUploadArea.addEventListener("click", () => {
    heicInput.click();
});


// File selection
heicInput.addEventListener("change", event => {

    addHEICFiles(event.target.files);

    heicInput.value = "";

});


// Drag and drop
heicUploadArea.addEventListener("dragover", event => {

    event.preventDefault();

    heicUploadArea.classList.add("dragging");

});

heicUploadArea.addEventListener("dragleave", () => {

    heicUploadArea.classList.remove("dragging");

});

heicUploadArea.addEventListener("drop", event => {

    event.preventDefault();

    heicUploadArea.classList.remove("dragging");

    addHEICFiles(event.dataTransfer.files);

});


// Add files
function addHEICFiles(files) {

    const validFiles = Array.from(files).filter(file => {

        return /\.(heic|heif)$/i.test(file.name) ||
            /image\/(heic|heif)/i.test(file.type);

    });

    if (validFiles.length === 0) {

        alert("Please select HEIC or HEIF images.");

        return;
    }

    validFiles.forEach(file => {

        heicFiles.push({

            id: crypto.randomUUID(),

            file: file,

            converted: null,

            preview: null,

            status: "Waiting for conversion",

            converting: false

        });

    });

    renderHEICFiles();

}


// Render files
function renderHEICFiles() {

    heicPreviewContainer.innerHTML = "";

    heicFiles.forEach((item, index) => {

        const card = document.createElement("div");

        card.className = "heic-card";

        const preview = document.createElement("div");

        preview.className = "heic-card-preview";

        if (item.preview) {

            const img = document.createElement("img");

            img.src = item.preview;

            img.alt = item.file.name;

            preview.appendChild(img);

        } else {

            const placeholder = document.createElement("div");

            placeholder.className = "heic-placeholder";

            placeholder.textContent = "🖼️";

            preview.appendChild(placeholder);

        }

        const info = document.createElement("div");

        info.className = "heic-card-info";

        const name = document.createElement("strong");

        name.textContent = item.file.name;

        const status = document.createElement("small");

        status.textContent = item.status;

        info.append(name, status);

        const actions = document.createElement("div");

        actions.className = "heic-card-actions";

        const convertButton = document.createElement("button");

        convertButton.className = "heic-convert-btn";

        convertButton.dataset.convert = index;

        convertButton.textContent = item.converting
            ? "Converting..."
            : item.converted
                ? "Converted"
                : "Convert to JPG";

        convertButton.disabled = item.converting || !!item.converted;

        const downloadButton = document.createElement("button");

        downloadButton.className = "heic-download-btn";

        downloadButton.dataset.download = index;

        downloadButton.textContent = "Download JPG";

        downloadButton.disabled = !item.converted;

        const removeButton = document.createElement("button");

        removeButton.className = "heic-remove-btn";

        removeButton.dataset.remove = index;

        removeButton.textContent = "Remove";

        actions.append(
            convertButton,
            downloadButton,
            removeButton
        );

        card.append(preview, info, actions);

        heicPreviewContainer.appendChild(card);

    });

    document.getElementById("heicStatus").textContent =
        `${heicFiles.length} image(s) uploaded`;

    document.getElementById("convertAllBtn").disabled =
        heicFiles.length === 0;

}


// Convert individual HEIC file
async function convertHEIC(index) {

    const item = heicFiles[index];

    if (!item || item.converted || item.converting) {
        return;
    }

    item.converting = true;

    item.status = "Loading converter...";

    renderHEICFiles();

    try {

        const heic2any = await loadHEICLibrary();

        if (!heicFiles.includes(item)) return;

        item.status = "Converting image...";

        renderHEICFiles();

        const result = await heic2any({

            blob: item.file,

            toType: "image/jpeg",

            quality: 0.9

        });

        const convertedBlob = Array.isArray(result)
            ? result[0]
            : result;

        if (!(convertedBlob instanceof Blob)) {
            throw new Error("The converter did not return a valid image.");
        }

        if (!heicFiles.includes(item)) return;

        item.converted = convertedBlob;

        item.preview = URL.createObjectURL(convertedBlob);

        item.status = "Successfully converted to JPG";

        item.converting = false;

        renderHEICFiles();

    } catch (error) {

        console.error("HEIC conversion error:", error);

        item.status = "Failed: " + (error.message || "Unknown error");

        item.converting = false;

        renderHEICFiles();

    }

}


// Convert all images
async function convertAllHEIC() {

    const button = document.getElementById("convertAllBtn");

    button.disabled = true;

    button.textContent = "Converting...";

    try {

        for (let index = 0; index < heicFiles.length; index++) {

            const item = heicFiles[index];

            if (!item.converted && !item.converting) {

                await convertHEIC(index);

            }

        }

    } finally {

        button.textContent = "Convert All to JPG";

        button.disabled = heicFiles.length === 0;

    }

}


// Download JPG
function downloadHEIC(index) {

    const item = heicFiles[index];

    if (!item || !item.converted) return;

    const url = URL.createObjectURL(item.converted);

    const link = document.createElement("a");

    link.href = url;

    link.download = item.file.name.replace(
        /\.(heic|heif)$/i,
        ".jpg"
    );

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}


// Remove image
function removeHEIC(index) {

    const item = heicFiles[index];

    if (!item) return;

    if (item.preview) {
        URL.revokeObjectURL(item.preview);
    }

    heicFiles.splice(index, 1);

    renderHEICFiles();

}


// Handle buttons
heicPreviewContainer.addEventListener("click", event => {

    const convertButton = event.target.closest("[data-convert]");

    const downloadButton = event.target.closest("[data-download]");

    const removeButton = event.target.closest("[data-remove]");

    if (convertButton) {
        convertHEIC(Number(convertButton.dataset.convert));
    }

    if (downloadButton) {
        downloadHEIC(Number(downloadButton.dataset.download));
    }

    if (removeButton) {
        removeHEIC(Number(removeButton.dataset.remove));
    }

});



// IMAGE COMPILER

let pastedImages = [];

const imageSlots = document.getElementById("image-slots");

// Create the image slots
function renderImageSlots() {
    imageSlots.innerHTML = "";

    // Display all pasted images
    pastedImages.forEach((image, index) => {
        const slot = document.createElement("div");
        slot.className = "image-slot";

        slot.innerHTML = `
            <h3>Image ${index + 1}</h3>

            <div class="paste-area">
                <img class="preview-image" src="${image}" alt="Image ${index + 1}">
            </div>

            <button class="clear-btn" data-remove="${index}">
                Remove Image
            </button>
        `;

        imageSlots.appendChild(slot);
    });

    // Always display one additional empty slot
    const nextSlot = document.createElement("div");
    nextSlot.className = "image-slot";

    nextSlot.innerHTML = `
        <h3>Image ${pastedImages.length + 1}</h3>

        <div class="paste-area" tabindex="0">
            <div class="placeholder">
                <span>📋</span>
                <p>Click here and paste your image</p>
                <small>CTRL + V</small>
            </div>
        </div>
    `;

    imageSlots.appendChild(nextSlot);

    updateImageStatus();
}

// Paste image into the selected empty slot
imageSlots.addEventListener("paste", function(event) {
    const activeSlot = document.activeElement.closest(".paste-area");

    if (!activeSlot || !imageSlots.contains(activeSlot)) {
        return;
    }

    const items = event.clipboardData.items;

    for (const item of items) {
        if (item.type.startsWith("image/")) {
            const file = item.getAsFile();
            const reader = new FileReader();

            reader.onload = function(e) {
                pastedImages.push(e.target.result);
                renderImageSlots();

                // Focus the next empty slot
                const emptySlot = imageSlots.querySelector(
                    ".image-slot:last-child .paste-area"
                );

                emptySlot.focus();
            };

            reader.readAsDataURL(file);
            event.preventDefault();
            break;
        }
    }
});

// Focus the paste area when clicked
imageSlots.addEventListener("click", function(event) {
    const pasteArea = event.target.closest(".paste-area");

    if (pasteArea) {
        pasteArea.focus();
    }
});

// Remove an image
imageSlots.addEventListener("click", function(event) {
    const removeButton = event.target.closest("[data-remove]");

    if (removeButton) {
        const index = Number(removeButton.dataset.remove);

        pastedImages.splice(index, 1);
        renderImageSlots();
    }
});

// Update image count and download button
function updateImageStatus() {
    document.getElementById("imageStatus").textContent =
        `${pastedImages.length} image(s) added`;

    document.getElementById("downloadPdfBtn").disabled =
        pastedImages.length === 0;
}


// LOAD PDF LIBRARY AUTOMATICALLY
async function loadJsPDF() {

    // Check if already loaded
    if (window.jspdf && window.jspdf.jsPDF) {
        return window.jspdf.jsPDF;
    }

    // Try different CDN sources
    const sources = [
        "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js",
        "https://unpkg.com/jspdf@2.5.2/dist/jspdf.umd.min.js"
    ];

    for (const source of sources) {
        try {
            await new Promise((resolve, reject) => {
                const script = document.createElement("script");

                script.src = source;
                script.onload = resolve;
                script.onerror = reject;

                document.head.appendChild(script);
            });

            if (window.jspdf && window.jspdf.jsPDF) {
                return window.jspdf.jsPDF;
            }

        } catch (error) {
            console.log("Could not load PDF library from:", source);
        }
    }

    throw new Error("PDF library could not be loaded.");
}


// Download all images as PDF
async function downloadPDF() {

    if (pastedImages.length === 0) {
        alert("Please paste at least one image.");
        return;
    }

    const downloadButton = document.getElementById("downloadPdfBtn");

    downloadButton.disabled = true;
    downloadButton.textContent = "Preparing PDF...";

    try {

        // Load PDF library
        const jsPDF = await loadJsPDF();

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });

        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 10;

        for (let index = 0; index < pastedImages.length; index++) {

            const img = new Image();

            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
                img.src = pastedImages[index];
            });

            if (index > 0) {
                pdf.addPage();
            }

            const maxWidth = pageWidth - margin * 2;
            const maxHeight = pageHeight - margin * 2;

            const ratio = Math.min(
                maxWidth / img.naturalWidth,
                maxHeight / img.naturalHeight
            );

            const finalWidth = img.naturalWidth * ratio;
            const finalHeight = img.naturalHeight * ratio;

            const x = (pageWidth - finalWidth) / 2;
            const y = (pageHeight - finalHeight) / 2;

            const canvas = document.createElement("canvas");

            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            canvas.getContext("2d").drawImage(img, 0, 0);

            const pngData = canvas.toDataURL("image/png");

            pdf.addImage(
                pngData,
                "PNG",
                x,
                y,
                finalWidth,
                finalHeight
            );
        }

        pdf.save("Agreement.pdf");

    } catch (error) {

        console.error("PDF Error:", error);

        alert(
            "Unable to create PDF. Please check your internet connection and try again."
        );

    } finally {

        downloadButton.disabled = pastedImages.length === 0;
        downloadButton.textContent = "Download PDF";

    }
}


// Start with one empty slot
renderImageSlots();



// Update automatically when typing
document.getElementById("agentName").addEventListener("input", updateTemplates);

// Initial generation
updateTemplates();
