// Experiment 10B: DOM Manipulation & Event Delegation

const form = document.getElementById("taskForm");
const input = document.getElementById("taskInput");
const list = document.getElementById("taskList");
const statusText = document.getElementById("statusText");

let items = [
  { id: 1, text: "Revise EventEmitter listeners", done: false },
  { id: 2, text: "Practice SQL JOIN queries", done: true },
];

function renderTasks() {
  list.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");
    li.dataset.id = String(item.id);

    const span = document.createElement("span");
    span.textContent = item.text;
    if (item.done) span.classList.add("done");

    const actions = document.createElement("div");
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.textContent = item.done ? "Undo" : "Done";
    toggleBtn.dataset.action = "toggle";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.textContent = "Remove";
    delBtn.dataset.action = "delete";
    delBtn.style.marginLeft = "6px";
    delBtn.style.background = "#b91c1c";

    actions.append(toggleBtn, delBtn);
    li.append(span, actions);
    list.appendChild(li);
  });

  const openCount = items.filter((t) => !t.done).length;
  statusText.textContent = `${openCount} task${openCount === 1 ? "" : "s"} remaining`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  items.push({ id: Date.now(), text, done: false });
  input.value = "";
  renderTasks();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const li = button.closest("li");
  const id = Number(li.dataset.id);

  if (button.dataset.action === "toggle") {
    items = items.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
  } else if (button.dataset.action === "delete") {
    items = items.filter((item) => item.id !== id);
  }
  renderTasks();
});

renderTasks();
