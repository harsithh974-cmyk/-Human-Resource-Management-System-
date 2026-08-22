const dateElement = document.getElementById("date");
const timeElement = document.getElementById("time");
const statusElement = document.getElementById("status");

const checkInBtn = document.getElementById("checkInBtn");
const checkOutBtn = document.getElementById("checkOutBtn");
const attendanceTable = document.getElementById("attendanceTable");

const presentDaysElement = document.getElementById("presentDays");
const absentDaysElement = document.getElementById("absentDays");
const workingHoursElement = document.getElementById("workingHours");

let checkInTime = null;
let presentDays = 0;
let totalWorkingMinutes = 0;

function updateDateTime() {
    const now = new Date();

    dateElement.textContent = now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    });

    timeElement.textContent = now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

updateDateTime();
setInterval(updateDateTime, 1000);

checkInBtn.addEventListener("click", function () {

    if (checkInTime !== null) {
        alert("You have already checked in.");
        return;
    }

    checkInTime = new Date();

    statusElement.textContent = "Present";
    statusElement.style.color = "#15803d";

    checkInBtn.disabled = true;
    checkInBtn.style.opacity = "0.6";

    alert("Check-in successful!");
});

checkOutBtn.addEventListener("click", function () {

    if (checkInTime === null) {
        alert("Please check in first.");
        return;
    }

    const checkOutTime = new Date();

    const difference = checkOutTime - checkInTime;

    const hours = Math.floor(
        difference / (1000 * 60 * 60)
    );

    const minutes = Math.floor(
        (difference % (1000 * 60 * 60)) /
        (1000 * 60)
    );

    const date = checkInTime.toLocaleDateString("en-IN");

    const checkIn = checkInTime.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
    });

    const checkOut = checkOutTime.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
    });

    const workingHours = `${hours}h ${minutes}m`;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${date}</td>
        <td>${checkIn}</td>
        <td>${checkOut}</td>
        <td>${workingHours}</td>
        <td>
            <span class="status-present">Present</span>
        </td>
    `;

    attendanceTable.prepend(row);

    presentDays++;

    totalWorkingMinutes += Math.floor(
        difference / (1000 * 60)
    );

    const totalHours = Math.floor(
        totalWorkingMinutes / 60
    );

    const totalMinutes = totalWorkingMinutes % 60;

    presentDaysElement.textContent = presentDays;

    workingHoursElement.textContent =
        `${totalHours}h ${totalMinutes}m`;

    alert(
        "Check-out successful!\n\n" +
        "Working Hours: " +
        workingHours
    );

    checkOutBtn.disabled = true;
    checkOutBtn.style.opacity = "0.6";
});