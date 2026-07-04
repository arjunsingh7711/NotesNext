const authBox = document.getElementById("authBox");
const authBtn = document.getElementById("authBtn");
const toggleAuth = document.getElementById("toggleAuth");
const authTitle = document.getElementById("authTitle");
const nameInput = document.getElementById("name");
const otpInput = document.getElementById("otp");
const verifyBtn = document.getElementById("verifyBtn");
let editId = null;

const notesContainer = document.getElementById("notesContainer");
const saveBtn = document.getElementById("saveBtn");

/* ---------------- NOTES LOAD ---------------- */
async function loadNotes() {
    const response = await fetch("/notes", {
        headers: {
            "Authorization": localStorage.getItem("token")
        }
    });

    const notes = await response.json();

    notesContainer.innerHTML = "";

    notes.forEach((note) => {
        notesContainer.innerHTML += `
<div class="note-card bg-white text-black rounded-2xl shadow-md p-5 hover:shadow-xl transition cursor-pointer"
     onclick="openNote(\`${note.title}\`, \`${note.description}\`)">

    <h2 class="text-xl font-bold text-gray-800">
        ${note.title}
    </h2>

    <p class="text-gray-600 mt-2">
        ${note.description}
    </p>

    <div class="flex gap-2 mt-4">

        <button onclick="event.stopPropagation(); editNote('${note._id}','${note.title}','${note.description}')"
            class="bg-yellow-400 px-3 py-1 rounded-lg text-white">
            Edit
        </button>

        <button onclick="event.stopPropagation(); deleteNote('${note._id}')"
            class="bg-red-500 px-3 py-1 rounded-lg text-white">
            Delete
        </button>

    </div>

</div>
`;
    });
}
const forgotPassword = document.getElementById("forgotPassword");
const forgotModal = document.getElementById("forgotModal");
const forgotEmail = document.getElementById("forgotEmail");
const sendResetOtp = document.getElementById("sendResetOtp");

/* ---------------- EDIT NOTE ---------------- */
function editNote(id, title, description) {
    document.getElementById("title").value = title;
    document.getElementById("description").value = description;

    editId = id;
    saveBtn.innerText = "Update Note";
}

/* ---------------- DELETE NOTE ---------------- */
async function deleteNote(id) {
    const response = await fetch(`/notes/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": localStorage.getItem("token")
        }
    });

    const data = await response.json();
    alert(data.message);

    loadNotes();
}

/* ---------------- SAVE NOTE ---------------- */
saveBtn.addEventListener("click", async () => {

    const title = document.getElementById("title").value;
    const description = document.getElementById("description").value;

    let url = "/notes";
    let method = "POST";

    if (editId) {
        url = `/notes/${editId}`;
        method = "PUT";
    }

    const response = await fetch(url, {
        method,
        headers: {
            "Content-Type": "application/json",
            "Authorization": localStorage.getItem("token")
        },
        body: JSON.stringify({ title, description })
    });

    const data = await response.json();

    alert(data.message);

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";

    editId = null;
    saveBtn.innerText = "Save Note";

    loadNotes();
});
const resetOtp = document.getElementById("resetOtp");
const newPassword = document.getElementById("newPassword");
const verifyResetOtp = document.getElementById("verifyResetOtp");
const resetPasswordBtn = document.getElementById("resetPasswordBtn");

/* ---------------- SEARCH ---------------- */
document.getElementById("search").addEventListener("input", function () {
    const query = this.value.toLowerCase();

    document.querySelectorAll(".note-card").forEach(note => {
        const text = note.innerText.toLowerCase();
        note.style.display = text.includes(query) ? "block" : "none";
    });
});

/* ---------------- MODAL ---------------- */
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const closeModal = document.getElementById("closeModal");

function openNote(title, description) {
    modalTitle.innerText = title;
    modalDesc.innerText = description;

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function closeModalFn() {
    modal.classList.add("hidden");
    document.body.style.overflow = "auto";
}

closeModal.addEventListener("click", closeModalFn);

modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModalFn();
});

/* ---------------- DARK MODE ---------------- */
const darkToggle = document.getElementById("darkToggle");

darkToggle?.addEventListener("click", () => {
    document.body.classList.toggle("bg-gray-900");
    document.body.classList.toggle("text-white");

    document.querySelectorAll(".note-card").forEach(card => {
        card.classList.toggle("bg-gray-800");
        card.classList.toggle("text-white");
    });
});

/* ---------------- AUTH (LOGIN/SIGNUP) ---------------- */
let isLogin = true;

toggleAuth?.addEventListener("click", () => {
    isLogin = !isLogin;

    if (isLogin) {
        authTitle.innerText = "Login";
        authBtn.innerText = "Login";
        nameInput.style.display = "none";
        toggleAuth.innerText = "No account? Signup";
    } else {
        authTitle.innerText = "Signup";
        authBtn.innerText = "Signup";
        nameInput.style.display = "block";
        toggleAuth.innerText = "Already have account? Login";
    }
});

authBtn.addEventListener("click", async () => {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const name = document.getElementById("name").value;

    const url = isLogin ? "/auth/login" : "/auth/signup";

    const body = isLogin
        ? { email, password }
        : { name, email, password };

    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    const data = await res.json();

    alert(data.message);
    if (!isLogin && data.message.includes("OTP sent")) {

    otpInput.classList.remove("hidden");
    verifyBtn.classList.remove("hidden");

    authBtn.classList.add("hidden");

    return;
}
if (data.token) {

    localStorage.setItem("token", data.token);
    localStorage.setItem("avatar", data.avatar);

    const payload = JSON.parse(atob(data.token.split(".")[1]));

    localStorage.setItem("userId", payload.id);

document.getElementById("profileAvatar").src =
    "/avatars/" + (data.avatar || "avatar1.jpg");

    authBox.style.display = "none";

    showUser();
    loadNotes();
}
});

verifyBtn.addEventListener("click", async () => {

    const email = document.getElementById("email").value;
    const otp = document.getElementById("otp").value;

    const res = await fetch("/auth/verify-otp", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email,
            otp
        })
    });

    const data = await res.json();

    alert(data.message);

    if (data.message.includes("Verified")) {

        otpInput.classList.add("hidden");
        verifyBtn.classList.add("hidden");

        authBtn.classList.remove("hidden");

        authTitle.innerText = "Login";
        authBtn.innerText = "Login";

        nameInput.style.display = "none";

        toggleAuth.innerText = "No account? Signup";

        isLogin = true;
    }

});


function showUser() {
    const userText = document.getElementById("userText");

    const token = localStorage.getItem("token");

    if (token) {
        const payload = JSON.parse(atob(token.split(".")[1]));

        userText.innerText = `👤 Welcome, ${payload.name}`;
    }
}
window.addEventListener("load", () => {

    const token = localStorage.getItem("token");

    if (token) {

        authBox.style.display = "none";

        loadProfile();

        loadNotes();

    }

});
const profileAvatar = document.getElementById("profileAvatar");
const avatarModal = document.getElementById("avatarModal");

profileAvatar.addEventListener("click", () => {
    avatarModal.classList.remove("hidden");
});

avatarModal.addEventListener("click", (e) => {
    if (e.target === avatarModal) {
        avatarModal.classList.add("hidden");
    }
});

document.querySelectorAll(".avatar").forEach((img) => {

    img.addEventListener("click", async () => {

        const avatar = img.dataset.avatar;

        const res = await fetch("/auth/avatar", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": localStorage.getItem("token")
            },
            body: JSON.stringify({
                avatar
            })
        });

        const data = await res.json();

        alert(data.message);

        localStorage.setItem("avatar", avatar);

        profileAvatar.src = "/avatars/" + avatar;

        avatarModal.classList.add("hidden");

    });

});
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");

    location.reload();
});

// ---------------- FORGOT PASSWORD ----------------

forgotPassword.addEventListener("click", () => {
    forgotModal.classList.remove("hidden");
});

forgotModal.addEventListener("click", (e) => {
    if (e.target === forgotModal) {
        forgotModal.classList.add("hidden");
    }
});

sendResetOtp.addEventListener("click", async () => {

    const email = forgotEmail.value;

    const res = await fetch("/auth/forgot-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email
        })
    });

    const data = await res.json();

    alert(data.message);

    // 👇 YEH CODE alert(data.message) KE BAAD ADD KARNA HAI
    if (data.message.includes("OTP")) {

        forgotEmail.disabled = true;
        sendResetOtp.classList.add("hidden");

        resetOtp.classList.remove("hidden");
        verifyResetOtp.classList.remove("hidden");

    }

});



verifyResetOtp.addEventListener("click", async () => {

    const res = await fetch("/auth/verify-reset-otp", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            email: forgotEmail.value,
            otp: resetOtp.value

        })

    });

    const data = await res.json();

    alert(data.message);

    if (data.message.includes("Verified")) {

        verifyResetOtp.classList.add("hidden");
        resetOtp.disabled = true;

        newPassword.classList.remove("hidden");
        resetPasswordBtn.classList.remove("hidden");

    }

});

resetPasswordBtn.addEventListener("click", async () => {

    const res = await fetch("/auth/reset-password", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            email: forgotEmail.value,
            password: newPassword.value

        })

    });

    const data = await res.json();

    alert(data.message);

    if (data.message.includes("Successfully")) {

        forgotModal.classList.add("hidden");

        forgotEmail.value = "";
        resetOtp.value = "";
        newPassword.value = "";

        forgotEmail.disabled = false;

        sendResetOtp.classList.remove("hidden");
        resetOtp.classList.add("hidden");
        verifyResetOtp.classList.add("hidden");
        newPassword.classList.add("hidden");
        resetPasswordBtn.classList.add("hidden");

    }

});



async function loadProfile() {

    const token = localStorage.getItem("token");

    if (!token) return;

    const res = await fetch("/auth/me", {
        headers: {
            Authorization: token
        }
    });

    const user = await res.json();

    document.getElementById("userText").innerText =
        `👤 Welcome, ${user.name}`;

    document.getElementById("profileAvatar").src =
        "/avatars/" + user.avatar;

    localStorage.setItem("avatar", user.avatar);

}

/* ---------------- INIT ---------------- */
