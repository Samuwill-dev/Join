const MAX_CARD_AVATARS = 3;


/**
 * Builds the avatars of a task card. Shows at most three avatars and "+N" for the rest.
 * @param {Task} task - The task with assigned user ids.
 * @returns {string}
 */
function getAssignedUsers(task) {
    const ids = getKnownAssignedIds(task);
    let html = '';
    for (let i = 0; i < ids.length && i < MAX_CARD_AVATARS; i++) {
        html += getAssignedUser(ids[i]);
    }
    if (ids.length > MAX_CARD_AVATARS) {
        html += getMoreUsersTemplate(ids.length - MAX_CARD_AVATARS);
    }
    return html;
}


/**
 * Returns the assigned ids that still belong to an existing contact.
 * @param {Task} task - The task with assigned user ids.
 * @returns {string[]}
 */
function getKnownAssignedIds(task) {
    const ids = [];
    for (const id of task.assignedTo) {
        if (findBoardContact(id)) ids.push(id);
    }
    return ids;
}


/**
 * Finds a contact of the board by its id.
 * @param {string} id - The contact id.
 * @returns {Contact|undefined}
 */
function findBoardContact(id) {
    return boardContacts.find(contact => contact.id === id);
}


/**
 * Builds avatar markup for an assigned user, if found.
 * @param {string} id - The assigned user's id.
 * @returns {string}
 */
function getAssignedUser(id) {
    const user = findBoardContact(id);
    if (!user) return '';
    const initials = user.name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
    return getAssignedUserTemplate(user.color || '#4589ff', escapeHtml(user.name), initials);
}
