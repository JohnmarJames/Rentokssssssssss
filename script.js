const today = new Date();

const currentDate =
    `${String(today.getMonth() + 1).padStart(2, '0')}/` +
    `${String(today.getDate()).padStart(2, '0')}/` +
    today.getFullYear();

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

    document.getElementById("Unable1").textContent =
        `Unable to best fit sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;

    document.getElementById("Unable2").textContent =
        `Unable to best fit sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;

    document.getElementById("Unable2").textContent =
        `Unable to schedule sent to planners/branch for scheduling assistance -- ${agent} -- ${currentDate} -- CASE#`;
}

// Copy function
function copyText(elementId) {
    const text = document.getElementById(elementId).textContent;

    navigator.clipboard.writeText(text)
        .then(() => alert("Copied successfully!"))
        .catch(() => alert("Unable to copy."));
}

// Update automatically when typing
document.getElementById("agentName").addEventListener("input", updateTemplates);

// Initial generation
updateTemplates();
