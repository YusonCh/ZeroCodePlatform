// 任务管理应用
class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.currentPriorityFilter = 'all';
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.renderTasks();
        this.updateStats();
    }
    
    bindEvents() {
        // 表单提交事件
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });
        
        // 筛选按钮事件
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // 优先级筛选按钮事件
        document.querySelectorAll('.priority-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setPriorityFilter(e.target.dataset.priority);
            });
        });
    }
    
    addTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const category = document.getElementById('taskCategory').value;
        const dueDate = document.getElementById('taskDueDate').value;
        
        if (!title) {
            alert('请输入任务标题');
            return;
        }
        
        const newTask = {
            id: Date.now(),
            title,
            description,
            priority,
            category,
            dueDate: dueDate || null,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.unshift(newTask);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.resetForm();
        
        // 显示成功消息
        this.showMessage('任务添加成功！', 'success');
    }
    
    resetForm() {
        document.getElementById('taskForm').reset();
        document.getElementById('taskPriority').value = 'medium';
        document.getElementById('taskCategory').value = 'personal';
    }
    
    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            
            const message = task.completed ? '任务标记为已完成！' : '任务重新标记为待完成！';
            this.showMessage(message, 'info');
        }
    }
    
    deleteTask(taskId) {
        if (confirm('确定要删除这个任务吗？')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showMessage('任务已删除！', 'warning');
        }
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        // 更新按钮状态
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });
        
        this.renderTasks();
    }
    
    setPriorityFilter(priority) {
        this.currentPriorityFilter = priority;
        
        // 更新按钮状态
        document.querySelectorAll('.priority-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.priority === priority) {
                btn.classList.add('active');
            }
        });
        
        this.renderTasks();
    }
    
    getFilteredTasks() {
        let filteredTasks = this.tasks;
        
        // 应用状态筛选
        if (this.currentFilter === 'pending') {
            filteredTasks = filteredTasks.filter(task => !task.completed);
        } else if (this.currentFilter === 'completed') {
            filteredTasks = filteredTasks.filter(task => task.completed);
        }
        
        // 应用优先级筛选
        if (this.currentPriorityFilter !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.priority === this.currentPriorityFilter);
        }
        
        return filteredTasks;
    }
    
    renderTasks() {
        const taskList = document.getElementById('taskList');
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <p>${this.tasks.length === 0 ? '暂无任务。添加你的第一个任务吧！' : '没有找到匹配的任务。'}</p>
                </div>
            `;
            return;
        }
        
        taskList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
        
        // 为动态生成的按钮添加事件监听器
        filteredTasks.forEach(task => {
            const completeBtn = document.querySelector(`[data-id="${task.id}"][data-action="complete"]`);
            const deleteBtn = document.querySelector(`[data-id="${task.id}"][data-action="delete"]`);
            
            if (completeBtn) {
                completeBtn.addEventListener('click', () => this.toggleTaskCompletion(task.id));
            }
            
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => this.deleteTask(task.id));
            }
        });
    }
    
    createTaskHTML(task) {
        const priorityLabels = {
            high: '高优先级',
            medium: '中优先级',
            low: '低优先级'
        };
        
        const categoryLabels = {
            work: '工作',
            personal: '个人',
            shopping: '购物',
            health: '健康',
            other: '其他'
        };
        
        const priorityClass = `${task.priority}-priority`;
        const completedClass = task.completed ? 'completed' : '';
        
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString('zh-CN') : '无截止日期';
        
        return `
            <div class="task-item ${priorityClass} ${completedClass}" data-id="${task.id}">
                <div class="task-content">
                    <h3 class="task-title">${task.title}</h3>
                    ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
                    <div class="task-meta">
                        <span class="task-category">
                            <i class="fas fa-tag"></i> ${categoryLabels[task.category]}
                        </span>
                        <span class="task-due-date">
                            <i class="fas fa-calendar-alt"></i> ${dueDate}
                        </span>
                        <span class="task-priority">
                            <i class="fas fa-flag"></i> ${priorityLabels[task.priority]}
                        </span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn complete-btn" data-id="${task.id}" data-action="complete" 
                            title="${task.completed ? '标记为待完成' : '标记为已完成'}">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check-circle'}"></i>
                    </button>
                    <button class="action-btn delete-btn" data-id="${task.id}" data-action="delete" title="删除任务">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
    }
    
    updateStats() {
        const totalTasks = this.tasks.length;
        const pendingTasks = this.tasks.filter(task => !task.completed).length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        
        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('pendingTasks').textContent = pendingTasks;
        document.getElementById('completedTasks').textContent = completedTasks;
    }
    
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
    
    showMessage(message, type) {
        // 创建消息元素
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .message {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                border-radius: 5px;
                color: white;
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 1000;
                animation: slideIn 0.3s ease-out;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            .message-success { background: #2ecc71; }
            .message-info { background: #3498db; }
            .message-warning { background: #f39c12; }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(messageEl);
        
        // 3秒后移除消息
        setTimeout(() => {
            messageEl.style.animation = 'slideOut 0.3s ease-out forwards';
            
            // 添加滑出动画
            const slideOutStyle = document.createElement('style');
            slideOutStyle.textContent = `
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(slideOutStyle);
            
            setTimeout(() => {
                messageEl.remove();
                style.remove();
                slideOutStyle.remove();
            }, 300);
        }, 3000);
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const taskManager = new TaskManager();
    
    // 设置今天为默认日期
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('taskDueDate').value = today;
});