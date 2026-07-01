// ============================================================
// Focus Check-In — Study Session Kiosk — script.js
// Demonstrates: if-else, switch-case, and loop control structures
// ============================================================

// Replace with your deployed Google Apps Script Web App URL
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbzkQraebhtaRlnLcuB8T1LyesRKglMcT7ZMjusJ_xfLiUYavPrGiMqM7VuYYHun9ROR/exec';

// In-memory record of this session's submissions (used by the loop below)
const submissions = [];

const form = document.getElementById('focusForm');
const formError = document.getElementById('formError');

// Fields required before we attempt to build a schedule
const requiredFieldIds = ['name', 'task', 'minutes', 'cycles', 'breakType'];

form.addEventListener('submit', function (e) {
  e.preventDefault();

  // ---------- LOOP #1: validate every required field in one pass ----------
  // Instead of writing five separate if-checks, we loop through the list
  // of required field ids and flag the first one that's empty or invalid.
  let firstInvalidField = null;

  for (let i = 0; i < requiredFieldIds.length; i++) {
    const field = document.getElementById(requiredFieldIds[i]);
    field.classList.add('touched');

    if (!field.value || field.value.trim() === '') {
      firstInvalidField = field;
      break;
    }
  }

  const name = document.getElementById('name').value.trim();
  const task = document.getElementById('task').value.trim();
  const minutes = parseInt(document.getElementById('minutes').value, 10);
  const cycles = parseInt(document.getElementById('cycles').value, 10);
  const breakType = document.getElementById('breakType').value;

  // ---------- IF-ELSE: validate input before processing ----------
  if (firstInvalidField) {
    showFormError('Please fill out every field before building your schedule.');
    firstInvalidField.focus();
    return;
  } else if (isNaN(minutes) || minutes < 5 || minutes > 120) {
    showFormError('Study length must be between 5 and 120 minutes.');
    return;
  } else if (isNaN(cycles) || cycles < 1 || cycles > 8) {
    showFormError('Number of cycles must be between 1 and 8.');
    return;
  } else {
    hideFormError();
  }

  // ---------- SWITCH-CASE: classify the session's intensity ----------
  let category, message, color;

  switch (true) {
    case minutes < 25:
      category = 'Quick Sprint';
      color = '#6E93B8';
      message = 'Short, snappy blocks. Great for reviewing flashcards or clearing small tasks — take your breaks anyway so momentum carries into the next one.';
      break;
    case minutes < 50:
      category = 'Standard Focus';
      color = '#6BAA7C';
      message = 'A solid, sustainable focus length. This is the sweet spot for most reading and problem sets.';
      break;
    case minutes < 90:
      category = 'Deep Work';
      color = '#F0A84E';
      message = 'Long enough to get into flow. Make sure your breaks are real breaks — stand up, stretch, look away from the screen.';
      break;
    default:
      category = 'Marathon';
      color = '#DE6A5E';
      message = 'This is a long stretch. Consider splitting it into more, shorter cycles instead — burnout undoes more progress than it saves.';
  }

  // ---------- LOOP #2: build the study/break schedule ----------
  // A for loop pushes one study block and one break block per cycle,
  // skipping the trailing break after the very last cycle.
  const schedule = [];
  for (let i = 1; i <= cycles; i++) {
    schedule.push({ type: 'Study', label: `Cycle ${i} — Study`, duration: minutes });

    if (i < cycles) {
      const isLongBreak = breakType === 'Long' || (breakType === 'Mixed' && i % 3 === 0);
      const breakMinutes = isLongBreak ? 15 : 5;
      schedule.push({ type: 'Break', label: isLongBreak ? `Long break` : `Short break`, duration: breakMinutes });
    }
  }

  showResult(name, task, minutes, category, message, color, schedule);
  recordSubmission({ name, task, minutes, cycles, breakType, category });

  form.reset();
  requiredFieldIds.forEach(id => document.getElementById(id).classList.remove('touched'));
});

function showFormError(msg) {
  formError.textContent = msg;
  formError.hidden = false;
}

function hideFormError() {
  formError.hidden = true;
  formError.textContent = '';
}

function showResult(name, task, minutes, category, message, color, schedule) {
  const resultCard = document.getElementById('resultCard');
  resultCard.classList.remove('hidden');

  document.getElementById('resultName').textContent = `${name} — ${task}`;
  document.getElementById('resultMinutes').textContent = minutes;

  const badge = document.getElementById('resultCategory');
  badge.textContent = category;
  badge.style.background = color;

  document.getElementById('resultMessage').textContent = message;

  // ---------- LOOP #3: render the generated schedule ----------
  const scheduleList = document.getElementById('scheduleList');
  scheduleList.innerHTML = '';

  schedule.forEach(function (block) {
    const li = document.createElement('li');
    li.className = block.type === 'Break' ? 'is-break' : '';

    const dot = document.createElement('span');
    dot.className = 'schedule-dot';

    const text = document.createElement('span');
    text.textContent = `${block.label} — ${block.duration} min`;

    li.appendChild(dot);
    li.appendChild(text);
    scheduleList.appendChild(li);
  });

  resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function recordSubmission(record) {
  // Keep a local copy for this session's log
  submissions.unshift(record);
  renderSubmissions();

  // Send to Google Apps Script Web App so the study-skills desk can review it later
  fetch(WEB_APP_URL, {
    method: 'POST',
    body: JSON.stringify(record)
  }).catch(err => console.error('Could not record submission:', err));
}

// ---------- LOOP #4: render the running list of session check-ins ----------
function renderSubmissions() {
  const list = document.getElementById('submissionList');
  list.innerHTML = '';

  if (submissions.length === 0) {
    list.innerHTML = '<li class="log-empty">No sessions logged yet. Be the first!</li>';
    return;
  }

  const categoryColors = {
    'Quick Sprint': '#6E93B8',
    'Standard Focus': '#6BAA7C',
    'Deep Work': '#F0A84E',
    'Marathon': '#DE6A5E'
  };

  submissions.forEach(function (record) {
    const li = document.createElement('li');

    const info = document.createElement('span');
    info.textContent = `${record.name} — ${record.task} (${record.minutes}m × ${record.cycles})`;

    const badge = document.createElement('span');
    badge.className = 'log-badge';
    badge.textContent = record.category;
    badge.style.background = categoryColors[record.category] || '#F0A84E';

    li.appendChild(info);
    li.appendChild(badge);
    list.appendChild(li);
  });
}
