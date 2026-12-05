function createBoardTemplate() {
    return `
    <div class="board">
    <img src="../assets/icons/bord-logo.svg" alt="">
    </div>
    `;
}

function getaddTaskTemplate() {
    return `
    <section class="add-task-form-dialog">
          <section class="form-section-header">
            <h1>Add Task</h1>
          </section>

          <form class="form-section" id="addTaskForm" novalidate>
            <section class="form-section-left-dialog">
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
                  <input class="form-group-text-date" type="date" id="taskDueDate" name="taskDueDate"/>
                  <span class="error-msg" id="taskDueDateError" aria-live="polite"></span>
                </div>
              </div>
            </section>

            <div class="separator-bottom-dialog"></div>
            <section class="form-section-right-dialog">
              <section class="form-group-title">
                Priority
                <div class="form-group-priority">
                  <button class="priority-button-urgent" type="button"id="taskPriorityLow">
                    Urgent <img src="../assets/icons/up.svg" alt="Up" />
                  </button>
                  <button class="priority-button-medium" type="button"id="taskPriorityMedium">
                    Medium <img src="../assets/icons/medium.svg" alt="Medium" />
                  </button>
                  <button
                    class="priority-button-low"
                    type="button"
                    id="taskPriorityHigh"
                  >
                    Low <img src="../assets/icons/Prio baja.svg" alt="Prio" />
                  </button>
                </div>
              </section>

              <section class="form-group-assigned">
                Assigned to
                <div class="form-group-assigned-select">
                  <select
                    class="form-group-text-assigned"
                    id="taskAssigned"
                    name="taskAssigned"
                  >
                    <option value="">Select contacts to assign</option>
                  </select>
                </div>
              </section>

              <section class="form-group-status">
                <span>
                Category <span class="form-section-footer-required-star">*</span>
                </span>
                <div class="form-group-status input-group">
                  <select
                    class="form-group-text-assigned"
                    id="taskCategory"
                    name="taskCategory"
                  >
                    <option value="">Select task category</option>
                    <option value="technical">Technical Task</option>
                    <option value="userStory">User Story</option>
                  </select>
                  <span class="error-msg" id="taskCategoryError" aria-live="polite"></span>
                </div>
              </section>

              <section class="form-group-deadline">
                Subtask
                <div class="form-group-deadline">
                  <input
                    class="form-group-text-assigned"
                    type="text"
                    placeholder="Enter subtask"
                    id="taskSubtask"
                    name="taskSubtask"
                  />
                </div>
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

    </div>
    `;
}