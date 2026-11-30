
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(
            "https://campus-lost-and-found-portal-40zz.onrender.com/api/auth/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            message.style.color = "#ff7777";
            message.textContent = data.message || "Registration failed";
            return;
        }

        message.style.color = "#75e6a0";
        message.textContent = "Account created successfully!";

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {
        message.style.color = "#ff7777";
        message.textContent = "Server connection failed. Please try again.";
        console.error("Registration error:", error);
    }
});
