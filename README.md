# Q&A a Day

One question a day, for three years. Built with Vue + Vite. Answers are stored in the browser (localStorage), so no backend or login is needed.
Use the *Backup* tab to make a backup regularly: if you clear your browser data, your answers are gone.

## Filling in the questions

The questions live in `src/questions.js`, one per calendar day. Fill in the text between the
quotes and save; the app refreshes by itself.

## Getting started

```
npm install   # first time only
npm run dev
```

Then open http://localhost:5180.

## Files

| File | What it does |
|---|---|
| `src/App.vue` | The tab bar at the bottom |
| `src/views/BookView.vue` | Today: the question, your answer and earlier years |
| `src/views/BackupView.vue` | Download or restore a backup |
| `src/questions.js` | The 366 questions from the book |
| `src/slogans.js` | A short slogan per month for the month cover |
| `src/translations.js` | The translation of each question (second language) |
| `src/assets/days/` | Day images: per date (`11-27.jpg`) or per season folder |
| `src/assets/months/` | One image per month for the month cover (also used on random days) |
| `src/journal.js` | Stores the answers in the browser |
