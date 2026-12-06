const CATEGORY_PLACEHOLDER = 'Select task category';


/**
 * Sets up the category dropdown: a click outside closes the list.
 */
function initCategory() {
    document.addEventListener('click', closeCategoryOnOutsideClick);
}


/**
 * Opens or closes the list with the categories.
 */
function toggleCategoryList() {
    document.getElementById('categoryDropdown').classList.toggle('open');
}


/**
 * Closes the list with the categories.
 */
function closeCategoryList() {
    document.getElementById('categoryDropdown').classList.remove('open');
}


/**
 * Closes the open list when the click was outside of the dropdown.
 * @param {MouseEvent} event - The click event of the page.
 */
function closeCategoryOnOutsideClick(event) {
    const dropdown = document.getElementById('categoryDropdown');
    if (!dropdown || !dropdown.classList.contains('open')) return;
    if (!dropdown.contains(event.target)) closeCategoryList();
}


/**
 * Selects a category, shows its name in the field and closes the list.
 * The input event lets the form check the required fields again.
 * @param {string} category - A value from TASK_CATEGORY.
 * @param {HTMLElement} option - The clicked option with the name of the category.
 */
function selectCategory(category, option) {
    const field = document.getElementById('taskCategory');
    field.value = category;
    document.getElementById('categoryText').textContent = option.textContent;
    closeCategoryList();
    field.focus();
    field.dispatchEvent(new Event('input'));
}


/**
 * Empties the category, e.g. when the form is cleared.
 */
function resetCategory() {
    document.getElementById('taskCategory').value = '';
    document.getElementById('categoryText').textContent = CATEGORY_PLACEHOLDER;
    closeCategoryList();
}
