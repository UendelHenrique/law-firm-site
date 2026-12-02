(() => {
    const STORAGE_KEY = 'law-firm-site.tasks.v1';
    const form = document.querySelector('#task-form');
    const input = document.querySelector('#task-input');
    const list = document.querySelector('#task-list');
    const emptyState = document.querySelector('#empty-state');
    const summary = document.querySelector('#task-summary');
    const clearButton = document.querySelector('#clear-completed');
    const filterButtons = [...document.querySelectorAll('[data-filter]')];

    let tasks = loadTasks();
    let currentFilter = 'all';

    function loadTasks() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            if (!Array.isArray(parsed)) return [];
            return parsed.filter((task) => task && typeof task.id === 'string' && typeof task.text === 'string' && typeof task.completed === 'boolean');
        } catch {
            return [];
        }
    }

    function saveTasks() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        } catch {
            summary.textContent = 'Não foi possível salvar neste navegador';
        }
    }

    function visibleTasks() {
        if (currentFilter === 'active') return tasks.filter((task) => !task.completed);
        if (currentFilter === 'completed') return tasks.filter((task) => task.completed);
        return tasks;
    }

    function createTaskElement(task) {
        const item = document.createElement('li');
        item.className = `task-item${task.completed ? ' is-completed' : ''}`;
        item.dataset.id = task.id;

        const label = document.createElement('label');
        label.className = 'task-check';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.setAttribute('aria-label', `Marcar como ${task.completed ? 'pendente' : 'concluída'}: ${task.text}`);
        const checkmark = document.createElement('span');
        checkmark.className = 'checkmark';
        checkmark.setAttribute('aria-hidden', 'true');
        checkmark.innerHTML = '<svg viewBox="0 0 16 16" fill="none"><path d="m3.5 8 3 3 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        label.append(checkbox, checkmark);

        const text = document.createElement('span');
        text.className = 'task-text';
        text.textContent = task.text;

        const remove = document.createElement('button');
        remove.className = 'delete-button';
        remove.type = 'button';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `Excluir tarefa: ${task.text}`);

        checkbox.addEventListener('change', () => {
            task.completed = checkbox.checked;
            saveTasks();
            render();
        });
        remove.addEventListener('click', () => {
            tasks = tasks.filter((entry) => entry.id !== task.id);
            saveTasks();
            render();
        });

        item.append(label, text, remove);
        return item;
    }

    function render() {
        const filtered = visibleTasks();
        list.replaceChildren(...filtered.map(createTaskElement));
        list.hidden = filtered.length === 0;
        emptyState.hidden = filtered.length !== 0;
        clearButton.disabled = !tasks.some((task) => task.completed);

        const pending = tasks.filter((task) => !task.completed).length;
        if (tasks.length === 0) {
            summary.textContent = 'Nenhuma tarefa por enquanto';
        } else if (pending === 0) {
            summary.textContent = `${tasks.length} ${tasks.length === 1 ? 'tarefa' : 'tarefas'} concluída${tasks.length === 1 ? '' : 's'} — bom trabalho!`;
        } else {
            summary.textContent = `${pending} ${pending === 1 ? 'tarefa pendente' : 'tarefas pendentes'}`;
        }
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const text = input.value.trim();
        if (!text) {
            input.focus();
            return;
        }
        tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, completed: false });
        currentFilter = 'all';
        filterButtons.forEach((button) => {
            const active = button.dataset.filter === currentFilter;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        saveTasks();
        render();
        form.reset();
        input.focus();
    });

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            currentFilter = button.dataset.filter;
            filterButtons.forEach((filterButton) => {
                const active = filterButton === button;
                filterButton.classList.toggle('is-active', active);
                filterButton.setAttribute('aria-pressed', String(active));
            });
            render();
        });
    });

    clearButton.addEventListener('click', () => {
        tasks = tasks.filter((task) => !task.completed);
        saveTasks();
        render();
    });

    render();
})();
