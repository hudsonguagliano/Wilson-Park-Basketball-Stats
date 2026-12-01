# Security Audit

**Date:** December 1, 2026
**Scope:** the whole codebase (site code, data loading, Supabase setup, GitHub Action, docs), all git history, and live tests against the Supabase database.
**Status:** findings only. Nothing has been fixed yet.

## Bottom line

Nothing a stranger can easily abuse today. The database really is read-only from the site, and there are no secrets in the code or its history. There is one item to confirm in Supabase (#1), and a few weak spots worth tightening.

## What was tested

- **Git history:** scanned all 94 commits for secret keys, passwords and tokens. None found. The only key in the code is the publishable key, which is meant to be public.
- **Live database writes:** using the site's public key, tried to add, change and delete rows in all 5 tables (`season_players`, `career_players`, `awards`, `game_days`, `games`). Every attempt was refused with "permission denied". The attempts targeted rows that don't exist or broke a required rule, so nothing could change even if they had been allowed.
- **Database extras:** checked whether strangers can list the database's tables (blocked) and whether they can sign up for accounts (they can; see #5).
- **Code review:** the site code (`index.html`, `data.js`, `config.js`, `fireworks.js`), the GitHub Action, and the docs.

## Findings, most serious first

### 1. HIGH (until confirmed): a leaked secret key may still work

Two Supabase secret keys were pasted into a chat while setting up the database. The first was confirmed revoked; the second was never confirmed. A secret key ignores all the read-only rules, so anyone holding it could change or delete every stat.

**What to do:** open Supabase → Project Settings → API Keys and delete any secret keys not actively in use. If the second key is already gone, this finding is closed.

### 2. MEDIUM: text from the database goes into the page unchecked

In 12 places, the page builds its display from database text (player names, MVP lines, award names, notes) and inserts it as raw HTML (`innerHTML`). If a name ever contained code, such as `<img src=x onerror=…>`, that code would run for every visitor.

Today only the owner can edit the data, so the risk comes from a leaked key (#1), someone getting into the Supabase account, or odd text copied from the league's site. A stray `<` in a name could also break the page layout.

**What to do:** escape database text before inserting it into the page.

### 3. MEDIUM: a trap for future tables

The 5 current tables are locked down because `supabase/setup.sql` turned on Row Level Security (read-only protection) for each one. A new table created with SQL that skips that step would, by Supabase's defaults, let **anyone with the public key write to it**. Tables made in the Table Editor turn the protection on by default; tables made in the SQL Editor do not.

**What to do:** always enable Row Level Security on new tables, and add a note in the project docs so it isn't forgotten.

### 4. LOW–MEDIUM: anything on `main` goes live instantly, and `main` isn't protected

Vercel publishes every change to `main` within seconds. GitHub doesn't stop direct changes to `main`, and a few have already gone in that way through the website (the workflow file and a file rename). If the GitHub account were taken over, or something were committed to `main` by mistake, it would be live immediately.

**What to do:** turn on GitHub branch protection for `main` so every change needs a pull request. Turn on two-factor login for GitHub, Supabase and Vercel.

### 5. LOW: strangers can sign up for accounts on the database

Supabase's sign-up is on, even though the site has no login. A stranger could create accounts, which makes Supabase send confirmation emails and use the project's free email allowance. Those accounts still can't change any data.

**What to do:** turn off sign-ups in Supabase → Authentication settings.

### 6. LOW: no browser security rules (Content Security Policy)

The site doesn't tell browsers which scripts are allowed to run. Adding a Content Security Policy through a small Vercel settings file (`vercel.json`) would block most of the damage from #2 even if bad text got in.

**What to do:** add security headers, including a Content Security Policy, with `vercel.json`.

### 7. LOW: the GitHub Action could be tighter

The keep-awake workflow doesn't say what it's allowed to do, so it gets GitHub's default permissions; it needs none. It also prints Supabase's response (one row id) into its logs, which are public on a public repository. Harmless, but unnecessary.

**What to do:** add `permissions: {}` to the workflow and stop printing the response.

### 8. LOW: anyone can call the database directly, without limit

The public key is meant to be public, so anyone can request the stats as often as they like. That's fine for reading, but a flood of requests could use up the free plan's monthly data allowance and make the stats stop loading. Unlikely for a league site, but worth knowing if the site ever goes down unexpectedly.

**What to do:** nothing for now. If the stats stop loading unexpectedly, check the Supabase usage page first.

### 9. PRIVACY: what's public about the owner and others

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
