const ACCOUNT_STORE = 'agharrRevisionHubAccounts_v1';
const SESSION_STORE = 'agharrRevisionHubCurrentUser_v1';
const SUBJECT_STORE_PREFIX = 'agharrRevisionHubSubjects_v1_';
const message = document.getElementById('authMessage');
const tabs = document.querySelectorAll('.auth-tab');
const forms = document.querySelectorAll('.auth-form');

function getAccounts() {
  try { return JSON.parse(localStorage.getItem(ACCOUNT_STORE) || '{}'); } catch (error) { return {}; }
}
function saveAccounts(accounts) { localStorage.setItem(ACCOUNT_STORE, JSON.stringify(accounts)); }
function normaliseUsername(username) { return username.trim().toLowerCase(); }
function setError(form, id, text) { const error = form.querySelector(`[data-error-for="${id}"]`); if (error) error.textContent = text; }
function clearErrors(form) { form.querySelectorAll('.field-error').forEach(error => { error.textContent = ''; }); message.classList.remove('show', 'error'); }
function showMessage(text, isError = false) { message.textContent = text; message.classList.add('show'); message.classList.toggle('error', isError); }
function openNextPage() {
  const username = localStorage.getItem(SESSION_STORE);
  window.location.href = localStorage.getItem(SUBJECT_STORE_PREFIX + username) ? 'index.html' : 'subjects.html';
}

tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(item => { item.classList.toggle('active', item === tab); item.setAttribute('aria-selected', item === tab); });
  forms.forEach(form => form.classList.toggle('hidden', form.id !== tab.dataset.form));
  message.classList.remove('show', 'error');
}));

function validateLogin(form) {
  clearErrors(form);
  let valid = true;
  if (!form.loginUsername.value.trim()) { setError(form, 'loginUsername', 'Enter your username.'); valid = false; }
  if (!form.loginPassword.value) { setError(form, 'loginPassword', 'Enter your password.'); valid = false; }
  return valid;
}

function validateSignup(form) {
  clearErrors(form);
  const username = normaliseUsername(form.signupUsername.value);
  const password = form.signupPassword.value;
  const confirmation = form.signupConfirmPassword.value;
  const accounts = getAccounts();
  let valid = true;
  if (username.length < 3) { setError(form, 'signupUsername', 'Username must be at least 3 characters.'); valid = false; }
  if (accounts[username]) { setError(form, 'signupUsername', 'That username already exists. Choose another.'); valid = false; }
  if (password.length < 8) { setError(form, 'signupPassword', 'Password must be at least 8 characters.'); valid = false; }
  if (password !== confirmation) { setError(form, 'signupConfirmPassword', 'Passwords do not match.'); valid = false; }
  return valid;
}

document.getElementById('loginForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!validateLogin(form)) return;
  const username = normaliseUsername(form.loginUsername.value);
  const account = getAccounts()[username];
  if (!account || account.password !== form.loginPassword.value) {
    setError(form, 'loginPassword', 'Username or password is incorrect.');
    return;
  }
  localStorage.setItem(SESSION_STORE, username);
  showMessage(`Logged in as ${account.displayName}.`);
  setTimeout(openNextPage, 400);
});

document.getElementById('signupForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!validateSignup(form)) return;
  const username = normaliseUsername(form.signupUsername.value);
  const accounts = getAccounts();
  accounts[username] = { displayName: form.signupUsername.value.trim(), password: form.signupPassword.value };
  saveAccounts(accounts);
  localStorage.setItem(SESSION_STORE, username);
  form.reset();
  showMessage(`Account created. You are logged in as ${accounts[username].displayName}.`);
  setTimeout(openNextPage, 400);
});

document.querySelectorAll('.show-password').forEach(button => button.addEventListener('click', () => {
  const input = document.getElementById(button.dataset.password);
  input.type = input.type === 'password' ? 'text' : 'password';
  button.textContent = input.type === 'password' ? 'Show' : 'Hide';
}));

