// =========================================================
// Studora – shared helpers (used by both pages)
// =========================================================

const STORAGE_KEY = 'studoraSubjects';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function loadSubjects() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

// "18:30" -> 1110 (minutes since midnight)
function toMinutes(time) {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
}

// 1110 -> "6:30 PM"
function formatTime(minutes) {
    const h24 = Math.floor(minutes / 60) % 24;
    const m = String(minutes % 60).padStart(2, '0');
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    return `${h24 % 12 || 12}:${m} ${suffix}`;
}
