import { authManager } from '/js/auth.js';
import { kanbanBoard } from '/js/kanban.js';
import { DragDropManager } from '/js/drag-drop.js';
import { UIRenderer } from '/js/ui-renderer.js';

async function init() {
  const currentUser = authManager.getCurrentUser();
  if (!currentUser) {
    window.location.href = '/login.html';
    return;
  }

  document.getElementById('user-name').textContent = `👤 ${currentUser.fullName}`;

  const uiRenderer = new UIRenderer(kanbanBoard);
  const dragDropManager = new DragDropManager(kanbanBoard);

  // Load tasks from backend (fallback to local storage inside KanbanBoard)
  try {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    if (data && data.success && data.tasks) {
      kanbanBoard.tasks = data.tasks;
    } else {
      kanbanBoard.tasks = kanbanBoard.loadTasks();
    }
  } catch (err) {
    kanbanBoard.tasks = kanbanBoard.loadTasks();
  }

  uiRenderer.renderKanbanBoard();
  dragDropManager.initializeDragDrop('.kanban-board');

  window.addEventListener('tasksUpdated', () => {
    uiRenderer.renderKanbanBoard();
    dragDropManager.initializeDragDrop('.kanban-board');
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
      authManager.logout();
      window.location.href = '/login.html';
    }
  });

  // Search filter (non-destructive)
  const searchInput = document.getElementById('task-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const original = kanbanBoard.tasks || {};
      if (!q) {
        uiRenderer.renderKanbanBoard();
        dragDropManager.initializeDragDrop('.kanban-board');
        return;
      }

      const filtered = { todo: [], doing: [], done: [] };
      ['todo', 'doing', 'done'].forEach(col => {
        (original[col] || []).forEach(task => {
          if ((task.text || '').toLowerCase().includes(q) || (task.createdBy || '').toLowerCase().includes(q)) filtered[col].push(task);
        });
      });

      // render filtered copy
      const prev = kanbanBoard.tasks;
      kanbanBoard.tasks = filtered;
      uiRenderer.renderKanbanBoard();
      dragDropManager.initializeDragDrop('.kanban-board');
      kanbanBoard.tasks = prev;
    });
  }

  // Priority filter
  const priorityFilter = document.getElementById('priority-filter');
  if (priorityFilter) {
    priorityFilter.addEventListener('change', (e) => {
      const p = e.target.value;
      const original = kanbanBoard.tasks || {};
      if (p === 'all') {
        uiRenderer.renderKanbanBoard();
        dragDropManager.initializeDragDrop('.kanban-board');
        return;
      }
      const filtered = { todo: [], doing: [], done: [] };
      ['todo', 'doing', 'done'].forEach(col => {
        (original[col] || []).forEach(task => {
          if ((task.priority || 'medium') === p) filtered[col].push(task);
        });
      });
      const prev = kanbanBoard.tasks;
      kanbanBoard.tasks = filtered;
      uiRenderer.renderKanbanBoard();
      dragDropManager.initializeDragDrop('.kanban-board');
      kanbanBoard.tasks = prev;
    });
  }

  // Export tasks
  document.getElementById('export-btn')?.addEventListener('click', () => {
    const data = JSON.stringify(kanbanBoard.tasks || {}, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kanban-tasks.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  // Import tasks
  document.getElementById('import-file')?.addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const txt = await f.text();
      const obj = JSON.parse(txt);
      if (typeof obj === 'object') {
        kanbanBoard.tasks = obj;
        kanbanBoard.saveTasks();
        uiRenderer.renderKanbanBoard();
        dragDropManager.initializeDragDrop('.kanban-board');
        alert('Import successful');
      }
    } catch (err) {
      alert('Invalid file');
    }
  });

  // Clear board (local only)
  document.getElementById('clear-btn')?.addEventListener('click', async () => {
    if (!confirm('Clear all tasks? This cannot be undone.')) return;
    kanbanBoard.tasks = { todo: [], doing: [], done: [] };
    kanbanBoard.saveTasks();
    uiRenderer.renderKanbanBoard();
    dragDropManager.initializeDragDrop('.kanban-board');
    // Note: backend bulk delete not implemented in server; individual deletes occur on user actions
  });

  // Periodic save to ensure local backup
  setInterval(() => kanbanBoard.saveTasks(), 5000);

  /* Task modal (create / edit) */
  const modal = createTaskModal();
  document.body.appendChild(modal);

  // Open modal on double-click of a card (delegated)
  const boardEl = document.getElementById('kanban-board');
  boardEl.addEventListener('dblclick', (e) => {
    const card = e.target.closest('.task-card');
    if (card) {
      const taskId = parseInt(card.dataset.taskId);
      const column = card.dataset.column;
      const task = (kanbanBoard.tasks && kanbanBoard.tasks[column]) ? kanbanBoard.tasks[column].find(t => t.id === taskId) : null;
      openTaskModal(task, column);
      return;
    }

    // If double-click on an empty column area, open new task modal for that column
    const columnEl = e.target.closest('.kanban-column');
    if (columnEl) {
      const column = columnEl.dataset.column;
      openTaskModal(null, column);
    }
  });

  // Helper: create modal element
  function createTaskModal() {
    const el = document.createElement('div');
    el.className = 'task-modal';
    el.style.position = 'fixed';
    el.style.left = '0';
    el.style.top = '0';
    el.style.right = '0';
    el.style.bottom = '0';
    el.style.display = 'none';
    el.style.alignItems = 'center';
    el.style.justifyContent = 'center';
    el.style.zIndex = '2000';
    el.innerHTML = `
      <div style="background: white; width: 480px; max-width: 95%; border-radius:12px; padding:18px; box-shadow:0 20px 60px rgba(0,0,0,0.25);">
        <h3 style="margin:0 0 8px 0;">Task</h3>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <input id="modal-task-text" placeholder="Task title" style="padding:10px;border:1px solid #ddd;border-radius:8px;" />
          <div style="display:flex;gap:8px;"><select id="modal-priority" style="flex:1;padding:8px;border-radius:8px;border:1px solid #ddd;"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select><input id="modal-due" type="date" style="padding:8px;border-radius:8px;border:1px solid #ddd;" /></div>
          <input id="modal-assignee" placeholder="Assignee" style="padding:10px;border:1px solid #ddd;border-radius:8px;" />
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px;"><button id="modal-cancel" style="padding:8px 12px;border-radius:8px;">Cancel</button><button id="modal-save" style="padding:8px 12px;border-radius:8px;background:#667eea;color:#fff;border:none;">Save</button></div>
        </div>
      </div>
    `;

    el.querySelector('#modal-cancel').addEventListener('click', () => closeTaskModal());
    el.querySelector('#modal-save').addEventListener('click', async () => {
      const text = el.querySelector('#modal-task-text').value.trim();
      const priority = el.querySelector('#modal-priority').value;
      const dueDate = el.querySelector('#modal-due').value || null;
      const assignee = el.querySelector('#modal-assignee').value.trim() || null;
      const meta = el.dataset.meta ? JSON.parse(el.dataset.meta) : {};

      if (!text) { alert('Task title required'); return; }

      if (meta.isNew) {
        // create
        const newTask = kanbanBoard.addTask(meta.column || 'todo', text, priority, assignee || currentUser.fullName);
        newTask.dueDate = dueDate;
        newTask.assignee = assignee;
        kanbanBoard.saveTasks();
        // try to persist
        fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: newTask.text, priority: newTask.priority, column: meta.column || 'todo', createdBy: newTask.createdBy, dueDate: newTask.dueDate, assignee: newTask.assignee }) }).catch(()=>{});
      } else {
        // update
        const taskId = meta.taskId; const column = meta.column;
        const list = kanbanBoard.tasks[column] || [];
        const task = list.find(t => t.id === taskId);
        if (task) {
          task.text = text; task.priority = priority; task.dueDate = dueDate; task.assignee = assignee;
          kanbanBoard.saveTasks();
          // try to persist
          fetch(`/api/tasks/${taskId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ column, text: task.text, priority: task.priority, dueDate: task.dueDate, assignee: task.assignee }) }).catch(()=>{});
        }
      }

      uiRenderer.renderKanbanBoard();
      dragDropManager.initializeDragDrop('.kanban-board');
      closeTaskModal();
    });

    return el;
  }

  function openTaskModal(task, column) {
    const el = modal;
    el.style.display = 'flex';
    const textInput = el.querySelector('#modal-task-text');
    const priorityInput = el.querySelector('#modal-priority');
    const dueInput = el.querySelector('#modal-due');
    const assigneeInput = el.querySelector('#modal-assignee');
    if (!task) {
      el.dataset.meta = JSON.stringify({ isNew: true, column });
      textInput.value = '';
      priorityInput.value = 'medium';
      dueInput.value = '';
      assigneeInput.value = currentUser.fullName || '';
    } else {
      el.dataset.meta = JSON.stringify({ isNew: false, taskId: task.id, column });
      textInput.value = task.text || '';
      priorityInput.value = task.priority || 'medium';
      dueInput.value = task.dueDate ? task.dueDate.split('T')[0] : '';
      assigneeInput.value = task.assignee || '';
    }
    textInput.focus();
  }

  function closeTaskModal() {
    modal.style.display = 'none';
    delete modal.dataset.meta;
  }
}

init();
