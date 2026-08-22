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

let attendanceRecords =
    JSON.parse(localStorage.getItem("attendanceRecords")) || [];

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

function displayAttendance() {

    attendanceTable.innerHTML = "";

    let totalMinutes = 0;

    attendanceRecords.forEach(record => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${record.date}</td>
            <td>${record.checkIn}</td>
            <td>${record.checkOut}</td>
            <td>${record.workingHours}</td>
            <td>
                <span class="status-present">
                    ${record.status}
                </span>
            </td>
        `;

        attendanceTable.appendChild(row);

        totalMinutes += record.totalMinutes;
    });

    presentDaysElement.textContent = attendanceRecords.length;

    const totalHours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;

    workingHoursElement.textContent =
        `${totalHours}h ${remainingMinutes}m`;
}

updateDateTime();
setInterval(updateDateTime, 1000);

displayAttendance();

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

    const totalMinutes = Math.floor(
        difference / (1000 * 60)
    );

    const hours = Math.floor(totalMinutes / 60);

    const minutes = totalMinutes % 60;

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

    const record = {
        date: date,
        checkIn: checkIn,
        checkOut: checkOut,
        workingHours: workingHours,
        totalMinutes: totalMinutes,
        status: "Present"
    };

    attendanceRecords.unshift(record);

    localStorage.setItem(
        "attendanceRecords",
        JSON.stringify(attendanceRecords)
    );

    displayAttendance();

    alert(
        "Check-out successful!\n\n" +
        "Working Hours: " +
        workingHours
    );

    checkOutBtn.disabled = true;
    checkOutBtn.style.opacity = "0.6";
});