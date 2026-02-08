// Kanban Board Module
class KanbanBoard {
  constructor() {
    this.tasks = {};
    this.currentUser = null;
    this.draggedElement = null;
  }

  loadTasks() {
    // kept for backward compatibility
    const tasks = localStorage.getItem('kanban_tasks');
    return tasks ? JSON.parse(tasks) : this.getDefaultTasks();
  }

  getDefaultTasks() {
    return {
      todo: [
        { id: 1, text: 'Learn HTML & CSS', priority: 'high', createdAt: new Date().toISOString(), createdBy: 'System' },
        { id: 2, text: 'Design Kanban mockup', priority: 'medium', createdAt: new Date().toISOString(), createdBy: 'System' }
      ],
      doing: [
        { id: 3, text: 'Build Kanban board UI', priority: 'high', createdAt: new Date().toISOString(), createdBy: 'System' }
      ],
      done: [
        { id: 4, text: 'Setup project structure', priority: 'low', createdAt: new Date().toISOString(), createdBy: 'System' }
      ]
    };
  }

  saveTasks() {
    // Save locally as backup
    localStorage.setItem('kanban_tasks', JSON.stringify(this.tasks));
  }

  addTask(column, text, priority = 'medium', userId = 'Community') {
    if (!this.tasks[column]) {
      this.tasks[column] = [];
    }

    const newTask = {
      id: Date.now(),
      text: text.trim(),
      priority: priority,
      createdAt: new Date().toISOString(),
      createdBy: userId
    };

    this.tasks[column].push(newTask);
    this.saveTasks();
    // attempt to persist to backend
    fetch('/api/tasks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...newTask, column })
    }).catch(() => {});
    return newTask;
  }

  deleteTask(column, taskId) {
    if (this.tasks[column]) {
      this.tasks[column] = this.tasks[column].filter(task => task.id !== taskId);
      this.saveTasks();
      fetch(`/api/tasks/${taskId}`, { method: 'DELETE' }).catch(() => {});
      return true;
    }
    return false;
  }

  moveTask(fromColumn, toColumn, taskId) {
    const task = this.tasks[fromColumn]?.find(t => t.id === taskId);
    if (!task) return false;
    this.tasks[fromColumn] = this.tasks[fromColumn].filter(t => t.id !== taskId);
    if (!this.tasks[toColumn]) this.tasks[toColumn] = [];
    task.column = toColumn;
    this.tasks[toColumn].push(task);
    this.saveTasks();
    fetch(`/api/tasks/${taskId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ column: toColumn }) }).catch(() => {});
    return true;
  }

  getTaskCount(column) {
    return this.tasks[column]?.length || 0;
  }

  getAllTasks(column) {
    return this.tasks[column] || [];
  }
}

const kanbanBoard = new KanbanBoard();

export { kanbanBoard, KanbanBoard };
