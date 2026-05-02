// 1. Selección de elementos del DOM
const todoForm = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');

// 2. Clave para localStorage
const STORAGE_KEY = 'todo_app_tasks';

// 3. Cargar tareas desde localStorage al iniciar
let tasks = [];

function loadTasksFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        tasks = JSON.parse(stored);
    } else {
        tasks = [];
    }
}

function saveTasksToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// 4. Renderizar la lista de tareas en el DOM
function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.textContent = task.text;

        // Botón eliminar
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Eliminar';
        deleteBtn.addEventListener('click', () => deleteTask(index));

        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
}

// 5. Agregar nueva tarea (con validaciones)
function addTask(taskText) {
    const trimmedText = taskText.trim();
    if (trimmedText === '') {
        alert('No puedes agregar una tarea vacía');
        return false;
    }

    // Validación opcional: evitar duplicados exactos
    const exists = tasks.some(task => task.text.toLowerCase() === trimmedText.toLowerCase());
    if (exists) {
        alert('Esta tarea ya existe');
        return false;
    }

    tasks.push({ text: trimmedText, completed: false });
    saveTasksToStorage();
    renderTasks();
    return true;
}

// 6. Eliminar tarea
function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasksToStorage();
    renderTasks();
}

// 7. Manejar envío del formulario
function handleFormSubmit(event) {
    event.preventDefault();
    const newTask = taskInput.value;
    const added = addTask(newTask);
    if (added) {
        taskInput.value = ''; // limpiar input
        taskInput.focus();
    }
}

// 8. Inicializar la aplicación
function init() {
    loadTasksFromStorage();
    renderTasks();
    todoForm.addEventListener('submit', handleFormSubmit);
}

// Iniciar
init();