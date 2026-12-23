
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
    "./heic2any.min.js"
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




/* =================================
   AGREEMENT IMAGE COMPILER
   Upload + Drag & Drop + Paste
================================= */

let pastedImages = [];

const imageSlots = document.getElementById("image-slots");
const compilerImageInput = document.getElementById("compilerImageInput");
const uploadCompilerImagesBtn = document.getElementById("uploadCompilerImagesBtn");


// Open image selector
uploadCompilerImagesBtn.addEventListener("click", () => {
    compilerImageInput.click();
});


// Read an image file and convert it to a data URL
function readCompilerImage(file) {
    return new Promise((resolve, reject) => {
        if (!file.type.startsWith("image/")) {
            reject(new Error("Invalid image file."));
            return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read image."));

        reader.readAsDataURL(file);
    });
}


// Add uploaded or dropped images
async function addCompilerImages(files) {
    const imageFiles = Array.from(files).filter(file =>
        file.type.startsWith("image/")
    );

    if (imageFiles.length === 0) {
        alert("Please select valid image files.");
        return;
    }

    let addedCount = 0;

    for (const file of imageFiles) {
        try {
            const imageData = await readCompilerImage(file);

            pastedImages.push(imageData);
            addedCount++;

        } catch (error) {
            console.error("Image upload error:", error);
        }
    }

    renderImageSlots();

    if (addedCount === 0) {
        alert("Unable to load the selected images.");
    }
}


// Handle file selection
compilerImageInput.addEventListener("change", async event => {
    await addCompilerImages(event.target.files);

    // Allow selecting the same file again
    compilerImageInput.value = "";
});


// Drag and drop
imageSlots.addEventListener("dragenter", event => {
    event.preventDefault();
    imageSlots.classList.add("compiler-dragging");
});

imageSlots.addEventListener("dragover", event => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    imageSlots.classList.add("compiler-dragging");
});

imageSlots.addEventListener("dragleave", event => {
    if (!imageSlots.contains(event.relatedTarget)) {
        imageSlots.classList.remove("compiler-dragging");
    }
});

imageSlots.addEventListener("drop", async event => {
    event.preventDefault();
    event.stopPropagation();

    imageSlots.classList.remove("compiler-dragging");

    const files = event.dataTransfer.files;

    if (files && files.length > 0) {
        await addCompilerImages(files);
    }
});


// Render image slots
function renderImageSlots() {
    imageSlots.innerHTML = "";

    // Display uploaded images
    pastedImages.forEach((image, index) => {
        const slot = document.createElement("div");
        slot.className = "image-slot";

        const heading = document.createElement("h3");
        heading.textContent = `Image ${index + 1}`;

        const pasteArea = document.createElement("div");
        pasteArea.className = "paste-area";

        const preview = document.createElement("img");
        preview.className = "preview-image";
        preview.src = image;
        preview.alt = `Agreement Image ${index + 1}`;

        pasteArea.appendChild(preview);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "clear-btn";
        removeButton.dataset.remove = index;
        removeButton.textContent = "Remove Image";

        slot.append(heading, pasteArea, removeButton);
        imageSlots.appendChild(slot);
    });

    // Always show one empty slot
    const nextSlot = document.createElement("div");
    nextSlot.className = "image-slot";

    const nextHeading = document.createElement("h3");
    nextHeading.textContent = `Image ${pastedImages.length + 1}`;

    const nextPasteArea = document.createElement("div");
    nextPasteArea.className = "paste-area";
    nextPasteArea.tabIndex = 0;

    const placeholder = document.createElement("div");
    placeholder.className = "placeholder";

    placeholder.innerHTML = `
        <span>📋</span>
        <p>Click here and paste an image</p>
        <small>CTRL + V</small>
    `;

    nextPasteArea.appendChild(placeholder);

    nextSlot.append(nextHeading, nextPasteArea);
    imageSlots.appendChild(nextSlot);

    updateImageStatus();
}


// Paste image into the selected empty slot
imageSlots.addEventListener("paste", async event => {
    const activeSlot = document.activeElement.closest(".paste-area");

    if (!activeSlot || !imageSlots.contains(activeSlot)) {
        return;
    }

    const items = event.clipboardData?.items;

    if (!items) return;

    for (const item of items) {
        if (item.type.startsWith("image/")) {
            const file = item.getAsFile();

            if (file) {
                event.preventDefault();
                await addCompilerImages([file]);
            }

            break;
        }
    }
});


// Focus empty slot when clicked
imageSlots.addEventListener("click", event => {
    const pasteArea = event.target.closest(".paste-area");

    if (pasteArea) {
        pasteArea.focus();
    }

    // Remove image
    const removeButton = event.target.closest("[data-remove]");

    if (removeButton) {
        const index = Number(removeButton.dataset.remove);

        pastedImages.splice(index, 1);

        renderImageSlots();
    }
});


// Update image count and button
function updateImageStatus() {
    document.getElementById("imageStatus").textContent =
        `${pastedImages.length} image(s) added`;

    document.getElementById("downloadPdfBtn").disabled =
        pastedImages.length === 0;
}


// Load jsPDF
async function loadJsPDF() {
    if (window.jspdf && window.jspdf.jsPDF) {
        return window.jspdf.jsPDF;
    }

    const sources = [
    "./jspdf.umd.min.js"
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
            console.warn("Could not load PDF library:", source);
        }
    }

    throw new Error("PDF library could not be loaded.");
}


// Compress an image before adding it to PDF
function compressImageForPDF(imageData, maxDimension = 1800, quality = 0.68) {
    return new Promise((resolve, reject) => {
        const img = new Image();

        img.onload = () => {
            const scale = Math.min(
                1,
                maxDimension / Math.max(img.naturalWidth, img.naturalHeight)
            );

            const canvas = document.createElement("canvas");

            canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));

            const context = canvas.getContext("2d");

            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(img, 0, 0, canvas.width, canvas.height);

            // JPEG compression significantly reduces photo file sizes
            const compressedData = canvas.toDataURL("image/jpeg", quality);

            resolve({
                data: compressedData,
                width: canvas.width,
                height: canvas.height
            });
        };

        img.onerror = () => reject(new Error("Unable to process an image."));
        img.src = imageData;
    });
}


// Download compressed PDF
async function downloadPDF() {
    if (pastedImages.length === 0) {
        alert("Please add at least one image.");
        return;
    }

    const downloadButton = document.getElementById("downloadPdfBtn");

    downloadButton.disabled = true;
    downloadButton.textContent = "Compressing images...";

    try {
        const jsPDF = await loadJsPDF();

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4",
            compress: true
        });

        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 10;

        for (let index = 0; index < pastedImages.length; index++) {
            downloadButton.textContent =
                `Processing ${index + 1} of ${pastedImages.length}...`;

            const compressed = await compressImageForPDF(
                pastedImages[index],
                1800,
                0.68
            );

            if (index > 0) {
                pdf.addPage();
            }

            const maxWidth = pageWidth - margin * 2;
            const maxHeight = pageHeight - margin * 2;

            const ratio = Math.min(
                maxWidth / compressed.width,
                maxHeight / compressed.height
            );

            const finalWidth = compressed.width * ratio;
            const finalHeight = compressed.height * ratio;

            const x = (pageWidth - finalWidth) / 2;
            const y = (pageHeight - finalHeight) / 2;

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

        pdf.save("Agreement.pdf");

    } catch (error) {
        console.error("PDF Error:", error);

        alert(
            "Unable to create PDF. Please try again and check your internet connection."
        );

    } finally {
        downloadButton.disabled = pastedImages.length === 0;
        downloadButton.textContent = "Download PDF";
    }
}


// Start with one empty image slot
renderImageSlots();

/* =================================
   COPYPASTE INITIALIZATION
================================= */

const agentNameInput = document.getElementById("agentName");

if (agentNameInput) {
    agentNameInput.addEventListener("input", updateTemplates);
    updateTemplates();
}

