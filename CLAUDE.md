# CLAUDE.md

## Git rules

- Never commit or push directly to `main`.
- Always make a new branch, push it, and open a pull request for me to
  review and merge myself.

## Hosting

- The live site is https://wilson-park-basketball-stats.vercel.app
  (Vercel, deploys automatically from `main`).
- GitHub Pages is disabled and not used.

## Database (Supabase) rules

- Every new table must be read-only for the public key, in the same SQL
  that creates it: enable Row Level Security, add one "Anyone can read"
  select policy, and revoke insert, update, delete and truncate from
  `anon` and `authenticated`. Copy the pattern in `supabase/setup.sql`.
  Without this, anyone with the public key can write to the table.
- After creating a table, test it with the public key: reading should
  work, and every add, change and delete should be refused.
- Never put a secret key (`sb_secret_...`) in code, config, docs or chat.
  The site only ever uses the publishable key in `config.js`.
