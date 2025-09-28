// UCJC - Cuarto año - Ingeniería informática - Marcos Sánchez Morales
// Práctica 1 - Desarrollo Multiplataforma


// Referencias sacadas del html como variables globales
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const emptyMsg = document.getElementById('empty-msg');
const clearFinishedBtn = document.getElementById('clear-finished');
const clearAllBtn = document.getElementById('clear-all');

//Lista de tareas, guardado en un array
let tasks = [];

init();


// Esta función inicializa la aplicación en un espacio local
// Carga los eventos y listeners
function init() {
  load();
  render();
  form.addEventListener('submit', onAdd);
  clearFinishedBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.done);
    persistAndRender();
  });
  clearAllBtn.addEventListener('click', () => {
    if (!confirm('¿Eliminar todas las tareas?')) return;
    tasks = [];
    persistAndRender();
  });
  // Eventos que se podran realizar en la lista
  list.addEventListener('click', handleListClick);
  list.addEventListener('dblclick', handleEditStart);
  list.addEventListener('keydown', handleEditKey);
  list.addEventListener('focusout', handleEditBlur);
}

// Gestión del formulario que realiza estas tareas:
// Previene que se pierda infromación al recargar la página
// Comprueba que el texto no este vacio
// Persiste y renderiza la lista
function onAdd(e) {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  tasks.push({ id: crypto.randomUUID(), text, done: false, created: Date.now() });
  input.value = '';
  persistAndRender();
}

// Gestiona los botones de completar y eliminar dentro de la lista
function handleListClick(e) {
  const li = e.target.closest('li.task');
  if (!li) return;
  const id = li.dataset.id;

  // Comprueba si el click es el de completar o eliminar y realiza la acción
  if (e.target.matches('.toggle-btn')) {
    toggleTask(id);
  } else if (e.target.matches('.delete-btn')) {
    deleteTask(id);
  }
}

// Gestiona el dible click de la etiqueta para poder editar la info de la tarea
function handleEditStart(e) {
  const li = e.target.closest('li.task');
  if (!li) return;
  if (e.target.tagName === 'LABEL') startInlineEdit(li);
}

// Permite que se realice el enter para confirmar el cambio o escape para cancelarlo
function handleEditKey(e) {
  if (!e.target.classList.contains('edit-input')) return;
  if (e.key === 'Enter') {
    finishInlineEdit(e.target.closest('li.task'), true);
  } else if (e.key === 'Escape') {
    finishInlineEdit(e.target.closest('li.task'), false);
  }
}

// Si edita la tarea, y clicka fuera, se guarda lo que haya cambiado
function handleEditBlur(e) {
  if (e.target.classList.contains('edit-input')) {
    finishInlineEdit(e.target.closest('li.task'), true);
  }
}


 // Hace que se pueda editar la tarea (entra en modo edición)
function startInlineEdit(li) {
  if (li.classList.contains('editing')) return;
  const id = li.dataset.id;
  const task = tasks.find(t => t.id === id);
  li.classList.add('editing');
  const label = li.querySelector('label');
  const inputEdit = document.createElement('input');
  inputEdit.type = 'text';
  inputEdit.value = task.text; // Esto cambia el texto de la tarea
  inputEdit.className = 'edit-input';
  // Cambia la tarea por el nuevo input, sin afectar las otras tareas
  li.replaceChild(inputEdit, label);
  // Se asegura de que el DOM esrte actalizado
  setTimeout(() => inputEdit.focus(), 0);
}

// Se encarga de salir del modo edición, puediendo guardar o no los cambios
function finishInlineEdit(li, save) {
  if (!li?.classList.contains('editing')) return;
  const id = li.dataset.id;
  const inputEdit = li.querySelector('.edit-input');
  const task = tasks.find(t => t.id === id);
  if (save) {
    const newText = inputEdit.value.trim();
    if (newText) task.text = newText;
  }
  const label = document.createElement('label');
  label.textContent = task.text;
  li.replaceChild(label, inputEdit);
  li.classList.remove('editing');
  persist();
}

// Cambia si se ha completado o no la tarea
function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  t.done = !t.done;
  persistAndRender();
}

// Elimina la tarea de la lista
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  persistAndRender();
}

// Esta funcióm se encarga de renderizar la lista de tareas
// Si no hay tareas, dice que no hay tareas
// Ordena primero las pendientes y luego las completadas
// En orden ascendente segun la fecha de creación
function render() {
  // Orden: primero pendientes, luego completadas
  const ordered = [...tasks].sort((a,b) => (a.done - b.done) || (a.created - b.created));
  list.innerHTML = '';
  ordered.forEach(task => list.appendChild(renderTask(task)));
  emptyMsg.style.display = tasks.length ? 'none' : 'block';
}

// Renderiza las tareas de forma individual
// Define clases segun si estan completadas o no, para cambiar el estilo en el css
function renderTask(task) {
  const li = document.createElement('li');
  li.className = 'task' + (task.done ? ' completed' : '');
  li.dataset.id = task.id;
  li.innerHTML = `
    <button class="toggle-btn" title="Completar / Deshacer">${task.done ? '↺' : '✔'}</button>
    <label>${task.text}</label>
    <button class="delete-btn" title="Eliminar">🗑</button>
  `;
  return li;
}

// Persiste los datos en el local storage y renderiza la lista
function persistAndRender() {
  persist();
  render();
}

// Guarda las tareas en el local storage
// Usa JSON para que el array se convierta en string
function persist() {
  try {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  } catch {}
}

// Carga las tareas del local storage
// Comprueba los datos para evitar errores
function load() {
  try {
    const data = JSON.parse(localStorage.getItem('tasks')) || [];
    if (Array.isArray(data)) tasks = data;
  } catch {
    tasks = [];
  }
}