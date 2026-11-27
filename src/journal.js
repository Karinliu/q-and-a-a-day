export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const pad = (n) => String(n).padStart(2, "0");
export const dayKey = (d) => `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const STORAGE_KEY = "qa-a-day";

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed?.answers) return parsed.answers;
  } catch {}
  return {};
}

function store(answers) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers }));
}

export async function getAnswers(day) {
  return Object.fromEntries(
    Object.entries(load())
      .filter(([date]) => date.slice(5) === day)
      .map(([date, text]) => [Number(date.slice(0, 4)), text]),
  );
}

export async function saveAnswer(year, day, text) {
  const answers = load();
  if (text.trim()) answers[`${year}-${day}`] = text;
  else delete answers[`${year}-${day}`];
  store(answers);
}

export async function exportAll() {
  return { answers: load() };
}

export async function importAll(backup) {
  if (!backup?.answers) throw new Error("Ongeldige back-up");
  const answers = load();
  let count = 0;
  for (const [date, text] of Object.entries(backup.answers)) {
    if (
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      typeof text === "string" &&
      text.trim()
    ) {
      answers[date] = text;
      count++;
    }
  }
  store(answers);
  return count;
}
