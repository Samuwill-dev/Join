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
    checkbox.disabled = true;
    const isSaved = await trySaveDialogSubtask(task, subtaskIndex, checkbox.checked);
    if (isSaved) await refreshTaskViews(taskId, task);
}

/**
 * Saves the new state of one subtask. If saving fails, the dialog shows the old state again.
 * @param {Task} task - The task the subtask belongs to.
 * @param {number} subtaskIndex - Position of the subtask in the list.
 * @param {boolean} done - New state of the subtask.
 * @returns {Promise<boolean>} True if the subtask was saved.
 */
async function trySaveDialogSubtask(task, subtaskIndex, done) {
    try {
        await saveDialogSubtasks(task, getUpdatedSubtasks(task, subtaskIndex, done));
        return true;
    } catch (error) {
        showErrorToast('Subtask could not be saved. Please try again.');
        renderDialog(task);
        return false;
    }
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
    const isDeleted = await tryDeleteTask(taskId);
    if (!isDeleted) return;
    dialog.close();
    await renderBoard();
    showTaskDeletedNotice();
}

/**
 * Deletes a task in the database.
 * @param {string} taskId - ID of the task.
 * @returns {Promise<boolean>} True if the task was deleted.
 */
async function tryDeleteTask(taskId) {
    try {
        await deleteTask(taskId);
        return true;
    } catch (error) {
        showErrorToast('Task could not be deleted. Please try again.');
        return false;
    }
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
    const isSameAnchor = taskMoveMenuAnchor === anchor;
    closeTaskMoveMenu();
    if (isSameAnchor) return;
    const taskId = anchor.closest('.task')?.dataset.taskId;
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
    menu.innerHTML = getTaskMoveMenuTemplate(getTaskMoveOptions(task));
    return menu;
}

/**
 * Builds one button for every column except the current one.
 * The arrow points down for columns further right on the board.
 * @param {Task} task - The task to move.
 * @returns {string} HTML of the buttons.
 */
function getTaskMoveOptions(task) {
    const currentStatus = task.status || TASK_STATUS.todo;
    const statusOrder = Object.keys(TASK_STATUS_LABELS);
    const currentIndex = statusOrder.indexOf(currentStatus);
    let html = '';
    for (const status of statusOrder) {
        if (status === currentStatus) continue;
        let directionClass = '';
        if (statusOrder.indexOf(status) > currentIndex) directionClass = 'task-move-direction-down';
        html += getTaskMoveOptionTemplate(status, TASK_STATUS_LABELS[status], directionClass);
    }
    return html;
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
    if (!isValidTaskMove(task, status)) {
        console.error('Cannot move task: task or destination status is invalid.', taskId, status);
        return;
    }
    const updates = getTaskMoveOrderUpdates(task, status);
    if (!updates.length) {
        closeTaskMoveMenu();
        return;
    }
    await saveTaskMove(updates);
}

/**
 * Checks if the task exists and the target column is a known status.
 * @param {Task} task - The task to move.
 * @param {string} status - The target column.
 * @returns {boolean} True if the task can be moved.
 */
function isValidTaskMove(task, status) {
    if (!task || !task.id) return false;
    return Object.values(TASK_STATUS).includes(status);
}

/**
 * Saves the new order, closes the move menu and shows the board again.
 * @param {Object[]} updates - Order changes from getTaskMoveOrderUpdates.
 */
async function saveTaskMove(updates) {
    try {
        await saveTaskOrderUpdates(updates);
        closeTaskMoveMenu();
        await renderBoard();
    } catch (error) {
        showErrorToast('Task could not be moved. Please try again.');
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
