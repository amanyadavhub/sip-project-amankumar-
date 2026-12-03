const $ = id => document.getElementById(id);

const ADMIN_KEY = "campusflow_admin_account";
const DATA_KEY = "campusflow_all_data";

const categories = {
  Events: [
    ["title", "Event Name", "text"],
    ["category", "Category", "select", ["Technical", "Cultural", "Sports", "Workshop", "Other"]],
    ["date", "Date", "date"],
    ["time", "Time", "time"],
    ["venue", "Venue", "text"],
    ["description", "Description", "textarea"],
    ["image", "Image URL (optional)", "url"]
  ],
  Venues: [
    ["name", "Venue Name", "text"],
    ["location", "Location", "text"],
    ["capacity", "Capacity", "number"],
    ["description", "Description", "textarea"]
  ],
  Participants: [
    ["name", "Participant Name", "text"],
    ["collegeId", "College ID / Roll Number", "text"],
    ["email", "Email", "email"],
    ["phone", "Phone Number", "tel"]
  ],
  Registrations: [
    ["name", "Student Name", "text"],
    ["collegeId", "College ID / Roll Number", "text"],
    ["event", "Event Name", "text"],
    ["phone", "Phone Number", "tel"],
    ["status", "Status", "select", ["Pending", "Approved", "Rejected"]]
  ],
  Schedule: [
    ["title", "Activity Name", "text"],
    ["date", "Date", "date"],
    ["time", "Time", "time"],
    ["venue", "Venue", "text"],
    ["description", "Description", "textarea"]
  ],
  Volunteers: [
    ["name", "Volunteer Name", "text"],
    ["collegeId", "College ID", "text"],
    ["event", "Event Name", "text"],
    ["phone", "Phone Number", "tel"],
    ["status", "Status", "select", ["Pending", "Approved", "Rejected"]]
  ],
  Budget: [
    ["title", "Budget Title", "text"],
    ["amount", "Amount (₹)", "number"],
    ["date", "Date", "date"],
    ["description", "Description", "textarea"]
  ],
  Reports: [
    ["title", "Report Title", "text"],
    ["date", "Report Date", "date"],
    ["description", "Report Details", "textarea"]
  ]
};

const columns = {
  Events: ["title", "category", "date", "time", "venue"],
  Venues: ["name", "location", "capacity", "description"],
  Participants: ["name", "collegeId", "email", "phone"],
  Registrations: ["name", "collegeId", "event", "phone", "status"],
  Schedule: ["title", "date", "time", "venue", "description"],
  Volunteers: ["name", "collegeId", "event", "phone", "status"],
  Budget: ["title", "amount", "date", "description"],
  Reports: ["title", "date", "description"]
};

const labels = {
  title: "Name",
  name: "Name",
  category: "Category",
  date: "Date",
  time: "Time",
  venue: "Venue",
  description: "Description",
  image: "Image",
  location: "Location",
  capacity: "Capacity",
  collegeId: "College ID",
  email: "Email",
  phone: "Phone",
  event: "Event",
  status: "Status",
  amount: "Amount",
  id: "ID"
};

let currentPage = "Dashboard";
let editId = "";
let recordModal;
let data = loadData();

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(DATA_KEY)) || {};
    Object.keys(categories).forEach(page => {
      if (!Array.isArray(saved[page])) saved[page] = [];
    });
    return saved;
  } catch (error) {
    const empty = {};
    Object.keys(categories).forEach(page => empty[page] = []);
    return empty;
  }
}

function saveData() {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    toast("Storage full. Please remove some records.");
    return false;
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function toast(message) {
  $("toastMessage").textContent = message;
  bootstrap.Toast.getOrCreateInstance($("appToast")).show();
}

/* ---------------- ADMIN REGISTRATION ---------------- */

function checkAccount() {
  const account = localStorage.getItem(ADMIN_KEY);

  if (account) {
    $("registerForm").classList.add("d-none");
    $("loginForm").classList.remove("d-none");
    $("authSubtitle").textContent = "Login to your administrator account";
    $("authSwitchText").innerHTML =
      'New administrator? <a href="#" id="showRegister">Register here</a>';
  } else {
    $("registerForm").classList.remove("d-none");
    $("loginForm").classList.add("d-none");
    $("authSubtitle").textContent = "Create your administrator account";
    $("authSwitchText").innerHTML =
      "Administrator registration is required before login.";
  }
}

$("authSwitchText").addEventListener("click", function(e) {
  e.preventDefault();

  if (e.target.id === "showLogin" && localStorage.getItem(ADMIN_KEY)) {
    $("registerForm").classList.add("d-none");
    $("loginForm").classList.remove("d-none");
    $("authSubtitle").textContent = "Login to your administrator account";
  }

  if (e.target.id === "showRegister" && localStorage.getItem(ADMIN_KEY)) {
    $("loginForm").classList.add("d-none");
    $("registerForm").classList.remove("d-none");
    $("authSubtitle").textContent = "Create your administrator account";
  }
});

$("registerForm").addEventListener("submit", function(e) {
  e.preventDefault();

  if (localStorage.getItem(ADMIN_KEY)) {
    $("registerError").textContent = "An admin account is already registered.";
    return;
  }

  const account = {
    name: $("regName").value.trim(),
    email: $("regEmail").value.trim().toLowerCase(),
    username: $("regUsername").value.trim(),
    password: $("regPassword").value
  };

  if (!/^[^\s@]+@gmail\.com$/i.test(account.email)) {
    $("registerError").textContent = "Please enter a valid Gmail address.";
    return;
  }

  if (account.username.length < 3) {
    $("registerError").textContent = "Username must have at least 3 characters.";
    return;
  }

  if (account.password.length < 6) {
    $("registerError").textContent = "Password must have at least 6 characters.";
    return;
  }

  localStorage.setItem(ADMIN_KEY, JSON.stringify(account));

  $("registerError").textContent = "";
  $("registerForm").reset();

  checkAccount();
  toast("Admin registered successfully. Please login.");
});

/* ---------------- ADMIN LOGIN ---------------- */

$("loginForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const account = JSON.parse(localStorage.getItem(ADMIN_KEY) || "null");

  if (!account) {
    checkAccount();
    return;
  }

  const username = $("loginUsername").value.trim().toLowerCase();
  const password = $("loginPassword").value;

  if (
    (username === account.username.toLowerCase() ||
     username === account.email.toLowerCase()) &&
    password === account.password
  ) {
    sessionStorage.setItem("campusflow_logged_in", "true");
    $("loginError").textContent = "";
    $("loginForm").reset();
    showAdmin();
  } else {
    $("loginError").textContent = "Incorrect username/Gmail or password.";
  }
});

/* ---------------- SHOW ADMIN ---------------- */

function showAdmin() {
  const account = JSON.parse(localStorage.getItem(ADMIN_KEY) || "null");

  if (!account) {
    checkAccount();
    return;
  }

  $("authScreen").classList.add("d-none");
  $("adminApp").classList.remove("d-none");

  $("adminName").textContent = account.name;

  recordModal = bootstrap.Modal.getOrCreateInstance($("recordModal"));

  renderDashboard();
  showPage("Dashboard");
}

$("logoutButton").addEventListener("click", function() {
  sessionStorage.removeItem("campusflow_logged_in");

  $("adminApp").classList.add("d-none");
  $("authScreen").classList.remove("d-none");

  checkAccount();
});

/* ---------------- SIDEBAR NAVIGATION ---------------- */

$("sideMenu").addEventListener("click", function(e) {
  const link = e.target.closest(".menu-link");
  if (!link) return;

  e.preventDefault();
  showPage(link.dataset.page);
});

$("menuToggle").addEventListener("click", function() {
  $("sidebar").classList.toggle("show");
});

function showPage(page) {
  currentPage = page;

  document.querySelectorAll(".menu-link").forEach(link => {
    link.classList.toggle("active", link.dataset.page === page);
  });

  $("topTitle").textContent =
    page === "Dashboard" ? "College Event Management" : page;

  $("dashboardPage").classList.toggle("d-none", page !== "Dashboard");
  $("managementPage").classList.toggle("d-none", page === "Dashboard");

  $("sidebar").classList.remove("show");

  if (page !== "Dashboard") {
    renderManagement(page);
  }

  renderDashboard();
}

/* ---------------- DASHBOARD ---------------- */

function renderDashboard() {
  $("totalEvents").textContent = data.Events.length;
  $("totalParticipants").textContent = data.Participants.length;
  $("totalRegistrations").textContent = data.Registrations.length;

  const budget = data.Budget.reduce(
    (sum, item) => sum + (Number(item.amount) || 0), 0
  );

  $("totalBudget").textContent = "₹" + budget.toLocaleString("en-IN");

  const events = [...data.Events]
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
    .slice(0, 4);

  const container = $("upcomingEvents");

  if (!events.length) {
    container.innerHTML = `
      <div class="text-center text-muted py-4">
        <i class="bi bi-calendar-x fs-1"></i>
        <p class="mt-2 mb-0">No events added yet.</p>
      </div>`;
    return;
  }

  container.innerHTML = events.map(event => `
    <div class="upcoming-item">
      ${
        event.image
          ? `<img src="${escapeHTML(event.image)}" class="event-thumb" alt="Event">`
          : `<div class="event-thumb event-thumb-placeholder">
               <i class="bi bi-calendar-event"></i>
             </div>`
      }
      <div class="upcoming-details">
        <h5>${escapeHTML(event.title)}</h5>
        <p>
          <i class="bi bi-calendar3"></i>
          ${escapeHTML(event.date || "")}
          &nbsp; <i class="bi bi-geo-alt-fill"></i>
          ${escapeHTML(event.venue || "")}
        </p>
      </div>
      <span class="status-tag">Upcoming</span>
    </div>
  `).join("");
}

/* ---------------- MANAGEMENT TABLE ---------------- */

function renderManagement(page) {
  const head = $("tableHead");
  const body = $("tableBody");
  const empty = $("emptyMessage");

  $("managementTitle").textContent = page;
  $("addRecordButton").textContent = "+ Add " + page.slice(0, -1);

  const pageColumns = columns[page];

  head.innerHTML = `
    <tr>
      ${pageColumns.map(key => `<th>${escapeHTML(labels[key] || key)}</th>`).join("")}
      <th>Actions</th>
    </tr>
  `;

  const records = data[page];

  if (!records.length) {
    body.innerHTML = "";
    empty.classList.remove("d-none");
    return;
  }

  empty.classList.add("d-none");

  body.innerHTML = records.map(record => `
    <tr>
      ${pageColumns.map(key => {
        let value = record[key] || "";

        if (key === "amount") {
          value = "₹" + Number(value).toLocaleString("en-IN");
        }

        if (key === "status") {
          const badgeClass = value === "Approved"
            ? "success"
            : value === "Rejected" ? "danger" : "warning";

          return `<td><span class="badge text-bg-${badgeClass}">${escapeHTML(value)}</span></td>`;
        }

        if (key === "image") {
          return `<td>${value ? "Image added" : "No image"}</td>`;
        }

        return `<td>${escapeHTML(value)}</td>`;
      }).join("")}

      <td>
        <button class="btn btn-sm btn-outline-primary me-1"
          data-action="edit" data-id="${escapeHTML(record.id)}"
          title="Edit">
          <i class="bi bi-pencil"></i>
        </button>

        <button class="btn btn-sm btn-outline-danger"
          data-action="delete" data-id="${escapeHTML(record.id)}"
          title="Delete">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join("");
}

/* ---------------- ADD RECORD ---------------- */

$("addRecordButton").addEventListener("click", function() {
  openAddForm(currentPage);
});

function openAddForm(page) {
  if (!categories[page]) return;

  currentPage = page;
  editId = "";

  $("recordId").value = "";
  $("modalTitle").textContent = "Add " + page.slice(0, -1);
  $("formError").textContent = "";

  buildForm(page, null);
  recordModal.show();
}

/* ---------------- FORM BUILDER ---------------- */

function buildForm(page, record) {
  const fields = categories[page];

  $("formFields").innerHTML = fields.map(field => {
    const [key, label, type, options] = field;
    const value = record ? record[key] || "" : "";

    if (type === "textarea") {
      return `
        <div class="mb-3">
          <label class="form-label">${label}</label>
          <textarea class="form-control" name="${key}" rows="3" required>${escapeHTML(value)}</textarea>
        </div>`;
    }

    if (type === "select") {
      return `
        <div class="mb-3">
          <label class="form-label">${label}</label>
          <select class="form-select" name="${key}" required>
            <option value="">Select ${label}</option>
            ${options.map(option => `
              <option value="${escapeHTML(option)}"
                ${value === option ? "selected" : ""}>
                ${escapeHTML(option)}
              </option>
            `).join("")}
          </select>
        </div>`;
    }

    const required = key === "image" ? "" : "required";

    return `
      <div class="mb-3">
        <label class="form-label">${label}</label>
        <input class="form-control"
          type="${type}"
          name="${key}"
          value="${escapeHTML(value)}"
          ${required}
          ${type === "number" ? 'min="0"' : ""}>
      </div>`;
  }).join("");
}

/* ---------------- SAVE RECORD ---------------- */

$("recordForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const formData = new FormData(this);
  const record = {};

  categories[currentPage].forEach(field => {
    record[field[0]] = String(formData.get(field[0]) || "").trim();
  });

  if (
    currentPage === "Participants" ||
    currentPage === "Registrations" ||
    currentPage === "Volunteers"
  ) {
    if (record.phone && !/^[0-9]{10}$/.test(record.phone)) {
      $("formError").textContent = "Enter a valid 10-digit phone number.";
      return;
    }
  }

  if (currentPage === "Budget" && Number(record.amount) < 0) {
    $("formError").textContent = "Amount cannot be negative.";
    return;
  }

  if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
    $("formError").textContent = "Enter a valid email address.";
    return;
  }

  if (editId) {
    const index = data[currentPage].findIndex(item => item.id === editId);
    if (index !== -1) {
      record.id = editId;
      data[currentPage][index] = record;
    }
  } else {
    record.id = Date.now().toString();
    data[currentPage].unshift(record);
  }

  if (!saveData()) return;

  recordModal.hide();
  renderManagement(currentPage);
  renderDashboard();

  toast(editId ? "Record updated successfully." : "Record added successfully.");
  editId = "";
});

/* ---------------- EDIT / DELETE ---------------- */

$("tableBody").addEventListener("click", function(e) {
  const button = e.target.closest("button[data-action]");
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "edit") {
    const record = data[currentPage].find(item => item.id === id);
    if (!record) return;

    editId = id;
    $("recordId").value = id;
    $("modalTitle").textContent = "Edit " + currentPage.slice(0, -1);
    $("formError").textContent = "";

    buildForm(currentPage, record);
    recordModal.show();
  }

  if (action === "delete") {
    if (!confirm("Are you sure you want to delete this record?")) return;

    data[currentPage] = data[currentPage].filter(item => item.id !== id);

    if (!saveData()) return;

    renderManagement(currentPage);
    renderDashboard();
    toast("Record deleted successfully.");
  }
});

/* ---------------- START APPLICATION ---------------- */

checkAccount();

if (sessionStorage.getItem("campusflow_logged_in") === "true") {
  showAdmin();
}