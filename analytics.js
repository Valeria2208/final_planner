// ===== STORAGE =====
const STORAGE_KEY = "tasks";

function getTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}



// ===== ПРОФИЛЬ =====
function loadUser() {
  const name = localStorage.getItem("studentName");
  const photo = localStorage.getItem("studentPhoto");

  const username = document.getElementById("username");
  const avatar = document.getElementById("avatar");

  if (username) username.textContent = name || "Student";

  if (avatar) {
    avatar.src = (photo && photo !== "default-avatar")
      ? photo
      : "https://i.imgur.com/1X6KQ9Z.png";
  }

}



// ===== ДАТА (ВАЖНО) =====
function parseLocalDate(deadline) {
  if (!deadline || typeof deadline !== "string") return null;

  const parts = deadline.trim().split(" ");
  if (parts.length !== 2) return null;

  const [datePart, timePart] = parts;

  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  if ([year, month, day, hour, minute].some(n => isNaN(n))) return null;

  return new Date(year, month - 1, day, hour, minute, 0);
}

// ===== CANVAS =====
let donut, bar;

// ===== РЕАЛЬНАЯ СТАТИСТИКА =====
function getRealStats() {
  const tasks = getTasks();

  if (tasks.length === 0) return [0, 0, 0, 0];

  let study = 0, exam = 0, project = 0, personal = 0;

  tasks.forEach(t => {
    switch (t.type) {
      case "study": study++; break;
      case "exam": exam++; break;
      case "project": project++; break;
      default: personal++;
    }
  });

  const total = tasks.length;

  return [
    Math.round(study / total * 100),
    Math.round(exam / total * 100),
    Math.round(project / total * 100),
    Math.round(personal / total * 100)
  ];
}

// ===== ЛЕГЕНДА =====
function updateLegend(data) {
  const s = document.getElementById("studyText");
  const e = document.getElementById("examText");
  const p = document.getElementById("projectText");
  const pe = document.getElementById("personalText");

  if (s) s.textContent = "Study " + data[0] + "%";
  if (e) e.textContent = "Exam " + data[1] + "%";
  if (p) p.textContent = "Project " + data[2] + "%";
  if (pe) pe.textContent = "Personal " + data[3] + "%";
}

// ===== DONUT =====
function drawDonut(data) {
  if (!donut) return;

  let progress = 0;

  function animate() {
    donut.clearRect(0, 0, 220, 220);

    let colors = ["#2F80ED", "#EB5757", "#27AE60", "#F2C94C"];
    let start = -Math.PI / 2;

    data.forEach((value, i) => {
      let angle = (value / 100) * 2 * Math.PI * progress;

      donut.beginPath();
      donut.arc(110, 110, 80, start, start + angle);
      donut.strokeStyle = colors[i];
      donut.lineWidth = 40;
      donut.lineCap = "round";
      donut.stroke();

      start += (value / 100) * 2 * Math.PI;
    });

    progress += 0.04;

    if (progress <= 1) {
      requestAnimationFrame(animate);
    }
  }

  animate();
  updateLegend(data);
}

// ===== BAR (ПО ДНЯМ) =====
function getWeeklyStats() {
  const tasks = getTasks();

  const daysMap = {
    mon: 0,
    tue: 1,
    wed: 2,
    thu: 3,
    fri: 4
  };

  const days = [0, 0, 0, 0, 0];

  tasks.forEach(t => {
    if (!t.completed) return; // считаем только выполненные

    const index = daysMap[t.day];
    if (index !== undefined) {
      days[index]++;
    }
  });

  return days;
}

function drawBars(data) {
  if (!bar) return;

  let progress = 0;

  function animate() {
    bar.clearRect(0, 0, 500, 220);

    data.forEach((value, i) => {
      let x = i * 90 + 40;
      let height = value * 30 * progress;
      let y = 200 - height;

      bar.fillStyle = "#7a5524";
      bar.fillRect(x, y, 50, height);
    });

    progress += 0.04;

    if (progress <= 1) {
      requestAnimationFrame(animate);
    }
  }

  animate();
}

// ===== ОБНОВЛЕНИЕ =====
function updateCharts() {
  const stats = getRealStats();
  drawDonut(stats);

  const weekly = getWeeklyStats();
  drawBars(weekly);
}

// ===== СТАРТ =====
document.addEventListener("DOMContentLoaded", () => {

  const donutCanvas = document.getElementById("donutChart");
  const barCanvas = document.getElementById("barChart");

  donut = donutCanvas ? donutCanvas.getContext("2d") : null;
  bar = barCanvas ? barCanvas.getContext("2d") : null;

  // ===== АВАТАР =====
  const avatar = document.getElementById("avatar");
  const photo = localStorage.getItem("studentPhoto");

  if (avatar) {
    avatar.src = (photo && photo.startsWith("data:image"))
      ? photo
      : "https://via.placeholder.com/40";
  }

  // ===== RADIO (если будешь использовать позже) =====
  document.querySelectorAll("input[name='progress']").forEach(radio => {
    radio.addEventListener("change", () => {
      updateCharts();
    });
  });

  // ===== СИНХРОНИЗАЦИЯ =====
  window.addEventListener("tasksUpdated", updateCharts);

  window.addEventListener("storage", (e) => {
    if (e.key === "tasks") {
      updateCharts();
    }
  });

  // ===== ПЕРВЫЙ РЕНДЕР =====
  updateCharts();
});

// ===== ACTIVE LINK =====
const links = document.querySelectorAll("nav a");
const currentPage = window.location.pathname.split("/").pop();

links.forEach(link => {
  if (link.getAttribute("href") === currentPage) {
    link.classList.add("active");
  }
});

// ===== FOCUS TIME =====
let focusInterval = null;
let focusSeconds = 0;

// формат
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
}

// старт
document.getElementById("startFocus").addEventListener("click", () => {
  if (focusInterval) return;

  focusInterval = setInterval(() => {
    focusSeconds++;
    document.getElementById("focusTime").textContent = formatTime(focusSeconds);
  }, 1000);
});

// стоп
document.getElementById("stopFocus").addEventListener("click", () => {
  clearInterval(focusInterval);
  focusInterval = null;

  saveFocusTime(focusSeconds);
  focusSeconds = 0;
});


data.forEach((value, i) => {
  let x = i * 90 + 40;

  let safeValue = value || 0.2; // 👈 чтобы было видно даже 0

  let height = safeValue * 30 * progress;
  let y = 200 - height;

  bar.fillStyle = "#7a5524";
  bar.fillRect(x, y, 50, height);
});