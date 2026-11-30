let isSavingTask = false;


/**
 * Sets up the add task form.
 */
function initAddTask() {
    initDueDate();
    document.getElementById('addTaskForm').addEventListener('submit', handleAddTaskSubmit);
}


/**
 * Blocks days in the past and opens the calendar on a click anywhere in the field.
 */
function initDueDate() {
    const dueDate = document.getElementById('taskDueDate');
    dueDate.min = getDateInDays(0);
    dueDate.addEventListener('click', () => dueDate.showPicker());
}


/**
 * Runs when the form is sent. Saves the task once and opens the board.
 * @param {SubmitEvent} event - The submit event of the form.
 */
async function handleAddTaskSubmit(event) {
    event.preventDefault();
    if (isSavingTask) return;
    setTaskSaving(true);
    try {
        await addTask(getTaskValues());
        gotoBoard();
    } catch (error) {
        console.error('Task could not be saved:', error);
        setTaskSaving(false);
    }
}


/**
 * Locks or unlocks the "Create Task" button, so a task is not saved twice.
 * @param {boolean} isSaving - True while the task is being saved.
 */
function setTaskSaving(isSaving) {
    isSavingTask = isSaving;
    document.querySelector('.form-section-footer-button').disabled = isSaving;
}


/**
 * Reads the values of the add task form.
 * @returns {Task} The new task without id.
 */
function getTaskValues() {
    return {
        title: document.getElementById('taskTitle').value.trim(),
        description: document.getElementById('taskDescription').value.trim(),
        dueDate: document.getElementById('taskDueDate').value,
        priority: TASK_PRIORITY.medium,
        category: document.getElementById('taskCategory').value,
        status: TASK_STATUS.todo,
        assignedTo: [],
        subtasks: []
    };
}

