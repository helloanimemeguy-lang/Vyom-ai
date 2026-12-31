(function () {
  "use strict";

  var STORAGE_KEY = "task-manager.tasks.v1";
  var THEME_KEY = "task-manager.theme";

  var form = document.getElementById("task-form");
  var input = document.getElementById("task-input");
  var list = document.getElementById("task-list");
  var emptyState = document.getElementById("empty-state");
  var countLabel = document.getElementById("task-count");
  var clearDoneBtn = document.getElementById("clear-done");
  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter-btn")
  );
  var themeToggle = document.getElementById("theme-toggle");
  var themeIcon = document.getElementById("theme-icon");

  var tasks = loadTasks();
  var currentFilter = "all";

  function loadTasks() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (t) {
          return t && typeof t.text === "string";
        })
        .map(function (t) {
          return {
            id: typeof t.id === "string" ? t.id : createId(),
            text: t.text,
            done: Boolean(t.done)
          };
        });
    } catch (err) {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      /* storage unavailable: keep working in memory */
    }
  }

  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function getVisibleTasks() {
    if (currentFilter === "active") {
      return tasks.filter(function (t) {
        return !t.done;
      });
    }
    if (currentFilter === "done") {
      return tasks.filter(function (t) {
        return t.done;
      });
    }
    return tasks;
  }

  function render() {
    var visible = getVisibleTasks();
    list.textContent = "";

    visible.forEach(function (task) {
      var li = document.createElement("li");
      li.className = "task" + (task.done ? " is-done" : "");
      li.dataset.id = task.id;

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "task__checkbox";
      checkbox.checked = task.done;
      checkbox.setAttribute(
        "aria-label",
        task.done ? "Mark as not done" : "Mark as done"
      );
      checkbox.addEventListener("change", function () {
        toggleTask(task.id);
      });

      var text = document.createElement("span");
      text.className = "task__text";
      text.textContent = task.text;

      var del = document.createElement("button");
      del.type = "button";
      del.className = "task__delete";
      del.textContent = "×";
      del.setAttribute("aria-label", "Delete task");
      del.title = "Delete task";
      del.addEventListener("click", function () {
        deleteTask(task.id);
      });

      li.appendChild(checkbox);
      li.appendChild(text);
      li.appendChild(del);
      list.appendChild(li);
    });

    var total = tasks.length;
    var remaining = tasks.filter(function (t) {
      return !t.done;
    }).length;

    emptyState.hidden = visible.length > 0;
    if (total === 0) {
      emptyState.textContent = "No tasks yet. Add your first task above.";
    } else if (visible.length === 0) {
      emptyState.textContent =
        currentFilter === "active"
          ? "No active tasks. Nice work!"
          : "No completed tasks yet.";
    }

    countLabel.textContent =
      total === 0
        ? "0 tasks"
        : remaining + " of " + total + (total === 1 ? " task left" : " tasks left");

    clearDoneBtn.disabled = !tasks.some(function (t) {
      return t.done;
    });
  }

  function addTask(text) {
    var trimmed = text.trim();
    if (!trimmed) return;
    tasks.unshift({ id: createId(), text: trimmed, done: false });
    saveTasks();
    render();
  }

  function toggleTask(id) {
    tasks = tasks.map(function (t) {
      return t.id === id ? { id: t.id, text: t.text, done: !t.done } : t;
    });
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (t) {
      return t.id !== id;
    });
    saveTasks();
    render();
  }

  function clearDone() {
    tasks = tasks.filter(function (t) {
      return !t.done;
    });
    saveTasks();
    render();
  }

  function setFilter(filter) {
    currentFilter = filter;
    filterButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.filter === filter);
    });
    render();
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      themeIcon.textContent = "☀️";
    } else {
      document.documentElement.removeAttribute("data-theme");
      themeIcon.textContent = "🌙";
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (err) {
      /* ignore */
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    addTask(input.value);
    input.value = "";
    input.focus();
  });

  clearDoneBtn.addEventListener("click", clearDone);

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setFilter(btn.dataset.filter);
    });
  });

  themeToggle.addEventListener("click", function () {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    applyTheme(isDark ? "light" : "dark");
  });

  var savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "light";
  } catch (err) {
    savedTheme = "light";
  }
  applyTheme(savedTheme === "dark" ? "dark" : "light");

  render();
})();
