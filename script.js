const employees = [
  { name: "Hanish", role: "Editor and Social Media Manager" },
  { name: "Azlam", role: "Editor" },
  { name: "Rizwan", role: "Camera Man" },
  { name: "Sarath", role: "Camera Man" },
  { name: "Aswathy", role: "Editor and Anchor" },
  { name: "Jeena", role: "Poster Designing and Anchor" },
  { name: "Sneha", role: "Anchor" }
];

const socialAccounts = [
  "Instagram Account 1",
  "Instagram Account 2",
  "YouTube Account 1",
  "YouTube Account 2",
  "Facebook Account 1",
  "Facebook Account 2"
];

const reportDate = document.getElementById("reportDate");
const employeeList = document.getElementById("employeeList");
const workEmployee = document.getElementById("workEmployee");
const workForm = document.getElementById("workForm");
const workLog = document.getElementById("workLog");
const socialGrid = document.getElementById("socialGrid");
const reportTable = document.getElementById("reportTable");
const presentCount = document.getElementById("presentCount");
const workCount = document.getElementById("workCount");
const videoCount = document.getElementById("videoCount");
const todayLabel = document.getElementById("todayLabel");
const liveClock = document.getElementById("liveClock");

const pad = value => String(value).padStart(2, "0");
const todayKey = () => new Date().toISOString().slice(0, 10);
const currentTime = () => {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

let activeDate = todayKey();
let data = loadData();

function defaultDay() {
  return {
    attendance: Object.fromEntries(employees.map(employee => [employee.name, { in: "", out: "" }])),
    works: [],
    social: Object.fromEntries(socialAccounts.map(account => [account, 0]))
  };
}

function loadData() {
  const saved = localStorage.getItem("newsroom-report-data");
  return saved ? JSON.parse(saved) : {};
}

function saveData() {
  localStorage.setItem("newsroom-report-data", JSON.stringify(data));
}

function getDay() {
  if (!data[activeDate]) {
    data[activeDate] = defaultDay();
  }
  return data[activeDate];
}

function updateClock() {
  const now = new Date();
  todayLabel.textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  liveClock.textContent = now.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function renderEmployeeOptions() {
  workEmployee.innerHTML = employees
    .map(employee => `<option value="${employee.name}">${employee.name}</option>`)
    .join("");
}

function renderAttendance() {
  const day = getDay();
  const template = document.getElementById("employeeTemplate");
  employeeList.innerHTML = "";

  employees.forEach(employee => {
    const card = template.content.firstElementChild.cloneNode(true);
    const record = day.attendance[employee.name] || { in: "", out: "" };
    card.querySelector(".avatar").textContent = employee.name.slice(0, 2).toUpperCase();
    card.querySelector("h3").textContent = employee.name;
    card.querySelector("p").textContent = employee.role;
    card.querySelector(".in-time").textContent = `In: ${record.in || "--"}`;
    card.querySelector(".out-time").textContent = `Out: ${record.out || "--"}`;
    card.querySelector(".in-btn").addEventListener("click", () => setAttendance(employee.name, "in"));
    card.querySelector(".out-btn").addEventListener("click", () => setAttendance(employee.name, "out"));
    employeeList.appendChild(card);
  });
}

function setAttendance(name, field) {
  const day = getDay();
  day.attendance[name][field] = currentTime();
  saveData();
  render();
}

function renderSocial() {
  const day = getDay();
  socialGrid.innerHTML = socialAccounts.map(account => `
    <article class="mini-count">
      <div>
        <h3>${account}</h3>
        <p>Videos posted today</p>
      </div>
      <div class="counter">
        <button type="button" data-social="${account}" data-action="minus">-</button>
        <strong>${day.social[account] || 0}</strong>
        <button type="button" data-social="${account}" data-action="plus">+</button>
      </div>
    </article>
  `).join("");

  socialGrid.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      const account = button.dataset.social;
      const direction = button.dataset.action === "plus" ? 1 : -1;
      day.social[account] = Math.max(0, (day.social[account] || 0) + direction);
      saveData();
      render();
    });
  });
}

function renderWorkLog() {
  const works = getDay().works;
  if (!works.length) {
    workLog.innerHTML = `<p class="empty-state">No work added for this date yet.</p>`;
    return;
  }

  workLog.innerHTML = works.slice().reverse().map(work => `
    <article class="log-item">
      <strong>${work.employee} - ${work.type} (${work.count})</strong>
      <p>${work.details}</p>
      <span>${work.time}</span>
    </article>
  `).join("");
}

function employeeWorkTotal(name) {
  return getDay().works
    .filter(work => work.employee === name)
    .reduce((total, work) => total + Number(work.count || 0), 0);
}

function renderTable() {
  const day = getDay();
  reportTable.innerHTML = employees.map(employee => {
    const record = day.attendance[employee.name] || { in: "", out: "" };
    const statusText = record.out ? "Left" : record.in ? "Present" : "Not in";
    const statusClass = record.out ? "left" : record.in ? "present" : "";
    return `
      <tr>
        <td><strong>${employee.name}</strong></td>
        <td>${employee.role}</td>
        <td>${record.in || "--"}</td>
        <td>${record.out || "--"}</td>
        <td>${employeeWorkTotal(employee.name)}</td>
        <td><span class="status ${statusClass}">${statusText}</span></td>
      </tr>
    `;
  }).join("");
}

function renderSummary() {
  const day = getDay();
  presentCount.textContent = Object.values(day.attendance).filter(record => record.in && !record.out).length;
  workCount.textContent = day.works.reduce((total, work) => total + Number(work.count || 0), 0);
  videoCount.textContent = Object.values(day.social).reduce((total, count) => total + Number(count || 0), 0);
}

function render() {
  renderAttendance();
  renderSocial();
  renderWorkLog();
  renderTable();
  renderSummary();
}

function downloadCsv() {
  const day = getDay();
  const rows = [
    ["Date", activeDate],
    [],
    ["Employee", "Role", "In Time", "Out Time", "Work Count", "Status"],
    ...employees.map(employee => {
      const record = day.attendance[employee.name] || { in: "", out: "" };
      const status = record.out ? "Left" : record.in ? "Present" : "Not in";
      return [employee.name, employee.role, record.in || "", record.out || "", employeeWorkTotal(employee.name), status];
    }),
    [],
    ["Work Log"],
    ["Employee", "Type", "Details", "Count", "Time"],
    ...day.works.map(work => [work.employee, work.type, work.details, work.count, work.time]),
    [],
    ["Social Media"],
    ["Account", "Videos Posted"],
    ...socialAccounts.map(account => [account, day.social[account] || 0])
  ];

  const csv = rows
    .map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `work-report-${activeDate}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

workForm.addEventListener("submit", event => {
  event.preventDefault();
  const details = document.getElementById("workDetails");
  const amount = document.getElementById("workAmount");
  const day = getDay();
  day.works.push({
    employee: workEmployee.value,
    type: document.getElementById("workType").value,
    details: details.value.trim() || "Work completed",
    count: Number(amount.value || 1),
    time: currentTime()
  });
  details.value = "";
  amount.value = "1";
  saveData();
  render();
});

reportDate.addEventListener("change", () => {
  activeDate = reportDate.value || todayKey();
  render();
});

document.getElementById("exportBtn").addEventListener("click", downloadCsv);
document.getElementById("resetBtn").addEventListener("click", () => {
  data[activeDate] = defaultDay();
  saveData();
  render();
});

reportDate.value = activeDate;
renderEmployeeOptions();
updateClock();
render();
setInterval(updateClock, 30000);
