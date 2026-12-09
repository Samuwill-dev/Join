/**
 * Returns the HTML of the add task form for the dialog on the board.
 * @returns {string} The HTML of the form.
 */
function getAddTaskTemplate() {
    return `
        <section class="add-task-form">
            <section class="form-section-header">
                <h1 class="form-section-header-title">Add Task</h1>
            </section>

            <form class="form-section" id="addTaskForm" novalidate>
                <section class="form-section-left">
                    <div class="form-group-title">
                        <span>
                            Title <span class="form-section-footer-required-star">*</span>
                        </span>
                        <div class="form-group input-group">
                            <input
                                class="form-group-text"
                                type="text"
                                placeholder="Enter task title"
                                id="taskTitle"
                                name="taskTitle"
                            />
                            <span class="error-msg" id="taskTitleError" aria-live="polite"></span>
                        </div>
                    </div>

                    <div class="form-group-title-textarea">
                        Description
                        <div class="form-group">
                            <textarea
                                class="form-group-textarea"
                                id="taskDescription"
                                placeholder="Enter task description"
                                name="taskDescription"
                            ></textarea>
                        </div>
                    </div>

                    <div class="form-group-title-date">
                        <span>
                            Due Date <span class="form-section-footer-required-star">*</span>
                        </span>
                        <div class="form-group input-group">
                            <input class="form-group-text-date" type="date" autocomplete="off" id="taskDueDate" name="taskDueDate"/>
                            <span class="error-msg" id="taskDueDateError" aria-live="polite"></span>
                        </div>
                    </div>
                </section>

                <div class="separator-bottom"></div>
                <section class="form-section-right">
                    <section class="form-group-title">
                        Priority
                        <div class="form-group-priority">
                            <button class="priority-button-urgent" type="button" data-priority="urgent" onclick="selectPriority('urgent')">
                                Urgent <img src="../assets/icons/up.svg" alt="" />
                            </button>
                            <button class="priority-button-medium" type="button" data-priority="medium" onclick="selectPriority('medium')">
                                Medium <img src="../assets/icons/medium.svg" alt="" />
                            </button>
                            <button class="priority-button-low" type="button" data-priority="low" onclick="selectPriority('low')">
                                Low <img src="../assets/icons/low.svg" alt="" />
                            </button>
                        </div>
                    </section>

                    <section class="form-group-assigned">
                        Assigned to
                        <div class="assigned-dropdown" id="assignedDropdown">
                            <div class="assigned-field">
                                <input class="assigned-input" type="text" id="taskAssigned" placeholder="Select contacts to assign" autocomplete="off" aria-label="Search contacts to assign"/>
                                <button class="assigned-arrow" type="button" id="assignedArrow" aria-label="Open contact list">
                                    <img src="../assets/icons/arrowDropDown.svg" alt=""/>
                                </button>
                            </div>
                            <ul class="assigned-list" id="assignedList"></ul>
                        </div>
                        <div class="assigned-avatars" id="assignedAvatars"></div>
                    </section>

                    <section class="form-group-status">
                        <span>
                            Category <span class="form-section-footer-required-star">*</span>
                        </span>
                        <div class="form-group-status input-group">
                            <div class="category-dropdown" id="categoryDropdown">
                                <button class="category-field" type="button" id="taskCategory" value="" onclick="toggleCategoryList()">
                                    <span id="categoryText">Select task category</span>
                                    <img class="category-arrow" src="../assets/icons/arrowDropDown.svg" alt=""/>
                                </button>
                                <ul class="category-list">
                                    <li><button class="category-option" type="button" onclick="selectCategory('technical', this)">Technical Task</button></li>
                                    <li><button class="category-option" type="button" onclick="selectCategory('userStory', this)">User Story</button></li>
                                </ul>
                            </div>
                            <span class="error-msg" id="taskCategoryError" aria-live="polite"></span>
                        </div>
                    </section>

                    <section class="form-group-deadline">
                        Subtasks
                        <div class="subtask-field">
                            <input class="subtask-input" type="text" placeholder="Add new subtask" id="taskSubtask" name="taskSubtask" autocomplete="off"/>
                            <div class="subtask-buttons">
                                <button class="subtask-button" type="button" onclick="clearSubtaskInput()" aria-label="Clear subtask">
                                    <img src="../assets/icons/subtaskClose.svg" alt=""/>
                                </button>
                                <span class="subtask-divider"></span>
                                <button class="subtask-button" type="button" onclick="addSubtask()" aria-label="Add subtask">
                                    <img src="../assets/icons/subtaskCheck.svg" alt=""/>
                                </button>
                            </div>
                        </div>
                        <ul class="subtask-list" id="subtaskList"></ul>
                    </section>
                </section>
            </form>
        </section>
        <section class="form-section-footer">
            <div class="form-section-footer-required">
                <span>
                    <span class="form-section-footer-required-star">*</span>
                    This field is required
                </span>
            </div>
            <section class="form-section-footer-buttons">
                <button type="button" onclick="clearForm()" class="form-section-footer-clear">Clear <img src="../assets/icons/clear.svg" alt=""/></button>
                <button type="submit" form="addTaskForm" class="form-section-footer-button">Create Task  <img class="summary-to-do-create" src="../assets/icons/done.svg" alt="Done Icon"/></button>
            </section>
        </section>
    `;
}