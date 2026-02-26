# RF2 Content Factory (MVP)

A lightweight single-page app to plan, track, and publish fantasy-football content across multiple platforms.

## Features
- Create a content item with title, type, platform, priority, date, and notes.
- Kanban-style workflow: Idea → Drafting → Scheduled → Published.
- Local persistence with `localStorage`.
- One-click sample data for a mock content week.
- Export queue as JSON.

## Run locally
Because this app is static HTML/CSS/JS, you can run it with any local web server:

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Next roadmap ideas
- Add auth and team collaboration.
- Attach source links and stat snippets to each content item.
- Calendar view + automated publish reminders.
- AI-assisted caption/script generation per platform.
