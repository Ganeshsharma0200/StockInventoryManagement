const form = document.getElementById('taskForm');
const taskIdInput = document.getElementById('taskId');
const titleInput = document.getElementById('taskTitle');
const dateInput = document.getElementById('taskDate');
const submitBtn = document.getElementById('submitBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const totalTasks = document.getElementById('totalTasks');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

function createTaskId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function getFilteredTasks() {
  const searchText = searchInput.value.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesFilter =
      currentFilter === 'all' ||
      (currentFilter === 'active' && !task.completed) ||
      (currentFilter === 'completed' && task.completed);

    const matchesSearch = task.title.toLowerCase().includes(searchText);
    return matchesFilter && matchesSearch;
  });
}

function renderTasks() {
  const filteredTasks = getFilteredTasks();
  taskList.innerHTML = '';
  totalTasks.textContent = tasks.length;
  emptyState.classList.toggle('show', filteredTasks.length === 0);

  filteredTasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' completed' : ''}`;

    const dueDate = task.date ? `Due: ${task.date}` : 'No due date';

    item.innerHTML = `
      <input class="task-check" type="checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task complete">
      <div>
        <p class="task-title"></p>
        <span class="task-date">${dueDate}</span>
      </div>
      <div class="task-actions">
        <button class="edit-btn" type="button">Edit</button>
        <button class="delete-btn" type="button">Delete</button>
      </div>
    `;

    item.querySelector('.task-title').textContent = task.title;
    item.querySelector('.task-check').addEventListener('change', () => toggleTask(task.id));
    item.querySelector('.edit-btn').addEventListener('click', () => editTask(task.id));
    item.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));
    taskList.appendChild(item);
  });
}

function resetForm() {
  taskIdInput.value = '';
  titleInput.value = '';
  dateInput.value = '';
  submitBtn.textContent = 'Add Task';
  titleInput.focus();
}

function addTask(title, date) {
  tasks.unshift({
    id: createTaskId(),
    title,
    date,
    completed: false
  });
}

function updateTask(id, title, date) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, title, date } : task
  );
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  taskIdInput.value = task.id;
  titleInput.value = task.title;
  dateInput.value = task.date;
  submitBtn.textContent = 'Update Task';
  titleInput.focus();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
  resetForm();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const date = dateInput.value;
  const taskId = taskIdInput.value;

  if (!title) return;

  if (taskId) {
    updateTask(taskId, title, date);
  } else {
    addTask(title, date);
  }

  saveTasks();
  renderTasks();
  resetForm();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

searchInput.addEventListener('input', renderTasks);

renderTasks();
