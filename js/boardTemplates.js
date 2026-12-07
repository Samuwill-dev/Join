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
            <div class="task-head">
                ${taskCategory}
                <img class="responsive-task-move" src="../assets/icons/responsiveUpDown.svg" alt="Move task"
                    role="button" tabindex="0" aria-haspopup="dialog" aria-controls="taskMoveMenu" aria-expanded="false"
                    onclick="toggleTaskMoveDialog(event, this)" onkeydown="handleTaskMoveKeydown(event, this)">
            </div>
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


/**
 * Returns the "+N" avatar for the users that are not shown on a task card.
 * @param {number} count - The number of hidden users.
 * @returns {string}
 */
function getMoreUsersTemplate(count) {
    return `
        <span class="user-avatar user-avatar-more"
        aria-label="${count} more users">+${count}</span>
    `;
}


/**
 * Returns the HTML for one assigned user in the task dialog.
 * @param {string} avatar - The user's avatar markup.
 * @param {string} name - The escaped user name.
 * @returns {string}
 */
function getDialogAssignedUserTemplate(avatar, name) {
    return `
        <div class="dialog-assigned-user">
            ${avatar}
            <span>${name}</span>
        </div>
    `;
}


/**
 * Returns the HTML for one subtask in the task dialog.
 * @param {string} title - The escaped subtask title.
 * @param {number} index - The subtask index.
 * @param {string} checked - The checked attribute, if applicable.
 * @returns {string}
 */
function getDialogSubtaskTemplate(title, index, checked) {
    return `
        <li>
            <label>
                <input type="checkbox" data-subtask-index="${index}"
                    ${checked} onchange="toggleDialogSubtask(this)">
                ${title}
            </label>
        </li>
    `;
}


/**
 * Returns the empty subtask state for the task dialog.
 * @returns {string}
 */
function getDialogEmptySubtasksTemplate() {
    return '<li>No subtasks</li>';
}


/**
 * Returns the HTML for the task details dialog.
 * @param {Object} displayData - Prepared and escaped dialog display values.
 * @returns {string}
 */
function getDialogTemplate(displayData) {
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
                                ${displayData.priorityLabel}
                                <span class="task-priority-icon priority-${displayData.priority}" aria-hidden="true"></span>
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>
            <section class="task-dialog-section">
                <h3>Assigned To:</h3>
                <div class="dialog-assigned-users">${displayData.assignedUsers}</div>
            </section>
            <section class="task-dialog-section">
                <h3>Subtasks:</h3>
                ${displayData.subtaskProgress}
                <ul class="dialog-subtasks">${displayData.subtasks}</ul>
            </section>
            <div class="task-dialog-actions">
                <button class="task-dialog-action" type="button" onclick="deleteDialogTask()">
                    <span class="task-dialog-action-icon task-dialog-action-delete"></span>Delete
                </button>
                <button class="task-dialog-action" type="button" onclick="openEditTaskDialog('${displayData.taskId}')">
                    <span class="task-dialog-action-icon task-dialog-action-edit"></span>Edit
                </button>
            </div>
        </div>
    `;
}


/**
 * Returns the heading and options for the task move dialog.
 * @param {string} options - The task status option markup.
 * @returns {string}
 */
function getTaskMoveMenuTemplate(options) {
    return `
        <h2 class="task-move-title">Move to</h2>
        ${options}
    `;
}


/**
 * Returns the HTML for one task move option.
 * @param {string} status - The destination status.
 * @param {string} label - The destination label.
 * @param {string} directionClass - The class for a downward arrow, if needed.
 * @returns {string}
 */
function getTaskMoveOptionTemplate(status, label, directionClass) {
    return `
        <button type="button" class="task-move-option" data-status="${status}"
            onclick="moveTaskToStatus(this.closest('#taskMoveMenu').dataset.taskId, this.dataset.status)">
            <img class="task-move-direction ${directionClass}"
                src="../assets/icons/arrowUpward.svg" alt="" aria-hidden="true">
            <span>${label}</span>
        </button>
    `;
}
