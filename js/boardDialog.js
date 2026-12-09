let taskDeletedNoticeTimeout;
let taskMoveMenu = null;
let taskMoveMenuAnchor = null;

const TASK_STATUS_LABELS = {
    [TASK_STATUS.todo]: 'To do',
    [TASK_STATUS.inProgress]: 'In progress',
    [TASK_STATUS.awaitFeedback]: 'Await feedback',
    [TASK_STATUS.done]: 'Done'
};


/**
 * Opens the dialog with the details of a task.
 * @param {string} taskId - ID of the task.
 */
function openDialog(taskId) {
    const task = findTaskById(taskId);
    if (!task) return;
    renderDialog(task).showModal();
}


/**
 * Finds a loaded task by its ID.
 * @param {string} taskId - ID of the task.
 * @returns {Task|undefined} The task, or undefined if it does not exist.
 */
function findTaskById(taskId) {
    return boardTasks.find(task => task.id === taskId);
}


/**
 * Saves a subtask as done or not done when its checkbox in the dialog changes.
 * @param {HTMLInputElement} checkbox - The checkbox of the subtask.
 */
async function toggleDialogSubtask(checkbox) {
    const taskId = document.getElementById('taskDialog').dataset.taskId;
    const subtaskIndex = Number(checkbox.dataset.subtaskIndex);
    const task = findTaskById(taskId);
    if (!isValidSubtaskIndex(task, subtaskIndex)) {
        checkbox.checked = !checkbox.checked;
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


/**
 * Checks if the task exists and has a subtask at this position.
 * @param {Task} task - The task to check.
 * @param {number} index - Position of the subtask.
 * @returns {boolean} True if the subtask exists.
 */
function isValidSubtaskIndex(task, index) {
    return Boolean(task && Number.isInteger(index) && index >= 0 && index < task.subtasks.length);
}


/**
 * Returns a copy of the subtasks with the new state of one subtask.
 * @param {Task} task - The task with the subtasks.
 * @param {number} updatedIndex - Position of the changed subtask.
 * @param {boolean} done - New state of the subtask.
 * @returns {Subtask[]} The updated subtasks.
 */
function getUpdatedSubtasks(task, updatedIndex, done) {
    return task.subtasks.map((subtask, index) =>
        index === updatedIndex ? { ...subtask, done } : subtask
    );
}


/**
 * Saves the subtasks of a task in the database and in the loaded task.
 * @param {Task} task - The task to update.
 * @param {Subtask[]} subtasks - The new subtasks.
 */
async function saveDialogSubtasks(task, subtasks) {
    await updateTask(task.id, { subtasks });
    task.subtasks = subtasks;
}


/**
 * Shows the board and the open dialog again with the current data.
 * @param {string} taskId - ID of the task in the dialog.
 * @param {Task} fallbackTask - Task to show if it can not be found after loading.
 */
async function refreshTaskViews(taskId, fallbackTask) {
    await renderBoard();
    renderDialog(findTaskById(taskId) || fallbackTask);
}


/**
 * Fills the task dialog with the details of a task.
 * @param {Task} task - The task to show.
 * @returns {HTMLDialogElement} The task dialog.
 */
function renderDialog(task) {
    const dialog = document.getElementById('taskDialog');
    dialog.innerHTML = getDialogTemplate(getDialogDisplayData(task));
    dialog.dataset.taskId = task.id;
    return dialog;
}


/**
 * Prepares all texts and HTML parts the task dialog needs.
 * @param {Task} task - The task to show.
 * @returns {Object} The prepared values for the dialog template.
 */
function getDialogDisplayData(task) {
    const priority = task.priority || TASK_PRIORITY.medium;
    return {
        taskId: task.id,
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


/**
 * Builds the list of assigned contacts for the task dialog.
 * @param {Task} task - The task with the assigned contact IDs.
 * @returns {string} HTML of the contacts, or "" if none is assigned.
 */
function getDialogAssignedUsers(task) {
    return task.assignedTo.map(id => {
        const user = boardContacts.find(contact => contact.id === id);
        if (!user) return '';
        return getDialogAssignedUserTemplate(getAssignedUser(id), escapeHtml(user.name));
    }).join('');
}


/**
 * Turns a date like "2026-12-31" into "31/12/2026".
 * @param {string} dueDate - The due date as "YYYY-MM-DD".
 * @returns {string} The formatted date, or "No due date".
 */
function formatDialogDueDate(dueDate) {
    if (!dueDate) return 'No due date';
    const [year, month, day] = dueDate.split('-');
    return year && month && day ? `${day}/${month}/${year}` : dueDate;
}


/**
 * Closes the dialog with the task details.
 */
function closeDialog() {
    document.getElementById('taskDialog').close();
}


/**
 * Deletes the task of the open dialog, closes the dialog and shows the board again.
 */
async function deleteDialogTask() {
    const dialog = document.getElementById('taskDialog');
    const taskId = dialog.dataset.taskId;
    if (!taskId) return;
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


/**
 * Shows the message "Task deleted" for three seconds.
 */
function showTaskDeletedNotice() {
    const notice = document.getElementById('taskDeletedNotice');
    notice.classList.remove('d-none');
    clearTimeout(taskDeletedNoticeTimeout);
    taskDeletedNoticeTimeout = setTimeout(() => {
        notice.classList.add('d-none');
    }, 3000);
}


/**
 * Builds the subtask list with checkboxes for the task dialog.
 * @param {Subtask[]} subtasks - The subtasks of the task.
 * @returns {string} HTML of the subtasks.
 */
function getDialogSubtasks(subtasks) {
    if (!subtasks.length) return getDialogEmptySubtasksTemplate();
    return subtasks.map((subtask, index) => getDialogSubtaskTemplate(
        escapeHtml(subtask.title), index, subtask.done ? 'checked' : ''
    )).join('');
}


/**
 * Opens or closes the menu to move a task to another column (mobile).
 * @param {Event} event - The click or key event.
 * @param {HTMLElement} anchor - The move button of the task card.
 */
function toggleTaskMoveDialog(event, anchor) {
    event.stopPropagation();
    const isSameAnchor = taskMoveMenuAnchor === anchor;
    closeTaskMoveMenu();
    if (isSameAnchor) return;
    const taskId = anchor.closest('.task')?.dataset.taskId;
    const task = findTaskById(taskId);
    if (!task) return;
    openTaskMoveMenu(anchor, task, task.id);
}


/**
 * Adds the move menu to the page next to the move button and focuses the first option.
 * @param {HTMLElement} anchor - The move button of the task card.
 * @param {Task} task - The task to move.
 * @param {string} taskId - ID of the task.
 */
function openTaskMoveMenu(anchor, task, taskId) {
    taskMoveMenuAnchor = anchor;
    taskMoveMenu = createTaskMoveMenu(task, taskId);
    document.body.append(taskMoveMenu);
    positionTaskMoveMenu(anchor, taskMoveMenu);
    anchor.setAttribute('aria-expanded', 'true');
    taskMoveMenu.querySelector('button:not(:disabled)')?.focus();
}


/**
 * Creates the element of the move menu with one option per column.
 * @param {Task} task - The task to move.
 * @param {string} taskId - ID of the task.
 * @returns {HTMLDivElement} The menu element.
 */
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


/**
 * Places the move menu below the move button, inside the visible window.
 * @param {HTMLElement} anchor - The move button of the task card.
 * @param {HTMLElement} menu - The move menu.
 */
function positionTaskMoveMenu(anchor, menu) {
    const bounds = anchor.getBoundingClientRect();
    const left = bounds.right - menu.offsetWidth;
    const maxLeft = window.innerWidth - menu.offsetWidth - 8;
    const top = Math.min(bounds.bottom + 8, window.innerHeight - menu.offsetHeight - 8);
    menu.style.left = `${Math.max(8, Math.min(left, maxLeft))}px`;
    menu.style.top = `${Math.max(8, top)}px`;
}


/**
 * Closes the move menu when the user clicks somewhere else.
 * @param {MouseEvent} event - The click event.
 */
function closeTaskMoveMenuOnOutside(event) {
    if (taskMoveMenu?.contains(event.target) || taskMoveMenuAnchor?.contains(event.target)) return;
    closeTaskMoveMenu();
}


/**
 * Opens the move menu with Enter or Space on the move button.
 * @param {KeyboardEvent} event - The key event.
 * @param {HTMLElement} anchor - The move button of the task card.
 */
function handleTaskMoveKeydown(event, anchor) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggleTaskMoveDialog(event, anchor);
}


/**
 * Closes the move menu with Escape and puts the focus back on the move button.
 * @param {KeyboardEvent} event - The key event.
 */
function handleTaskMoveMenuKeydown(event) {
    if (event.key !== 'Escape') return;
    const anchor = taskMoveMenuAnchor;
    closeTaskMoveMenu();
    anchor?.focus();
}


/**
 * Removes the move menu from the page.
 */
function closeTaskMoveMenu() {
    if (!taskMoveMenu) return;
    taskMoveMenu.remove();
    taskMoveMenuAnchor?.setAttribute('aria-expanded', 'false');
    taskMoveMenu = null;
    taskMoveMenuAnchor = null;
}


/**
 * Moves a task to the end of another column and saves the new order.
 * @param {string} taskId - ID of the task.
 * @param {string} status - The target column, a value from TASK_STATUS.
 */
async function moveTaskToStatus(taskId, status) {
    const task = findTaskById(taskId);
    if (!isValidTaskMove(task, status)) return;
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
    if (!task) return false;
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


/**
 * Returns the order changes for moving a task to the end of another column.
 * @param {Task} task - The task to move.
 * @param {string} status - The target column.
 * @returns {Object[]} The order changes, empty if the task is already there.
 */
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
