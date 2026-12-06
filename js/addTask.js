const REQUIRED_TASK_FIELDS = ['taskTitle', 'taskDueDate', 'taskCategory'];

let isSavingTask = false;
let selectedPriority = TASK_PRIORITY.medium;
let newTaskStatus = TASK_STATUS.todo;


/**
 * Sets up the add task form, on the add task page and in the dialog on the board.
 * @param {string} [status] - The column of the new task, "todo" if missing.
 */
async function initAddTask(status) {
    if (typeof resetEditTaskMode === 'function') resetEditTaskMode();
    isSavingTask = false;
    newTaskStatus = TASK_STATUS.todo;
    if (status) newTaskStatus = status;
    selectPriority(TASK_PRIORITY.medium);
    initDueDate();
    await initAssignedTo();
    initSubtasks();
    initCategory();
    document.getElementById('addTaskForm').addEventListener('submit', handleAddTaskSubmit);
    document.getElementById('addTaskForm').addEventListener('reset', handleAddTaskReset);
    clearErrorsOnInput(REQUIRED_TASK_FIELDS);
    initErrorsOnBlur();
    initCreateButton();
}


/**
 * Lets the user type the due date as "dd/mm/yyyy". The slashes are added while typing.
 */
function initDueDate() {
    document.getElementById('taskDueDate').addEventListener('input', formatDueDateInput);
}


/**
 * Keeps only digits and adds the slashes, e.g. "30112026" becomes "30/11/2026".
 * Needed on phones, because the number keyboard has no slash.
 */
function formatDueDateInput() {
    const input = document.getElementById('taskDueDate');
    const digits = input.value.replace(/\D/g, '').slice(0, 8);
    let text = digits.slice(0, 2);
    if (digits.length > 2) text += '/' + digits.slice(2, 4);
    if (digits.length > 4) text += '/' + digits.slice(4);
    input.value = text;
}


/**
 * Shows the error of a required field as soon as the user leaves it.
 */
function initErrorsOnBlur() {
    for (const id of REQUIRED_TASK_FIELDS) {
        document.getElementById(id).addEventListener('blur', (event) => checkRequiredFieldOnBlur(event, id));
    }
}


/**
 * Checks a required field when it loses the focus.
 * No check while the focus only moves inside the same field, e.g. into the category list.
 * @param {FocusEvent} event - The blur event of the field.
 * @param {string} id - The id of the field.
 */
function checkRequiredFieldOnBlur(event, id) {
    const group = event.target.closest('.input-group');
    if (group.contains(event.relatedTarget)) return;
    checkRequiredField(id);
}


/**
 * Checks one required field and shows its error below it.
 * @param {string} id - The id of the field.
 */
function checkRequiredField(id) {
    const value = document.getElementById(id).value.trim();
    let error = getRequiredError(value);
    if (id === 'taskDueDate') {
        error = typeof getTaskDueDateError === 'function'
            ? getTaskDueDateError(value)
            : getDueDateError(value);
    }
    if (error) showFieldError(id, error);
}


/**
 * Runs when the form is cleared. Removes all errors and selections and locks the button again.
 * The fields are only empty after the reset event, so the button is checked a moment later.
 */
function handleAddTaskReset() {
    for (const id of REQUIRED_TASK_FIELDS) {
        clearFieldError(id);
    }
    selectPriority(TASK_PRIORITY.medium);
    resetAssignedTo();
    resetSubtasks();
    resetCategory();
    setTimeout(updateCreateButton);
}


/**
 * Keeps the "Create Task" button locked until all required fields are filled.
 */
function initCreateButton() {
    for (const id of REQUIRED_TASK_FIELDS) {
        document.getElementById(id).addEventListener('input', updateCreateButton);
    }
    updateCreateButton();
}


/**
 * Locks the "Create Task" button while saving or while a required field is empty.
 */
function updateCreateButton() {
    const button = document.querySelector('.form-section-footer-button');
    button.disabled = isSavingTask || !areRequiredFieldsFilled();
}


/**
 * Checks if all required fields have a value.
 * @returns {boolean} True if no required field is empty.
 */
function areRequiredFieldsFilled() {
    for (const id of REQUIRED_TASK_FIELDS) {
        if (!document.getElementById(id).value.trim()) return false;
    }
    return true;
}


/**
 * Runs when the form is sent. Checks the inputs, saves the task once and shows the popup.
 * @param {SubmitEvent} event - The submit event of the form.
 */
async function handleAddTaskSubmit(event) {
    event.preventDefault();
    if (isSavingTask) return;
    const values = getTaskValues();
    if (!validateTask(values)) return;
    values.dueDate = convertDueDate(values.dueDate);
    setTaskSaving(true);
    try {
        if (typeof saveTaskFormValues === 'function') {
            await saveTaskFormValues(values);
        } else {
            await addTask(values);
        }
        finishAddTask();
    } catch (error) {
        showErrorToast('Task could not be saved. Please try again.');
        setTaskSaving(false);
    }
}


/**
 * Shows the popup "Task added to board". On the add task page the board opens afterwards.
 * In the dialog on the board, the dialog closes and the board shows the new task.
 */
function finishAddTask() {
    const wasEditing = typeof editTaskId !== 'undefined' && Boolean(editTaskId);
    if (wasEditing) document.getElementById('taskPopupText').textContent = 'Task updated';
    showPopup('taskPopup', POPUP_DURATION);
    if (document.getElementById('createTaskDialog')) {
        closeCreateTaskDialog();
        renderBoard().then(() => {
            if (wasEditing) openDialog(editTaskId);
        });
    } else {
        setTimeout(goToBoard, POPUP_DURATION);
    }
}


/**
 * Locks or unlocks the "Create Task" button, so a task is not saved twice.
 * @param {boolean} isSaving - True while the task is being saved.
 */
function setTaskSaving(isSaving) {
    isSavingTask = isSaving;
    updateCreateButton();
}


/**
 * Selects a priority and marks only its button.
 * @param {string} priority - A value from TASK_PRIORITY.
 */
function selectPriority(priority) {
    selectedPriority = priority;
    const buttons = document.querySelectorAll('[data-priority]');
    for (const button of buttons) {
        button.classList.toggle('selected', button.dataset.priority === priority);
    }
}


/**
 * Reads the values of the add task form.
 * @returns {Task} The new task without id.
 */
function getTaskValues() {
    return {
        title: document.getElementById('taskTitle').value.trim(),
        description: document.getElementById('taskDescription').value.trim(),
        dueDate: document.getElementById('taskDueDate').value.trim(),
        priority: selectedPriority,
        category: document.getElementById('taskCategory').value,
        status: newTaskStatus,
        assignedTo: assignedContactIds,
        subtasks: subtasks
    };
}


/**
 * Checks the required fields and shows errors below them.
 * @param {Task} values - The values of the form.
 * @returns {boolean} True if all inputs are valid.
 */
function validateTask(values) {
    const errors = {
        taskTitle: getRequiredError(values.title),
        taskDueDate: typeof getTaskDueDateError === 'function'
            ? getTaskDueDateError(values.dueDate)
            : getDueDateError(values.dueDate),
        taskCategory: getRequiredError(values.category)
    };
    let isValid = true;
    for (const id in errors) {
        if (errors[id]) {
            showFieldError(id, errors[id]);
            isValid = false;
        }
    }
    return isValid;
}




/**
 * Returns the error message for an empty required field.
 * @param {string} value - The value of the field.
 * @returns {string} The error message or "".
 */
function getRequiredError(value) {
    if (!value) return 'This field is required';
    return '';
}


/**
 * Returns the error message for the due date. Days in the past are not allowed.
 * Dates as "YYYY-MM-DD" can be compared like normal text.
 * @param {string} dueDate - The due date as typed, e.g. "30/11/2026", or "".
 * @returns {string} The error message or "".
 */
function getDueDateError(dueDate) {
    if (!dueDate) return 'This field is required';
    const isoDate = convertDueDate(dueDate);
    if (!isoDate) return 'Please enter a valid date as dd/mm/yyyy.';
    if (isoDate < getDateInDays(0)) return 'Please choose today or a later date.';
    return '';
}


/**
 * Turns "30/11/2026" into "2026-11-30", the format of the tasks in Firebase.
 * Returns "" if the text is no real date, e.g. "31/02/2026".
 * @param {string} text - The date as "dd/mm/yyyy".
 * @returns {string} The date as "YYYY-MM-DD", or "".
 */
function convertDueDate(text) {
    const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return '';
    const day = Number(match[1]);
    const month = Number(match[2]);
    const date = new Date(Number(match[3]), month - 1, day);
    if (date.getDate() !== day || date.getMonth() !== month - 1) return '';
    return match[3] + '-' + match[2] + '-' + match[1];
}
