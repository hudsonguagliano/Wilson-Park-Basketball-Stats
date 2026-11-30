# Week 3 — Real Users, Testing, and Infrastructure

Live site: https://wilson-park-basketball-stats.vercel.app

## What I built this week
- A March Madness–style playoff bracket on the Schedule tab: seeds, scores, winners in green, losers crossed out. It fills in by itself as scores come in.
- Quarterfinal results, semifinal matchups, and team records next to each team
- GP, total points, and FT makes/attempts on the full Points and FT% lists
- Raised the season FT% minimum from 9 to 10 attempts. I first set it at 9 because that's how many I had taken, and realized that wasn't a fair rule.
- Seasonal themes: Thanksgiving, then a Christmas theme that turns on automatically Dec 1–31 and switches back to orange on Jan 1

## What users actually did vs. what I expected
I sent the link to players in the league. The response was positive: people liked it and nobody had complaints. Feedback was slower than I expected because of Thanksgiving, which taught me that real users don't respond on your schedule.

No complaints sounds great, but Jim's plan says users never do what you expect, and people are often too polite to criticize over text. Next game, I'm going to watch a few guys use it in person and write down where they get stuck.

## What testing changed about how I build
I had Claude Code write 5 automated tests for the free throw leaders (the FT% math, the minimum attempts, bad data, 0 games played, and sort order). Then I broke the app on purpose: I changed one character in the FT% math, `* 100` to `* 10`. The tests caught it right away. 70.0% showed as 7.0%. The other 3 tests still passed, because they check who makes the list, not the math.

That showed me how one tiny change can quietly break the numbers, and that tests catch it before users do. Claude Code also got a test wrong at first (4 tests failed even though the results matched), and it had to find and fix its own mistake, which is a good reminder to check the AI's work.

I also changed my process: I check the Vercel preview on my phone before every merge. It caught a text-wrapping bug in the playoff notes before the league saw it.

## What I now understand about infrastructure
**Vercel (my host)** does a lot of work for me:
- **Build:** when I merge to main, Vercel downloads my code from GitHub and prepares it. My build takes 27ms because the site is plain HTML. The whole deploy takes about 2 seconds.
- **CDN:** it puts copies of my site on servers around the world so it loads fast anywhere.
- **Logs:** a record of every deploy and every error.
- **Rollback:** every version is saved, so if a merge breaks the site, I can switch back in one click.
- **Previews:** every pull request gets its own test link.
- On AWS, I'd have to set all of this up myself.

**Things I found and fixed:**
- My site was being published in two places, Vercel and GitHub Pages. I turned off GitHub Pages so there's one link.
- I added a hosting note to CLAUDE.md so Claude Code knows Vercel is the live site.
- I turned on Vercel Web Analytics to count real visitors. In one 6-hour window, the site handled 101 requests with a 0% error rate.
- I set up UptimeRobot, which checks my site every 5 minutes and emails me if it goes down.

**Database (Supabase):**
My stats used to live inside my code, so every update meant a code change, and my all-time stats had already gone a week stale. I moved everything into a Supabase database with 5 tables (55 season players, 101 career players, awards, game days, and games). Now I update stats in Supabase's Table Editor and the site shows them on the next page load, with no code change.

- **Read-only security:** anyone can read the stats, but nobody can change them through the site. Tested: reads return 200, writes return 401.
- **Keep-alive:** free Supabase projects pause after a week with no activity, so I added a GitHub Action that pings the database every 3 days.
- **Security lesson:** Supabase has a publishable key (safe to share, goes in the code) and a secret key (never share). I mixed them up several times and revoked each secret key right away. Now I check the first letters of a key before pasting it anywhere.
- **Debugging from error codes:** a 404 told me my tables didn't exist yet. A 403 as `service_role` told me I was using the secret key instead of the publishable one.

## What's next
- Watch players use the app in person and fix the top 3 complaints
- Delete the old backup data files now that Supabase is live
- Week 4: security pass, README rewrite, and a 5-minute demo
