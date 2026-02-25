// 任务记录管理器 - 主JavaScript文件

// 任务数据存储
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// DOM元素引用
const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const filterButtons = document.querySelectorAll('.filter-btn');
const totalTasksElement = document.getElementById('totalTasks');
const pendingTasksElement = document.getElementById('pendingTasks');
const completedTasksElement = document.getElementById('completedTasks');
const taskDetailModal = document.getElementById('taskDetailModal');
const closeModalBtn = document.querySelector('.close-modal');
const currentYearElement = document.getElementById('currentYear');

// 初始化应用
function initApp() {
    // 设置当前年份
    currentYearElement.textContent = new Date().getFullYear();
    
    // 加载任务
    loadTasks();
    
    // 更新任务统计
    updateTaskStats();
    
    // 设置事件监听器
    setupEventListeners();
}

// 设置事件监听器
function setupEventListeners() {
    // 添加任务按钮点击事件
    addTaskBtn.addEventListener('click', addTask);
    
    // 输入框回车键添加任务
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // 过滤器按钮点击事件
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // 移除所有按钮的active类
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // 为当前按钮添加active类
            this.classList.add('active');
            // 设置当前过滤器
            currentFilter = this.getAttribute('data-filter');
            // 重新加载任务
            loadTasks();
        });
    });
    
    // 关闭模态框事件
    closeModalBtn.addEventListener('click', closeModal);
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(e) {
        if (e.target === taskDetailModal) {
            closeModal();
        }
    });
}

// 添加新任务
function addTask() {
    const taskText = taskInput.value.trim();
    const priority = prioritySelect.value;
    
    if (taskText === '') {
        alert('请输入任务描述！');
        taskInput.focus();
        return;
    }
    
    // 创建新任务对象
    const newTask = {
        id: Date.now(), // 使用时间戳作为唯一ID
        text: taskText,
        priority: priority,
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null
    };
    
    // 添加到任务数组
    tasks.push(newTask);
    
    // 保存到本地存储
    saveTasks();
    
    // 清空输入框
    taskInput.value = '';
    taskInput.focus();
    
    // 重新加载任务列表
    loadTasks();
    
    // 更新任务统计
    updateTaskStats();
    
    // 显示成功消息
    showNotification('任务添加成功！');
}

// 保存任务到本地存储
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 加载并显示任务
function loadTasks() {
    // 清空当前任务列表
    taskList.innerHTML = '';
    
    // 根据当前过滤器筛选任务
    let filteredTasks = tasks;
    
    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // 如果没有任务，显示空状态
    if (filteredTasks.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <i class="fas fa-clipboard-list"></i>
            <h3>暂无任务</h3>
            <p>${currentFilter === 'all' ? '添加您的第一个任务开始管理您的工作' : 
               currentFilter === 'pending' ? '没有待完成的任务' : 
               '没有已完成的任务'}</p>
        `;
        taskList.appendChild(emptyState);
        return;
    }
    
    // 按创建时间排序（最新的在前面）
    filteredTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // 创建并添加每个任务元素
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        taskList.appendChild(taskElement);
    });
}

// 创建任务元素
function createTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = `task-item ${task.completed ? 'completed' : 'pending'} ${task.priority}-priority`;
    taskElement.setAttribute('data-id', task.id);
    
    // 优先级文本映射
    const priorityText = {
        'high': '高优先级',
        'medium': '中优先级',
        'low': '低优先级'
    };
    
    // 格式化日期
    const createdDate = new Date(task.createdAt).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    taskElement.innerHTML = `
        <div class="task-content">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-text ${task.completed ? 'completed' : ''}">${task.text}</div>
            <div class="task-priority priority-${task.priority}">${priorityText[task.priority]}</div>
        </div>
        <div class="task-actions">
            <button class="action-btn details" title="查看详情">
                <i class="fas fa-info-circle"></i>
            </button>
            <button class="action-btn edit" title="编辑任务">
                <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" title="删除任务">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
    `;
    
    // 为任务元素添加事件监听器
    const checkbox = taskElement.querySelector('.task-checkbox');
    const deleteBtn = taskElement.querySelector('.delete');
    const editBtn = taskElement.querySelector('.edit');
    const detailsBtn = taskElement.querySelector('.details');
    
    // 复选框点击事件 - 切换任务完成状态
    checkbox.addEventListener('change', function() {
        toggleTaskCompletion(task.id, this.checked);
    });
    
    // 删除按钮点击事件
    deleteBtn.addEventListener('click', function() {
        deleteTask(task.id);
    });
    
    // 编辑按钮点击事件
    editBtn.addEventListener('click', function() {
        editTask(task.id);
    });
    
    // 详情按钮点击事件
    detailsBtn.addEventListener('click', function() {
        showTaskDetails(task.id);
    });
    
    return taskElement;
}

// 切换任务完成状态
function toggleTaskCompletion(taskId, isCompleted) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = isCompleted;
        tasks[taskIndex].completedAt = isCompleted ? new Date().toISOString() : null;
        
        // 保存并重新加载
        saveTasks();
        loadTasks();
        updateTaskStats();
        
        // 显示通知
        showNotification(`任务已标记为${isCompleted ? '完成' : '待完成'}`);
    }
}

// 删除任务
function deleteTask(taskId) {
    if (confirm('确定要删除这个任务吗？')) {
        tasks = tasks.filter(task => task.id !== taskId);
        
        // 保存并重新加载
        saveTasks();
        loadTasks();
        updateTaskStats();
        
        // 显示通知
        showNotification('任务已删除');
    }
}

// 编辑任务
function editTask(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
        const newText = prompt('编辑任务描述:', tasks[taskIndex].text);
        
        if (newText !== null && newText.trim() !== '') {
            tasks[taskIndex].text = newText.trim();
            
            // 保存并重新加载
            saveTasks();
            loadTasks();
            
            // 显示通知
            showNotification('任务已更新');
        }
    }
}

// 显示任务详情
function showTaskDetails(taskId) {
    const task = tasks.find(task => task.id === taskId);
    
    if (task) {
        // 优先级文本映射
        const priorityText = {
            'high': '高优先级',
            'medium': '中优先级',
            'low': '低优先级'
        };
        
        // 状态文本
        const statusText = task.completed ? '已完成' : '待完成';
        
        // 格式化日期
        const createdDate = new Date(task.createdAt).toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const completedDate = task.completedAt ? 
            new Date(task.completedAt).toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            }) : '未完成';
        
        // 更新模态框内容
        document.getElementById('modalTaskTitle').textContent = `任务详情 - ${task.text.substring(0, 30)}${task.text.length > 30 ? '...' : ''}`;
        document.getElementById('modalTaskDescription').textContent = task.text;
        document.getElementById('modalTaskPriority').textContent = priorityText[task.priority];
        document.getElementById('modalTaskStatus').textContent = statusText;
        document.getElementById('modalTaskCreated').textContent = createdDate;
        document.getElementById('modalTaskCompleted').textContent = completedDate;
        
        // 显示模态框
        taskDetailModal.style.display = 'flex';
    }
}

// 关闭模态框
function closeModal() {
    taskDetailModal.style.display = 'none';
}

// 更新任务统计
function updateTaskStats() {
    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter(task => !task.completed).length;
    const completedTasks = tasks.filter(task => task.completed).length;
    
    totalTasksElement.textContent = totalTasks;
    pendingTasksElement.textContent = pendingTasks;
    completedTasksElement.textContent = completedTasks;
}

// 显示通知
function showNotification(message) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        z-index: 1001;
        font-weight: 600;
        animation: slideIn 0.3s ease-out;
    `;
    
    // 添加动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 3秒后移除通知
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.5s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
            document.head.removeChild(style);
        }, 500);
    }, 3000);
}

// 初始化应用
document.addEventListener('DOMContentLoaded', initApp);