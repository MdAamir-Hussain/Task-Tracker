document.addEventListener('DOMContentLoaded', function () {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const tasksContainer = document.getElementById('tasksContainer');
    const emptyState = document.getElementById('emptyState');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const totalTasksElement = document.getElementById('totalTasks');
    const pendingTasksElement = document.getElementById('pendingTasks');
    const completedTasksElement = document.getElementById('completedTasks');

    // Tasks array
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    // Initialize the app
    function init() {
        updateStats();
        renderTasks();
        setupEventListeners();
    }

    // Set up event listeners
    function setupEventListeners() {
        // Add task button click
        addTaskBtn.addEventListener('click', addTask);

        // Add task on Enter key
        taskInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                addTask();
            }
        });

        // Filter buttons
        filterButtons.forEach(button => {
            button.addEventListener('click', function () {
                // Remove active class from all buttons
                filterButtons.forEach(btn => btn.classList.remove('active'));

                // Add active class to clicked button
                this.classList.add('active');

                // Set current filter
                currentFilter = this.getAttribute('data-filter');

                // Re-render tasks with filter
                renderTasks();
            });
        });
    }

    // Add a new task
    function addTask() {
        const taskText = taskInput.value.trim();

        if (taskText === '') {
            showNotification('Please enter a task!', 'error');
            taskInput.focus();
            return;
        }

        // Create new task object
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };

        // Add to tasks array
        tasks.unshift(newTask);

        // Save to localStorage
        saveTasks();

        // Clear input
        taskInput.value = '';
        taskInput.focus();

        // Update UI
        updateStats();
        renderTasks();

        // Show success notification
        showNotification('Task added successfully!', 'success');
    }

    // Toggle task completion status
    function toggleTaskCompletion(taskId) {
        const taskIndex = tasks.findIndex(task => task.id === taskId);

        if (taskIndex !== -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            saveTasks();
            updateStats();
            renderTasks();

            const status = tasks[taskIndex].completed ? 'completed' : 'pending';
            showNotification(`Task marked as ${status}!`, 'success');
        }
    }

    // Delete a task
    function deleteTask(taskId) {
        if (!confirm('Are you sure you want to delete this task?')) {
            return;
        }

        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        updateStats();
        renderTasks();

        showNotification('Task deleted!', 'success');
    }

    // Save tasks to localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Update statistics
    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const pending = total - completed;

        totalTasksElement.textContent = total;
        completedTasksElement.textContent = completed;
        pendingTasksElement.textContent = pending;
    }

    // Render tasks based on current filter
    function renderTasks() {
        // Clear tasks container
        tasksContainer.innerHTML = '';

        // Filter tasks based on current filter
        let filteredTasks = tasks;
        if (currentFilter === 'pending') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }

        // Show empty state if no tasks
        if (filteredTasks.length === 0) {
            let message = '';
            if (currentFilter === 'all') {
                message = 'Add your first task using the input above!';
            } else if (currentFilter === 'pending') {
                message = 'No pending tasks. Great job!';
            } else if (currentFilter === 'completed') {
                message = 'No completed tasks yet. Complete some tasks!';
            }

            emptyState.querySelector('p').textContent = message;
            tasksContainer.appendChild(emptyState);
            emptyState.style.display = 'block';
            return;
        }

        // Hide empty state
        emptyState.style.display = 'none';

        // Create and append task elements
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            tasksContainer.appendChild(taskElement);
        });
    }

    // Create a task element
    function createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskElement.setAttribute('data-id', task.id);

        const taskContent = document.createElement('div');
        taskContent.className = 'task-content';

        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));

        // Task text
        const taskText = document.createElement('div');
        taskText.className = 'task-text';
        taskText.textContent = task.text;

        // Task status badge
        const statusBadge = document.createElement('span');
        statusBadge.className = `task-status ${task.completed ? 'status-completed' : 'status-pending'}`;
        statusBadge.textContent = task.completed ? 'Completed' : 'Pending';

        // Task actions
        const taskActions = document.createElement('div');
        taskActions.className = 'task-actions';

        // Complete button
        const completeBtn = document.createElement('button');
        completeBtn.className = 'task-btn complete-btn';
        completeBtn.innerHTML = task.completed ? '<i class="fas fa-undo"></i>' : '<i class="fas fa-check"></i>';
        completeBtn.title = task.completed ? 'Mark as pending' : 'Mark as complete';
        completeBtn.addEventListener('click', () => toggleTaskCompletion(task.id));

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-btn delete-btn';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.title = 'Delete task';
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        // Assemble task actions
        taskActions.appendChild(completeBtn);
        taskActions.appendChild(deleteBtn);

        // Assemble task content
        taskContent.appendChild(checkbox);
        taskContent.appendChild(taskText);
        taskContent.appendChild(statusBadge);

        // Assemble task element
        taskElement.appendChild(taskContent);
        taskElement.appendChild(taskActions);

        return taskElement;
    }

    // Show notification
    function showNotification(message, type) {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // Add styles for notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        `;

        // Set background color based on type
        if (type === 'success') {
            notification.style.backgroundColor = '#2ecc71';
        } else if (type === 'error') {
            notification.style.backgroundColor = '#e74c3c';
        }

        // Add to DOM
        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);

        // Add CSS animation keyframes
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Initialize the application
    init();
});