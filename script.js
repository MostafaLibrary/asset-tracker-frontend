// script.js


function isLoggedIn() {
    const raw = localStorage.getItem("session");
    if (!raw) return false;
    const session = JSON.parse(raw);
    if (Date.now() > session.expiry) {
        localStorage.removeItem("session");
        return false;
    }
    return true;
}

function logoutUser() {
    localStorage.removeItem("session");
    window.location.href = "login.html";
}

// If already logged in, skip straight past the login page
if (window.location.pathname.endsWith("login.html") && isLoggedIn()) {
    window.location.href = "TackingList.html";
}
// If not logged in, don't allow direct access to the dashboard
if (window.location.pathname.endsWith("TackingList.html") && !isLoggedIn()) {
    window.location.href = "login.html";
}

// Login validation
function loginUser() {
    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value.trim();
    const error = document.getElementById("login-error");

    if (username === "admin" && password === "1234") {
        const expiry = Date.now() + 4 * 60 * 60 * 1000; // 4 hours
        localStorage.setItem("session", JSON.stringify({ loggedIn: true, expiry }));
        window.location.href = "TackingList.html";
    } else {
        error.style.display = "block";
    }
}

// Sign-up validation
function signUpUser() {
    const email = document.getElementById("signup-email").value.trim();
    const name = document.getElementById("signup-name").value.trim();
    const pass = document.getElementById("signup-pass").value.trim();
    const confirmPass = document.getElementById("signup-confirm").value.trim();
    const error = document.getElementById("signup-error");

    if (!email || !name || !pass || !confirmPass) {
        error.innerText = "Please fill all fields.";
        error.style.display = "block";
        return;
    }

    if (pass !== confirmPass) {
        error.innerText = "Passwords do not match.";
        error.style.display = "block";
        return;
    }

    // Temporary: Go to login
    window.location.href = "login.html";
}


document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("assetTableBody")) {
        loadAssets();
    }
});

async function loadAssets() {
    const error = document.getElementById("asset-error");
    try {
        const res = await fetch(`${API_BASE_URL}/api/assets`);
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const assets = await res.json();
        renderAssets(assets);
    } catch (err) {
        console.error("Failed to load assets:", err);
        if (error) {
            error.innerText = "Could not reach the server. Is the API running and is API_BASE_URL correct in config.js?";
            error.style.display = "block";
        }
    }
}

async function addAsset() {
    const assetNum = document.getElementById("assetNumber").value.trim();
    const employeeName = document.getElementById("employeeName").value.trim();
    const deviceType = document.getElementById("deviceType").value.trim();
    const amount = document.getElementById("amount").value.trim();
    const datePurchase = document.getElementById("datePurchase").value;
    const model = document.getElementById("model").value.trim();
    const unit = document.getElementById("unit").value.trim();
    const specification = document.getElementById("specification").value.trim();
    const status = document.getElementById("status").value.trim();
    const department = document.getElementById("department").value.trim();
    const manufacturer = document.getElementById("manufacturer").value.trim();
    const serialNumber = document.getElementById("serialNumber").value.trim();
    const error = document.getElementById("asset-error") || document.getElementById("formMessage");

    if (!assetNum || !employeeName || !deviceType || !amount || !datePurchase ||
        !model || !unit || !specification || !status || !department || !manufacturer || !serialNumber) {
        if (error) {
            error.innerText = "Please fill all fields before adding.";
            error.style.display = "block";
        }
        return;
    }
    if (error) error.style.display = "none";

    const newAsset = {
        assetNum,
        employeeName,
        deviceType,
        amount: parseInt(amount, 10),
        datePurchase: new Date(datePurchase).toISOString(),
        model,
        unit,
        specification,
        status,
        department,
        manufacturer,
        serialNumber
    };

    try {
        const res = await fetch(`${API_BASE_URL}/api/assets`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newAsset)
        });
        if (!res.ok) throw new Error(`Server responded ${res.status}`);

        clearForm();
        await loadAssets(); // refresh table from the server so everyone sees the same data
    } catch (err) {
        console.error("Failed to add asset:", err);
        if (error) {
            error.innerText = "Could not save the asset. Check the server connection.";
            error.style.display = "block";
        }
    }
}

function renderAssets(assets) {
    const tableBody = document.getElementById("assetTableBody");
    if (!tableBody) return;
    tableBody.innerHTML = "";
    assets.forEach(a => {
        const row = `<tr>
            <td class="mono">${a.assetNum}</td>
            <td>${a.employeeName}</td>
            <td>${a.deviceType}</td>
            <td>${a.amount}</td>
            <td>${new Date(a.datePurchase).toLocaleDateString()}</td>
            <td>${a.model}</td>
            <td>${a.unit}</td>
            <td>${a.specification}</td>
            <td>${a.status}</td>
            <td>${a.department}</td>
            <td>${a.manufacturer}</td>
            <td class="mono">${a.serialNumber}</td>
        </tr>`;
        tableBody.innerHTML += row;
    });
}

function clearForm() {
    document.querySelectorAll("#assetForm input, #assetForm select").forEach(i => i.value = "");
}

async function searchAsset() {
    const searchNum = document.getElementById("searchNumber").value.trim();
    const message = document.getElementById("searchMessage");
    if (!searchNum) return;

    try {
        const res = await fetch(`${API_BASE_URL}/api/assets/${encodeURIComponent(searchNum)}`);
        if (res.status === 404) {
            if (message) { message.innerText = "Asset number not found!"; message.style.display = "block"; }
            else alert("Asset number not found!");
            return;
        }
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const found = await res.json();
        const text = `Found: ${found.deviceType} for ${found.employeeName}`;
        if (message) { message.innerText = text; message.style.display = "block"; }
        else alert(text);
    } catch (err) {
        console.error("Search failed:", err);
        alert("Could not reach the server to search.");
    }
}

function updateNav() {
    const loginLink = document.querySelector('.site-nav .links a[href="login.html"]');
    if (!loginLink) return;
    if (isLoggedIn()) {
        loginLink.textContent = "Log out";
        loginLink.removeAttribute("href");
        loginLink.style.cursor = "pointer";
        loginLink.onclick = (e) => { e.preventDefault(); logoutUser(); };

        if (!document.querySelector('.site-nav .links a[href="TackingList.html"]')) {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = "TackingList.html";
            a.textContent = "Dashboard";
            li.appendChild(a);
            loginLink.closest("li").before(li);
        }
    }
}
document.addEventListener("DOMContentLoaded", updateNav);
