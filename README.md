# Calisthenics trainer

A phone web app for learning ten calisthenics skills and following running programs (`js/run.js`). Plain HTML, CSS and JavaScript with no build step.

- Run it: `python3 -m http.server` in this folder, then open the address it prints.
- Test it: `npm test`
- Publish it: GitHub Pages serves the `main` branch. Raise `VERSION` in `sw.js` with every release so phones pick up the new files.
- Accounts: run `supabase/0001_init.sql` in a Supabase project, then put the project URL and publishable key in `js/config.js`. Leave both empty to switch accounts off. Never put a secret or service_role key there.
