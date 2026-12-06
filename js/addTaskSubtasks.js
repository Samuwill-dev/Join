let subtasks = [];
let editingSubtaskIndex = -1; // -1 means no subtask is edited


/**
 * Sets up the subtask field with an empty list: Enter adds the subtask, Escape empties the field.
 */
function initSubtasks() {
    subtasks = [];
    editingSubtaskIndex = -1;
    document.getElementById('taskSubtask').addEventListener('keydown', handleSubtaskKeydown);
}


/**
 * Handles the keys in the subtask field. Enter must not send the whole task.
 * @param {KeyboardEvent} event - The keydown event of the subtask field.
 */
function handleSubtaskKeydown(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        addSubtask();
    }
    if (event.key === 'Escape') {
        event.preventDefault();
        clearSubtaskInput();
    }
}


/**
 * Adds the text of the subtask field as new subtask and empties the field.
 */
function addSubtask() {
    const input = document.getElementById('taskSubtask');
    const title = input.value.trim();
    if (!title) return;
    subtasks.push({ title: title, done: false });
    clearSubtaskInput();
    renderSubtasks();
}


/**
 * Empties the subtask field and keeps the cursor in it for the next subtask.
 */
function clearSubtaskInput() {
    const input = document.getElementById('taskSubtask');
    input.value = '';
    input.focus();
}


/**
 * Shows all subtasks below the field. The edited subtask is shown as input.
 */
function renderSubtasks() {
    let html = '';
    for (let i = 0; i < subtasks.length; i++) {
        if (i === editingSubtaskIndex) {
            html += getSubtaskEditTemplate(i);
        } else {
            html += getSubtaskItemTemplate(subtasks[i], i);
        }
    }
    document.getElementById('subtaskList').innerHTML = html;
}


/**
 * Turns a subtask into an input with its text, so it can be changed.
 * @param {number} index - The position of the subtask in the list.
 */
function editSubtask(index) {
    editingSubtaskIndex = index;
    renderSubtasks();
    const input = document.getElementById('subtaskEditInput');
    input.value = subtasks[index].title;
    input.focus();
}


/**
 * Saves the changed text of a subtask. An empty text deletes the subtask.
 * @param {number} index - The position of the subtask in the list.
 */
function saveSubtask(index) {
    const title = document.getElementById('subtaskEditInput').value.trim();
    if (!title) return deleteSubtask(index);
    subtasks[index].title = title;
    editingSubtaskIndex = -1;
    renderSubtasks();
}


/**
 * Handles the keys while a subtask is edited. Enter saves, Escape cancels.
 * @param {KeyboardEvent} event - The keydown event of the edit input.
 * @param {number} index - The position of the subtask in the list.
 */
function handleSubtaskEditKeydown(event, index) {
    if (event.key === 'Enter') {
        event.preventDefault();
        saveSubtask(index);
    }
    if (event.key === 'Escape') {
        event.preventDefault();
        editingSubtaskIndex = -1;
        renderSubtasks();
    }
}


/**
 * Removes a subtask from the list.
 * @param {number} index - The position of the subtask in the list.
 */
function deleteSubtask(index) {
    subtasks.splice(index, 1);
    editingSubtaskIndex = -1;
    renderSubtasks();
}


/**
 * Removes all subtasks, e.g. when the form is cleared.
 */
function resetSubtasks() {
    subtasks = [];
    editingSubtaskIndex = -1;
    renderSubtasks();
}
