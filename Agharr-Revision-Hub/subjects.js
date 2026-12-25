const SESSION_STORE = 'agharrRevisionHubCurrentUser_v1';
const SUBJECT_STORE_PREFIX = 'agharrRevisionHubSubjects_v1_';
const form = document.getElementById('subjectsForm');
const physicsCheckbox = document.querySelector('input[value="physics"]');
const physicsOptions = document.getElementById('physicsOptions');
const selectionError = document.getElementById('selectionError');

function updatePhysicsOptions() {
  physicsOptions.classList.toggle('hidden', !physicsCheckbox.checked);
  if (!physicsCheckbox.checked) document.querySelectorAll('[name="physicsOption"]').forEach(option => { option.checked = false; });
}

physicsCheckbox.addEventListener('change', updatePhysicsOptions);

form.addEventListener('submit', event => {
  event.preventDefault();
  selectionError.textContent = '';
  const subjects = [...document.querySelectorAll('[name="subject"]:checked')].map(input => input.value);
  const physicsOption = document.querySelector('[name="physicsOption"]:checked');
  if (!subjects.length) { selectionError.textContent = 'Select at least one subject.'; return; }
  if (subjects.includes('physics') && !physicsOption) { selectionError.textContent = 'Choose a Physics option before continuing.'; return; }
  const username = localStorage.getItem(SESSION_STORE);
  if (!username) { window.location.href = 'login.html'; return; }
  localStorage.setItem(SUBJECT_STORE_PREFIX + username, JSON.stringify({ subjects, physicsOption: physicsOption ? physicsOption.value : null }));
  window.location.href = 'index.html';
});

updatePhysicsOptions();
