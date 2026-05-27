const state = {
    advertiser: JSON.parse(localStorage.getItem("advertiser") || "null"),
    categories: [],
    jobs: [],
    authMode: "login",
    editingJobId: null
};

const els = {
    sessionStatus: document.querySelector("#sessionStatus"),
    logoutBtn: document.querySelector("#logoutBtn"),
    authForm: document.querySelector("#authForm"),
    authTabs: document.querySelectorAll("[data-auth-mode]"),
    registerFields: document.querySelectorAll(".register-only"),
    emailInput: document.querySelector("#emailInput"),
    passwordInput: document.querySelector("#passwordInput"),
    phoneInput: document.querySelector("#phoneInput"),
    additionalPhoneInput: document.querySelector("#additionalPhoneInput"),
    searchInput: document.querySelector("#searchInput"),
    categoryFilter: document.querySelector("#categoryFilter"),
    experienceFilter: document.querySelector("#experienceFilter"),
    refreshBtn: document.querySelector("#refreshBtn"),
    jobForm: document.querySelector("#jobForm"),
    categoryForm: document.querySelector("#categoryForm"),
    companyNameInput: document.querySelector("#companyNameInput"),
    logoInput: document.querySelector("#logoInput"),
    jobCategoryInput: document.querySelector("#jobCategoryInput"),
    experienceYearsInput: document.querySelector("#experienceYearsInput"),
    descriptionInput: document.querySelector("#descriptionInput"),
    newCategoryInput: document.querySelector("#newCategoryInput"),
    saveJobBtn: document.querySelector("#saveJobBtn"),
    cancelEditBtn: document.querySelector("#cancelEditBtn"),
    jobsList: document.querySelector("#jobsList"),
    jobsCount: document.querySelector("#jobsCount"),
    messageBox: document.querySelector("#messageBox"),
    jobTemplate: document.querySelector("#jobCardTemplate")
};

const api = async (url, options = {}) => {
    const response = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...options
    });
    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await response.json() : null;

    if (!response.ok) {
        throw new Error(data?.message || data?.error || "הפעולה נכשלה");
    }

    return data;
};

const showMessage = (text, type = "error") => {
    els.messageBox.textContent = text;
    els.messageBox.className = `message ${type === "success" ? "success" : ""}`;
    window.setTimeout(() => els.messageBox.classList.add("hidden"), 4200);
};

const setAuthMode = (mode) => {
    state.authMode = mode;
    els.authTabs.forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.authMode === mode);
    });
    els.registerFields.forEach((field) => field.classList.toggle("hidden", mode !== "register"));
    els.phoneInput.required = mode === "register";
    els.authForm.querySelector("button[type='submit']").textContent = mode === "register" ? "הרשמה" : "כניסה";
};

const updateSessionUi = () => {
    if (state.advertiser) {
        els.sessionStatus.textContent = `מחובר: ${state.advertiser.email}`;
        els.logoutBtn.classList.remove("hidden");
    } else {
        els.sessionStatus.textContent = "לא מחובר";
        els.logoutBtn.classList.add("hidden");
    }
};

const loadCategories = async () => {
    state.categories = await api("/categories");
    renderCategoryOptions();
};

const loadJobs = async () => {
    state.jobs = await api("/jobs");
    renderJobs();
};

const renderCategoryOptions = () => {
    const options = state.categories
        .map((category) => `<option value="${category._id}">${escapeHtml(category.name)}</option>`)
        .join("");

    els.categoryFilter.innerHTML = `<option value="">כל הקטגוריות</option>${options}`;
    els.jobCategoryInput.innerHTML = `<option value="">בחרי קטגוריה</option>${options}`;
};

const renderJobs = () => {
    const term = els.searchInput.value.trim().toLowerCase();
    const categoryId = els.categoryFilter.value;
    const experience = els.experienceFilter.value;

    const filteredJobs = state.jobs.filter((job) => {
        const category = getCategoryId(job.categoryCode);
        const text = `${job.companyName} ${job.description}`.toLowerCase();
        const matchesText = !term || text.includes(term);
        const matchesCategory = !categoryId || category === categoryId;
        const matchesExperience = experience === "" || Number(job.experienceYears) === Number(experience);

        return matchesText && matchesCategory && matchesExperience;
    });

    els.jobsCount.textContent = `${filteredJobs.length} משרות מוצגות`;
    els.jobsList.innerHTML = "";

    if (filteredJobs.length === 0) {
        els.jobsList.innerHTML = `<div class="panel"><p class="muted">לא נמצאו משרות מתאימות.</p></div>`;
        return;
    }

    filteredJobs.forEach((job) => {
        const card = els.jobTemplate.content.cloneNode(true);
        const logoBox = card.querySelector(".logo-box");
        const canManage = state.advertiser?._id === getAdvertiserId(job.advertiserCode);

        if (job.logo) {
            const img = document.createElement("img");
            img.src = job.logo;
            img.alt = `לוגו ${job.companyName}`;
            img.onerror = () => {
                logoBox.textContent = getInitials(job.companyName);
            };
            logoBox.appendChild(img);
        } else {
            logoBox.textContent = getInitials(job.companyName);
        }

        card.querySelector("h3").textContent = job.companyName;
        card.querySelector(".category-pill").textContent = getCategoryName(job.categoryCode);
        card.querySelector(".job-description").textContent = job.description;
        card.querySelector(".job-meta").innerHTML = `
            <span>${job.experienceYears} שנות ניסיון</span>
            <span>${getAdvertiserText(job.advertiserCode)}</span>
        `;

        const editBtn = card.querySelector(".edit-job");
        const deleteBtn = card.querySelector(".delete-job");
        editBtn.disabled = !canManage;
        deleteBtn.disabled = !canManage;
        editBtn.title = canManage ? "עריכה" : "רק המפרסם שיצר את המשרה יכול לערוך";
        deleteBtn.title = canManage ? "מחיקה" : "רק המפרסם שיצר את המשרה יכול למחוק";
        editBtn.addEventListener("click", () => startEdit(job));
        deleteBtn.addEventListener("click", () => deleteJob(job));

        els.jobsList.appendChild(card);
    });
};

const startEdit = (job) => {
    state.editingJobId = job._id;
    els.companyNameInput.value = job.companyName;
    els.logoInput.value = job.logo || "";
    els.jobCategoryInput.value = getCategoryId(job.categoryCode);
    els.experienceYearsInput.value = job.experienceYears;
    els.descriptionInput.value = job.description;
    els.saveJobBtn.textContent = "עדכון משרה";
    els.cancelEditBtn.classList.remove("hidden");
    els.companyNameInput.focus();
};

const clearJobForm = () => {
    state.editingJobId = null;
    els.jobForm.reset();
    els.saveJobBtn.textContent = "שמירת משרה";
    els.cancelEditBtn.classList.add("hidden");
};

const deleteJob = async (job) => {
    if (!state.advertiser) {
        showMessage("צריך להתחבר כמפרסם כדי למחוק משרה");
        return;
    }

    if (!confirm(`למחוק את המשרה של ${job.companyName}?`)) {
        return;
    }

    try {
        await api(`/jobs/${state.advertiser._id}/${job._id}`, { method: "DELETE" });
        showMessage("המשרה נמחקה בהצלחה", "success");
        await loadJobs();
    } catch (error) {
        showMessage(error.message);
    }
};

const getCategoryId = (category) => typeof category === "object" ? category?._id : category;
const getAdvertiserId = (advertiser) => typeof advertiser === "object" ? advertiser?._id : advertiser;
const getCategoryName = (category) => {
    if (typeof category === "object" && category?.name) return category.name;
    return state.categories.find((item) => item._id === category)?.name || "ללא קטגוריה";
};
const getAdvertiserText = (advertiser) => {
    if (typeof advertiser === "object" && advertiser?.email) {
        const phone = advertiser.phone ? ` | ${advertiser.phone}` : "";
        return `${advertiser.email}${phone}`;
    }
    return "פרטי מפרסם לא זמינים";
};
const getInitials = (text) => text.trim().slice(0, 2).toUpperCase() || "JOB";
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
}[char]));

els.authTabs.forEach((tab) => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode));
});
els.authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // כאן אספנו בצורה נכונה את המייל והסיסמה של המפרסם
    const body = {
        email: els.emailInput.value.trim(),
        password: els.passwordInput.value
    };

    if (state.authMode === "register") {
        body.phone = els.phoneInput.value.trim();
        body.additionalPhone = els.additionalPhoneInput.value.trim();
    }

    try {
        const endpoint = state.authMode === "register" ? "/advertisers/register" : "/advertisers/login";
        const data = await api(endpoint, { method: "POST", body: JSON.stringify(body) });
        state.advertiser = data.advertiser;
        localStorage.setItem("advertiser", JSON.stringify(state.advertiser));
        updateSessionUi();
        renderJobs();
        showMessage(state.authMode === "register" ? "נרשמת בהצלחה" : "התחברת בהצלחה", "success");
        els.authForm.reset();
    } catch (error) {
        showMessage(error.message);
    }
});

// els.authForm.addEventListener("submit", async (event) => {
//     event.preventDefault();

//     // const body = {
//     //     email: els.emailInput.value.trim(),
//     //     password: els.passwordInput.value
//     // };
//     const body = {
//         title: els.companyNameInput.value.trim() + " - דרוש עובד", // מוסיף כותרת כדי שהבקאנד לא ייכשל
//         companyName: els.companyNameInput.value.trim(),
//         logo: els.logoInput.value.trim(),
//         categoryCode: els.jobCategoryInput.value,
//         experienceYears: Number(els.experienceYearsInput.value),
//         description: els.descriptionInput.value.trim()
//     };
//     if (state.authMode === "register") {
//         body.phone = els.phoneInput.value.trim();
//         body.additionalPhone = els.additionalPhoneInput.value.trim();
//     }

//     try {
//         const endpoint = state.authMode === "register" ? "/advertisers/register" : "/advertisers/login";
//         const data = await api(endpoint, { method: "POST", body: JSON.stringify(body) });
//         state.advertiser = data.advertiser;
//         localStorage.setItem("advertiser", JSON.stringify(state.advertiser));
//         updateSessionUi();
//         renderJobs();
//         showMessage(state.authMode === "register" ? "נרשמת בהצלחה" : "התחברת בהצלחה", "success");
//         els.authForm.reset();
//     } catch (error) {
//         showMessage(error.message);
//     }
// });

els.logoutBtn.addEventListener("click", () => {
    state.advertiser = null;
    localStorage.removeItem("advertiser");
    updateSessionUi();
    clearJobForm();
    renderJobs();
});

els.jobForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!state.advertiser) {
        showMessage("צריך להתחבר כמפרסם כדי לפרסם משרה");
        return;
    }

    const body = {
        companyName: els.companyNameInput.value.trim(),
        logo: els.logoInput.value.trim(),
        categoryCode: els.jobCategoryInput.value,
        experienceYears: Number(els.experienceYearsInput.value),
        description: els.descriptionInput.value.trim()
    };

    try {
        const isEdit = Boolean(state.editingJobId);
        const url = isEdit
            ? `/jobs/${state.advertiser._id}/${state.editingJobId}`
            : `/jobs/${state.advertiser._id}`;
        const method = isEdit ? "PUT" : "POST";

        await api(url, { method, body: JSON.stringify(body) });
        showMessage(isEdit ? "המשרה עודכנה בהצלחה" : "המשרה פורסמה בהצלחה", "success");
        clearJobForm();
        await loadJobs();
    } catch (error) {
        showMessage(error.message);
    }
});

els.categoryForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!state.advertiser) {
        showMessage("צריך להתחבר כמפרסם כדי להוסיף קטגוריה");
        return;
    }

    const name = els.newCategoryInput.value.trim();
    if (!name) return;

    try {
        await api(`/categories/${state.advertiser._id}`, {
            method: "POST",
            body: JSON.stringify({ name })
        });
        els.newCategoryInput.value = "";
        showMessage("הקטגוריה נוספה בהצלחה", "success");
        await loadCategories();
    } catch (error) {
        showMessage(error.message);
    }
});

els.cancelEditBtn.addEventListener("click", clearJobForm);
els.refreshBtn.addEventListener("click", async () => {
    await Promise.all([loadCategories(), loadJobs()]);
    showMessage("הנתונים עודכנו", "success");
});
els.searchInput.addEventListener("input", renderJobs);
els.categoryFilter.addEventListener("change", renderJobs);
els.experienceFilter.addEventListener("input", renderJobs);

const init = async () => {
    updateSessionUi();
    setAuthMode("login");

    try {
        await Promise.all([loadCategories(), loadJobs()]);
    } catch (error) {
        showMessage(error.message);
        els.jobsCount.textContent = "לא ניתן לטעון נתונים";
    }
};

init();
