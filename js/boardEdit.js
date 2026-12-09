let editTaskId = null;


/**
 * Ends the edit mode, so the form adds a new task again.
 */
function resetEditTaskMode() {
    editTaskId = null;
}


/**
 * Closes the task details and opens the form to edit the task.
 * @param {string} taskId - ID of the task.
 */
async function openEditTaskDialog(taskId) {
    const task = findTaskById(taskId);
    if (!task) return;
    const detailDialog = document.getElementById('taskDialog');
    if (detailDialog.open) detailDialog.close();
    const dialog = document.getElementById('createTaskDialog');
    document.getElementById('createTaskTemplate').innerHTML = getAddTaskTemplate();
    document.querySelector('.form-section-header h1').textContent = 'Edit Task';
    document.querySelector('.form-section-footer-button').innerHTML =
        'Ok <img class="summary-to-do-create" src="../assets/icons/done.svg" alt="Done Icon"/>';
    document.querySelector('.form-section-footer-clear').classList.add('d-none');
    await initAddTask(task.status || TASK_STATUS.todo);
    fillEditTaskForm(task);
    dialog.showModal();
}


/**
 * Fills the edit form with the values of a task.
 * @param {Task} task - The task to edit.
 */
function fillEditTaskForm(task) {
    editTaskId = task.id;
    newTaskStatus = task.status || TASK_STATUS.todo;
    fillEditTextFields(task);
    fillEditAssignments(task);
    fillEditCategory(task);
    fillEditSubtasks(task);
    updateCreateButton();
}


/**
 * Fills title, description, due date and priority of the edit form.
 * @param {Task} task - The task to edit.
 */
function fillEditTextFields(task) {
    document.getElementById('taskTitle').value = task.title || '';
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskDueDate').value = task.dueDate || '';
    selectPriority(task.priority || TASK_PRIORITY.medium);
}


/**
 * Selects the assigned contacts of the task in the edit form.
 * @param {Task} task - The task to edit.
 */
function fillEditAssignments(task) {
    assignedContactIds = [...(task.assignedTo || [])];
    renderAssignedList();
    renderAssignedAvatars();
}


/**
 * Selects the category of the task in the edit form.
 * @param {Task} task - The task to edit.
 */
function fillEditCategory(task) {
    const category = task.category || '';
    document.getElementById('taskCategory').value = category;
    document.getElementById('categoryText').textContent =
        category === TASK_CATEGORY.technical ? 'Technical Task' : 'User Story';
    if (!category) document.getElementById('categoryText').textContent = 'Select task category';
}


/**
 * Shows the subtasks of the task in the edit form.
 * @param {Task} task - The task to edit.
 */
function fillEditSubtasks(task) {
    subtasks = (task.subtasks || []).map(subtask => ({ ...subtask }));
    editingSubtaskIndex = -1;
    renderSubtasks();
}


/**
 * Saves the form: updates the task in edit mode, otherwise adds a new task.
 * @param {Task} values - The values of the form.
 */
async function saveTaskFormValues(values) {
    if (editTaskId) {
        await updateTask(editTaskId, values);
    } else {
        await addTask(values);
    }
}


/**
 * Returns the error for the due date. In edit mode an unchanged date in the past is allowed.
 * @param {string} dueDate - The due date as "YYYY-MM-DD".
 * @returns {string} The error message or "".
 */
function getTaskDueDateError(dueDate) {
    if (!editTaskId) return getDueDateError(dueDate);
    const task = findTaskById(editTaskId);
    if (task?.dueDate === dueDate) return dueDate ? '' : 'This field is required';
    return getDueDateError(dueDate);
}
