# Week 4 — Four-Week Retrospective

Live site: https://wilson-park-basketball-stats.vercel.app

## What I built
A phone-friendly web app for the Wilson Park Monday night men's league. The league already had a stats site, but it was hard to read and hard to find things on, especially on a phone. It showed totals only, with no averages and no free throw percentage. My app is vibrant, easy to read, and built for checking your numbers right after a game.

In four weeks, starting as a beginner, I shipped:
- Season and all-time leaders, player cards, and league awards
- A March Madness–style playoff bracket and a champions banner (Lago Boys, Fall 2026 🏆)
- Seasonal themes that switch on by date (Thanksgiving, Christmas)
- Stats stored in a Supabase database that's read-only for the public
- Automated tests, a security audit with every fix tested, and a protected main branch
- Real users: I sent it to players in the league, and they liked it

## What I'd do differently
I'd slow down. I rushed some of the early coding, and that made going back and fixing things harder. For example:
- I put all the stats directly in the code, then had to move everything into a database in Week 3.
- I merged a few changes before checking the preview on my phone.
- I mixed up secret and public database keys several times and had to revoke them.
- A file ended up in the wrong folder because I typed the path too fast.

Next time, I'd plan the data first, check every preview before merging, and double-check anything involving keys or file paths.

## How I rank the tools
1. **Claude Code:** the best at getting the job done. It's more blunt than ChatGPT, which feels more personable, but Claude Code explained its plans, tested its own work, and caught my mistakes (like the backwards semifinal scores and the leaked keys). One annoyance: you can't click links in Claude Code the way you can in the chat app.
2. **GitHub:** awesome. Every pull request and merge was quick and easy, and the history tells the story of the whole project.
3. **Vercel:** clean and easy. It deploys in about 2 seconds, gives every pull request a preview link, and lets me roll back with one click.
4. **Supabase:** my least favorite. It's powerful, but the website is hard to navigate and it's hard to find where things are.

## What I'll build next
A website for my wedding, for the friends and family who are attending. My favorite part of this sprint was building something other people actually use, and this is the next step. It'll be a good second project because it brings new challenges, like guests sending RSVPs, which means letting the public *add* data safely instead of only reading it.
