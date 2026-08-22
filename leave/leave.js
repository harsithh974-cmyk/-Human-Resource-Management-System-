const approvalTable = document.getElementById("approvalTable");

const leaveForm = document.getElementById("leaveForm");
const leaveTable = document.getElementById("leaveTable");

const availableLeaveElement =
    document.getElementById("availableLeave");

const usedLeaveElement =
    document.getElementById("usedLeave");

const pendingLeaveElement =
    document.getElementById("pendingLeave");

let leaveRequests =
    JSON.parse(localStorage.getItem("leaveRequests")) || [];

const totalLeaveDays = 12;

function calculateDays(fromDate, toDate) {
    const start = new Date(fromDate);
    const end = new Date(toDate);

    const difference = end - start;

    return Math.floor(
        difference / (1000 * 60 * 60 * 24)
    ) + 1;
}

function displayLeaveRequests() {

    leaveTable.innerHTML = "";
    approvalTable.innerHTML = "";

    let usedDays = 0;
    let pendingRequests = 0;

    leaveRequests.forEach((request, index) => {

        if (request.status === "Approved") {
            usedDays += request.days;
        }

        if (request.status === "Pending") {
            pendingRequests++;
        }

        const row = document.createElement("tr");

        let statusClass = "";

        if (request.status === "Pending") {
            statusClass = "status-pending";
        } else if (request.status === "Approved") {
            statusClass = "status-approved";
        } else {
            statusClass = "status-rejected";
        }

        row.innerHTML = `
            <td>${request.type}</td>
            <td>${request.fromDate}</td>
            <td>${request.toDate}</td>
            <td>${request.days}</td>
            <td>${request.reason}</td>
            <td>
                <span class="${statusClass}">
                    ${request.status}
                </span>
            </td>
        `;

        leaveTable.appendChild(row);

        if (request.status === "Pending") {

            const approvalRow = document.createElement("tr");

            approvalRow.innerHTML = `
                <td>Employee</td>
                <td>${request.type}</td>
                <td>${request.fromDate}</td>
                <td>${request.toDate}</td>
                <td>${request.days}</td>
                <td>${request.reason}</td>
                <td>
                    <span class="status-pending">
                        Pending
                    </span>
                </td>
                <td>
                    <div class="approval-actions">

                        <button
                            class="approve-btn"
                            onclick="approveLeave(${index})">
                            Approve
                        </button>

                        <button
                            class="reject-btn"
                            onclick="rejectLeave(${index})">
                            Reject
                        </button>

                    </div>
                </td>
            `;

            approvalTable.appendChild(approvalRow);
        }
    });

    const availableDays =
        totalLeaveDays - usedDays;

    availableLeaveElement.textContent =
        Math.max(availableDays, 0);

    usedLeaveElement.textContent =
        usedDays;

    pendingLeaveElement.textContent =
        pendingRequests;
}

leaveForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const leaveType =
        document.getElementById("leaveType").value;

    const fromDate =
        document.getElementById("fromDate").value;

    const toDate =
        document.getElementById("toDate").value;

    const reason =
        document.getElementById("reason").value.trim();

    if (!leaveType || !fromDate || !toDate || !reason) {
        alert("Please fill all the fields.");
        return;
    }

    if (new Date(toDate) < new Date(fromDate)) {
        alert("To date cannot be before From date.");
        return;
    }

    const days = calculateDays(
        fromDate,
        toDate
    );

    const usedDays = leaveRequests
        .filter(request =>
            request.status === "Approved"
        )
        .reduce(
            (total, request) =>
                total + request.days,
            0
        );

    if (usedDays + days > totalLeaveDays) {
        alert("You do not have enough leave balance.");
        return;
    }

    const request = {
        type: leaveType,
        fromDate: fromDate,
        toDate: toDate,
        days: days,
        reason: reason,
        status: "Pending"
    };

    leaveRequests.unshift(request);

    localStorage.setItem(
        "leaveRequests",
        JSON.stringify(leaveRequests)
    );

    displayLeaveRequests();

    leaveForm.reset();

    alert(
        "Leave application submitted successfully!"
    );
});

function approveLeave(index) {

    leaveRequests[index].status = "Approved";

    localStorage.setItem(
        "leaveRequests",
        JSON.stringify(leaveRequests)
    );

    displayLeaveRequests();

    alert("Leave request approved.");
}

function rejectLeave(index) {

    leaveRequests[index].status = "Rejected";

    localStorage.setItem(
        "leaveRequests",
        JSON.stringify(leaveRequests)
    );

    displayLeaveRequests();

    alert("Leave request rejected.");
}

displayLeaveRequests();