# Calisthenics trainer

A phone web app for learning ten calisthenics skills and following running programs (`js/run.js`). Plain HTML, CSS and JavaScript with no build step.

- Run it: `python3 -m http.server` in this folder, then open the address it prints.
- Test it: `npm test`
- Publish it: GitHub Pages serves the `main` branch. Raise `VERSION` in `sw.js` with every release so phones pick up the new files.
- Accounts: run `supabase/0001_init.sql` in a Supabase project, then put the project URL and publishable key in `js/config.js`. Leave both empty to switch accounts off. Never put a secret or service_role key there.

## Design rules

Every screen follows these, in this order. When two clash, the earlier one wins. The details sit at the top of `css/app.css`, and `test/design.test.js` fails when a change breaks a measurable one.

1. Visual hierarchy: one loudest thing per screen. Solid orange marks only the main button.
2. 8 point grid: spacing and sizes in multiples of 8, with 4 only inside a tight pair.
3. Type scale: 12, 14, 16, 20, 24, 32, 40, 56, 72.
4. Full-bleed hero: open every screen with `hero()` in `js/app.js`, on the page background and never a solid colour block.
5. Layered glass: cards, then floating panels and docks, then the bottom sheet.
6. Ambient light: warm by default, cool while resting or walking.

## Movement demos

Every exercise has a looping stick-figure demo. `js/moves.js` holds the key poses, `js/motion.js` blends them, keeps limb lengths fixed and writes the SVG. A new exercise needs an entry in `js/moves.js`, and `test/motion.test.js` fails without one. Small still pictures come from `js/figures.js`.

## Form check

`js/form.js` holds the scoring, `js/camera.js` the screen. Body tracking is MediaPipe Tasks Vision 1.5.0 with the Pose Landmarker lite model (both Apache 2.0), kept in `js/vendor/pose/` so it loads from this site. Video is read on the phone and never uploaded. MediaPipe tries to send usage counts to Google; the Content-Security-Policy in `index.html` blocks that, so don’t add Google hosts to `connect-src`.

## Mobility and support work

`js/extras.js` lists the work after the main exercises. Mobility (pike, leg lifts, shoulders, ankles) has levels and is part of the plan for the L-sit, handstand and pistol squat; the rest is optional. Levels are saved in `p.mob` and logged sets in `x` on a session, apart from the skill steps.
