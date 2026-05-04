// ===== ЗАГРУЗКА =====
document.addEventListener("DOMContentLoaded", () => {

  loadUser();
  loadTodaySchedule();
  setActiveNav();

});

// ===== USER DATA =====
function loadUser() {
  const name = localStorage.getItem("studentName") || "Student";
  const age = localStorage.getItem("studentAge") || "-";
  const grade = localStorage.getItem("studentClass") || "-";
  const photo = localStorage.getItem("studentPhoto");

  const nameEl = document.getElementById("name");
  if (nameEl) nameEl.textContent = name;

  document.getElementById("age").textContent = age;
  document.getElementById("grade").textContent = grade;

  const avatars = ["avatar", "avatarSmall"];

  avatars.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.src = photo || "https://i.imgur.com/1X6KQ9Z.png";
    }
  });
}

// ===== TASKS =====
function addTask() {
  const input = document.getElementById("taskInput");
  const text = input.value.trim();

  if (text === "") return;

  const task = document.createElement("div");
  task.className = "task";

  task.innerHTML = `
    <span onclick="toggleTask(this)">⬜ ${text}</span>
    <button onclick="deleteItem(this)">❌</button>
  `;

  document.getElementById("taskList").appendChild(task);

  // 🔥 ДОБАВЛЯЕМ В РАСПИСАНИЕ
  const schedule = JSON.parse(localStorage.getItem("schedule")) || {};
  const today = getTodayKey();

  if (!schedule[today]) {
    schedule[today] = [];
  }

  schedule[today].push({ subject: text });

  localStorage.setItem("schedule", JSON.stringify(schedule));

  // обновить блок
  loadTodaySchedule();

  input.value = "";
}

// ===== NOTES =====
function addNote() {
  const text = document.getElementById("noteInput").value.trim();
  const color = document.getElementById("colorSelect").value;

  if (text === "") return;

  const note = document.createElement("div");
  note.className = "note " + color;

  note.innerHTML = `
    ${text}
    <br>
    <button onclick="deleteItem(this)">❌</button>
  `;

  document.getElementById("notesList").appendChild(note);

  document.getElementById("noteInput").value = "";
}

// ===== НАВИГАЦИЯ ACTIVE =====
function setActiveNav() {
  const links = document.querySelectorAll("nav a");
  const currentPage = window.location.pathname.split("/").pop();

  links.forEach(link => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    }
  });
}

// ===== РАСПИСАНИЕ =====
// ===== РАСПИСАНИЕ =====

// получить всё расписание
function getSchedule() {
  return JSON.parse(localStorage.getItem("schedule")) || {};
}

// получить сегодняшний день (ТОЛЬКО MON–FRI)
function getTodayKey() {
  const days = ["mon","tue","wed","thu","fri"];
  let today = new Date().getDay(); // 0-6

  if (today === 0) today = 1; // воскресенье → понедельник
  if (today === 6) today = 5; // суббота → пятница

  return days[today - 1];
}

// показать расписание
function loadTodaySchedule() {
  const container = document.getElementById("todaySchedule");
  if (!container) return;

  const schedule = getSchedule();
  const today = getTodayKey();

  const lessons = schedule[today] || [];

  container.innerHTML = "";

  // ✅ 1. если есть задачи сегодня
  if (lessons.length > 0) {
    lessons.forEach(task => {
      const div = document.createElement("div");
      div.className = "item";
      div.textContent = `📌 ${task.subject}`;
      container.appendChild(div);
    });
    return;
  }

  // ✅ 2. если сегодня пусто — ищем любые задачи
  let found = false;

  for (let day in schedule) {
    if (schedule[day] && schedule[day].length > 0) {

      schedule[day].forEach(task => {
        const div = document.createElement("div");
        div.className = "item";
        div.textContent = `📌 ${task.subject}`;
        container.appendChild(div);
      });

      found = true;
      break;
    }
  }

  // ✅ 3. если вообще ничего нет
  if (!found) {
    container.innerHTML = "<p>📭 No tasks</p>";
  }
}



// ===== РЕДАКТИРОВАНИЕ =====
function editProfile() {
  const nameEl = document.getElementById("name");
  const ageEl = document.getElementById("age");
  const gradeEl = document.getElementById("grade");

  const currentName = nameEl.textContent;
  const currentAge = ageEl.textContent;
  const currentGrade = gradeEl.textContent;

  const name = prompt("Enter name:", currentName);
  const age = prompt("Enter age:", currentAge);
  const grade = prompt("Enter grade or course:", currentGrade);

  if (name !== null) localStorage.setItem("studentName", name);
  if (age !== null) localStorage.setItem("studentAge", age);
  if (grade !== null) localStorage.setItem("studentClass", grade);

  // уведомление всем страницам
  window.dispatchEvent(new Event("userUpdated"));

  loadUser();
}



// выбор фото
document.getElementById("avatar").addEventListener("click", () => {
  document.getElementById("photoInput").click();
});

document.getElementById("photoInput").addEventListener("change", function() {
  const file = this.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    const base64 = e.target.result;

    localStorage.setItem("studentPhoto", base64);

    // синхронизация
    window.dispatchEvent(new Event("userUpdated"));

    loadUser();
  };

  reader.readAsDataURL(file);
});

// внутри страницы
window.addEventListener("userUpdated", loadUser);

// между вкладками
window.addEventListener("storage", (e) => {
  if (e.key === "studentPhoto" || e.key === "studentName") {
    loadUser();
  }
});