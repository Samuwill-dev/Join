let editTaskId = null;


function resetEditTaskMode() {
    editTaskId = null;
}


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


function fillEditTaskForm(task) {
    editTaskId = task.id;
    newTaskStatus = task.status || TASK_STATUS.todo;
    fillEditTextFields(task);
    fillEditAssignments(task);
    fillEditCategory(task);
    fillEditSubtasks(task);
    updateCreateButton();
}


function fillEditTextFields(task) {
    document.getElementById('taskTitle').value = task.title || '';
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskDueDate').value = formatEditDueDate(task.dueDate);
    selectPriority(task.priority || TASK_PRIORITY.medium);
}


function formatEditDueDate(dueDate) {
    if (!dueDate) return '';
    const [year, month, day] = dueDate.split('-');
    return year && month && day ? `${day}/${month}/${year}` : dueDate;
}


function fillEditAssignments(task) {
    assignedContactIds = [...(task.assignedTo || [])];
    renderAssignedList();
    renderAssignedAvatars();
}


function fillEditCategory(task) {
    const category = task.category || '';
    document.getElementById('taskCategory').value = category;
    document.getElementById('categoryText').textContent =
        category === TASK_CATEGORY.technical ? 'Technical Task' : 'User Story';
    if (!category) document.getElementById('categoryText').textContent = 'Select task category';
}


function fillEditSubtasks(task) {
    subtasks = (task.subtasks || []).map(subtask => ({ ...subtask }));
    editingSubtaskIndex = -1;
    renderSubtasks();
}


async function saveTaskFormValues(values) {
    if (editTaskId) {
        await updateTask(editTaskId, values);
    } else {
        await addTask(values);
    }
}


function getTaskDueDateError(dueDate) {
    if (!editTaskId) return getDueDateError(dueDate);
    const task = findTaskById(editTaskId);
    if (task?.dueDate === convertDueDate(dueDate)) return dueDate ? '' : 'This field is required';
    return getDueDateError(dueDate);
}
