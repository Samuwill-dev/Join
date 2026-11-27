/**
 * Returns the HTML for one task card.
 * @param {Task} task - The task shown by the card.
 * @param {string} taskTitle - The escaped task title.
 * @param {string} taskCategory - The category markup.
 * @param {string} taskDescription - The description markup.
 * @param {string} subtaskTemplate - The subtask progress markup.
 * @param {string} assignedUsersTemplate - The assigned-user markup.
 * @returns {string}
 */
function getTaskTemplate(task, taskTitle, taskCategory, taskDescription, subtaskTemplate, assignedUsersTemplate) {
    return `
        <article class="task" draggable="true" data-task-id="${task.id}" ondragstart="startDragging(event)" ondragend="finishDragging()" onclick="openDialog(this.dataset.taskId)">
            ${taskCategory}
            <h3>${taskTitle}</h3>
            ${taskDescription}
            ${subtaskTemplate}
            <div class="task-footer">
                <div class="assigned-users" aria-label="Assigned users">
                    ${assignedUsersTemplate}
                </div>
                <span class="task-priority-icon priority-${task.priority}" role="img" aria-label="${task.priority} priority"></span>
            </div>
        </article>
    `;
}

/**
 * Returns the HTML shown when a column has no visible tasks.
 * @param {string} columnTitle - The column heading.
 * @returns {string}
 */
function getNoTasksTemplate(columnTitle) {
    return `
        <p class="no-tasks">No tasks ${columnTitle}</p>
    `;
}

/**
 * Returns the category label markup.
 * @param {string} categoryClass - An optional category CSS class.
 * @param {string} categoryText - The category label.
 * @returns {string}
 */
function getCategoryTemplate(categoryClass, categoryText) {
    return `
        <span class="category-tag ${categoryClass}">${categoryText}</span>
    `;
}

/**
 * Returns the task description markup.
 * @param {string} description - The escaped description text.
 * @returns {string}
 */
function getDescriptionTemplate(description) {
    return `
        <p class="task-description">${description}</p>
    `;
}

/**
 * Returns the subtask progress markup.
 * @param {number} subtasksDone - The number of completed subtasks.
 * @param {number} subtaskCount - The total number of subtasks.
 * @param {number} progress - The completed percentage.
 * @returns {string}
 */
function getSubtaskTemplate(subtasksDone, subtaskCount, progress) {
    return `
        <div class="subtask-section">
            <div class="progress-bar" role="progressbar" aria-label="Subtask progress"
                aria-valuenow="${subtasksDone}" aria-valuemin="0" aria-valuemax="${subtaskCount}">
                <div class="progress" style="width:${progress}%"></div>
            </div>
            <span>${subtasksDone}/${subtaskCount} Subtasks</span>
        </div>
    `;
}

/**
 * Returns an assigned user's avatar markup.
 * @param {string} color - The avatar background color.
 * @param {string} name - The escaped user name.
 * @param {string} initials - The initials shown in the avatar.
 * @returns {string}
 */
function getAssignedUserTemplate(color, name, initials) {
    return `
        <span class="user-avatar" style="background:${color}"
        aria-label="${name}">${initials}</span>
    `;
}

function getDialogAssignedUserTemplate(avatar, name) {
    return `
        <div class="dialog-assigned-user">
            ${avatar}
            <span>${name}</span>
        </div>
    `;
}

function getDialogSubtasksTemplate(subtasks) {
    if (!subtasks.length) return '<li>No subtasks</li>';
    return subtasks.map((subtask, index) => `
        <li>
            <label>
                <input type="checkbox" data-subtask-index="${index}"
                    ${subtask.done ? 'checked' : ''} onchange="toggleDialogSubtask(this)">
                ${escapeHtml(subtask.title)}
            </label>
        </li>
    `).join('');
}

function getDialogTemplate(task, displayData) {
    const priority = task.priority || TASK_PRIORITY.medium;
    const priorityLabel = priority[0].toUpperCase() + priority.slice(1);
    return `
        <div class="task-dialog-content">
            <div class="task-dialog-header">
                ${displayData.category}
                <button class="task-dialog-close" type="button" onclick="closeDialog()" aria-label="Close dialog">
                    <img src="../assets/icons/close.svg" alt="">
                </button>
            </div>
            <h2 class="task-dialog-title">${displayData.title}</h2>
            ${displayData.description}
            <table class="task-dialog-meta">
                <tbody>
                    <tr>
                        <td>Due date:</td>
                        <td>${displayData.dueDate}</td>
                    </tr>
                    <tr>
                        <td>Priority:</td>
                        <td>
                            <span class="task-dialog-priority">
                                ${escapeHtml(priorityLabel)}
                                <span class="task-priority-icon priority-${priority}" aria-hidden="true"></span>
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>
            <section class="task-dialog-section">
                <h3>Assigned To:</h3>
                <div class="dialog-assigned-users">${displayData.assignedUsers || 'No users assigned'}</div>
            </section>
            <section class="task-dialog-section">
                <h3>Subtasks:</h3>
                ${displayData.subtaskProgress}
                <ul class="dialog-subtasks">${getDialogSubtasksTemplate(task.subtasks)}</ul>
            </section>
            <div class="task-dialog-actions">
                <button class="task-dialog-action" type="button" onclick="deleteDialogTask()">
                    <img src="../assets/icons/delete.svg" alt="">Delete
                </button>
                <span><img src="../assets/icons/edit.svg" alt="">Edit</span>
            </div>
        </div>
    `;
}