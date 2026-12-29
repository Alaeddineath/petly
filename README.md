<p align="center"><img src="docs/banner.svg" alt="Petly: every pet, looked after on time" width="100%"></p>

# Petly

A care keeper for your pets. Petly remembers the vaccines, flea drops, worming, nail trims, baths and litter changes, ticks off today's meals with who fed them, counts down the food bag and says when to buy more, and keeps a medicine course on track dose by dose. It also keeps a weight chart, a history for the vet, what your pets cost, and writes a sheet for whoever looks after them while you are away.

No account, no server, no tracking. Everything stays in your browser, and it works offline.

## Features

- **A care plan in one tap.** Ready-made plans for cats, dogs, rabbits, birds, small pets, fish and turtles: vaccine boosters, rabies, worming, flea and tick, check-ups, teeth, nails, brushing, baths, litter, cage and tank cleaning, water tests, filters and UV lamps. Every item repeats every few days, weeks, months or years, and can be renamed, moved, paused or deleted. Add your own too.
- **Today.** Everything due in one list, sorted into overdue, today, this week and coming up, for all pets or just the ones you pick. Mark it done with the date, the cost, a note and who did it; snooze it to tomorrow, 3 days or next week; or skip this time.
- **Meals.** Set meal times with the food and amount, then tick each one off as it is given, with who fed and when. Late meals stand out.
- **Food stock.** Petly takes what the meals use each day off what is left, shows how many days remain and the date to buy by (a few days ahead, you choose how many). "Bought a pack" tops it up and can add the price to the costs; "Count what's left" corrects it.
- **Medicine courses.** Every few hours or once a day, for so many days, starting when you say. Each dose is a dot: tap Given or Skip, tap a dot to undo. The next dose shows on Today.
- **Weight.** Log weights in kg or lb, see the change against a month back, a chart over time, and a gentle warning if it moves by 10% or more in a short time.
- **History.** Care done, vet visits, weights, doses, notes and symptoms, filtered by type, ready to show the vet.
- **Costs.** This month, this year and the monthly average, a 12-month chart, spending by category and by pet, and the latest costs. Any currency.
- **Sitter sheet.** Pick the dates you are away and the pets, add your own notes, and Petly writes the meals, every medicine dose with its time, the care that falls due, food that may run out, each pet's notes and microchip, and the vet's contact. Share it, copy it or print it.
- **Pet profiles.** Photo or coloured avatar, kind, breed, sex, spayed or neutered, birthday (or a guess), age in human years, life stage, microchip and notes, with a birthday reminder. Archive a pet to keep its history.
- **The whole household.** Add the names of the people who help, then say who fed, gave a dose or did the care.
- **Calendar and files.** Add every care date to your calendar (.ics with reminders), export the whole history as CSV, and save or restore a backup as JSON.
- **Undo.** Every change can be undone from the message that appears.
- **Three languages.** English, French and Arabic, with right-to-left layout and Arabic plural forms.
- **Light and dark.** Follows your device, or pick one.
- **Offline and installable.** A service worker caches the app; add it to your home screen and it opens like an app.

Want to look around first? On the first screen, tap **Try with examples**.

The suggested intervals are starting points. Your vet's advice comes first.

## Keyboard

| Key | Action |
| --- | --- |
| T | Today |
| P | Pets |
| C | Costs |
| S | Sitter sheet |
| N | Add a pet |
| L | Log something |
| Z | Undo |
| Esc | Close a window |

## Run it

It is plain HTML, CSS and JavaScript with no build step and no dependencies.

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from disk also works, without the offline cache.

## Tests

```sh
npm test
```

The tests use Node's built-in runner (Node 18 or newer) and cover the care plans, dates and intervals, ages and birthdays, meals, food stock, medicine courses, weights, the agenda, costs, the sitter sheet, calendar and CSV export, loading old or broken data, every translation, and the offline cache.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page |
| `styles.css` | Layout, light and dark themes, right-to-left, print |
| `core.js` | All the rules: care plans, due dates, meals, food, medicine, weights, costs, sitter sheet, export |
| `i18n.js` | English, French and Arabic text |
| `app.js` | Screens, dialogs, saving and undo |
| `sw.js` | Offline cache |

## License

MIT
