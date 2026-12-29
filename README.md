# Calisthenics trainer

A phone web app for learning ten calisthenics skills and following running programs (`js/run.js`). Plain HTML, CSS and JavaScript with no build step.

- Run it: `python3 -m http.server` in this folder, then open the address it prints.
- Test it: `npm test`
- Publish it: GitHub Pages serves the `main` branch. Raise `VERSION` in `sw.js` with every release so phones pick up the new files.
- Accounts: run `supabase/0001_init.sql` in a Supabase project, then put the project URL and publishable key in `js/config.js`. Leave both empty to switch accounts off. Never put a secret or service_role key there.

## Form check

`js/form.js` holds the scoring, `js/camera.js` the screen. Body tracking is MediaPipe Tasks Vision 1.5.0 with the Pose Landmarker lite model (both Apache 2.0), kept in `js/vendor/pose/` so it loads from this site. Video is read on the phone and never uploaded. MediaPipe tries to send usage counts to Google; the Content-Security-Policy in `index.html` blocks that, so don’t add Google hosts to `connect-src`.
