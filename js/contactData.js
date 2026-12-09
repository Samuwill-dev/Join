/**
 * @typedef {Object} Contact
 * @property {string} [id] - The Firebase key, missing before the contact is saved.
 * @property {string} name - The name of the contact.
 * @property {string} email - The email address of the contact.
 * @property {string} phone - The phone number of the contact.
 * @property {string} color - The background color of the avatar.
 */

let selectedContact = null;


/**
 * Loads all contacts from the database. A missing phone number becomes "".
 * @returns {Promise<Contact[]>} All contacts.
 */
async function loadContacts() {
    const contacts = objectToArray(await getData('contacts'));
    for (const contact of contacts) {
        if (!contact.phone) contact.phone = '';
    }
    return contacts;
}


/**
 * Saves a new contact in the database.
 * @param {Contact} contact - The new contact without ID.
 * @returns {Promise<Contact>} The saved contact with its new ID.
 */
async function addContact(contact) {
    const newContact = removeId(contact);
    const result = await postData('contacts', newContact);
    return { ...newContact, id: result.name };
}


/**
 * Changes the given values of a contact in the database.
 * @param {string} id - ID of the contact.
 * @param {Object} changes - The values to change.
 */
async function updateContact(id, changes) {
    await patchData('contacts/'+ id, removeId(changes));
}


/**
 * Deletes a contact from the database.
 * @param {string} id - ID of the contact.
 */
async function removeContact(id) {
    await deleteData('contacts/' + id);
}


/**
 * Loads the contacts and shows them sorted by name, grouped by their first letter.
 * @returns {Promise<Contact[]>} The loaded contacts.
 */
async function renderContactList() {
    const contacts = await loadContacts();
    contacts.sort((a, b) => a.name.localeCompare(b.name));
    let currentLetter = '';
    let html = '';
    for (const contact of contacts) {
        const letter = contact.name.charAt(0).toUpperCase();
        const activeClass = contact.id === selectedContact?.id ? 'active' : '';
        if (letter !== currentLetter) {
            currentLetter = letter;
            html += getContactLetterTemplate(letter);
        }
        html += getContactItemTemplate(contact, activeClass);
    }
    document.getElementById('contactList').innerHTML = html;
    return contacts;
}


/**
 * Loads the contact list and shows it. Called when the contacts page opens.
 */
async function refreshContacts() {
    try {
        await renderContactList();
    } catch (error) {
        showErrorToast('Contacts could not be loaded. Please reload the page.');
    }
}


/**
 * Shows the details of a contact in the right half and marks it in the list.
 * @param {string} id - The id of the contact to show.
 */
async function selectContact(id) {
    try {
        const contacts = await loadContacts();
        selectedContact = contacts.find(contact => contact.id === id) || null;
        if (!selectedContact) return;
        document.getElementById('contactDetails').innerHTML = getContactDetailsTemplate(selectedContact);
        showContactDetails();
        await renderContactList();
    } catch (error) {
        showErrorToast('Contact could not be loaded. Please try again.');
    }
}


/**
 * Opens the edit overlay filled with the data of a contact.
 * @param {string} id - The id of the contact to edit.
 */
async function editContact(id) {
    try {
        const contacts = await loadContacts();
        const contact = contacts.find(item => item.id === id);
        if (contact) openEditContactOverlay(contact);
    } catch (error) {
        showErrorToast('Contact could not be loaded. Please try again.');
    }
}


/**
 * Deletes a contact, clears its details, shows a short confirmation and the updated list.
 * @param {string} id - The id of the contact to delete.
 */
async function deleteContact(id) {
    try {
        await removeContact(id);
    } catch (error) {
        showErrorToast('Contact could not be deleted. Please try again.');
        return;
    }
    selectedContact = null;
    document.getElementById('contactDetails').innerHTML = '';
    hideContactDetails();
    showPopup('contactDeletedPopup', POPUP_DURATION);
    await refreshContacts();
}
