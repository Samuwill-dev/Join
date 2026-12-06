/**
 * Returns the HTML for one contact in the "Assigned to" list.
 * A click on it calls toggleAssignedContact(id, button).
 * @param {{id: string, name: string, color: string}} contact - The contact to show.
 * @param {string} name - The name to show, e.g. with "(You)".
 * @param {string} selectedClass - "selected" if the contact is assigned, otherwise "".
 * @returns {string} The HTML of the list item.
 */
function getAssignedItemTemplate(contact, name, selectedClass) {
    return `
        <li>
            <button class="assigned-item ${selectedClass}" type="button" onclick="toggleAssignedContact('${contact.id}', this)">
                <span class="assigned-avatar" style="background-color: ${contact.color}">${getInitials(contact.name)}</span>
                <span class="assigned-name">${name}</span>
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
 * @param {{name: string, color: string}} contact - The assigned contact.
 * @returns {string} The HTML of the avatar.
 */
function getAssignedAvatarTemplate(contact) {
    return `<span class="assigned-avatar" style="background-color: ${contact.color}" title="${contact.name}">${getInitials(contact.name)}</span>`;
}


/**
 * Returns the HTML for the "+3" circle when more contacts are assigned than shown.
 * @param {number} count - How many contacts are not shown.
 * @returns {string} The HTML of the circle.
 */
function getAssignedMoreTemplate(count) {
    return `<span class="assigned-avatar assigned-more">+${count}</span>`;
}
