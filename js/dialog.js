let taskDeletedNoticeTimeout;

function openDialog(taskId) {
    const task = findTaskById(taskId);
    if (!task) {
        console.error('Task not found:', taskId);
        return;
    }

    const dialog = renderDialog(task);
    dialog.showModal();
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

    const subtasks = getUpdatedSubtasks(task, subtaskIndex, checkbox.checked);
    checkbox.disabled = true;
    try {
        await saveDialogSubtasks(task, subtasks);
    } catch (error) {
        console.error('Subtask could not be saved:', error);
        renderDialog(task);
        return;
    }

    await refreshTaskViews(taskId, task);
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
    dialog.innerHTML = getDialogTemplate(task, getDialogDisplayData(task));
    dialog.dataset.taskId = task.id;
    return dialog;
}

function getDialogDisplayData(task) {
    return {
        category: getTaskCategory(task),
        title: escapeHtml(task.title),
        description: getTaskDescription(task),
        dueDate: escapeHtml(formatDialogDueDate(task.dueDate)),
        subtaskProgress: getTaskSubtasks(task),
        assignedUsers: getDialogAssignedUsers(task)
    };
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

    try {
        await deleteTask(taskId);
    } catch (error) {
        console.error('Task could not be deleted:', error);
        return;
    }

    dialog.close();
    await renderBoard();
    showTaskDeletedNotice();
}

function showTaskDeletedNotice() {
    const notice = document.getElementById('taskDeletedNotice');
    notice.classList.remove('d-none');
    clearTimeout(taskDeletedNoticeTimeout);
    taskDeletedNoticeTimeout = setTimeout(() => {
        notice.classList.add('d-none');
    }, 3000);
}