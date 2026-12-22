const STORAGE_KEY = 'taskflow.tasks.v1';
const form = document.getElementById('taskForm');
const input = document.getElementById('taskInput');
const list = document.getElementById('taskList');
const empty = document.getElementById('empty');
let tasks = loadTasks();
let activeFilter = 'all';

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter(t => t && typeof t.id === 'string' && typeof t.text === 'string') : [];
  } catch { return []; }
}
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function render() {
  const shown = tasks.filter(task => activeFilter === 'all' || (activeFilter === 'active' ? !task.completed : task.completed));
  list.innerHTML = '';
  shown.forEach(task => {
    const item = document.createElement('li');
    item.className = `task${task.completed ? ' done' : ''}`;
    const check = document.createElement('button');
    check.className = 'check'; check.type = 'button';
    check.setAttribute('aria-label', task.completed ? 'Mark task active' : 'Mark task completed');
    check.textContent = task.completed ? '✓' : '';
    check.addEventListener('click', () => toggleTask(task.id));
    const text = document.createElement('span');
    text.className = 'task-text'; text.textContent = task.text;
    const remove = document.createElement('button');
    remove.className = 'delete'; remove.type = 'button'; remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.text}`);
    remove.addEventListener('click', () => deleteTask(task.id));
    item.append(check, text, remove); list.appendChild(item);
  });
  const completed = tasks.filter(t => t.completed).length;
  const active = tasks.length - completed;
  document.getElementById('remaining').textContent = active;
  document.getElementById('allCount').textContent = tasks.length;
  document.getElementById('activeCount').textContent = active;
  document.getElementById('completedCount').textContent = completed;
  document.getElementById('progressText').textContent = `${tasks.length ? Math.round(completed / tasks.length * 100) : 0}% complete`;
  empty.hidden = shown.length > 0;
  list.hidden = shown.length === 0;
}
function addTask(text) {
  tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, completed: false });
  saveTasks(); render();
}
function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveTasks(); render();
}
function deleteTask(id) { tasks = tasks.filter(t => t.id !== id); saveTasks(); render(); }
form.addEventListener('submit', event => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  addTask(value); input.value = ''; input.focus();
});
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.filter.active').classList.remove('active');
  button.classList.add('active'); activeFilter = button.dataset.filter; render();
}));
document.getElementById('clearCompleted').addEventListener('click', () => {
  tasks = tasks.filter(t => !t.completed); saveTasks(); render();
});
document.getElementById('dateLabel').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
render();
