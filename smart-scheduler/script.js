// =============================================
// Smart Scheduler - Enhanced JavaScript
// =============================================

const API_BASE = "http://localhost/smart-scheduler/";
let currentUser = null;

// ==================== Navigation ====================
function goToLogin(role) {
  localStorage.setItem("intendedRole", role);
  window.location.href = "login.html";
}

function goToRegister() {
  window.location.href = "register.html";
}

// ==================== Registration ====================
async function handleRegister(event) {
  event.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;
  const role = document.getElementById("userRole").value;
  console.log(role);

  // Validation
  if (!fullName || !email || !password || !role) {
    showErrorInForm("registerError", "All fields are required");
    return;
  }

  if (password.length < 6) {
    showErrorInForm("registerError", "Password must be at least 6 characters");
    return;
  }

  // Show loading
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML =
    '<i class="fas fa-spinner fa-spin me-2"></i>Registering...';

  try {
    const response = await fetch(`${API_BASE}register.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password, role }),
      credentials: "include",
    });

    const data = await response.json();

    if (data.msg === "Registration successful") {
      currentUser = data.user;
      localStorage.setItem("currentUser", JSON.stringify(data.user));
      showSuccessInForm(
        "registerSuccess",
        "Registration successful! Redirecting..."
      );
      hideErrorInForm("registerError");

      setTimeout(() => {
        redirectToDashboard(data.user.role, data.user.isCR);
      }, 1500);
    } else {
      showErrorInForm("registerError", data.msg);
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  } catch (err) {
    console.error("Registration error:", err);
    showErrorInForm(
      "registerError",
      "Registration failed. Please check if the server is running."
    );
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

// ==================== Login ====================
async function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    showErrorInForm("loginError", "Email and password are required");
    return;
  }

  // Show loading
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML =
    '<i class="fas fa-spinner fa-spin me-2"></i>Logging in...';

  try {
    const response = await fetch(`${API_BASE}login.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      credentials: "include",
    });

    const data = await response.json();

    if (data.msg === "Login successful") {
      currentUser = data.user;
      localStorage.setItem("currentUser", JSON.stringify(data.user));
      showSuccessInForm("loginSuccess", "Login successful! Redirecting...");
      hideErrorInForm("loginError");

      setTimeout(() => {
        redirectToDashboard(data.user.role, data.user.isCR);
      }, 1000);
    } else {
      showErrorInForm("loginError", data.msg);
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  } catch (err) {
    console.error("Login error:", err);
    showErrorInForm(
      "loginError",
      "Login failed. Please check if the server is running."
    );
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

// ==================== Dashboard Redirect ====================
function redirectToDashboard(role, isCR = false) {
  console.log("Redirecting for role:", role, "isCR:", isCR);

  if (role === "admin") {
    window.location.href = "admin-dashboard.html";
  } else if (role === "faculty") {
    window.location.href = "faculty-dashboard.html";
  } else {
    window.location.href = "student-dashboard.html";
  }
}

// ==================== Role Validation ====================
function validateRole(expectedRole) {
  currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
  console.log(
    "Validating role - Expected:",
    expectedRole,
    "Current:",
    currentUser.role
  );

  if (!currentUser.role || currentUser.role !== expectedRole) {
    showErrorNotification("Access denied - wrong role");
    setTimeout(() => (window.location.href = "index.html"), 2000);
    return false;
  }
  return true;
}

// ==================== Schedule Management ====================
async function loadSchedules(containerId, batchId = 1) {
  try {
    const response = await fetch(`${API_BASE}schedules.php?batchId=${batchId}`, {
      credentials: "include",
    });
    const schedules = await response.json();
    const list = document.getElementById(containerId);

    if (!list) return;

    if (schedules.length === 0) {
      list.innerHTML =
        '<li class="list-group-item text-center text-muted"><i class="fas fa-info-circle me-2"></i>No schedules available.</li>';
      return;
    }

    list.innerHTML = schedules
      .map(
        (s) => `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <div>
          <i class="fas fa-clock me-2 text-primary"></i>
          <strong>${s.time}</strong> - ${s.subject}
          <br>
          <small class="text-muted">
            <i class="fas fa-user me-1"></i>${s.teacher} | 
            <i class="fas fa-calendar me-1"></i>${s.date}
            ${
              s.isConfirmed
                ? '<span class="badge bg-success ms-2">Confirmed</span>'
                : '<span class="badge bg-warning text-dark ms-2">Pending</span>'
            }
          </small>
        </div>
        <button class="btn btn-sm btn-warning" onclick="openEditModal(${
          s.scheduleId
        }, '${s.teacher}', '${s.date}', '${s.time}', '${s.subject}')">
          <i class="fas fa-edit"></i> Edit
        </button>
      </li>
    `
      )
      .join("");
  } catch (err) {
    console.error("Schedules load error:", err);
    const list = document.getElementById(containerId);
    if (list) {
      list.innerHTML =
        '<li class="list-group-item text-center text-danger"><i class="fas fa-exclamation-triangle me-2"></i>Failed to load schedules</li>';
    }
  }
}

function openEditModal(scheduleId, teacher, date, time, subject) {
  document.getElementById("editScheduleId").value = scheduleId;
  document.getElementById("editTeacher").value = teacher;
  document.getElementById("editDate").value = date;
  document.getElementById("editTime").value = time;
  document.getElementById("editSubject").value = subject;

  const modal = new bootstrap.Modal(document.getElementById("editModal"));
  modal.show();
}

async function editSchedule(event) {
  event.preventDefault();

  const formData = {
    scheduleId: document.getElementById("editScheduleId").value,
    teacher: document.getElementById("editTeacher").value,
    date: document.getElementById("editDate").value,
    time: document.getElementById("editTime").value,
    subject: document.getElementById("editSubject").value,
  };

  try {
    const response = await fetch(`${API_BASE}edit_schedule.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
      credentials: "include",
    });
    const data = await response.json();

    if (data.msg === "Schedule updated" || data.success) {
      showSuccessNotification("Schedule updated successfully!");
      bootstrap.Modal.getInstance(document.getElementById("editModal")).hide();

      const user = JSON.parse(localStorage.getItem("currentUser"));
      const batchId = user.batchId || 1;

      // Refresh with calendar if function exists
      if (typeof loadSchedulesWithCalendar === "function") {
        loadSchedulesWithCalendar(batchId);
      } else if (document.getElementById("scheduleList")) {
        loadSchedules("scheduleList", batchId);
      } else if (document.getElementById("facultyScheduleList")) {
        loadSchedules("facultyScheduleList", batchId);
      } else if (document.getElementById("schedulesList")) {
        loadSchedules("schedulesList", batchId);
      }
    } else {
      showErrorNotification(data.msg);
    }
  } catch (err) {
    console.error("Edit schedule error:", err);
    showErrorNotification("Failed to update schedule");
  }
}

// ==================== Admin Functions ====================
async function addSchedule(event) {
  event.preventDefault();

  const formData = {
    batchId: document.getElementById("batchId").value,
    teacher: document.getElementById("teacher").value,
    date: document.getElementById("date").value,
    time: document.getElementById("time").value,
    subject: document.getElementById("subject").value,
  };

  try {
    const response = await fetch(`${API_BASE}add_schedule.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
      credentials: "include",
    });
    const data = await response.json();

    if (data.msg === "Schedule added") {
      showSuccessNotification("Schedule added successfully!");
      document.getElementById("addScheduleForm").reset();
      // Refresh with calendar if function exists
      if (typeof loadSchedulesWithCalendar === "function") {
        loadSchedulesWithCalendar(formData.batchId);
      } else {
        loadSchedules("schedulesList", formData.batchId);
      }
    } else {
      showErrorNotification(data.msg);
    }
  } catch (err) {
    console.error("Add schedule error:", err);
    showErrorNotification("Failed to add schedule");
  }
}

async function addEmail(event) {
  event.preventDefault();

  const email = document.getElementById("newEmail").value.trim();
  const role = document.getElementById("newRole").value;

  try {
    const response = await fetch(`${API_BASE}add_email.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
      credentials: "include",
    });
    const data = await response.json();

    if (data.msg === "Email added") {
      showSuccessNotification("Email added successfully!");
      document.getElementById("addEmailForm").reset();
      loadValidEmails();
    } else {
      showErrorNotification(data.msg);
    }
  } catch (err) {
    console.error("Add email error:", err);
    showErrorNotification("Failed to add email");
  }
}

async function removeEmail(event) {
  event.preventDefault();

  const email = document.getElementById("removeEmail").value.trim();

  try {
    const response = await fetch(`${API_BASE}remove_email.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      credentials: "include",
    });
    const data = await response.json();

    if (data.msg === "Email removed") {
      showSuccessNotification("Email removed successfully!");
      document.getElementById("removeEmailForm").reset();
      loadValidEmails();
    } else {
      showErrorNotification(data.msg);
    }
  } catch (err) {
    console.error("Remove email error:", err);
    showErrorNotification("Failed to remove email");
  }
}

async function loadValidEmails() {
  try {
    const response = await fetch(`${API_BASE}valid_emails.php`, {
      credentials: "include",
    });
    const emails = await response.json();
    const list = document.getElementById("validEmailsList");

    if (!list) return;

    if (emails.length === 0) {
      list.innerHTML =
        '<li class="list-group-item text-center text-muted">No valid emails.</li>';
      return;
    }

    list.innerHTML = emails
      .map(
        (e) => `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <div>
          <i class="fas fa-envelope me-2 text-primary"></i>${e.email}
          <span class="badge bg-info ms-2">${e.role}</span>
        </div>
        <button class="btn btn-sm btn-danger" onclick="removeEmailDirect('${e.email}')">
          <i class="fas fa-trash"></i> Remove
        </button>
      </li>
    `
      )
      .join("");
  } catch (err) {
    console.error("Load emails error:", err);
    showErrorNotification("Failed to load emails");
  }
}

async function removeEmailDirect(email) {
  if (!confirm(`Are you sure you want to remove ${email}?`)) return;

  try {
    const response = await fetch(`${API_BASE}remove_email.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();

    if (data.msg === "Email removed") {
      showSuccessNotification("Email removed successfully!");
      loadValidEmails();
    } else {
      showErrorNotification(data.msg);
    }
  } catch (err) {
    console.error("Remove direct error:", err);
    showErrorNotification("Failed to remove email");
  }
}

// ==================== Utility Functions ====================
function logout() {
  if (confirm("Are you sure you want to logout?")) {
    localStorage.removeItem("currentUser");
    currentUser = null;
    window.location.href = "index.html";
  }
}

function switchBatch() {
  const batchId = document.getElementById("batchSelect").value;
  if (batchId) {
    loadSchedules("scheduleList", batchId);
  }
}

// ==================== Alert Functions ====================
function showSuccessNotification(msg) {
  const alert = document.createElement("div");
  alert.className = "alert alert-success notification shadow-lg";
  alert.innerHTML = `<i class="fas fa-check-circle me-2"></i>${msg}`;
  document.body.appendChild(alert);
  setTimeout(() => alert.remove(), 4000);
}

function showErrorNotification(msg) {
  const alert = document.createElement("div");
  alert.className = "alert alert-danger notification shadow-lg";
  alert.innerHTML = `<i class="fas fa-exclamation-triangle me-2"></i>${msg}`;
  document.body.appendChild(alert);
  setTimeout(() => alert.remove(), 5000);
}

function showErrorInForm(elementId, msg) {
  const errorDiv = document.getElementById(elementId);
  const messageSpan = errorDiv.querySelector("#errorMessage") || errorDiv;

  if (messageSpan !== errorDiv) {
    messageSpan.textContent = msg;
  } else {
    errorDiv.innerHTML = `<i class="fas fa-exclamation-triangle me-2"></i>${msg}`;
  }

  errorDiv.style.display = "block";
}

function showSuccessInForm(elementId, msg) {
  const successDiv = document.getElementById(elementId);
  const messageSpan = successDiv.querySelector("#successMessage") || successDiv;

  if (messageSpan !== successDiv) {
    messageSpan.textContent = msg;
  } else {
    successDiv.innerHTML = `<i class="fas fa-check-circle me-2"></i>${msg}`;
  }

  successDiv.style.display = "block";
}

function hideErrorInForm(elementId) {
  const errorDiv = document.getElementById(elementId);
  if (errorDiv) {
    errorDiv.style.display = "none";
  }
}

// ==================== Event Listeners ====================
document.addEventListener("DOMContentLoaded", function () {
  // Login form
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  // Register form
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", handleRegister);
  }

  // Edit schedule form
  const editForm = document.getElementById("editScheduleForm");
  if (editForm) {
    editForm.addEventListener("submit", editSchedule);
  }

  // Add schedule form
  const addForm = document.getElementById("addScheduleForm");
  if (addForm) {
    addForm.addEventListener("submit", addSchedule);
  }

  // Add email form
  const addEmailForm = document.getElementById("addEmailForm");
  if (addEmailForm) {
    addEmailForm.addEventListener("submit", addEmail);
  }

  // Remove email form
  const removeEmailForm = document.getElementById("removeEmailForm");
  if (removeEmailForm) {
    removeEmailForm.addEventListener("submit", removeEmail);
  }
});
