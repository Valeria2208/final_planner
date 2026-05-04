// ===== ЗАГРУЗКА =====
document.addEventListener("DOMContentLoaded", () => {
  loadUser();

  const savedDay = localStorage.getItem("currentDay") || "mon";
  showDay(savedDay);
});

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

// ===== ХРАНИЛИЩЕ =====
function getTasks() {
  return JSON.parse(localStorage.getItem("tasks")) || [];
}

function saveTasks(tasks) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ===== ДОБАВЛЕНИЕ (БЕЗ ДАТЫ И БЕЗ ОШИБОК) =====
function addTask() {
  const text = document.getElementById("taskInput").value.trim();
  const day = document.getElementById("daySelect").value;
  const type = document.getElementById("categorySelect").value;

  if (!text) {
    alert("Введите задачу");
    return;
  }

  const tasks = getTasks();

  const newTask = {
    id: Date.now().toString(),
    subject: text,
    day: day,
    type: type,
    completed: false
  };

  tasks.push(newTask);
  saveTasks(tasks);

  // ===== SCHEDULE =====
  let schedule = JSON.parse(localStorage.getItem("schedule")) || {};

  if (!schedule[day]) {
    schedule[day] = [];
  }

  schedule[day].push({
    id: newTask.id,
    subject: text
  });

  localStorage.setItem("schedule", JSON.stringify(schedule));
  localStorage.setItem("currentDay", day);

  document.getElementById("taskInput").value = "";

  showDay(day);

setActiveDay(["mon","tue","wed","thu","fri"].indexOf(day));
}

// ===== УДАЛЕНИЕ =====
function deleteTask(id) {
  let tasks = getTasks();

  const taskToDelete = tasks.find(t => t.id === id);

  tasks = tasks.filter(t => t.id !== id);
  saveTasks(tasks);

  // ===== УДАЛЕНИЕ ИЗ SCHEDULE =====
  let schedule = JSON.parse(localStorage.getItem("schedule")) || {};

  if (taskToDelete && schedule[taskToDelete.day]) {
    schedule[taskToDelete.day] = schedule[taskToDelete.day].filter(
      s => s.id !== id
    );
  }

  localStorage.setItem("schedule", JSON.stringify(schedule));

  const currentDay = localStorage.getItem("currentDay") || "mon";
  showDay(currentDay);
}

// ===== ПОКАЗ (БЕЗ ДАТЫ, С ЗАЩИТОЙ ОТ СТАРЫХ ДАННЫХ) =====
function showDay(day) {
  const container = document.getElementById("scheduleContent");
  if (!container) return;

  const tasks = getTasks().filter(t => t.day === day);

  container.innerHTML = "";

  if (tasks.length === 0) {
    container.innerHTML = "<p style='text-align:center; padding:20px;'>📭 There are no tasks for this day</p>";
    return;
  }

  tasks.forEach(task => {
    const div = document.createElement("div");

    div.style.cssText = `
      padding:10px;
      margin:8px 0;
      border-radius:8px;
      background:${getColor(task.type)};
      color:white;
    `;

    div.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          ${task.subject || "Без названия"} (${task.type || "—"})
        </div>
        <button onclick="deleteTask('${task.id}')" style="background:rgba(0,0,0,0.3); border:none; color:white; padding:5px 12px; border-radius:5px; cursor:pointer;">
          Delete
        </button>
      </div>
    `;

    container.appendChild(div);
  });
}

// ===== ЦВЕТА =====
function getColor(type) {
  const colors = {
    study: "#2F80ED",
    exam: "#EB5757",
    project: "#27AE60",
    personal: "#F2C94C"
  };
  return colors[type] || "#999";
}






function setActiveDay(dayIndex) {
  const buttons = document.querySelectorAll(".days button");

  buttons.forEach((btn, i) => {
    btn.classList.remove("active-day");

    if (i === dayIndex) {
      btn.classList.add("active-day");
    }
  });

  // сохраняем выбранный день
  localStorage.setItem("currentDayIndex", dayIndex);
}


document.querySelectorAll(".days button").forEach((btn, index) => {
  btn.addEventListener("click", () => {
    setActiveDay(index);
  });
});


document.addEventListener("DOMContentLoaded", () => {

  let savedDay = localStorage.getItem("currentDayIndex");

  if (savedDay !== null) {
    setActiveDay(Number(savedDay));
  } else {
    // если нет сохранённого — ставим текущий день недели
    let today = new Date().getDay(); // 0-6

    if (today === 0) today = 6;
    else today -= 1; // делаем Monday = 0

    if (today >= 0 && today < 5) {
      setActiveDay(today);
    }
  }

});