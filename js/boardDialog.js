let taskDeletedNoticeTimeout;
let taskMoveMenu = null;
let taskMoveMenuAnchor = null;

const TASK_STATUS_LABELS = {
    [TASK_STATUS.todo]: 'To do',
    [TASK_STATUS.inProgress]: 'In progress',
    [TASK_STATUS.awaitFeedback]: 'Await feedback',
    [TASK_STATUS.done]: 'Done'
};

function openDialog(taskId) {
    const task = findTaskById(taskId);
    if (!task) {
        console.error('Task not found:', taskId);
        return;
    }

    renderDialog(task).showModal();
}

function findTaskById(taskId) {
    return boardTasks.find(task => task.id === taskId);
}

async function toggleDialogSubtask(checkbox) {
    const taskId = document.getElementById('taskDialog').dataset.taskId;
    const subtaskIndex = Number(checkbox.dataset.subtaskIndex);
    const task = findTaskById(taskId);
    if (!isValidSubtaskIndex(task, subtaskIndex)) {
        console.error('Cannot update subtask:', taskId, subtaskIndex);
        return;
    }

    const subtasks = getUpdatedSubtasks(task, subtaskIndex, checkbox.checked);
    checkbox.disabled = true;
    try {
        await saveDialogSubtasks(task, subtasks);
    } catch (error) {
        console.error('Subtask could not be saved:', error);
        renderDialog(task);
        return;
    }

    await refreshTaskViews(taskId, task);
}

function isValidSubtaskIndex(task, index) {
    return Boolean(task && Number.isInteger(index) && index >= 0 && index < task.subtasks.length);
}

function getUpdatedSubtasks(task, updatedIndex, done) {
    return task.subtasks.map((subtask, index) =>
        index === updatedIndex ? { ...subtask, done } : subtask
    );
}

async function saveDialogSubtasks(task, subtasks) {
    await updateTask(task.id, { subtasks });
    task.subtasks = subtasks;
}

async function refreshTaskViews(taskId, fallbackTask) {
    await renderBoard();
    renderDialog(findTaskById(taskId) || fallbackTask);
}

function renderDialog(task) {
    const dialog = document.getElementById('taskDialog');
    dialog.innerHTML = getDialogTemplate(getDialogDisplayData(task));
    dialog.dataset.taskId = task.id;
    return dialog;
}

function getDialogDisplayData(task) {
    const priority = task.priority || TASK_PRIORITY.medium;
    return {
        category: getTaskCategory(task),
        title: escapeHtml(task.title),
        description: getTaskDescription(task),
        dueDate: escapeHtml(formatDialogDueDate(task.dueDate)),
        priority,
        priorityLabel: escapeHtml(priority[0].toUpperCase() + priority.slice(1)),
        subtaskProgress: getTaskSubtasks(task),
        subtasks: getDialogSubtasks(task.subtasks),
        assignedUsers: getDialogAssignedUsers(task) || 'No users assigned'
    };
}

function getDialogAssignedUsers(task) {
    return task.assignedTo.map(id => {
        const user = boardContacts.find(contact => contact.id === id);
        if (!user) return '';
        return getDialogAssignedUserTemplate(getAssignedUser(id), escapeHtml(user.name));
    }).join('');
}

function formatDialogDueDate(dueDate) {
    if (!dueDate) return 'No due date';
    const [year, month, day] = dueDate.split('-');
    return year && month && day ? `${day}/${month}/${year}` : dueDate;
}

function closeDialog() {
    document.getElementById('taskDialog').close();
}

async function deleteDialogTask() {
    const dialog = document.getElementById('taskDialog');
    const taskId = dialog.dataset.taskId;
    if (!taskId) {
        console.error('Cannot delete task: no task ID in dialog.');
        return;
    }

    try {
        await deleteTask(taskId);
    } catch (error) {
        console.error('Task could not be deleted:', error);
        return;
    }

    dialog.close();
    await renderBoard();
    showTaskDeletedNotice();
}

function showTaskDeletedNotice() {
    const notice = document.getElementById('taskDeletedNotice');
    notice.classList.remove('d-none');
    clearTimeout(taskDeletedNoticeTimeout);
    taskDeletedNoticeTimeout = setTimeout(() => {
        notice.classList.add('d-none');
    }, 3000);
}

function getDialogSubtasks(subtasks) {
    if (!subtasks.length) return getDialogEmptySubtasksTemplate();
    return subtasks.map((subtask, index) => getDialogSubtaskTemplate(
        escapeHtml(subtask.title), index, subtask.done ? 'checked' : ''
    )).join('');
}

function toggleTaskMoveDialog(event, anchor) {
    event.stopPropagation();
    if (taskMoveMenuAnchor === anchor) {
        closeTaskMoveMenu();
        return;
    }

    closeTaskMoveMenu();
    const taskElement = anchor.closest('.task');
    const taskId = taskElement?.dataset.taskId;
    const task = findTaskById(taskId);
    if (!task || !task.id) {
        console.error('Cannot open task move menu: task not found.', taskId);
        return;
    }

    openTaskMoveMenu(anchor, task, task.id);
}

function openTaskMoveMenu(anchor, task, taskId) {
    taskMoveMenuAnchor = anchor;
    taskMoveMenu = createTaskMoveMenu(task, taskId);
    document.body.append(taskMoveMenu);
    positionTaskMoveMenu(anchor, taskMoveMenu);
    anchor.setAttribute('aria-expanded', 'true');
    taskMoveMenu.querySelector('button:not(:disabled)')?.focus();
}

function createTaskMoveMenu(task, taskId) {
    const menu = document.createElement('div');
    menu.id = 'taskMoveMenu';
    menu.className = 'task-move-menu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Move task to');
    menu.dataset.taskId = taskId;

    const currentStatus = task.status || TASK_STATUS.todo;
    const statusOrder = Object.keys(TASK_STATUS_LABELS);
    const currentStatusIndex = statusOrder.indexOf(currentStatus);
    const options = Object.entries(TASK_STATUS_LABELS)
        .filter(([status]) => status !== currentStatus)
        .map(([status, label]) => {
            const directionClass = statusOrder.indexOf(status) > currentStatusIndex
                ? 'task-move-direction-down' : '';
            return {
                status, markup: getTaskMoveOptionTemplate(status, label, directionClass)
            };
        });
    menu.innerHTML = getTaskMoveMenuTemplate(options.map(option => option.markup).join(''));

    return menu;
}

function positionTaskMoveMenu(anchor, menu) {
    const bounds = anchor.getBoundingClientRect();
    const left = bounds.right - menu.offsetWidth;
    const maxLeft = window.innerWidth - menu.offsetWidth - 8;
    const top = Math.min(bounds.bottom + 8, window.innerHeight - menu.offsetHeight - 8);
    menu.style.left = `${Math.max(8, Math.min(left, maxLeft))}px`;
    menu.style.top = `${Math.max(8, top)}px`;
}

function closeTaskMoveMenuOnOutside(event) {
    if (taskMoveMenu?.contains(event.target) || taskMoveMenuAnchor?.contains(event.target)) return;
    closeTaskMoveMenu();
}

function handleTaskMoveKeydown(event, anchor) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggleTaskMoveDialog(event, anchor);
}

function handleTaskMoveMenuKeydown(event) {
    if (event.key !== 'Escape') return;
    const anchor = taskMoveMenuAnchor;
    closeTaskMoveMenu();
    anchor?.focus();
}

function closeTaskMoveMenu() {
    if (!taskMoveMenu) return;
    taskMoveMenu.remove();
    taskMoveMenuAnchor?.setAttribute('aria-expanded', 'false');
    taskMoveMenu = null;
    taskMoveMenuAnchor = null;
}

async function moveTaskToStatus(taskId, status) {
    const task = findTaskById(taskId);
    if (!task || !task.id || !Object.values(TASK_STATUS).includes(status)) {
        console.error('Cannot move task: task or destination status is invalid.', taskId, status);
        return;
    }

    const updates = getTaskMoveOrderUpdates(task, status);
    if (!updates.length) {
        closeTaskMoveMenu();
        return;
    }

    try {
        await saveTaskOrderUpdates(updates);
        closeTaskMoveMenu();
        await renderBoard();
    } catch (error) {
        console.error('Task could not be moved:', error);
    }
}

function getTaskMoveOrderUpdates(task, status) {
    const sourceStatus = task.status || TASK_STATUS.todo;
    if (sourceStatus === status) return [];
    const sourceTasks = getOrderedTasks(sourceStatus).filter(sourceTask => sourceTask.id !== task.id);
    const targetTasks = getOrderedTasks(status).filter(targetTask => targetTask.id !== task.id);
    return [
        ...getStatusOrderUpdates(sourceTasks, sourceStatus),
        { task, status, order: targetTasks.length }
    ].filter(isTaskOrderUpdateNeeded);
}
