// Mock Data for Smart Scheduler (simulates backend data)

// Mock events for calendar (offdays, exams, assignments)
const mockEvents = [
  { date: new Date('2025-10-15'), type: 'Offday', description: 'Holiday', color: 'red' },
  { date: new Date('2025-10-20'), type: 'Exam', description: 'Midterm', color: 'blue' },
  { date: new Date('2025-10-25'), type: 'Assignment', description: 'Report Due', color: 'black' }
];

// Mock schedules
const mockSchedules = [
  { date: new Date('2025-10-09'), time: '9:00 AM', subject: 'Math', teacher: 'Dr. Smith', isConfirmed: true },
  { date: new Date('2025-10-10'), time: '10:00 AM', subject: 'Physics', teacher: 'Dr. Johnson', isConfirmed: false }
];

// Mock notices
const mockNotices = [
  { id: 1, text: 'Department meeting on Oct 15', date: '2025-10-08' }
];

// Mock notifications
const mockNotifications = [
  { id: 1, message: 'Schedule updated for Oct 10', type: 'summary' }
];

// Mock valid emails
const mockValidEmails = ['student@example.com', 'faculty@example.com'];

// Load student dashboard
function loadStudentDashboard() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  document.querySelector('h2').textContent = `Student Dashboard - Batch ${user.batchId}`;
  renderCalendar('calendar', mockEvents, user.isCR);
  renderScheduleForDate(new Date()); // Today's schedule
  renderDeadlines();
  renderNotices('noticesList');
  renderNotifications('notifications');

  if (user.isCR) {
    document.getElementById('crEditPanel').style.display = 'block';
  }
}

// Render deadlines (from events)
function renderDeadlines() {
  const deadlinesList = document.getElementById('deadlinesList');
  const upcoming = mockEvents.filter(e => e.date > new Date()).slice(0, 5);
  deadlinesList.innerHTML = upcoming.map(e => `<li class="list-group-item">${e.description} - ${e.date.toDateString()}</li>`).join('') || '<li class="list-group-item">No upcoming deadlines.</li>';
}

// Render notices
function renderNotices(containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = mockNotices.map(n => `<li class="list-group-item">${n.text} <small class="text-muted">(${n.date})</small></li>`).join('');
}

// Render notifications
function renderNotifications(containerId) {
  const container = document.getElementById(containerId);
  if (mockNotifications.length === 0) {
    container.style.display = 'none';
    return;
  }
  container.innerHTML = mockNotifications.map(n => `<div class="alert alert-info">${n.message}</div>`).join('');
  container.style.display = 'block';
}

// Load faculty dashboard
function loadFacultyDashboard() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user || user.role !== 'faculty') {
    window.location.href = 'index.html';
    return;
  }

  // Populate batch select
  const select = document.getElementById('batchSelect');
  select.innerHTML = mockBatches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');

  renderCalendar('facultyCalendar', mockEvents, false);
  renderFacultySchedule();
  renderNotices('facultyNoticesList');
  renderNotifications('facultyNotifications');
}

// Render faculty schedule
function renderFacultySchedule() {
  const list = document.getElementById('facultyScheduleList');
  const facultySchedules = mockSchedules.filter(s => s.teacher === 'Dr. Smith'); // Mock for demo
  list.innerHTML = facultySchedules.map(s => `<li class="list-group-item">${s.time} - ${s.subject} ${s.isConfirmed ? '(Confirmed)' : '(Pending Confirmation)'}</li>`).join('') || '<li class="list-group-item">No classes today.</li>';
}

// Switch batch for faculty
function switchBatch() {
  const batchId = document.getElementById('batchSelect').value;
  if (batchId) {
    showInfo(`Switched to Batch ${batchId}`);
    // In real app, reload batch-specific data
  }
}

// Open contact CR modal
function openContactCR() {
  const modal = new bootstrap.Modal(document.getElementById('contactModal'));
  modal.show();
}

// Send message to CR (mock)
function sendMessageToCR() {
  const message = document.getElementById('crMessage').value;
  if (message) {
    showSuccess('Message sent to CR!');
    bootstrap.Modal.getInstance(document.getElementById('contactModal')).hide();
  } else {
    showError('Please enter a message.');
  }
}

// Load admin dashboard
function loadAdminDashboard() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user || user.role !== 'admin') {
    window.location.href = 'index.html';
    return;
  }

  // Populate selects
  const studentSelect = document.getElementById('studentBatchSelect');
  studentSelect.innerHTML = mockBatches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');

  const facultySelect = document.getElementById('facultyBatchSelect');
  facultySelect.innerHTML = mockBatches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');

  renderValidEmails();
  renderNotices('adminNoticesList');
}

// Load student view for admin
function loadStudentView() {
  const batchId = document.getElementById('studentBatchSelect').value;
  if (batchId) {
    document.getElementById('studentView').innerHTML = `<p>Viewing Student Dashboard for Batch ${batchId}</p>`;
    // In real app, embed or load iframe-like view
  }
}

// Load faculty view for admin
function loadFacultyView() {
  const batchId = document.getElementById('facultyBatchSelect').value;
  if (batchId) {
    document.getElementById('facultyView').innerHTML = `<p>Viewing Faculty Dashboard for Batch ${batchId}</p>`;
    // In real app, embed or load iframe-like view
  }
}

// Manage valid emails (mock)
function addValidEmail() {
  const email = document.getElementById('newEmail').value;
  if (email) {
    mockValidEmails.push(email);
    localStorage.setItem('mockValidEmails', JSON.stringify(mockValidEmails));
    showSuccess(`Added ${email}`);
    renderValidEmails();
    document.getElementById('newEmail').value = '';
  }
}

function removeValidEmail() {
  const email = prompt('Enter email to remove:');
  if (email && mockValidEmails.includes(email)) {
    mockValidEmails = mockValidEmails.filter(e => e !== email);
    localStorage.setItem('mockValidEmails', JSON.stringify(mockValidEmails));
    showSuccess(`Removed ${email}`);
    renderValidEmails();
  } else {
    showError('Email not found.');
  }
}

function renderValidEmails() {
  const list = document.getElementById('validEmailsList');
  list.innerHTML = mockValidEmails.map(e => `<li class="list-group-item">${e}</li>`).join('');
}

// Add notice (mock)
function addNotice() {
  const notice = document.getElementById('newNotice').value;
  if (notice) {
    mockNotices.push({ id: mockNotices.length + 1, text: notice, date: new Date().toISOString().split('T')[0] });
    localStorage.setItem('mockNotices', JSON.stringify(mockNotices));
    showSuccess('Notice added!');
    renderNotices('adminNoticesList');
    document.getElementById('newNotice').value = '';
  }
}

// Load mock data from localStorage on app start
function loadMockData() {
  const savedUsers = localStorage.getItem('mockUsers');
  if (savedUsers) mockUsers = JSON.parse(savedUsers);

  const savedEmails = localStorage.getItem('mockValidEmails');
  if (savedEmails) mockValidEmails = JSON.parse(savedEmails);

  const savedNotices = localStorage.getItem('mockNotices');
  if (savedNotices) mockNotices = JSON.parse(savedNotices);
}

// Call on load
loadMockData();