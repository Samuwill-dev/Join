const MAX_SHOWN_AVATARS = 5; // more assigned contacts are shown as "+3"

let assignableContacts = [];
let assignedContactIds = [];


/**
 * Sets up the "Assigned to" dropdown and loads the contacts.
 */
async function initAssignedTo() {
    assignedContactIds = [];
    const input = document.getElementById('taskAssigned');
    input.addEventListener('click', openAssignedList);
    input.addEventListener('focus', openAssignedList);
    input.addEventListener('input', renderAssignedList);
    input.addEventListener('keydown', preventEnterSubmit);
    document.getElementById('assignedArrow').addEventListener('click', toggleAssignedList);
    document.addEventListener('click', closeAssignedListOnOutsideClick);
    try {
        assignableContacts = await loadAssignableContacts();
    } catch (error) {
        showErrorToast('Contacts could not be loaded. Please reload the page.');
    }
    renderAssignedList();
}


/**
 * Loads the contacts sorted by name. The logged-in user comes first.
 * @returns {Promise<Contact[]>} The sorted contacts.
 */
async function loadAssignableContacts() {
    const contacts = await loadContacts();
    contacts.sort((a, b) => a.name.localeCompare(b.name));
    for (let i = 0; i < contacts.length; i++) {
        if (isCurrentUser(contacts[i])) {
            const user = contacts.splice(i, 1)[0];
            contacts.unshift(user);
            break;
        }
    }
    return contacts;
}


/**
 * Stops the Enter key in the search field, so the task is not sent.
 * @param {KeyboardEvent} event - The keydown event of the search field.
 */
function preventEnterSubmit(event) {
    if (event.key === 'Enter') event.preventDefault();
}


/**
 * Opens the contact list below the field.
 */
function openAssignedList() {
    document.getElementById('assignedDropdown').classList.add('open');
}


/**
 * Closes the contact list and empties the search.
 */
function closeAssignedList() {
    document.getElementById('assignedDropdown').classList.remove('open');
    document.getElementById('taskAssigned').value = '';
    renderAssignedList();
}


/**
 * Opens or closes the contact list with the arrow button.
 */
function toggleAssignedList() {
    const isOpen = document.getElementById('assignedDropdown').classList.contains('open');
    if (isOpen) {
        closeAssignedList();
    } else {
        openAssignedList();
        document.getElementById('taskAssigned').focus();
    }
}


/**
 * Closes the open contact list when the click was outside of the dropdown.
 * @param {MouseEvent} event - The click event of the page.
 */
function closeAssignedListOnOutsideClick(event) {
    const dropdown = document.getElementById('assignedDropdown');
    if (!dropdown || !dropdown.classList.contains('open')) return;
    if (!dropdown.contains(event.target)) closeAssignedList();
}


/**
 * Shows all contacts whose name contains the search text.
 */
function renderAssignedList() {
    const search = document.getElementById('taskAssigned').value.trim().toLowerCase();
    let html = '';
    for (const contact of assignableContacts) {
        if (contact.name.toLowerCase().includes(search)) html += getAssignedItemHtml(contact);
    }
    if (html === '') html = getAssignedEmptyTemplate();
    document.getElementById('assignedList').innerHTML = html;
}


/**
 * Returns the HTML of one contact in the list, marked if it is assigned.
 * @param {Contact} contact - The contact to show.
 * @returns {string} The HTML of the list item.
 */
function getAssignedItemHtml(contact) {
    let selectedClass = '';
    if (assignedContactIds.includes(contact.id)) selectedClass = 'selected';
    return getAssignedItemTemplate(contact, selectedClass);
}


/**
 * Assigns a contact or removes it again. Only the clicked button is changed,
 * so the list stays open while more contacts are picked.
 * @param {string} id - The id of the contact.
 * @param {HTMLElement} button - The clicked list item.
 */
function toggleAssignedContact(id, button) {
    const index = assignedContactIds.indexOf(id);
    if (index === -1) {
        assignedContactIds.push(id);
    } else {
        assignedContactIds.splice(index, 1);
    }
    button.classList.toggle('selected', index === -1);
    renderAssignedAvatars();
}


/**
 * Removes an assigned contact when its avatar below the field is clicked.
 * The list is drawn again, so the check mark disappears there too.
 * @param {string} id - The id of the contact.
 */
function removeAssignedContact(id) {
    assignedContactIds.splice(assignedContactIds.indexOf(id), 1);
    renderAssignedAvatars();
    renderAssignedList();
}


/**
 * Shows the avatars of the assigned contacts below the field.
 * If there are too many, the rest is shown as "+3".
 */
function renderAssignedAvatars() {
    let html = '';
    let count = 0;
    for (const contact of assignableContacts) {
        if (!assignedContactIds.includes(contact.id)) continue;
        if (count < MAX_SHOWN_AVATARS) html += getAssignedAvatarTemplate(contact);
        count++;
    }
    if (count > MAX_SHOWN_AVATARS) html += getAssignedMoreTemplate(count - MAX_SHOWN_AVATARS);
    document.getElementById('assignedAvatars').innerHTML = html;
}


/**
 * Removes all assigned contacts and closes the list.
 */
function resetAssignedTo() {
    assignedContactIds = [];
    closeAssignedList();
    renderAssignedAvatars();
}
