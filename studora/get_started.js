// =========================================================
// Studora – Get Started page
// Keeps a list of subjects and redraws the right panel from it.
// (needs studora_common.js loaded first)
// =========================================================

const DIFFICULTY_SCORE  = { Low: 1, Medium: 2, High: 3 };
const PREPARATION_SCORE = { Strong: 1, Average: 2, Weak: 3 };

// ---------- 1. Data ----------
let subjects = loadSubjects();

function saveSubjects() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    } catch {
        // storage unavailable – the list just won't persist
    }
}

// ---------- 2. Elements ----------
const nameInput   = document.getElementById('subjectName');
const durationSel = document.getElementById('studyDuration');
const startInput  = document.getElementById('startTime');
const endInput    = document.getElementById('endTime');
const addBtn      = document.getElementById('addSubjectBtn');
const generateBtn = document.getElementById('generateBtn');
const errorMsg    = document.getElementById('formError');
const generateMsg = document.getElementById('generateError');
const listEl      = document.getElementById('subjectList');

// ---------- 3. Helpers ----------
function getPriority(difficulty, preparation) {
    const score = DIFFICULTY_SCORE[difficulty] + PREPARATION_SCORE[preparation];
    if (score >= 5) return 'High';
    if (score >= 3) return 'Medium';
    return 'Low';
}

function resetForm() {
    nameInput.value = '';
    document.querySelectorAll('input[name="available"]').forEach(box => {
        box.checked = false;
    });
    nameInput.focus();
}

// ---------- 4. Add / delete ----------
function addSubject() {
    const name        = nameInput.value.trim();
    const difficulty  = document.querySelector('input[name="difficulty"]:checked').value;
    const preparation = document.querySelector('input[name="preparation"]:checked').value;
    const duration    = Number(durationSel.value);
    const startTime   = startInput.value;
    const endTime     = endInput.value;
    const days = [...document.querySelectorAll('input[name="available"]:checked')]
        .map(box => box.value);

    const fail = message => { errorMsg.textContent = message; };

    if (!name)               return fail('Please enter a subject name.');
    if (days.length === 0)   return fail('Please select at least one available day.');
    if (!startTime || !endTime) return fail('Please set your available time.');
    if (toMinutes(endTime) <= toMinutes(startTime))
        return fail('End time must be after start time.');
    if (toMinutes(endTime) - toMinutes(startTime) < duration)
        return fail('Your available time is shorter than the study duration.');
    if (subjects.some(s => s.name.toLowerCase() === name.toLowerCase()))
        return fail('That subject is already added.');

    errorMsg.textContent = '';
    generateMsg.textContent = '';

    subjects.push({
        id: Date.now(),
        name,
        difficulty,
        preparation,
        duration,
        days,
        startTime,
        endTime,
        priority: getPriority(difficulty, preparation)
    });

    saveSubjects();
    renderSubjects();
    resetForm();
}

function deleteSubject(id) {
    subjects = subjects.filter(s => s.id !== id);
    saveSubjects();
    renderSubjects();
}

function generateSchedule() {
    if (subjects.length === 0) {
        generateMsg.textContent = 'Add at least one subject first.';
        return;
    }
    window.location.href = 'studora_schedule.html';
}

// ---------- 5. Render ----------
function createSubjectCard(subject) {
    const card = document.createElement('div');
    card.className = 'subject-card';

    const title = document.createElement('h4');
    title.textContent = subject.name;

    const badge = document.createElement('span');
    badge.className = `badge badge-${subject.priority.toLowerCase()}`;
    badge.textContent = `${subject.priority} Priority`;

    const meta = document.createElement('p');
    const shortDays = subject.days.map(d => d.slice(0, 3)).join(', ');
    const parts = [shortDays];
    if (subject.startTime && subject.endTime) {
        parts.push(`${formatTime(toMinutes(subject.startTime))} – ${formatTime(toMinutes(subject.endTime))}`);
    }
    parts.push(`${subject.duration} min`);
    meta.textContent = parts.join(' • ');

    const info = document.createElement('div');
    info.className = 'subject-info';
    info.append(title, badge, meta);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete-btn';
    del.textContent = '🗑';
    del.setAttribute('aria-label', `Delete ${subject.name}`);
    del.addEventListener('click', () => deleteSubject(subject.id));

    card.append(info, del);
    return card;
}

function renderSubjects() {
    listEl.replaceChildren();

    if (subjects.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'empty-msg';
        empty.textContent = 'No subjects added yet.';
        listEl.append(empty);
        return;
    }

    subjects.forEach(subject => listEl.append(createSubjectCard(subject)));
}

// ---------- 6. Start ----------
addBtn.addEventListener('click', addSubject);
generateBtn.addEventListener('click', generateSchedule);

nameInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') addSubject();
});

renderSubjects();