document.addEventListener("DOMContentLoaded", function () {

    // =======================
    // 🟢 SIGNUP
    // =======================
    const signupForm = document.getElementById("signupForm");

    if (signupForm) {
        signupForm.addEventListener("submit", async function(e) {
            e.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (password !== confirmPassword) {
                alert("Passwords do not match!");
                return;
            }

            try {
                const response = await fetch("http://localhost:5000/api/student/signup", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, password })
                });

                const data = await response.json();

                if (!response.ok) {
                    alert(data.message || "Signup failed");
                    return;
                }

                alert(data.message || "Signup successful");
                window.location.href = "login.html";

            } catch (err) {
                console.error(err);
                alert("Signup failed: " + err.message);
            }
        });
    }

   // =======================
// 🔵 LOGIN
// =======================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        try {
            const response = await fetch("http://localhost:5000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            // 🔥 VERY IMPORTANT DEBUG
            console.log("LOGIN RESPONSE:", data);

            if (!response.ok) {
                alert(data.message || "Login failed");
                return;
            }

            if (data.success && data.user) {
                alert("Login successful");

                const user = data.user;

                // ✅ Store actual backend values
                localStorage.setItem("teacherName", user.name);
                localStorage.setItem("teacherEmail", user.email);

                console.log("Stored Name:", user.name);

                // ✅ Redirect
                window.location.href = "dashboard.html";

            } else {
                alert(data.message || "Login failed");
            }

        } catch (err) {
            console.error(err);
            alert("Login failed: " + err.message);
        }
    });
}

    // =======================
    // 🟡 DASHBOARD NAME DISPLAY
    // =======================
    const teacherNameEl = document.getElementById("teacherName");

    if (teacherNameEl) {
        const name = localStorage.getItem("teacherName");

        console.log("Dashboard Name:", name);

        if (name && name !== "undefined" && name !== "null") {
            teacherNameEl.innerText = name;

            // ✅ Profile initials
            const initials = name
                .split(" ")
                .map(part => part[0])
                .filter(Boolean)
                .slice(0, 2)
                .join("")
                .toUpperCase();

            const profileIcon = document.getElementById("profileIcon");
            if (profileIcon) profileIcon.innerText = initials;

        } else {
            teacherNameEl.innerText = "User";
        }
    }

    // =======================
    // 🔴 LOGOUT
    // =======================
    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.clear();
            window.location.href = "login.html";
        });
    }

    // =======================
    // 🕒 LIVE DATE & TIME
    // =======================
    const dateTimeEl = document.getElementById("dateTime");

    function updateTime() {
        if (dateTimeEl) {
            const now = new Date();
            dateTimeEl.innerText = now.toLocaleString();
        }
    }

    setInterval(updateTime, 1000);
    updateTime();

});