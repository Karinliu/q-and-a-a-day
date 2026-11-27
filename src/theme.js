import { MONTHS, pad } from "./journal";

const ENGLISH = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

const files = import.meta.glob(
  "./assets/months/*.{jpg,jpeg,png,webp,avif,gif}",
  {
    eager: true,
    import: "default",
  },
);

const byName = {};
for (const [path, url] of Object.entries(files)) {
  const name = path
    .split("/")
    .pop()
    .replace(/\.[^.]+$/, "")
    .toLowerCase();
  byName[name] = url;
}

// month is 0–11: the image in assets/months named after the month (january.jpg or 01.jpg).
export function monthImage(month) {
  return (
    byName[MONTHS[month].toLowerCase()] ??
    byName[ENGLISH[month]] ??
    byName[pad(month + 1)] ??
    null
  );
}

const dayFiles = import.meta.glob(
  "./assets/days/**/*.{jpg,jpeg,png,webp,avif,gif}",
  {
    eager: true,
    import: "default",
  },
);

// Meteorological seasons as used in the Netherlands (KNMI): spring = Mar–May,
// summer = Jun–Aug, autumn = Sep–Nov, winter = Dec–Feb.
// Images in "any" can show up in every season.
const SEASON_FOLDERS = {
  any: "any",
  spring: "spring",
  summer: "summer",
  autumn: "autumn",
  fall: "autumn",
  winter: "winter",
};
const SEASON_BY_MONTH = [
  "winter", "winter", "spring", "spring", "spring", "summer",
  "summer", "summer", "autumn", "autumn", "autumn", "winter",
];

const byDay = {};
const bySeason = { any: [], spring: [], summer: [], autumn: [], winter: [] };

// Fixed order, so every day always gets the same image.
const paths = Object.keys(dayFiles).sort();
for (const path of paths) {
  const url = dayFiles[path];
  const parts = path.split("/");
  const name = parts.pop().replace(/\.[^.]+$/, "");
  const folder = parts.pop().toLowerCase();
  if (/^\d\d-\d\d$/.test(name)) byDay[name] = url;
  const season = SEASON_FOLDERS[folder];
  if (season) bySeason[season].push(url);
}

// The month images also show up on random days all year round, like the "any" folder,
// so they don't need to be copied into days/any.
const monthPaths = Object.keys(files).sort();
for (const path of monthPaths) bySeason.any.push(files[path]);

// All images together, as a fallback for seasons without images (yet).
const pool = [...paths.map((path) => dayFiles[path]), ...monthPaths.map((path) => files[path])];

// Turns text into a number that looks random but is always the same (FNV-1a).
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// day is a key like "01-31" (month-day).
// 1. An image with exactly that name (in any folder) wins.
// 2. Otherwise a fixed "random" image from the season's folder plus the "any" folder.
// 3. If both are empty, one from all images.
export function dayImage(day) {
  if (byDay[day]) return byDay[day];
  return pickForMonth(Number(day.slice(0, 2)) - 1, day);
}

// Picks a fixed "random" image for the given month (0–11): from that month's
// season folder plus "any" (and the month images), or from all images if both are empty.
// seed makes the choice differ per day but stay the same every visit.
function pickForMonth(month, seed) {
  const season = SEASON_BY_MONTH[month];
  const fitting = [...bySeason[season], ...bySeason.any];
  const choices = fitting.length ? fitting : pool;
  if (choices.length === 0) return null;
  return choices[hash(seed) % choices.length];
}
