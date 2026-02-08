// UI Renderer Module
class UIRenderer {
  constructor(kanbanBoard) {
    this.kanbanBoard = kanbanBoard;
  }

  renderKanbanBoard() {
    const boardElement = document.getElementById('kanban-board');
    if (!boardElement) return;

    boardElement.innerHTML = '';

    const columns = ['todo', 'doing', 'done'];
    const columnTitles = {
      todo: '📋 To Do',
      doing: '⚙️ In Progress',
      done: '✅ Done'
    };

    columns.forEach(columnId => {
      const column = document.createElement('div');
      column.className = 'kanban-column';
      column.dataset.column = columnId;
      column.draggable = false;

      const header = document.createElement('div');
      header.className = 'column-header';
      header.innerHTML = `
        <h2 class="column-title">${columnTitles[columnId]}</h2>
        <span class="column-badge">${this.kanbanBoard.getTaskCount(columnId)}</span>
      `;

      const inputWrapper = document.createElement('div');
      inputWrapper.className = 'task-input-wrapper';
      inputWrapper.innerHTML = `
        <input 
          type="text" 
          class="task-input" 
          placeholder="Add a new task..." 
          data-column="${columnId}"
        />
        <select class="task-input" style="margin-bottom: 8px;" data-priority="${columnId}">
          <option value="low">Low Priority</option>
          <option value="medium" selected>Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
        <button class="add-task-btn" data-column="${columnId}">+ Add Task</button>
      `;

      const tasksContainer = document.createElement('div');
      tasksContainer.className = 'tasks-container';

      const tasks = this.kanbanBoard.getAllTasks(columnId);
      
      if (tasks.length === 0) {
        tasksContainer.innerHTML = '<div class="empty-column">✨ No tasks yet<br><small>Add one to get started!</small></div>';
      } else {
        tasks.forEach(task => {
          const taskCard = this.createTaskCard(task, columnId);
          tasksContainer.appendChild(taskCard);
        });
      }

      column.appendChild(header);
      column.appendChild(inputWrapper);
      column.appendChild(tasksContainer);
      boardElement.appendChild(column);
    });

    this.attachEventListeners();
  }

  createTaskCard(task, columnId) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.draggable = true;
    card.dataset.taskId = task.id;
    card.dataset.column = columnId;
  card.title = task.text;

    const priorityColors = {
      high: 'high',
      medium: 'medium',
      low: 'low'
    };

    const priorityEmojis = {
      high: '🔴',
      medium: '🟡',
      low: '🟢'
    };

    const createdDate = new Date(task.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });

    const due = task.dueDate ? `<div style="font-size:12px;color:#555;margin-top:6px;">⏰ ${new Date(task.dueDate).toLocaleDateString()}</div>` : '';
    const assignee = task.assignee ? `<span style="color:#666;font-size:12px;margin-left:8px;" title="Assigned to">👤 ${this.escapeHtml(task.assignee)}</span>` : '';

    card.innerHTML = `
      <div class="task-text">${this.escapeHtml(task.text)}</div>
      ${due}
      <div class="task-footer">
        <div class="task-meta">
          <span class="task-priority ${priorityColors[task.priority]}" title="Priority">${priorityEmojis[task.priority]} ${task.priority.toUpperCase()}</span>
          <span style="color: #999; font-size: 12px;" title="Created by: ${task.createdBy}">${createdDate}</span>
          ${assignee}
        </div>
        <button class="delete-task-btn" data-task-id="${task.id}" data-column="${columnId}" title="Delete task">🗑️</button>
      </div>
    `;

    return card;
  }

  attachEventListeners() {
    // Add task buttons
    document.querySelectorAll('.add-task-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const column = btn.dataset.column;
        const input = document.querySelector(`.task-input[data-column="${column}"]`);
        const prioritySelect = document.querySelector(`.task-input[data-priority="${column}"]`);
        
        if (input && input.value.trim()) {
          const priority = prioritySelect ? prioritySelect.value : 'medium';
          const currentUser = this.getCurrentUser();
          const userId = currentUser ? currentUser.fullName : 'Community User';
          
          this.kanbanBoard.addTask(column, input.value, priority, userId);
          
          input.value = '';
          this.renderKanbanBoard();
          this.showToast('Task added successfully!');
        }
      });
    });

    // Enter key to add task
    document.querySelectorAll('.task-input[data-column]').forEach(input => {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          const btn = document.querySelector(`.add-task-btn[data-column="${input.dataset.column}"]`);
          if (btn) btn.click();
        }
      });
    });

    // Delete task buttons
    document.querySelectorAll('.delete-task-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const taskId = parseInt(btn.dataset.taskId);
        const column = btn.dataset.column;
        
        if (confirm('Are you sure you want to delete this task?')) {
          this.kanbanBoard.deleteTask(column, taskId);
          this.renderKanbanBoard();
          this.showToast('Task deleted!');
        }
      });
    });
  }

  getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  showToast(message, duration = 3000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, duration);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export { UIRenderer };
