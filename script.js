const $ = id => document.getElementById(id);
function easternToday() { return new Intl.DateTimeFormat("en-US", {timeZone:"America/New_York", month:"2-digit",day:"2-digit",year:"numeric"}).format(new Date()); }
function readLocal(key, fallback) { try { const value=localStorage.getItem(key); return value===null?fallback:JSON.parse(value); } catch { return fallback; } }
function saveLocal(key,value) { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; } }
let toastTimer;
function toast(message) { const el=$("toast"); el.textContent=message; el.classList.add("visible"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("visible"),2500); }
async function copyValue(value) { if (!value) return toast("Nothing to copy."); try { if(navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(value); else { const input=document.createElement("textarea"); input.value=value; input.style.position="fixed"; input.style.opacity="0"; document.body.append(input); input.select(); const ok=document.execCommand("copy"); input.remove(); if(!ok) throw Error("Copy failed"); } toast("Copied to clipboard"); } catch { toast("Copy failed. Check clipboard permissions."); } }
function downloadBlob(blob,name) { const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500); }
function makeButton(label, handler, className="") {const el=document.createElement("button");el.type="button";el.textContent=label;el.className=className;el.addEventListener("click",handler);return el;}
function element(tag, text, cls=""){ const el=document.createElement(tag);el.textContent=text;el.className=cls;return el; }
// Get agent name
function getAgentName() {
    return document.getElementById("agentName").value.trim();
}

// Generate templates
function updateTemplates() {
    const agent = getAgentName() || "";
    const currentDate = easternToday();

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
    const target=$(sectionId);
    if (!target) return;
    document.querySelectorAll(".page-section").forEach(section=>section.classList.toggle("active",section===target));
    document.querySelectorAll(".nav-btn").forEach(btn=>{const active=btn.dataset.section===sectionId;btn.classList.toggle("active",active);if(active)btn.setAttribute("aria-current","page");else btn.removeAttribute("aria-current");});
    $("workspaceContent").scrollTop=0;
    document.body.classList.remove("mobile-menu-open");
    if(window.innerWidth<=650)$("menuToggle").setAttribute("aria-expanded","false");
}
function copyText(elementId) { copyValue($(elementId).textContent); }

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
heicUploadArea.addEventListener("click", event => {
    if (event.target !== heicInput) heicInput.click();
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

            id: globalThis.crypto?.randomUUID?.() || String(Date.now()+Math.random()),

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

    // Persistent drop region, even after rendering new slots.
    const zone=document.createElement("div");
    zone.className="image-slot";
    const drop=document.createElement("div");
    drop.className="paste-area placeholder";
    drop.tabIndex=0;
    drop.textContent="Drop or paste images here";
    zone.append(drop, makeButton("Choose images",()=>compilerImageInput.click()));
    imageSlots.append(zone);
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

        const tools=document.createElement("div");
        tools.className="image-slot-actions";
        const up=makeButton("↑ Earlier",()=>moveImage(index,-1));up.disabled=index===0;
        const down=makeButton("↓ Later",()=>moveImage(index,1));down.disabled=index===pastedImages.length-1;
        tools.append(up,down,makeButton("Rotate",()=>rotateImage(index)),makeButton("Crop",()=>openCrop(index)),makeButton("Save JPG",()=>saveImage(index)),removeButton);
        slot.append(heading, pasteArea, tools);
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
    const snapshot = pastedImages.slice();
    const [dimension,quality] = imageQuality();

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

        for (let index = 0; index < snapshot.length; index++) {
            downloadButton.textContent =
                `Processing ${index + 1} of ${snapshot.length}...`;

            const compressed = await compressImageForPDF(
                snapshot[index],
                dimension,
                quality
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
            "Unable to create PDF. Please check the selected images and local jsPDF file."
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


/* Workspace preferences and navigation */
const KEYS={prefs:"nboWorkspacePrefsV1",count:"nboDailyCaseCount",shift:"nboShiftV1",history:"nboHistoryV1",notes:"nboNotesV1",templates:"nboTemplatesV1",presets:"nboPresetsV1",sidebar:"nboSidebarV1"};
const ZONES=[["Eastern • New York","America/New_York"],["Central • Chicago","America/Chicago"],["Mountain • Denver","America/Denver"],["Pacific • Los Angeles","America/Los_Angeles"],["Arizona • Phoenix","America/Phoenix"],["Alaska • Anchorage","America/Anchorage"],["Hawaii • Honolulu","Pacific/Honolulu"],["Philippines • Manila","Asia/Manila"]];
const defaults={agent:"INTJMUNAR",target:20,zone:"America/New_York",theme:"dark",density:"comfortable"};
function validatePrefs(v){v=v&&typeof v==="object"?v:{};return {agent:typeof v.agent==="string"?v.agent.slice(0,80):defaults.agent,target:Number.isInteger(Number(v.target))&&Number(v.target)>=1&&Number(v.target)<=9999?Number(v.target):20,zone:ZONES.some(z=>z[1]===v.zone)?v.zone:defaults.zone,theme:v.theme==="light"?"light":"dark",density:v.density==="compact"?"compact":"comfortable"};}
let prefs=validatePrefs(readLocal(KEYS.prefs,defaults));
function fillZones(){for(const id of ["zoneFrom","zoneTo","settingZone"]){const sel=$(id);ZONES.forEach(([label,value])=>{const opt=element("option",label);opt.value=value;sel.append(opt);});}$("zoneFrom").value="America/New_York";$("zoneTo").value="Asia/Manila";}
fillZones();
function applyPrefs(){
 document.documentElement.dataset.theme=prefs.theme;document.documentElement.dataset.density=prefs.density;
 $("themeToggle").textContent=prefs.theme==="dark"?"☀":"☾";
 $("agentName").value=prefs.agent;$("settingAgent").value=prefs.agent;$("settingTarget").value=prefs.target;$("settingZone").value=prefs.zone;$("settingTheme").value=prefs.theme;$("settingDensity").value=prefs.density;
 updateTemplates();saveLocal(KEYS.prefs,prefs);
}
applyPrefs();
$("themeToggle").onclick=()=>{prefs.theme=prefs.theme==="dark"?"light":"dark";applyPrefs();};
$("agentName").addEventListener("input",()=>{prefs.agent=$("agentName").value.slice(0,80);$("settingAgent").value=prefs.agent;saveLocal(KEYS.prefs,prefs);renderTemplates();});
$("saveSettings").onclick=()=>{const t=Number($("settingTarget").value);if(!Number.isInteger(t)||t<1||t>9999)return toast("Enter a target from 1 to 9999.");prefs=validatePrefs({agent:$("settingAgent").value,target:t,zone:$("settingZone").value,theme:$("settingTheme").value,density:$("settingDensity").value});applyPrefs();updateDailyTracker();renderTemplates();tick();toast("Preferences saved.");};
$("exportPrefs").onclick=()=>downloadBlob(new Blob([JSON.stringify(prefs,null,2)],{type:"application/json"}),"nbo-preferences.json");
$("importPrefs").onclick=()=>$("prefsFile").click();
$("prefsFile").onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(!data||typeof data!=="object"||!Object.hasOwn(data,"target"))throw Error();prefs=validatePrefs(data);applyPrefs();updateDailyTracker();renderTemplates();tick();toast("Preferences imported.");}catch{toast("Invalid preferences file.");}finally{e.target.value="";}};
document.body.classList.toggle("sidebar-collapsed",readLocal(KEYS.sidebar,false)===true);
function syncMenu(){ $("menuToggle").setAttribute("aria-expanded",String(window.innerWidth<=650?document.body.classList.contains("mobile-menu-open"):!document.body.classList.contains("sidebar-collapsed"))); }
$("menuToggle").onclick=()=>{if(window.innerWidth<=650)document.body.classList.toggle("mobile-menu-open");else {document.body.classList.toggle("sidebar-collapsed");saveLocal(KEYS.sidebar,document.body.classList.contains("sidebar-collapsed"));}syncMenu();};
window.addEventListener("resize",()=>{if(innerWidth>650)document.body.classList.remove("mobile-menu-open");syncMenu();});
syncMenu();$("workspaceContent").addEventListener("pointerdown",()=>{if(document.body.classList.contains("mobile-menu-open")){document.body.classList.remove("mobile-menu-open");syncMenu();}});document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>showSection(b.dataset.go));showSection("copypaste");

/* Tracker: aggregate count survives refresh. Case identifiers never enter storage. */
let dailyCaseCount=Math.max(0,Math.trunc(Number(readLocal(KEYS.count,0))||0));
let shift=readLocal(KEYS.shift,null);
if(!shift||!Number.isFinite(shift.start)||!Number.isFinite(shift.hours)||shift.hours<=0||shift.hours>24||!Array.isArray(shift.buckets))shift={start:Date.now(),hours:9,buckets:[]};
shift.buckets=shift.buckets.map(n=>Number.isFinite(n)?n:0).slice(0,24);
let history=readLocal(KEYS.history,[]);if(!Array.isArray(history))history=[];
let breakEnd=0;
function recordDelta(delta){if(!delta)return;const hour=Math.max(0,Math.floor((Date.now()-shift.start)/3600000));if(hour<24){shift.buckets[hour]=(shift.buckets[hour]||0)+delta;}saveLocal(KEYS.shift,shift);}
function updateDailyTracker(){
 const percent=Math.round(dailyCaseCount/prefs.target*100);
 $("dailyCaseCount").textContent=dailyCaseCount;$("dailyCaseTarget").textContent=prefs.target;$("dailyProgressPercent").textContent=percent+"%";$("dailyProgressFill").style.width=Math.min(100,percent)+"%";$("progressBar").setAttribute("aria-valuenow",Math.min(100,percent));
 $("dailyTracker").classList.toggle("target-completed",dailyCaseCount>=prefs.target);
 $("remainingLabel").textContent=dailyCaseCount>=prefs.target?(dailyCaseCount===prefs.target?"Target reached!":(dailyCaseCount-prefs.target)+" cases above target"):(prefs.target-dailyCaseCount)+" cases remaining";
 saveLocal(KEYS.count,dailyCaseCount);renderOverview();
}
function changeDailyCount(amount){const before=dailyCaseCount;dailyCaseCount=Math.max(0,dailyCaseCount+amount);recordDelta(dailyCaseCount-before);updateDailyTracker();}
function localDateInput(d){const pad=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+"T"+pad(d.getHours())+":"+pad(d.getMinutes());}
function syncShiftInputs(){ $("shiftStart").value=localDateInput(new Date(shift.start));$("shiftHours").value=shift.hours;}
function resetDailyCount(){if(!dailyCaseCount&&!caseRows.some(r=>r.number.trim()||r.description.trim()))return;if(confirm("Reset count and clear the current case log? Copy any needed case entries first."))resetShift(false);}
function resetShift(archive){
 if(archive&&dailyCaseCount>0){history.unshift({date:new Date(shift.start).toISOString(),count:dailyCaseCount,target:prefs.target,minutes:Math.round(Math.max(0,Date.now()-shift.start)/60000)});history=history.slice(0,90);saveLocal(KEYS.history,history);}
 dailyCaseCount=0;shift={start:Date.now(),hours:shift.hours,buckets:[]};saveLocal(KEYS.shift,shift);caseRows=blankRows(25);caseUndo=[];caseUnique=0;renderCases();renderPresets();syncShiftInputs();updateDailyTracker();tick();
}
let lastChartSignature="";
function renderOverview(){
 $("metricCount").textContent=dailyCaseCount;$("metricRemaining").textContent=Math.max(0,prefs.target-dailyCaseCount);const elapsed=Math.max(0,(Date.now()-shift.start)/3600000);$("metricRate").textContent=elapsed>=1/60?(dailyCaseCount/elapsed).toFixed(1):"—";$("metricAverage").textContent=dailyCaseCount&&elapsed>0?(elapsed*60/dailyCaseCount).toFixed(1)+" min":"—";
 const signature=JSON.stringify([shift.hours,shift.buckets,history]);if(signature===lastChartSignature)return;lastChartSignature=signature;
 const chart=$("hourlyChart");chart.replaceChildren();const hours=Math.max(Math.ceil(shift.hours),Math.min(24,shift.buckets.length));const max=Math.max(1,...shift.buckets.filter(Number.isFinite));for(let i=0;i<hours;i++){const n=shift.buckets[i]||0;const col=element("div","","hour-col");const bar=element("div","","hour-bar");bar.style.height=Math.max(2,Math.max(0,n)/max*105)+"px";col.append(element("span",String(n)),bar,element("span","H"+(i+1)));chart.append(col);}
 const list=$("historyList");list.replaceChildren();if(!history.length)list.append(element("p","No completed shifts yet.","muted"));for(const h of history){if(!h||!Number.isFinite(h.count))continue;const row=element("div","","history-row");row.append(element("strong",new Date(h.date).toLocaleDateString()),element("span",h.count+" / "+h.target+" cases"),element("span",(h.minutes/60).toFixed(1)+" h","muted"));list.append(row);}
}
$("clearHistory").onclick=()=>{if(confirm("Delete all saved shift history?")){history=[];saveLocal(KEYS.history,history);renderOverview();toast("History cleared.");}};

/* Case log: in-memory only. */
function blankRows(n){return Array.from({length:n},()=>({number:"",description:""}));}
let caseRows=blankRows(25), caseUndo=[], caseUnique=0;
let presets=readLocal(KEYS.presets,["Confirmation of entry","Scheduling assistance","WDO posted"]);if(!Array.isArray(presets))presets=[];
function snapshotRows(){return caseRows.map(r=>({...r}));}
function rememberCases(){caseUndo.push(snapshotRows());if(caseUndo.length>40)caseUndo.shift();}
function caseKey(s){return s.trim().toLowerCase();}
function updateCaseCount(){
 const counts=new Map();caseRows.forEach(r=>{const key=caseKey(r.number);if(key)counts.set(key,(counts.get(key)||0)+1);});
 const diff=counts.size-caseUnique;caseUnique=counts.size;
 if(diff)changeDailyCount(diff);
 const repeated=caseRows.filter(r=>counts.get(caseKey(r.number))>1).length;
 $("caseSummary").textContent=caseUnique+" unique · "+caseRows.filter(r=>r.number.trim()).length+" entries"+(repeated?" · "+repeated+" repeated rows":"");
 $("caseRows").querySelectorAll(".case-row").forEach((el,i)=>{const dupe=counts.get(caseKey(caseRows[i].number))>1;el.classList.toggle("duplicate",dupe);el.title=dupe?"Repeated case number; only counted once":"";});
 $("undoCase").disabled=!caseUndo.length;
}
function renderCases(){
 const list=$("caseRows");list.replaceChildren();
 caseRows.forEach((row,i)=>{
  const line=element("div","","case-row");line.setAttribute("role","row");
  const num=document.createElement("input");num.value=row.number;num.placeholder="Case number";num.autocomplete="off";num.spellcheck=false;num.setAttribute("aria-label","Case number "+(i+1));num.className="case-number";
  const desc=document.createElement("input");desc.value=row.description;desc.className="case-description";desc.placeholder="Optional description";desc.autocomplete="off";desc.setAttribute("list","descriptionOptions");desc.setAttribute("aria-label","Description "+(i+1));
  for(const [field,key] of [[num,"number"],[desc,"description"]]){let remembered=false;field.addEventListener("focus",()=>{remembered=false;});field.addEventListener("input",()=>{if(!remembered){rememberCases();remembered=true;}row[key]=field.value;updateCaseCount();});field.addEventListener("change",()=>{remembered=false;});}
  const actions=element("div","","row-actions");const copy=makeButton("Copy",()=>copyValue(formatCase(row)));const clear=makeButton("×",()=>{rememberCases();row.number="";row.description="";renderCases();});clear.setAttribute("aria-label","Clear row "+(i+1));actions.append(copy,clear);line.append(element("span",String(i+1),"muted"),num,desc,actions);list.append(line);
 });updateCaseCount();
}
function formatCase(row){if(!row.number.trim())return "";return row.number.trim()+(row.description.trim()?" — "+row.description.trim():"");}
$("addRows").onclick=()=>{if(caseRows.length>=500)return toast("Maximum 500 rows per session.");rememberCases();caseRows.push(...blankRows(Math.min(10,500-caseRows.length)));renderCases();};
$("undoCase").onclick=()=>{if(caseUndo.length){caseRows=caseUndo.pop();renderCases();toast("Last case edit undone.");}};
$("newShift").onclick=()=>{if(confirm("Start a new shift? Current aggregate count is archived and case entries are erased. Copy your case log first.")){resetShift(true);toast("New shift started.");}};
$("importCases").onclick=()=>{const rows=$("bulkCases").value.split(/\r?\n/).filter(s=>s.trim()).map(s=>{const [number,...description]=s.split("\t");return {number:number.trim(),description:description.join(" ").trim()};}).filter(r=>r.number);if(!rows.length)return toast("Paste at least one case number.");const free=caseRows.filter(r=>!r.number.trim()&&!r.description.trim()).length;if(rows.length>500-caseRows.length+free)return toast("This paste exceeds the 500-row limit.");rememberCases();for(const row of rows){const empty=caseRows.findIndex(r=>!r.number.trim()&&!r.description.trim());if(empty>=0)caseRows[empty]=row;else caseRows.push(row);}$("bulkCases").value="";renderCases();toast(rows.length+" rows added.");};
$("copyAllCases").onclick=()=>{const rows=caseRows.filter(r=>r.number.trim());if(!rows.length)return toast("Add a case first.");const mode=$("copyFormat").value;const lines=rows.map((r,i)=>(mode==="plain"?"":(i+1)+". ")+formatCase(r));if(mode==="report")lines.unshift("NBO Daily Case Report",easternToday()+" — "+prefs.agent,"Cases logged: "+caseUnique+" unique / Daily count: "+dailyCaseCount,"");copyValue(lines.join("\n"));};
function renderPresets(){const list=$("presetList"),dl=$("descriptionOptions");list.replaceChildren();dl.replaceChildren();presets.forEach((p,i)=>{if(typeof p!=="string")return;const opt=document.createElement("option");opt.value=p;dl.append(opt);const chip=makeButton(p+" ×",()=>{if(confirm("Remove this preset?")){presets.splice(i,1);saveLocal(KEYS.presets,presets);renderPresets();}});list.append(chip);});const seen=new Set(presets);caseRows.forEach(r=>{const v=r.description.trim();if(v&&!seen.has(v)){seen.add(v);const opt=document.createElement("option");opt.value=v;dl.append(opt);}});}
$("addPreset").onclick=()=>{const val=$("presetInput").value.trim();if(!val||presets.includes(val))return;presets.push(val.slice(0,150));saveLocal(KEYS.presets,presets);$("presetInput").value="";renderPresets();};
$("caseRows").addEventListener("change",renderPresets);
renderCases();renderPresets();
window.addEventListener("beforeunload",event=>{if(caseRows.some(r=>r.number.trim()||r.description.trim())){event.preventDefault();event.returnValue="";}});

/* Persistent notes and user-owned generic templates */
const storedNotes=readLocal(KEYS.notes,"");$("notesInput").value=typeof storedNotes==="string"?storedNotes:"";
$("notesStatus").textContent="Saved on this browser";
$("notesInput").oninput=()=>{$("notesStatus").textContent=saveLocal(KEYS.notes,$("notesInput").value)?"Saved locally":"Storage unavailable — not saved";};
$("copyNotes").onclick=()=>copyValue($("notesInput").value);
let customTemplates=readLocal(KEYS.templates,[]),editingTemplate=-1;if(!Array.isArray(customTemplates))customTemplates=[];
function expandTemplate(s){return s.replaceAll("{agent}",getAgentName()).replaceAll("{date}",easternToday());}
function renderTemplates(){
 const root=$("customTemplates");root.replaceChildren();
 if(!customTemplates.length)root.append(element("p","No custom templates yet.","muted"));
 const order=customTemplates.map((t,i)=>({t,i})).sort((a,b)=>Number(!!b.t.favorite)-Number(!!a.t.favorite));
 for(const {t,i} of order){if(!t||typeof t.body!=="string")continue;const item=element("div","","copy-item");const text=element("div","","");text.style.flex="1";text.append(element("strong",t.title),element("p",expandTemplate(t.body),"muted"));const actions=element("div","","actions");actions.append(makeButton(t.favorite?"★":"☆",()=>{t.favorite=!t.favorite;saveLocal(KEYS.templates,customTemplates);renderTemplates();}),makeButton("Copy",()=>copyValue(expandTemplate(t.body))),makeButton("Edit",()=>openTemplate(i)),makeButton("Delete",()=>{if(confirm("Delete this template?")){customTemplates.splice(i,1);saveLocal(KEYS.templates,customTemplates);renderTemplates();}},"danger"));item.append(text,actions);root.append(item);}
}
function openTemplate(i){editingTemplate=i;const t=customTemplates[i];$("templateTitle").value=t?.title||"";$("templateBody").value=t?.body||"";$("templateForm").hidden=false;$("templateTitle").focus();}
$("newTemplate").onclick=()=>openTemplate(-1);$("cancelTemplate").onclick=()=>$("templateForm").hidden=true;
$("templateForm").onsubmit=e=>{e.preventDefault();const title=$("templateTitle").value.trim(),body=$("templateBody").value.trim();if(!title||!body)return;const t={title,body,favorite:!!customTemplates[editingTemplate]?.favorite};if(editingTemplate<0)customTemplates.push(t);else customTemplates[editingTemplate]=t;saveLocal(KEYS.templates,customTemplates);$("templateForm").hidden=true;renderTemplates();toast("Template saved.");};
renderTemplates();

/* Live time zones & DST-aware conversion */
function zonedParts(date,zone){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date);return Object.fromEntries(parts.map(p=>[p.type,p.value]));}
function dateForZone(date,zone){return new Intl.DateTimeFormat("en-US",{timeZone:zone,weekday:"short",month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit",timeZoneName:"short"}).format(date);}
function clockText(date,zone){return new Intl.DateTimeFormat("en-US",{timeZone:zone,hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true}).format(date);}
let clockNodes=[];
ZONES.forEach(([label,zone])=>{const card=element("div","","clock-card");const time=element("strong","—");const day=element("small","");card.append(element("span",label),time,day);$("clockGrid").append(card);clockNodes.push({zone,card,time,day});});
function updateClocks(now){clockNodes.forEach(({zone,card,time,day})=>{time.textContent=clockText(now,zone);day.textContent=new Intl.DateTimeFormat("en-US",{timeZone:zone,weekday:"short",month:"short",day:"numeric",timeZoneName:"short"}).format(now);card.classList.toggle("preferred",zone===prefs.zone);});$("topClock").textContent=clockText(now,prefs.zone)+" · "+ZONES.find(z=>z[1]===prefs.zone)[0].split(" • ")[0];}
function useZoneNow(){const p=zonedParts(new Date(),$("zoneFrom").value);$("zoneDateTime").value=p.year+"-"+p.month+"-"+p.day+"T"+p.hour+":"+p.minute;}
$("zoneNow").onclick=useZoneNow;useZoneNow();
$("convertZone").onclick=()=>{
 const value=$("zoneDateTime").value,from=$("zoneFrom").value,to=$("zoneTo").value;if(!value)return toast("Choose a date and time.");
 const utc=Date.parse(value+"Z");if(!Number.isFinite(utc))return toast("Invalid date and time.");
 // Enumerate plausible offsets to detect nonexistent and repeated DST wall times.
 const matches=[];for(let offset=-14*60;offset<=14*60;offset+=15){const date=new Date(utc-offset*60000);const p=zonedParts(date,from);const wall=p.year+"-"+p.month+"-"+p.day+"T"+p.hour+":"+p.minute;if(wall===value)matches.push(date);}
 $("zoneResult").textContent=matches.length===0?"That local time does not exist (possible DST transition). Choose another time.":matches.map((d,i)=>(matches.length>1?"Possible time "+(i+1)+": ":"")+dateForZone(d,to)).join("\n");
};

/* Shift schedule and visible-page reminders */
function durationText(ms){const s=Math.max(0,Math.ceil(ms/1000));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,"0")).join(":");}
function saveSchedule(start,hours){if(!Number.isFinite(start)||!Number.isFinite(hours)||hours<.5||hours>24)return toast("Choose a valid start and duration (0.5–24h).");if(dailyCaseCount&&start!==shift.start&&!confirm("Changing shift start will reset the hourly chart, not your case count. Continue?"))return;if(start!==shift.start)shift.buckets=[];shift.start=start;shift.hours=hours;saveLocal(KEYS.shift,shift);syncShiftInputs();tick();toast("Shift schedule saved.");}
$("startShift").onclick=()=>saveSchedule(new Date($("shiftStart").value).getTime(),Number($("shiftHours").value));
$("startNow").onclick=()=>saveSchedule(Date.now(),Number($("shiftHours").value));
syncShiftInputs();
function beginBreak(minutes){if(!Number.isFinite(minutes)||minutes<1||minutes>180)return toast("Choose 1–180 minutes.");breakEnd=Date.now()+minutes*60000;$("breakStatus").textContent="Timer running";tick();}
document.querySelectorAll("[data-break]").forEach(b=>b.onclick=()=>beginBreak(Number(b.dataset.break)));
$("startBreak").onclick=()=>beginBreak(Number($("customBreak").value));$("stopBreak").onclick=()=>{breakEnd=0;$("breakStatus").textContent="Timer stopped";tick();};
$("breakReminder").onchange=async()=>{if($("breakReminder").checked){if(!("Notification" in window)){$("breakReminder").checked=false;return toast("Notifications are unavailable.");}try{const permission=await Notification.requestPermission();if(permission!=="granted"){$("breakReminder").checked=false;toast("Notification permission not granted.");}}catch{$("breakReminder").checked=false;toast("Notifications are unavailable.");}}};
let lastEastern="";
function tick(){const now=new Date();const end=shift.start+shift.hours*3600000;const remain=end-now;const notStarted=now<shift.start;const text=notStarted?"Starts in "+durationText(shift.start-now):durationText(remain);$("shiftCountdown").textContent=text;$("metricShift").textContent=notStarted?"Not started":remain>0?durationText(remain).slice(0,5):"Finished";$("shiftStatus").textContent=notStarted?"Scheduled":remain>0?"Shift in progress":"Shift ended";$("shiftProgress").style.width=Math.max(0,Math.min(100,(now-shift.start)/(shift.hours*3600000)*100))+"%";$("greeting").textContent="Hello, "+(prefs.agent||"agent");$("overviewDate").textContent=dateForZone(now,prefs.zone);updateClocks(now);
 if(breakEnd){if(now>=breakEnd){breakEnd=0;$("breakStatus").textContent="Break timer finished";toast("Break timer finished.");if($("breakReminder").checked&&window.Notification?.permission==="granted"){try{new Notification("NBO Workspace",{body:"Your break timer has finished."});}catch{}}}else $("breakCountdown").textContent=durationText(breakEnd-now);}
 if(!breakEnd)$("breakCountdown").textContent="00:00";
 const east=easternToday();if(lastEastern!==east){lastEastern=east;updateTemplates();renderTemplates();}renderOverview();
}
let wakeRequested=false,wakeLock=null,wakeBusy=false;
function awakeUI(message){$("awakeToggle").setAttribute("aria-pressed",String(!!wakeLock&&!wakeLock.released));$("awakePage").setAttribute("aria-pressed",String(!!wakeLock&&!wakeLock.released));$("awakeToggle").textContent=wakeRequested?"Awake · "+(wakeLock&&!wakeLock.released?"On":"Paused"):"Stay Awake";$("awakePage").textContent=wakeRequested?"Disable Stay Awake":"Enable Stay Awake";$("awakeStatus").textContent=message;}
async function acquireWake(){if(wakeBusy||!wakeRequested||document.visibilityState!=="visible"||wakeLock&&!wakeLock.released)return;wakeBusy=true;try{if(!navigator.wakeLock)throw Error("Screen Wake Lock is unavailable in this browser.");const lock=await navigator.wakeLock.request("screen");if(!wakeRequested){await lock.release();return;}wakeLock=lock;awakeUI("Screen wake lock active while this page is visible.");lock.addEventListener("release",()=>{if(wakeLock===lock)wakeLock=null;awakeUI(wakeRequested?"Paused; will retry when you return to the page.":"Stay Awake disabled.");});}catch(e){wakeRequested=false;awakeUI(e.message||"Wake lock not permitted.");toast("Screen wake lock unavailable.");}finally{wakeBusy=false;}}
async function toggleWake(){wakeRequested=!wakeRequested;if(wakeRequested){awakeUI("Requesting wake lock…");await acquireWake();}else{if(wakeLock)await wakeLock.release();wakeLock=null;awakeUI("Stay Awake disabled.");}}
$("awakeToggle").onclick=toggleWake;$("awakePage").onclick=toggleWake;document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&wakeRequested)acquireWake();});awakeUI("Stay Awake disabled.");

/* Image editing and compression */
const imageQuality=()=>({small:[1200,.55],balanced:[1800,.68],high:[2500,.88]}[$("pdfQuality").value]||[1800,.68]);
function moveImage(index,delta){const to=index+delta;if(to<0||to>=pastedImages.length)return;[pastedImages[index],pastedImages[to]]=[pastedImages[to],pastedImages[index]];renderImageSlots();}
function loadImage(data){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error("Unsupported image"));img.src=data;});}
async function rotateImage(index){const original=pastedImages[index];try{const img=await loadImage(original);const canvas=document.createElement("canvas");canvas.width=img.naturalHeight;canvas.height=img.naturalWidth;const ctx=canvas.getContext("2d");ctx.translate(canvas.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(img,0,0);if(pastedImages[index]===original){pastedImages[index]=canvas.toDataURL("image/png");renderImageSlots();}}catch{toast("Unable to rotate image.");}}
let cropIndex=-1,cropOriginal="";
const cropFields=["cropLeft","cropTop","cropRight","cropBottom"];
function cropValues(){return cropFields.map(id=>Math.max(0,Math.min(90,Number($(id).value)||0)));}
function openCrop(index){cropIndex=index;cropOriginal=pastedImages[index];$("cropPreview").src=cropOriginal;cropFields.forEach(id=>$(id).value=0);$("cropPreview").style.clipPath="none";$("editImageDialog").showModal();}
cropFields.forEach(id=>$(id).addEventListener("input",()=>{const [l,t,r,b]=cropValues();$("cropPreview").style.clipPath="inset("+t+"% "+r+"% "+b+"% "+l+"%)";}));
$("applyCrop").onclick=async()=>{const [l,t,r,b]=cropValues();if(l+r>=100||t+b>=100)return toast("Crop margins overlap.");try{const img=await loadImage(cropOriginal);const x=Math.round(img.naturalWidth*l/100),y=Math.round(img.naturalHeight*t/100),w=Math.max(1,Math.round(img.naturalWidth*(100-l-r)/100)),h=Math.max(1,Math.round(img.naturalHeight*(100-t-b)/100));const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;canvas.getContext("2d").drawImage(img,x,y,w,h,0,0,w,h);if(pastedImages[cropIndex]!==cropOriginal)return toast("Image changed. Open crop again.");pastedImages[cropIndex]=canvas.toDataURL("image/png");$("editImageDialog").close();renderImageSlots();toast("Image cropped.");}catch{toast("Unable to crop image.");}};
async function saveImage(index){try{const [dimension,quality]=imageQuality();const image=await compressImageForPDF(pastedImages[index],dimension,quality);const a=document.createElement("a");a.href=image.data;a.download="Agreement-image-"+(index+1)+".jpg";a.click();}catch{toast("Unable to compress image.");}}
heicUploadArea.addEventListener("keydown",event=>{if(event.target===heicUploadArea&&(event.key==="Enter"||event.key===" ")){event.preventDefault();heicInput.click();}});

/* PDF merger: local library, in-memory file bytes only */
let pdfDocs=[],pdfPages=[],pdfBusy=false,pdfLibraryPromise=null;
function loadPdfLib(){if(window.PDFLib)return Promise.resolve(window.PDFLib);if(pdfLibraryPromise)return pdfLibraryPromise;pdfLibraryPromise=new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="./pdf-lib.min.js";script.onload=()=>window.PDFLib?resolve(window.PDFLib):reject(Error("PDF library failed to initialize."));script.onerror=()=>reject(Error("Missing pdf-lib.min.js."));document.head.append(script);}).catch(e=>{pdfLibraryPromise=null;throw e;});return pdfLibraryPromise;}
function movePdfPage(i,d){const to=i+d;if(to<0||to>=pdfPages.length||pdfBusy)return;[pdfPages[i],pdfPages[to]]=[pdfPages[to],pdfPages[i]];renderPdfPages();}
function renderPdfPages(){const root=$("pdfPageList");root.replaceChildren();pdfPages.forEach((p,i)=>{const li=document.createElement("li");const up=makeButton("↑",()=>movePdfPage(i,-1));up.disabled=pdfBusy||i===0;up.title="Move earlier";const down=makeButton("↓",()=>movePdfPage(i,1));down.disabled=pdfBusy||i===pdfPages.length-1;down.title="Move later";const remove=makeButton("Remove",()=>{pdfPages.splice(i,1);renderPdfPages();},"danger");remove.disabled=pdfBusy;li.append(element("span",(i+1)+". "+p.name+" — page "+(p.index+1)),up,down,remove);root.append(li);});$("mergePdf").disabled=pdfBusy||!pdfPages.length;$("clearPdf").disabled=pdfBusy;$("pdfInput").disabled=pdfBusy;}
$("pdfInput").onchange=async e=>{const files=Array.from(e.target.files);e.target.value="";if(!files.length)return;pdfBusy=true;renderPdfPages();const failures=[];try{const {PDFDocument}=await loadPdfLib();for(const f of files){try{const doc=await PDFDocument.load(await f.arrayBuffer());const id=pdfDocs.length;pdfDocs.push(doc);for(let i=0;i<doc.getPageCount();i++)pdfPages.push({doc:id,index:i,name:f.name});}catch{failures.push(f.name);}}$("pdfStatus").textContent=pdfPages.length+" pages ready."+ (failures.length?" Could not read: "+failures.join(", "):"");}catch(err){$("pdfStatus").textContent=err.message;}finally{pdfBusy=false;renderPdfPages();}};
$("clearPdf").onclick=()=>{pdfDocs=[];pdfPages=[];$("pdfStatus").textContent="";renderPdfPages();};
$("mergePdf").onclick=async()=>{if(!pdfPages.length||pdfBusy)return;pdfBusy=true;renderPdfPages();$("pdfStatus").textContent="Merging pages…";try{const {PDFDocument}=await loadPdfLib();const output=await PDFDocument.create();for(const page of pdfPages){const [copied]=await output.copyPages(pdfDocs[page.doc],[page.index]);output.addPage(copied);}downloadBlob(new Blob([await output.save()],{type:"application/pdf"}),"Merged.pdf");$("pdfStatus").textContent=pdfPages.length+" pages exported.";}catch(err){$("pdfStatus").textContent="Merge failed: "+err.message;}finally{pdfBusy=false;renderPdfPages();}};
updateDailyTracker();tick();setInterval(tick,1000);

/* =========================================
   COPYPASTE QUICK NAVIGATION

   Features:
   - Instant category navigation
   - Automatic active button highlighting
   - Dynamic sticky navigation offset
   - Responsive navigation support
========================================= */

(() => {

    // Get workspace elements

    const workspace = document.getElementById(
        "workspaceContent"
    );

    const copyPastePage = document.getElementById(
        "copypaste"
    );

    const quickNav = document.getElementById(
        "cpQuickNav"
    );


    // Stop initialization if required HTML is missing

    if (!workspace || !copyPastePage || !quickNav) {
        return;
    }


    const stickyContainer = quickNav.parentElement;

    const quickButtons = Array.from(
        quickNav.querySelectorAll(".cp-quick-btn")
    );


    // Match navigation buttons with their target headings

    const navigationItems = quickButtons
        .map(button => {

            const target = document.getElementById(
                button.dataset.cpTarget
            );

            return {
                button,
                target
            };

        })
        .filter(item => item.target);


    // Sort according to actual page order

    navigationItems.sort((a, b) => {

        if (a.target === b.target) {
            return 0;
        }

        return a.target.compareDocumentPosition(b.target)
            & Node.DOCUMENT_POSITION_FOLLOWING
                ? -1
                : 1;

    });


    /* =====================================
       GET STICKY NAVIGATION HEIGHT
    ====================================== */

    function getNavigationOffset() {

        return stickyContainer.offsetHeight + 12;

    }


    /* =====================================
       UPDATE SCROLL OFFSET
    ====================================== */

    function updateNavigationOffset() {

        if (!copyPastePage.classList.contains("active")) {
            return;
        }

        copyPastePage.style.setProperty(
            "--cp-nav-offset",
            `${getNavigationOffset()}px`
        );

    }


    /* =====================================
       HIGHLIGHT SELECTED BUTTON
    ====================================== */

    function setActiveButton(selectedButton) {

        quickButtons.forEach(button => {

            const isActive = button === selectedButton;

            button.classList.toggle(
                "active",
                isActive
            );

            if (isActive) {

                button.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                button.removeAttribute("aria-current");

            }

        });

    }


    /* =====================================
       INSTANT SCROLL TO SELECTED CATEGORY
    ====================================== */

    function navigateToCategory(item) {

        if (!copyPastePage.classList.contains("active")) {
            return;
        }

        const workspaceRect =
            workspace.getBoundingClientRect();

        const targetRect =
            item.target.getBoundingClientRect();

        const targetPosition =
            workspace.scrollTop +
            targetRect.top -
            workspaceRect.top -
            getNavigationOffset();


        // Immediately jump to the selected category

        workspace.scrollTo({

            top: Math.max(0, targetPosition),

            behavior: "instant"

        });


        // Highlight the clicked button

        setActiveButton(item.button);

    }


    /* =====================================
       BUTTON CLICK EVENTS
    ====================================== */

    navigationItems.forEach(item => {

        item.button.addEventListener("click", () => {

            navigateToCategory(item);

        });

    });


    /* =====================================
       AUTOMATIC ACTIVE CATEGORY DETECTION
    ====================================== */

    function detectCurrentCategory() {

        if (!copyPastePage.classList.contains("active")) {
            return;
        }

        if (navigationItems.length === 0) {
            return;
        }

        const workspaceRect =
            workspace.getBoundingClientRect();

        const detectionPosition =
            workspaceRect.top +
            getNavigationOffset() +
            10;

        let currentItem = navigationItems[0];


        // Check which heading has reached the navigation bar

        navigationItems.forEach(item => {

            const headingPosition =
                item.target.getBoundingClientRect().top;

            if (headingPosition <= detectionPosition) {

                currentItem = item;

            }

        });


        // Detect when the user reaches the bottom

        const reachedBottom =
            workspace.scrollTop +
            workspace.clientHeight >=
            workspace.scrollHeight - 3;

        if (reachedBottom && workspace.scrollTop > 0) {

            currentItem =
                navigationItems[navigationItems.length - 1];

        }

        setActiveButton(currentItem.button);

    }


    /* =====================================
       SCROLL EVENT LISTENER
    ====================================== */

    let scrollPending = false;

    workspace.addEventListener("scroll", () => {

        if (scrollPending) return;

        scrollPending = true;

        requestAnimationFrame(() => {

            detectCurrentCategory();

            scrollPending = false;

        });

    }, { passive: true });


    /* =====================================
       RESPONSIVE NAVIGATION ADJUSTMENTS
    ====================================== */

    window.addEventListener("resize", () => {

        updateNavigationOffset();

        detectCurrentCategory();

    });


    // Recalculate when the sidebar changes width
    // or navigation buttons wrap onto another row

    if ("ResizeObserver" in window) {

        const navigationObserver = new ResizeObserver(() => {

            updateNavigationOffset();

            detectCurrentCategory();

        });

        navigationObserver.observe(stickyContainer);

    }


    /* =====================================
       DETECT RETURN TO COPYPASTE PAGE
    ====================================== */

    const pageObserver = new MutationObserver(() => {

        if (copyPastePage.classList.contains("active")) {

            requestAnimationFrame(() => {

                updateNavigationOffset();

                detectCurrentCategory();

            });

        }

    });

    pageObserver.observe(copyPastePage, {
        attributes: true,
        attributeFilter: ["class"]
    });


    /* =====================================
       INITIALIZE QUICK NAVIGATION
    ====================================== */

    updateNavigationOffset();

    detectCurrentCategory();

})();