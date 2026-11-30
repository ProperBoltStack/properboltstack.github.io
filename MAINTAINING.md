# Maintaining Proper BoltStack

How the site works and how to change it, without needing to touch the front-end code.

## How the pieces fit

| Piece | What it is | How often you'll touch it |
| --- | --- | --- |
| The Proper BoltStack database | The list: vibes, colors, every accomplishment with its number, proof and capstone flag. The only copy anywhere. Lives in the LotDaze Supabase project (schema `pbs`) | Any time the list changes |
| `app.js` | Reads the list from the database (`fn_pbs_catalog()`), builds the rod and the vibe sections, sends proposals to Formspree | Rarely |
| `index.html` | The page's wording and layout | When the copy changes |
| `scripts/smoke_test.py` | Loads the site in a real browser and checks the list, the rod, the filters and the proposal form. GitHub runs it on every push | Rarely |
| `scripts/fixtures/catalog.json` | A copy of the list in the shape the database returns it, used only by the smoke test (it never calls the real database) | Only if the test needs new cases |

The site is GitHub Pages: whatever is on the `main` branch is live at https://properboltstack.github.io within a minute or two of a push. There's no build step. A change to the list shows up on the site as soon as it's in the database, with no push needed.

## Changing the list

The list moved from `data/accomplishments.json` into the database on 2026-11-30 (LotDaze migration 026).
Change it with SQL in the Supabase SQL Editor, or in a LotDaze migration if you want it in git history.
Copy-paste examples for each change are in LotDaze's `docs/pbs-catalog.md`
(https://github.com/narlaq/lotdaze/blob/develop/docs/pbs-catalog.md):

| Change | What to do |
| --- | --- |
| Add an approved proposal | `INSERT` with the next unused number (e.g. 101, code `N101`) |
| Fix wording | `UPDATE … SET name = …`. Fine for typos; if the meaning changes after launch, retire it and add a new number instead |
| Retire one | `UPDATE … SET status = 'retired'`. It leaves the site; washers already earned still verify |
| Change a vibe's color | `UPDATE pbs.vibe SET color = …` |

A name with a description shows as "Name: what to do" on the site (e.g. "The Sprout: show up to your
first lot day or group ride").

### The one rule

Never renumber or reuse a number: a washer stamped #037 has to mean the same thing forever. The database
enforces it now. A number can't be changed once it's set, and nothing in the list can be deleted, only retired.

## The database key

`app.js` has `SUPABASE_URL` and `SUPABASE_KEY` at the top. The key is the project's **publishable
("anon") key**, found in the Supabase dashboard under the project's API keys settings (Project Settings → API Keys at the time of writing; the menus move). It's meant to be public: every visitor's
browser gets it, and the database only lets it read the list. Never put the secret/service_role key here.
The smoke test fails with "SUPABASE_KEY is set in app.js" until the key is filled in.

## The look

All the styling is in the `<style>` block at the top of `index.html`. The colors, fonts and the page width are set once in `:root` at the top of that block; change a value there and the whole page follows. The hardware details each have a short comment above them:

- `.thread`: the slanted thread pattern between sections. Delete a `<div class="thread"></div>` line in the page to drop one.
- `.hex`: the hex nut shape behind the section numbers (01 to 06). The number is just text in the page.
- `.washer-icon`: a washer seen face-on. Its color comes from `--c`, e.g. `style="--c: #2e9b4e"`.
- `.btn`: the cut-corner buttons. Add `primary` for the orange one.
- `.mono` and `.stamp`: the small, spaced-out capital labels that look pressed into metal.

The rod in the hero is built by `app.js` from the list, so it updates on its own when washers are added.

## LotDaze link

The "Get on LotDaze" button in the Lot days section reads its address from `LOTDAZE_URL` at the top of `app.js`. It points at the alpha (`https://lotdaze.recd-it.app`) for now. When LotDaze moves to production, change that one line; the smoke test checks the button uses it.

## Proposals

The form posts to Formspree (form ID `mgakrpob`, set at the top of `app.js`). Proposals arrive by email and on the Formspree dashboard. The free plan takes 50 a month.
