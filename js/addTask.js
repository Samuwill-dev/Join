let isSavingTask = false;


/**
 * Sets up the add task form.
 */
function initAddTask() {
    document.getElementById('addTaskForm').addEventListener('submit', handleAddTaskSubmit);
}


/**
 * Runs when the form is sent. Saves the task once and opens the board.
 * @param {SubmitEvent} event - The submit event of the form.
 */
async function handleAddTaskSubmit(event) {
    event.preventDefault();
    if (isSavingTask) return;
    isSavingTask = true;
    try {
        await addTask(getTaskValues());
        gotoBoard();
    } catch (error) {
        console.error('Task could not be saved:', error);
        isSavingTask = false;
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
        dueDate: convertDueDate(document.getElementById('taskDueDate').value.trim()),
        priority: TASK_PRIORITY.medium,
        category: document.getElementById('taskCategory').value,
        status: TASK_STATUS.todo,
        assignedTo: [],
        subtasks: []
    };
}


/**
 * Turns "30/11/2026" into "2026-11-30", the format of the tasks in Firebase.
 * @param {string} date - The date as "dd/mm/yyyy".
 * @returns {string} The date as "YYYY-MM-DD".
 */
function convertDueDate(date) {
    const parts = date.split('/');
    return parts[2] + '-' + parts[1] + '-' + parts[0];
}
