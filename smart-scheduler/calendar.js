// Calendar Rendering and Navigation for Smart Scheduler

let currentDate = new Date();
let selectedDate = null;
let currentSchedules = [];

function formatDateLocal(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Render calendar with actual schedules from database
function renderCalendarWithSchedules(containerId, schedules) {
  currentSchedules = schedules;
  const container = document.getElementById(containerId);
  if (!container) return;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startingDay = firstDay.getDay();
  const today = new Date();

  // Calendar navigation
  let navHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <button class="btn btn-sm btn-secondary" onclick="changeMonth(-1)">
        <i class="fas fa-chevron-left"></i>
      </button>
      <h5 class="mb-0">${currentDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })}</h5>
      <button class="btn btn-sm btn-secondary" onclick="changeMonth(1)">
        <i class="fas fa-chevron-right"></i>
      </button>
    </div>
  `;

  // Calendar table
  let calendarHTML = `
    <table class="table table-bordered calendar-table">
      <thead>
        <tr>
          <th class="text-center">Sun</th>
          <th class="text-center">Mon</th>
          <th class="text-center">Tue</th>
          <th class="text-center">Wed</th>
          <th class="text-center">Thu</th>
          <th class="text-center">Fri</th>
          <th class="text-center">Sat</th>
        </tr>
      </thead>
      <tbody>
        <tr>
  `;

  // Empty cells for starting day
  for (let i = 0; i < startingDay; i++) {
    calendarHTML += '<td class="calendar-day empty"></td>';
  }

  // Days of the month
  for (let day = 1; day <= lastDay.getDate(); day++) {
  const dayDate = new Date(year, month, day);
  const dateStr = formatDateLocal(dayDate);

    // Check if this day has any schedules
    const daySchedules = schedules.filter((s) => s.date === dateStr);

    let dayClass = "calendar-day";
    if (dayDate.toDateString() === today.toDateString()) {
      dayClass += " today";
    }
    if (daySchedules.length > 0) {
      dayClass += " has-schedule";
    }

    const dayOfWeek = dayDate.getDay();
    if (dayOfWeek === 5 || dayOfWeek === 6) {
      dayClass += " offday";
    }

    calendarHTML += `
      <td class="${dayClass}" onclick="selectDate('${dateStr}', event)">
        <div class="day-number">${day}</div>
      </td>
    `;

    if ((startingDay + day) % 7 === 0 && day !== lastDay.getDate()) {
      calendarHTML += "</tr><tr>";
    }
  }

  // Empty cells for end of month
  const remainingCells = (7 - ((startingDay + lastDay.getDate()) % 7)) % 7;
  for (let i = 0; i < remainingCells; i++) {
    calendarHTML += '<td class="calendar-day empty"></td>';
  }

  calendarHTML += "</tr></tbody></table>";

  container.innerHTML = navHTML + calendarHTML;
}

// Change month
function changeMonth(delta) {
  currentDate.setMonth(currentDate.getMonth() + delta);
  renderCalendarWithSchedules("calendar", currentSchedules);
}

// Select a date
function selectDate(dateStr, eventObj) {
  selectedDate = dateStr;

  // Highlight selected date
  document.querySelectorAll(".calendar-day").forEach((el) => {
    el.classList.remove("selected");
  });

  if (eventObj && eventObj.currentTarget) {
    eventObj.currentTarget.classList.add("selected");
  }

  // Filter and display schedules for selected date
  if (typeof filterSchedulesByDate === "function") {
    filterSchedulesByDate(dateStr);
  }
}

// Legacy functions for compatibility
function renderCalendar(containerId, events, isCR = false) {
  renderCalendarWithSchedules(containerId, []);
}

function navigateToDate(dateStr) {
  selectDate(dateStr);
}

function previousMonth() {
  changeMonth(-1);
}

function nextMonth() {
  changeMonth(1);
}

// Export functions
window.renderCalendarWithSchedules = renderCalendarWithSchedules;
window.selectDate = selectDate;
window.changeMonth = changeMonth;
window.renderCalendar = renderCalendar;
window.navigateToDate = navigateToDate;
window.previousMonth = previousMonth;
window.nextMonth = nextMonth;
