# Proper BoltStack

Source for [properboltstack.github.io](https://properboltstack.github.io): the full list of Proper BoltStack accomplishments and a form for proposing new ones. Plain HTML, CSS and JavaScript, no build step.

- **The list lives in the Proper BoltStack database** (the LotDaze Supabase project, schema `pbs`), not in this repo. The page reads it through the public, read-only `fn_pbs_catalog()`. To change the list, see LotDaze's `docs/pbs-catalog.md`. Numbers are permanent and the database enforces it: retire, never delete.
- See `MAINTAINING.md` for how the site works and how to check it.
- `app.js` renders the page and sends proposals to Formspree. The database address and publishable key (`SUPABASE_URL`, `SUPABASE_KEY`) and the Formspree form ID are at the top.
