# Security Audit

**Date:** December 1, 2026
**Scope:** the whole codebase (site code, data loading, Supabase setup, GitHub Action, docs), all git history, and live tests against the Supabase database.

## Status at a glance

| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | A leaked secret key may still work | High | ✅ Fixed: secret keys deleted (confirmed by owner) |
| 2 | Database text goes into the page unchecked | Medium | ✅ Fixed on the `security-audit` branch (live after merge) |
| 3 | Trap for future tables | Medium | ✅ Rule added to `CLAUDE.md` |
| 4 | `main` not protected | Low–Medium | ✅ Fixed: ruleset on `main` + GitHub 2FA (ruleset verified) |
| 5 | Strangers can sign up for accounts | Low | ✅ Fixed: sign-ups turned off (verified) |
| 6 | No browser security rules | Low | ✅ Fixed on the `security-audit` branch (live after merge) |
| 7 | GitHub Action could be tighter | Low | ✅ Fixed on the `security-audit` branch (live after merge) |
| 8 | Anyone can call the database directly | Low | Open: watch only; nothing to fix now |
| 9 | What's public about the owner and others | Privacy | Open: owner's choice |

## Bottom line

Nothing a stranger can easily abuse today. The database really is read-only from the site, and there are no secrets in the code or its history. Findings #1 through #7 are fixed (or will be, once the `security-audit` branch is merged); #8 and #9 are things to be aware of rather than bugs.

## What was tested

- **Git history:** scanned all 94 commits for secret keys, passwords and tokens. None found. The only key in the code is the publishable key, which is meant to be public.
- **Live database writes:** using the site's public key, tried to add, change and delete rows in all 5 tables (`season_players`, `career_players`, `awards`, `game_days`, `games`). Every attempt was refused with "permission denied". The attempts targeted rows that don't exist or broke a required rule, so nothing could change even if they had been allowed.
- **Database extras:** checked whether strangers can list the database's tables (blocked) and whether they can sign up for accounts (they could at the time of the audit; see #5).
- **Code review:** the site code (`index.html`, `data.js`, `config.js`, `fireworks.js`), the GitHub Action, and the docs.

## Findings, most serious first

### 1. HIGH: a leaked secret key may still work ✅ Fixed

Two Supabase secret keys were pasted into a chat while setting up the database. A secret key ignores all the read-only rules, so anyone holding it could change or delete every stat.

**Fix:** the owner deleted the secret keys in Supabase → Project Settings → API Keys. This couldn't be checked from outside without using a key, so it's recorded as confirmed by the owner.

### 2. MEDIUM: text from the database goes into the page unchecked ✅ Fixed (on branch)

In 12 places, the page builds its display from database text (player names, MVP lines, award names, notes) and inserts it as raw HTML. If a name ever contained code, such as `<img src=x onerror=…>`, that code would run for every visitor. A stray `<` in a name could also break the page layout.

**Fix:** `data.js` now passes everything it reads from the database through `makeSafe`, which turns `< > & " '` into harmless display characters before any of it reaches the page. Because it happens at the one spot where data arrives, all 12 places are covered, including any added later.

**Tested:**
- New `security.test.js` (3 tests) feeds harmful text through the real `data.js` from a pretend database. All 3 pass with the fix and all 3 fail against the old `data.js`.
- In Chrome, the site was run against a fake database with code planted in a player name, an award, an MVP line and a team name. With the old code the planted code ran; with the fix it didn't, and the text showed up as plain characters.

### 3. MEDIUM: a trap for future tables ✅ Rule added

The 5 current tables are locked down because `supabase/setup.sql` turned on Row Level Security (read-only protection) for each one. A new table created with SQL that skips that step would, by Supabase's defaults, let **anyone with the public key write to it**. Tables made in the Table Editor turn the protection on by default; tables made in the SQL Editor do not.

**Fix:** `CLAUDE.md` now has a "Database (Supabase) rules" section: every new table must be made read-only in the same SQL that creates it (following `supabase/setup.sql`), tested with the public key afterward, and secret keys never go in code, config, docs or chat.

### 4. LOW–MEDIUM: anything on `main` goes live instantly, and `main` wasn't protected ✅ Fixed

Vercel publishes every change to `main` within seconds, and GitHub wasn't stopping direct changes to `main`.

**Fix:** the owner added a ruleset to `main` and turned on two-factor login for GitHub. Verified through GitHub's public API: `main` now requires a pull request and blocks force-pushes and deleting the branch.

**Still recommended:** two-factor login for Supabase and Vercel too, if not already on.

### 5. LOW: strangers could sign up for accounts on the database ✅ Fixed

Supabase's sign-up was on, even though the site has no login, so strangers could create accounts and use the project's free email allowance (those accounts still couldn't change any data).

**Fix:** the owner turned off sign-ups. Verified live: Supabase's auth settings now report `disable_signup = true`.

### 6. LOW: no browser security rules (Content Security Policy) ✅ Fixed (on branch)

The site didn't tell browsers which scripts are allowed to run.

**Fix:** new `vercel.json` adds security headers on every page:
- **Content-Security-Policy:** scripts, images, styles and fonts may only come from the site itself; the page may only send requests to the site and to this project's Supabase address; no plugins, no form submissions, and the site can't be shown inside another website's frame.
- **X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy:** standard extra protections (no file-type guessing, no framing, less address leakage to other sites, no camera, microphone or location access).

**Limit to know about:** the page has three scripts written directly inside `index.html`, so the policy has to allow in-page scripts (`'unsafe-inline'`). That means it can't stop code planted directly in the page the way #2 worked, which is why the #2 fix is the main protection. What it does stop: loading scripts from other websites, and sending data to other websites. Moving the in-page scripts into their own files would allow a stricter policy later.

**Tested:** served the site locally with exactly these headers, against the real Supabase data, and in Chrome clicked through every tab, played the fireworks and switched light/dark mode. Stats loaded and the site itself triggered no policy violations. A test that tried to load an outside script and send data to an outside website was blocked by the policy; without the headers, the outside script was allowed to load. Will also be checked on the Vercel preview before merging.

### 7. LOW: the GitHub Action could be tighter ✅ Fixed (on branch)

The keep-awake workflow didn't say what it was allowed to do, and it printed Supabase's response into its public logs.

**Fix:** the workflow now has `permissions: {}`, so it gets no access to the repo, and it throws away the response, logging only the status code.

**Tested:** the file is valid YAML with `permissions: {}`. The job's script was run locally three ways: with the real public key it passed ("HTTP 200"), with no key it failed with the "Missing … secret" message, and with a wrong key it failed ("HTTP 401"). No response data was printed or saved.

### 8. LOW: anyone can call the database directly, without limit (open)

The public key is meant to be public, so anyone can request the stats as often as they like. That's fine for reading, but a flood of requests could use up the free plan's monthly data allowance and make the stats stop loading. Unlikely for a league site, but worth knowing if the site ever goes down unexpectedly.

**What to do:** nothing for now. If the stats stop loading unexpectedly, check the Supabase usage page first.

### 9. PRIVACY: what's public about the owner and others (open)

- **Owner's email address:** attached to all 94 commits and visible to anyone on GitHub. GitHub offers a private "noreply" commit address instead.
- **Other people:** the README names the league contact, and player names and the team photo are public. That's by design for a stats site; just make sure everyone is okay with it.

## Already in good shape

- **No leaked secrets:** no secrets anywhere in the code or its git history.
- **Read-only, proven:** the public key can only read; tested live against all 5 tables.
- **Table list hidden:** the database won't list its tables to strangers.
- **No outside code:** the site doesn't load scripts from any outside website, so there's no risk from a third party's code.
- **Address-bar settings are safe:** the two settings the site reads from the address bar, `?theme` and `?fireworks`, are only compared to fixed values and never placed into the page.
- **Workflow uses nobody else's code:** the GitHub Action doesn't use any third-party add-ons, and it uses the public key, not a secret one.
- **Private folder stays private:** Claude's local settings folder (`.claude/`) isn't committed.
