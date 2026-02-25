// 任务记录管理器 - 主JavaScript文件

// 任务数据存储
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let taskToEdit = null;

// DOM元素
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const completedCount = document.getElementById('completedCount');
const filterButtons = document.querySelectorAll('.filter-btn');
const editModal = document.getElementById('editModal');
const editTaskInput = document.getElementById('editTaskInput');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const saveEditBtn = document.getElementById('saveEditBtn');
const closeModalBtn = document.querySelector('.close-modal');
const currentYear = document.getElementById('currentYear');

// 初始化应用
function initApp() {
    // 设置当前年份
    currentYear.textContent = new Date().getFullYear();
    
    // 加载任务
    renderTasks();
    
    // 更新任务统计
    updateStats();
    
    // 设置事件监听器
    setupEventListeners();
}

// 设置事件监听器
function setupEventListeners() {
    // 添加任务
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // 筛选按钮
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // 更新活动按钮
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 设置当前筛选器
            currentFilter = this.getAttribute('data-filter');
            
            // 重新渲染任务
            renderTasks();
        });
    });
    
    // 编辑任务模态框
    cancelEditBtn.addEventListener('click', closeEditModal);
    closeModalBtn.addEventListener('click', closeEditModal);
    saveEditBtn.addEventListener('click', saveEditedTask);
    
    // 点击模态框外部关闭
    editModal.addEventListener('click', function(e) {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
}

// 添加新任务
function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
        alert('请输入任务描述！');
        taskInput.focus();
        return;
    }
    
    // 获取选中的优先级
    const priority = document.querySelector('input[name="priority"]:checked').value;
    
    // 创建新任务对象
    const newTask = {
        id: Date.now(), // 使用时间戳作为ID
        text: text,
        completed: false,
        priority: priority,
        createdAt: new Date().toISOString()
    };
    
    // 添加到任务数组
    tasks.push(newTask);
    
    // 保存到本地存储
    saveTasks();
    
    // 清空输入框
    taskInput.value = '';
    
    // 重新渲染任务列表
    renderTasks();
    
    // 更新统计
    updateStats();
    
    // 显示成功消息
    showNotification('任务已添加！');
}

// 渲染任务列表
function renderTasks() {
    // 清空当前列表
    taskList.innerHTML = '';
    
    // 根据筛选器过滤任务
    let filteredTasks = tasks;
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // 如果没有任务，显示空状态
    if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
        return;
    }
    
    // 隐藏空状态
    emptyState.style.display = 'none';
    
    // 按创建时间排序（最新的在前）
    filteredTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // 渲染每个任务
    filteredTasks.forEach(task => {
        const taskItem = createTaskElement(task);
        taskList.appendChild(taskItem);
    });
}

// 创建任务元素
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.priority}-priority ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-id', task.id);
    
    // 任务内容
    const taskContent = document.createElement('div');
    taskContent.className = 'task-content';
    
    // 复选框
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
    
    // 任务文本
    const taskText = document.createElement('span');
    taskText.className = `task-text ${task.completed ? 'completed' : ''}`;
    taskText.textContent = task.text;
    
    // 优先级徽章
    const priorityBadge = document.createElement('span');
    priorityBadge.className = `task-priority-badge priority-badge ${task.priority}`;
    priorityBadge.textContent = getPriorityText(task.priority);
    
    // 任务操作按钮
    const taskActions = document.createElement('div');
    taskActions.className = 'task-actions';
    
    // 编辑按钮
    const editBtn = document.createElement('button');
    editBtn.className = 'task-btn edit-btn';
    editBtn.innerHTML = '<i class="fas fa-edit"></i>';
    editBtn.title = '编辑任务';
    editBtn.addEventListener('click', () => openEditModal(task.id));
    
    // 删除按钮
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-btn delete-btn';
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.title = '删除任务';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    // 组装元素
    taskContent.appendChild(checkbox);
    taskContent.appendChild(taskText);
    taskContent.appendChild(priorityBadge);
    
    taskActions.appendChild(editBtn);
    taskActions.appendChild(deleteBtn);
    
    li.appendChild(taskContent);
    li.appendChild(taskActions);
    
    return li;
}

// 切换任务完成状态
function toggleTaskCompletion(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
        updateStats();
        
        const status = tasks[taskIndex].completed ? '已完成' : '标记为进行中';
        showNotification(`任务已${status}`);
    }
}

// 删除任务
function deleteTask(taskId) {
    if (confirm('确定要删除这个任务吗？')) {
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        renderTasks();
        updateStats();
        showNotification('任务已删除');
    }
}

// 打开编辑模态框
function openEditModal(taskId) {
    taskToEdit = tasks.find(task => task.id === taskId);
    if (!taskToEdit) return;
    
    // 填充表单
    editTaskInput.value = taskToEdit.text;
    
    // 设置优先级
    document.querySelectorAll('input[name="edit-priority"]').forEach(radio => {
        radio.checked = radio.value === taskToEdit.priority;
    });
    
    // 显示模态框
    editModal.style.display = 'flex';
    editTaskInput.focus();
}

// 关闭编辑模态框
function closeEditModal() {
    editModal.style.display = 'none';
    taskToEdit = null;
    editTaskInput.value = '';
}

// 保存编辑的任务
function saveEditedTask() {
    if (!taskToEdit) return;
    
    const newText = editTaskInput.value.trim();
    if (!newText) {
        alert('任务描述不能为空！');
        editTaskInput.focus();
        return;
    }
    
    // 获取选中的优先级
    const newPriority = document.querySelector('input[name="edit-priority"]:checked').value;
    
    // 更新任务
    taskToEdit.text = newText;
    taskToEdit.priority = newPriority;
    
    // 保存到本地存储
    saveTasks();
    
    // 重新渲染任务列表
    renderTasks();
    
    // 关闭模态框
    closeEditModal();
    
    // 显示通知
    showNotification('任务已更新！');
}

// 保存任务到本地存储
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 更新任务统计
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    
    taskCount.textContent = `${totalTasks} 个任务`;
    completedCount.textContent = `已完成: ${completedTasks}`;
}

// 获取优先级文本
function getPriorityText(priority) {
    switch(priority) {
        case 'low': return '低优先级';
        case 'medium': return '中优先级';
        case 'high': return '高优先级';
        default: return '普通';
    }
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
        background-color: #2575fc;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        z-index: 1001;
        font-weight: 500;
        animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s;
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
    
    // 3秒后移除
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
        if (style.parentNode) {
            style.parentNode.removeChild(style);
        }
    }, 3000);
}

// 初始化应用
document.addEventListener('DOMContentLoaded', initApp);