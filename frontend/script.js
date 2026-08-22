// Register form
const registerForm = document.querySelector("form");

registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const employeeId = document.getElementById("employeeId").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    try {

        const response = await fetch("http://localhost:5000/register", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                employeeId: employeeId,
                email: email,
                password: password,
                role: role
            })
        });

        const data = await response.json();

        if (response.ok) {

            alert("✅ " + data.message);

            window.location.href = "index.html";

        } else {

            alert("❌ " + data.message);

        }

    } catch (error) {

        alert("❌ Unable to connect to server.");

        console.log(error);
    }

});