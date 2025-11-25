class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.currentPriority = 'medium';
        this.searchTerm = '';
        
        this.initializeEventListeners();
        this.renderTasks();
        this.updateStats();
    }

    initializeEventListeners() {
        console.log('Initializing event listeners...');
        
        // Add task button
        const addBtn = document.getElementById('addTaskBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addTask());
            console.log('Add button listener added');
        } else {
            console.error('Add button not found!');
        }
        
        // Add task on Enter key
        const taskInput = document.getElementById('taskInput');
        if (taskInput) {
            taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.addTask();
            });
            console.log('Task input listener added');
        }
        
        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        if (filterButtons.length > 0) {
            filterButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const filter = e.target.getAttribute('data-filter');
                    this.setFilter(filter);
                });
            });
            console.log('Filter buttons listeners added');
        } else {
            console.error('No filter buttons found!');
        }
        
        // Priority buttons
        const priorityButtons = document.querySelectorAll('.priority-btn');
        if (priorityButtons.length > 0) {
            priorityButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const priority = e.target.closest('.priority-btn').getAttribute('data-priority');
                    this.setPriority(priority);
                });
            });
            console.log('Priority buttons listeners added');
        } else {
            console.error('No priority buttons found!');
        }
        
        // Search input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchTerm = e.target.value.toLowerCase();
                this.renderTasks();
            });
        }
        
        // Clear completed button
        const clearBtn = document.getElementById('clearCompletedBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearCompleted());
        }
        
        console.log('All event listeners initialized');
    }

    addTask() {
        console.log('Add task function called');
        
        const taskInput = document.getElementById('taskInput');
        if (!taskInput) {
            console.error('Task input not found!');
            return;
        }
        
        const text = taskInput.value.trim();
        console.log('Task text:', text);
        
        if (text === '') {
            this.showNotification('Please enter a task', 'warning');
            return;
        }
        
        const task = {
            id: Date.now(),
            text: text,
            priority: this.currentPriority,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        console.log('New task:', task);
        
        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        
        taskInput.value = '';
        taskInput.focus();
        this.showNotification('Task added successfully!', 'success');
    }

    toggleTask(id) {
        console.log('Toggling task:', id);
        this.tasks = this.tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
    }

    deleteTask(id) {
        console.log('Deleting task:', id);
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.showNotification('Task deleted', 'info');
    }

    setFilter(filter) {
        console.log('Setting filter to:', filter);
        this.currentFilter = filter;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            const btnFilter = btn.getAttribute('data-filter');
            btn.classList.toggle('active', btnFilter === filter);
        });
        
        this.renderTasks();
    }

    setPriority(priority) {
        console.log('Setting priority to:', priority);
        this.currentPriority = priority;
        
        // Update active priority button
        document.querySelectorAll('.priority-btn').forEach(btn => {
            const btnPriority = btn.getAttribute('data-priority');
            btn.classList.toggle('active', btnPriority === priority);
        });
    }

    clearCompleted() {
        const completedCount = this.tasks.filter(task => task.completed).length;
        
        if (completedCount === 0) {
            this.showNotification('No completed tasks to clear', 'warning');
            return;
        }
        
        this.tasks = this.tasks.filter(task => !task.completed);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.showNotification(`Cleared ${completedCount} completed tasks`, 'success');
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        console.log('Tasks saved to localStorage:', this.tasks);
    }

    renderTasks() {
        console.log('Rendering tasks... Current tasks:', this.tasks);
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        
        if (!taskList) {
            console.error('Task list element not found!');
            return;
        }
        
        if (!emptyState) {
            console.error('Empty state element not found!');
            return;
        }
        
        // Filter tasks based on current filter and search term
        let filteredTasks = [...this.tasks]; // Create a copy
        
        console.log('Before filtering:', filteredTasks.length, 'tasks');
        
        if (this.currentFilter === 'active') {
            filteredTasks = filteredTasks.filter(task => !task.completed);
        } else if (this.currentFilter === 'completed') {
            filteredTasks = filteredTasks.filter(task => task.completed);
        } else if (this.currentFilter === 'high') {
            filteredTasks = filteredTasks.filter(task => task.priority === 'high');
        }
        
        if (this.searchTerm) {
            filteredTasks = filteredTasks.filter(task => 
                task.text.toLowerCase().includes(this.searchTerm)
            );
        }
        
        console.log('After filtering:', filteredTasks.length, 'tasks');
        console.log('Filtered tasks:', filteredTasks);
        
        // Render tasks or show empty state
        if (filteredTasks.length === 0) {
            taskList.innerHTML = '';
            emptyState.style.display = 'block';
            console.log('Showing empty state');
        } else {
            emptyState.style.display = 'none';
            const tasksHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
            taskList.innerHTML = tasksHTML;
            console.log('Rendered', filteredTasks.length, 'tasks');
            
            // Add event listeners to task elements
            filteredTasks.forEach(task => {
                const taskElement = document.querySelector(`[data-task-id="${task.id}"]`);
                if (taskElement) {
                    const checkbox = taskElement.querySelector('.task-checkbox');
                    const deleteBtn = taskElement.querySelector('.delete-btn');
                    
                    if (checkbox) {
                        checkbox.addEventListener('change', () => this.toggleTask(task.id));
                    }
                    
                    if (deleteBtn) {
                        deleteBtn.addEventListener('click', () => this.deleteTask(task.id));
                    }
                }
            });
        }
    }

    createTaskHTML(task) {
        return `
            <li class="task-item ${task.priority}-priority ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-priority ${task.priority}">
                        ${this.formatPriority(task.priority)} Priority
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-action-btn delete-btn" title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>
        `;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatPriority(priority) {
        const priorities = {
            low: 'Low',
            medium: 'Medium',
            high: 'High'
        };
        return priorities[priority] || priority;
    }

    updateStats() {
        console.log('Updating stats...');
        
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const pendingTasks = totalTasks - completedTasks;
        
        console.log('Stats - Total:', totalTasks, 'Completed:', completedTasks, 'Pending:', pendingTasks);
        
        // Update main stats
        const totalEl = document.getElementById('totalTasks');
        const completedEl = document.getElementById('completedTasks');
        const pendingEl = document.getElementById('pendingTasks');
        
        if (totalEl) {
            totalEl.textContent = totalTasks;
            console.log('Updated total tasks:', totalTasks);
        }
        if (completedEl) {
            completedEl.textContent = completedTasks;
            console.log('Updated completed tasks:', completedTasks);
        }
        if (pendingEl) {
            pendingEl.textContent = pendingTasks;
            console.log('Updated pending tasks:', pendingTasks);
        }
        
        // Update footer stats
        const footerTotal = document.getElementById('footerTotal');
        const footerCompleted = document.getElementById('footerCompleted');
        
        if (footerTotal) {
            footerTotal.textContent = totalTasks;
        }
        if (footerCompleted) {
            footerCompleted.textContent = completedTasks;
        }
        
        // Enable/disable clear completed button
        const clearBtn = document.getElementById('clearCompletedBtn');
        if (clearBtn) {
            clearBtn.disabled = completedTasks === 0;
        }
    }

    showNotification(message, type) {
        console.log('Showing notification:', message, type);
        
        // Remove existing notification if any
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="close-notification"><i class="fas fa-times"></i></button>
        `;
        
        // Set background color based on type
        const colors = {
            success: '#28a745',
            warning: '#ffc107',
            error: '#dc3545',
            info: '#17a2b8'
        };
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;
        
        // Add CSS for animation if not already added
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                
                .close-notification {
                    background: none;
                    border: none;
                    color: white;
                    cursor: pointer;
                    padding: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .close-notification:hover {
                    opacity: 0.8;
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Add close button event listener
        notification.querySelector('.close-notification').addEventListener('click', () => {
            notification.remove();
        });
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing TodoApp...');
    try {
        new TodoApp();
        console.log('TodoApp initialized successfully!');
    } catch (error) {
        console.error('Error initializing TodoApp:', error);
    }
});