// Drag and Drop Module
class DragDropManager {
  constructor(kanbanBoard) {
    this.kanbanBoard = kanbanBoard;
    this.draggedElement = null;
    this.draggedTaskId = null;
    this.draggedFromColumn = null;
  }

  initializeDragDrop(containerSelector) {
    const container = document.querySelector(containerSelector);
    
    container.addEventListener('dragstart', (e) => this.handleDragStart(e));
    container.addEventListener('dragend', (e) => this.handleDragEnd(e));
    container.addEventListener('dragover', (e) => this.handleDragOver(e));
    container.addEventListener('drop', (e) => this.handleDrop(e));
    container.addEventListener('dragleave', (e) => this.handleDragLeave(e));
  }

  handleDragStart(e) {
    const taskCard = e.target.closest('.task-card');
    if (!taskCard) return;

    this.draggedElement = taskCard;
    this.draggedTaskId = taskCard.dataset.taskId;
    this.draggedFromColumn = taskCard.dataset.column;

    taskCard.classList.add('dragging');
    taskCard.style.opacity = '0.5';
    e.dataTransfer.effectAllowed = 'move';
  }

  handleDragEnd(e) {
    if (this.draggedElement) {
      this.draggedElement.classList.remove('dragging');
      this.draggedElement.style.opacity = '1';
    }

    // Remove drag-over class from all columns
    document.querySelectorAll('.kanban-column').forEach(col => {
      col.classList.remove('drag-over');
    });

    this.draggedElement = null;
    this.draggedTaskId = null;
    this.draggedFromColumn = null;
  }

  handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    const column = e.target.closest('.kanban-column');
    if (column) {
      column.classList.add('drag-over');
    }
  }

  handleDragLeave(e) {
    const column = e.target.closest('.kanban-column');
    if (column && !column.contains(e.relatedTarget)) {
      column.classList.remove('drag-over');
    }
  }

  handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();

    const column = e.target.closest('.kanban-column');
    if (!column) return;

    const toColumn = column.dataset.column;
    
    if (this.draggedFromColumn && toColumn && this.draggedTaskId) {
      this.kanbanBoard.moveTask(
        this.draggedFromColumn,
        toColumn,
        parseInt(this.draggedTaskId)
      );

      // Trigger UI update
      window.dispatchEvent(new CustomEvent('tasksUpdated'));
    }

    column.classList.remove('drag-over');
  }
}

export { DragDropManager };
