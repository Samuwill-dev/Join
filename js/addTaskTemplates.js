/**
 * Returns the HTML for one contact in the "Assigned to" list.
 * A click on it calls toggleAssignedContact(id, button).
 * @param {{id: string, name: string, email: string, color: string}} contact - The contact to show.
 * @param {string} selectedClass - "selected" if the contact is assigned, otherwise "".
 * @returns {string} The HTML of the list item.
 */
function getAssignedItemTemplate(contact, selectedClass) {
    return `
        <li>
            <button class="assigned-item ${selectedClass}" type="button" onclick="toggleAssignedContact('${contact.id}', this)">
                <span class="assigned-avatar" style="background-color: ${contact.color}">${getInitials(contact.name)}</span>
                <span class="assigned-name">${getDisplayName(contact)}</span>
                <span class="assigned-checkbox"></span>
            </button>
        </li>`;
}


/**
 * Returns the HTML for the list when no contact matches the search.
 * @returns {string} The HTML of the hint.
 */
function getAssignedEmptyTemplate() {
    return `<li class="assigned-empty">No contacts found</li>`;
}


/**
 * Returns the HTML for the avatar of an assigned contact below the field.
 * A click on it removes the contact again.
 * @param {{id: string, name: string, color: string}} contact - The assigned contact.
 * @returns {string} The HTML of the avatar button.
 */
function getAssignedAvatarTemplate(contact) {
    return `
        <button class="assigned-avatar assigned-avatar-remove" type="button" style="background-color: ${contact.color}"
            title="Remove ${contact.name}" aria-label="Remove ${contact.name}" onclick="removeAssignedContact('${contact.id}')">
            ${getInitials(contact.name)}
        </button>`;
}


/**
 * Returns the HTML for the "+3" circle when more contacts are assigned than shown.
 * @param {number} count - How many contacts are not shown.
 * @returns {string} The HTML of the circle.
 */
function getAssignedMoreTemplate(count) {
    return `<span class="assigned-avatar assigned-more">+${count}</span>`;
}


/**
 * Returns the HTML for one subtask in the list. A double click or the pencil starts editing.
 * @param {Subtask} subtask - The subtask to show.
 * @param {number} index - The position of the subtask in the list.
 * @returns {string} The HTML of the list item.
 */
function getSubtaskItemTemplate(subtask, index) {
    return `
        <li class="subtask-item" ondblclick="editSubtask(${index})">
            <span class="subtask-title">${subtask.title}</span>
            <div class="subtask-buttons">
                <button class="subtask-button" type="button" onclick="editSubtask(${index})" aria-label="Edit subtask">
                    <img src="../assets/icons/edit.svg" alt=""/>
                </button>
                <span class="subtask-divider"></span>
                <button class="subtask-button" type="button" onclick="deleteSubtask(${index})" aria-label="Delete subtask">
                    <img src="../assets/icons/delete.svg" alt=""/>
                </button>
            </div>
        </li>`;
}


/**
 * Returns the HTML for a subtask while it is edited. The text is filled in by editSubtask().
 * @param {number} index - The position of the subtask in the list.
 * @returns {string} The HTML of the list item with an input.
 */
function getSubtaskEditTemplate(index) {
    return `
        <li class="subtask-item editing">
            <input class="subtask-edit-input" type="text" id="subtaskEditInput" onkeydown="handleSubtaskEditKeydown(event, ${index})" aria-label="Edit subtask"/>
            <div class="subtask-buttons">
                <button class="subtask-button" type="button" onclick="deleteSubtask(${index})" aria-label="Delete subtask">
                    <img src="../assets/icons/delete.svg" alt=""/>
                </button>
                <span class="subtask-divider"></span>
                <button class="subtask-button" type="button" onclick="saveSubtask(${index})" aria-label="Save subtask">
                    <img src="../assets/icons/subtaskCheck.svg" alt=""/>
                </button>
            </div>
        </li>`;
}
