// Array global de tareas
let tasks = [];

// Función para agregar tarea
function addTask(taskText) {
    // Validar campo vacío
    if (!taskText || taskText.trim() === '') {
        console.warn('No se puede agregar tarea vacía');
        return null;
    }
    
    // Validar duplicados (case insensitive)
    const taskExists = tasks.some(task => 
        task.text.toLowerCase() === taskText.trim().toLowerCase()
    );
    
    if (taskExists) {
        console.warn('La tarea ya existe');
        return null;
    }
    
    // Crear nueva tarea
    const newTask = {
        id: Date.now(), // ID único basado en timestamp
        text: taskText.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    return newTask;
}

// Exportar para pruebas
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { addTask, tasks };
}

// Guardar en localStorage
function saveToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Cargar desde localStorage
function loadFromLocalStorage() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        tasks = JSON.parse(stored);
        renderTasks();
    }
}

// Función para eliminar tarea
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveToLocalStorage();
    renderTasks();
}

// Función para marcar como completada
function toggleComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveToLocalStorage();
        renderTasks();
    }
}

// Función para editar tarea
function editTask(taskId, newText) {
    if (!newText || newText.trim() === '') return false;
    
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.text = newText.trim();
        saveToLocalStorage();
        renderTasks();
        return true;
    }
    return false;
}

// Renderizar tareas en la interfaz
function renderTasks(filter = 'all') {
    const taskList = document.getElementById('taskList');
    const taskCountSpan = document.getElementById('taskCount');
    
    if (!taskList) return;
    
    // Filtrar tareas según el filtro seleccionado
    let filteredTasks = tasks;
    if (filter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (filter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    // Actualizar contador
    const pendingCount = tasks.filter(t => !t.completed).length;
    if (taskCountSpan) taskCountSpan.textContent = pendingCount;
    
    // Limpiar lista
    taskList.innerHTML = '';
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div class="empty-message">✨ No hay tareas para mostrar</div>';
        return;
    }
    
    // Crear elementos del DOM para cada tarea
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.dataset.id = task.id;
        
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
            <button class="edit-btn">✏️</button>
            <button class="delete-btn">🗑️</button>
        `;
        
        // Evento para checkbox
        const checkbox = li.querySelector('.task-checkbox');
        checkbox.addEventListener('change', () => toggleComplete(task.id));
        
        // Evento para eliminar
        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
        
        // Evento para editar
        const editBtn = li.querySelector('.edit-btn');
        editBtn.addEventListener('click', () => {
            const newText = prompt('Editar tarea:', task.text);
            if (newText) editTask(task.id, newText);
        });
        
        taskList.appendChild(li);
    });
}

// Función de seguridad para evitar XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Cargar tareas guardadas
    loadFromLocalStorage();
    
    // Configurar botón de agregar
    const addBtn = document.getElementById('addBtn');
    const taskInput = document.getElementById('taskInput');
    
    addBtn.addEventListener('click', () => {
        const newTask = addTask(taskInput.value);
        if (newTask) {
            taskInput.value = '';
            taskInput.focus();
            saveToLocalStorage();
            renderTasks();
            showNotification('✅ Tarea agregada correctamente');
        } else {
            showNotification('⚠️ Tarea inválida o duplicada', 'error');
        }
    });
    
    // Permitir agregar con Enter
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addBtn.click();
        }
    });
    
    // Configurar filtros
    const filterBtns = document.querySelectorAll('.filter-btn');
    let currentFilter = 'all';
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Actualizar clase activa
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Aplicar filtro
            currentFilter = btn.dataset.filter;
            renderTasks(currentFilter);
        });
    });
    
    // Render inicial
    renderTasks();
});

// Función para mostrar notificaciones
function showNotification(message, type = 'success') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 20px;
        background: ${type === 'success' ? '#4caf50' : '#ff6b6b'};
        color: white;
        border-radius: 8px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 2000);
}

// Añadir animación CSS dinámicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
// Eliminar tarea por ID
function deleteTask(taskId) {
    const taskExists = tasks.some(task => task.id === taskId);
    
    if (!taskExists) {
        console.warn('No se encontró la tarea a eliminar');
        return false;
    }
    
    tasks = tasks.filter(task => task.id !== taskId);
    saveToLocalStorage();
    renderTasks();
    return true;
}
function editTask(taskId, newText) {
    // Validar que el nuevo texto no esté vacío
    if (!newText || newText.trim() === '') {
        console.warn('No se puede editar con texto vacío');
        return false;
    }
    
    // Buscar la tarea
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex === -1) {
        console.warn('Tarea no encontrada');
        return false;
    }
    
    // Actualizar el texto
    tasks[taskIndex].text = newText.trim();
    saveToLocalStorage();
    renderTasks();
    return true;
}
// Variable global para el filtro actual
let currentFilter = 'all';

// Función para obtener tareas según filtro
function getFilteredTasks() {
    if (currentFilter === 'pending') {
        return tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        return tasks.filter(task => task.completed);
    }
    return tasks;
}

// Renderizar tareas (actualizado con filtros)
function renderTasks() {
    const taskList = document.getElementById('taskList');
    const taskCountSpan = document.getElementById('taskCount');
    
    if (!taskList) return;
    
    const filteredTasks = getFilteredTasks();
    const pendingCount = tasks.filter(task => !task.completed).length;
    
    if (taskCountSpan) taskCountSpan.textContent = pendingCount;
    
    taskList.innerHTML = '';
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div class="empty-message">✨ No hay tareas para mostrar</div>';
        return;
    }
    
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.dataset.id = task.id;
        
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
            <button class="edit-btn">✏️</button>
            <button class="delete-btn">🗑️</button>
        `;
        
        li.querySelector('.task-checkbox').addEventListener('change', () => toggleComplete(task.id));
        li.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));
        li.querySelector('.edit-btn').addEventListener('click', () => {
            const newText = prompt('Editar tarea:', task.text);
            if (newText && newText.trim()) {
                editTask(task.id, newText);
            }
        });
        
        taskList.appendChild(li);
    });
}