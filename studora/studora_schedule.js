// =========================================================
// Studora – Schedule page
// Builds a weekly timetable from the saved subjects.
// (needs studora_common.js loaded first)
// =========================================================

const DEFAULT_START = '18:00';   // used if an older subject has no time saved
const DEFAULT_END   = '20:00';
const BREAK_MINUTES = 10;        // gap between two sessions on the same day
const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

// ---------- 1. Scheduling logic ----------
// Find the earliest start inside [windowStart, windowEnd] that doesn't
// overlap a session already placed that day. Returns null if nothing fits.
function findSlot(placed, windowStart, windowEnd, duration) {
    let start = windowStart;
    const ordered = [...placed].sort((a, b) => a.start - b.start);

    for (const p of ordered) {
        if (start + duration + BREAK_MINUTES <= p.start) break;   // fits before p
        start = Math.max(start, p.end + BREAK_MINUTES);           // otherwise go after p
    }
    return start + duration <= windowEnd ? start : null;
}

function buildSchedule(subjects) {
    const week = Object.fromEntries(DAYS.map(day => [day, []]));
    const unscheduled = [];

    // High priority subjects get the best (earliest) slots
    const sorted = [...subjects].sort(
        (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
    );

    sorted.forEach(subject => {
        const windowStart = toMinutes(subject.startTime || DEFAULT_START);
        const windowEnd   = toMinutes(subject.endTime || DEFAULT_END);

        subject.days.forEach(day => {
            const start = findSlot(week[day], windowStart, windowEnd, subject.duration);
            if (start === null) {
                unscheduled.push({ subject, day });
            } else {
                week[day].push({ subject, start, end: start + subject.duration });
            }
        });
    });

    DAYS.forEach(day => week[day].sort((a, b) => a.start - b.start));
    return { week, unscheduled };
}

// ---------- 2. Rendering ----------
function formatTotal(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}m`;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function renderMetrics(subjects, week) {
    const sessions = DAYS.flatMap(day => week[day]);
    const totalMinutes = sessions.reduce((sum, s) => sum + s.subject.duration, 0);

    const data = [
        ['Subjects', subjects.length],
        ['Sessions this week', sessions.length],
        ['Total study time', formatTotal(totalMinutes)]
    ];

    const box = document.getElementById('metrics');
    box.replaceChildren(...data.map(([label, value]) => {
        const card = el('div', 'metric');
        card.append(el('p', '', label), el('strong', '', value));
        return card;
    }));
}

function renderWarnings(unscheduled) {
    const box = document.getElementById('warnings');
    box.replaceChildren();
    if (unscheduled.length === 0) return;

    box.append(el('strong', '', 'Some sessions didn’t fit'));
    const list = el('ul');
    unscheduled.forEach(({ subject, day }) => {
        list.append(el('li', '', `${subject.name} on ${day}`));
    });
    box.append(list);
    box.append(el('p', '', 'Widen the available time or pick another day for these subjects.'));
}

function renderWeek(week) {
    const grid = document.getElementById('week');
    grid.replaceChildren();

    DAYS.forEach(day => {
        const column = el('div', 'day-col');
        column.append(el('div', 'day-head', day.slice(0, 3)));

        if (week[day].length === 0) {
            column.append(el('div', 'free-day', 'Free day'));
        }

        week[day].forEach(({ subject, start, end }) => {
            const card = el('div', `session session-${subject.priority.toLowerCase()}`);
            card.append(
                el('b', '', subject.name),
                el('span', '', `${formatTime(start)} – ${formatTime(end)}`),
                el('span', '', `${subject.duration} min`)
            );
            column.append(card);
        });

        grid.append(column);
    });
}

// ---------- 3. Start ----------
const subjects = loadSubjects();

if (subjects.length === 0) {
    document.getElementById('content').hidden = true;
    document.getElementById('emptyState').hidden = false;
} else {
    const { week, unscheduled } = buildSchedule(subjects);
    renderMetrics(subjects, week);
    renderWarnings(unscheduled);
    renderWeek(week);
}