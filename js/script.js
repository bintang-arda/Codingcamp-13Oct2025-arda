(function(){
  // DOM elements
  const form = document.getElementById('todo-form');
  const inputText = document.getElementById('todo-text');
  const inputDate = document.getElementById('todo-date');
  const todoListEl = document.getElementById('todo-list');
  const emptyMsg = document.getElementById('empty-msg');

  const filterText = document.getElementById('filter-text');
  const filterDate = document.getElementById('filter-date');
  const clearFiltersBtn = document.getElementById('clear-filters');

  // localStorage key
  const STORAGE_KEY = 'todos_v1';

  // state
  let todos = [];

  // Helpers
  function saveTodos(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function loadTodos(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return [];
      return JSON.parse(raw);
    } catch(e){
      console.error('Error parsing todos from storage', e);
      return [];
    }
  }

  function formatDateForDisplay(dateStr){
    if(!dateStr) return '';
    // Use locale date format (ID)
    const d = new Date(dateStr + 'T00:00:00');
    if(isNaN(d)) return dateStr;
    return d.toLocaleDateString('id-ID', {year:'numeric', month:'short', day:'numeric'});
  }

  // Render
  function renderTodos(){
    // Apply filters
    const txt = filterText.value.trim().toLowerCase();
    const fDate = filterDate.value;

    const filtered = todos.filter(t => {
      const matchText = t.text.toLowerCase().includes(txt);
      const matchDate = fDate ? (t.date === fDate) : true;
      return matchText && matchDate;
    });

    todoListEl.innerHTML = '';

    if(filtered.length === 0){
      emptyMsg.style.display = 'block';
    } else {
      emptyMsg.style.display = 'none';
    }

    filtered.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.setAttribute('data-id', todo.id);

      const left = document.createElement('div');
      left.className = 'todo-left';

      const textP = document.createElement('p');
      textP.className = 'todo-text';
      textP.textContent = todo.text;

      const dateSpan = document.createElement('span');
      dateSpan.className = 'todo-date';
      if(todo.date) dateSpan.textContent = formatDateForDisplay(todo.date);

      left.appendChild(textP);
      if(todo.date) left.appendChild(dateSpan);

      const actions = document.createElement('div');
      actions.className = 'actions';

      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.type = 'button';
      delBtn.textContent = 'Hapus';
      delBtn.addEventListener('click', () => {
        deleteTodo(todo.id);
      });

      actions.appendChild(delBtn);
      li.appendChild(left);
      li.appendChild(actions);

      todoListEl.appendChild(li);
    });
  }

  // CRUD
  function addTodo(text, date){
    const trimmed = text.trim();
    if(trimmed.length === 0){
      // validation
      inputText.classList.add('error');
      inputText.focus();
      return {ok:false, message:'Teks tugas tidak boleh kosong.'};
    }
    const newTodo = {
      id: Date.now().toString(),
      text: trimmed,
      date: date || ''
    };
    todos.unshift(newTodo); // newest on top
    saveTodos();
    renderTodos();
    return {ok:true};
  }

  function deleteTodo(id){
    const idx = todos.findIndex(t => t.id === id);
    if(idx === -1) return;
    todos.splice(idx, 1);
    saveTodos();
    renderTodos();
  }

  // Events
  form.addEventListener('submit', function(e){
    e.preventDefault();
    const text = inputText.value;
    const date = inputDate.value;
    // Validation – prevent adding empty text
    if(text.trim() === ''){
      alert('Isi tugas terlebih dahulu.');
      inputText.focus();
      return;
    }
    const result = addTodo(text, date);
    if(result.ok){
      // clear inputs
      inputText.value = '';
      inputDate.value = '';
      inputText.focus();
    } else {
      alert(result.message || 'Gagal menambah tugas.');
    }
  });

  filterText.addEventListener('input', function(){
    renderTodos();
  });

  filterDate.addEventListener('change', function(){
    renderTodos();
  });

  clearFiltersBtn.addEventListener('click', function(){
    filterText.value = '';
    filterDate.value = '';
    renderTodos();
  });

  // Initialize
  function init(){
    todos = loadTodos();
    renderTodos();
  }

  init();

  // Expose for debugging (optional)
  window._todoApp = {
    addTodo, deleteTodo, getTodos: () => todos
  };
})();
