const NAVIGATION_BUTTONS = ['guestLoginBtn', 'showSignupBtn', 'backToLoginBtn'];


/**
 * Shows the error of a field as soon as the user leaves it, not only when the form is sent.
 * @param {string[]} inputIds - The ids of the input fields.
 */
function initLoginErrorsOnBlur(inputIds) {
    for (const id of inputIds) {
        document.getElementById(id).addEventListener('blur', (event) => checkLoginFieldOnBlur(event, id));
    }
}


/**
 * Checks a field when it loses the focus.
 * No check if the focus only moves to the eye button of the same field,
 * or if the user leaves the form, e.g. with "Guest Log in".
 * @param {FocusEvent} event - The blur event of the field.
 * @param {string} id - The id of the field.
 */
function checkLoginFieldOnBlur(event, id) {
    const next = event.relatedTarget;
    if (next && event.target.closest('.input-group').contains(next)) return;
    if (next && NAVIGATION_BUTTONS.includes(next.id)) return;
    const error = getLoginFieldError(id);
    if (error) showFieldError(id, error);
}


/**
 * Checks all given fields and shows the errors below them.
 * @param {string[]} inputIds - The ids of the input fields.
 * @returns {boolean} True if all fields are valid.
 */
function validateLoginFields(inputIds) {
    let isValid = true;
    for (const id of inputIds) {
        const error = getLoginFieldError(id);
        if (error) {
            showFieldError(id, error);
            isValid = false;
        }
    }
    return isValid;
}


/**
 * Returns the error of one field of the login or sign up form.
 * @param {string} id - The id of the field.
 * @returns {string} The error message or "".
 */
function getLoginFieldError(id) {
    const value = document.getElementById(id).value;
    if (id === 'loginEmail' || id === 'signupEmail') return getEmailError(cleanUpEmail(value));
    if (id === 'signupName') return getNameError(cleanUpName(value));
    if (id === 'loginPassword') return getPasswordError(value, 'Please enter your password.');
    if (id === 'signupPassword') return getPasswordError(value, 'Please enter a password.');
    return getConfirmError(document.getElementById('signupPassword').value, value);
}


/**
 * Returns the error message for the name, or an empty text if it is valid.
 * @param {string} name - The name from the form.
 * @returns {string} The error message or "".
 */
function getNameError(name) {
    if (!name) return 'Please enter your name.';
    if (!isValidFullName(name)) return 'Please enter your first and last name.';
    return '';
}


/**
 * Returns the error message for the email, or an empty text if it is valid.
 * @param {string} email - The email from the form.
 * @returns {string} The error message or "".
 */
function getEmailError(email) {
    if (!email) return 'Please enter your email.';
    if (!isValidEmail(email)) return 'Please enter a valid email address.';
    return '';
}


/**
 * Returns the error message for an empty password. Only spaces count as empty.
 * @param {string} password - The password from the form.
 * @param {string} message - The message for an empty password.
 * @returns {string} The error message or "".
 */
function getPasswordError(password, message) {
    if (!password.trim()) return message;
    return '';
}


/**
 * Returns the error message for the repeated password.
 * @param {string} password - The password.
 * @param {string} confirm - The repeated password.
 * @returns {string} The error message or "".
 */
function getConfirmError(password, confirm) {
    if (!confirm.trim()) return 'Please confirm your password.';
    if (password !== confirm) return "Your passwords don't match. Please try again.";
    return '';
}


/**
 * Shows a hint below the checkbox if the privacy policy is not accepted when leaving it.
 */
function checkPrivacyOnBlur() {
    if (document.getElementById('privacyCheck').checked) return;
    document.getElementById('privacyError').textContent = 'Please accept the privacy policy.';
}


/**
 * Removes the hint below the privacy checkbox.
 */
function clearPrivacyError() {
    document.getElementById('privacyError').textContent = '';
}
