
function changeMessage() {
    document.getElementById("message").innerHTML =
        "Your message has been successfully updated!";
}

// Get today's date
const today = new Date();

// Format as MM/DD/YYYY
const currentDate = 
    `${String(today.getMonth() + 1).padStart(2, '0')}/` +
    `${String(today.getDate()).padStart(2, '0')}/` +
    today.getFullYear();

// Generate scheduled text
document.getElementById("scheduled").textContent =
    `Scheduled for SCHEDULEDATE -- INTJMUNAR -- ${currentDate} -- CASE#`;

document.getElementById("scheduled prior").textContent =
    `Scheduled for SCHEDULEDATE prior to sales entry audit-- INTJMUNAR -- ${currentDate} -- CASE#`;

document.getElementById("Unable1").textContent =
    `Unable to best fit sent to planners/branch for scheduling assistance -- INTJMUNAR -- ${currentDate} -- CASE#`;

document.getElementById("Unable2").textContent =
    `Unable to schedule sent to planners/branch for scheduling assistance INTJMUNAR -- ${currentDate} -- CASE#`;


function copyText(elementId) {
    const text = document.getElementById(elementId).innerText;

    navigator.clipboard.writeText(text)
       
}
