# Wilson Park Basketball Stats

A phone-first stats site for the Wilson Park Monday-night men's rec basketball league (6 teams, 55 players). The league's official stats page is a generic, totals-only table that's hard to read on a phone. This site shows per-game averages, free throw percentages, leaders and playoff results on one screen, so players can check their numbers right after a game.

**Live site:** https://wilson-park-basketball-stats.vercel.app

## Screenshots

<!-- TODO: add screenshots (home, season leaders, player card, bracket, Christmas theme) -->
_Coming soon._

## Why I built it

The league's stats site uses a generic template made for every sport:

- **Totals only:** no per-game averages, so a player with 7 games can't be fairly compared to one with 4.
- **No free throw percentage:** it lists makes and attempts, and you have to do the math yourself.
- **Hard to use on a phone:** only about 4 columns fit, so you swipe sideways to see the rest, and the 55 players are split across 3 pages.

## Features

- **Season leaders:** top players per game in points, rebounds, steals, blocks and 3-pointers, plus free throw % (minimum 10 attempts).
- **All-time leaders:** career totals and per-game leaders from every Monday-night season (minimum 10 games for per-game lists), plus league awards.
- **Player cards:** tap any player to see their totals, averages and FT% on one screen.
- **March Madness bracket:** the playoff bracket with scores, filled in as games are played.
- **Champions banner:** the winning team's name above the bracket and their team photo below it.
- **Seasonal themes:** a green-and-red Christmas theme every December, plus light and dark mode. Fireworks play on the Home page all year.

## How it's built

- **Front end:** plain HTML, CSS and JavaScript. No framework, no build step. Hosted on **Vercel**, which deploys automatically from `main`.
- **Data:** stats live in **Supabase** (Postgres). The site reads them with a public key, and Row Level Security makes every table **read-only**, so nobody can change stats from the site.
- **Tests:** automated tests use Node's built-in test runner. They check the free throw math and that harmful text from the database shows up as plain text.
- **Keep-alive:** a **GitHub Action** reads one row every 3 days so Supabase's free plan doesn't pause the database.
- **Security headers:** `vercel.json` sets a Content Security Policy and other browser protections.

| File | What it does |
|---|---|
| `index.html` | The whole site: layout, styles and display logic |
| `data.js` | Loads the stats from Supabase |
| `config.js` | Supabase address and public key |
| `fireworks.js` | Fireworks on the Home page |
| `supabase/setup.sql` | Creates the tables and the read-only rules |
| `*.test.js` | Automated tests |

## Run it locally

You need Python 3 to serve the site and [Node.js](https://nodejs.org) to run the tests. No packages to install.

```sh
git clone https://github.com/hudsonguagliano/Wilson-Park-Basketball-Stats.git
cd Wilson-Park-Basketball-Stats
python3 -m http.server 8000     # then open http://localhost:8000
```

Run the tests:

```sh
node --test
```

To preview a theme, add `?theme=christmas` or `?theme=orange` to the address.

## Update the stats

Stats are edited in Supabase, not in the code:

1. Open the project in Supabase and go to **Table Editor**.
2. Pick a table: `season_players`, `career_players`, `awards`, `game_days` or `games`.
3. Edit the cells and save. The live site shows the change on the next page load.

Any new table must also be read-only. See the rules in [CLAUDE.md](CLAUDE.md).

## Security

A full security audit, including what was found, what was fixed and how each fix was tested, is in [SECURITY-AUDIT.md](SECURITY-AUDIT.md).

## What I'd do next

- **Automatic stat imports:** pull stats from the league's site after each game instead of copying them in by hand.
- **Team pages:** each team's roster and schedule.
- **Stricter security policy:** move the in-page scripts into their own files so the browser can block all inline code.
- **Clean up:** delete the old backup data files now that Supabase holds the stats.

## Credits

Built by **Hudson Guagliano** with [Claude Code](https://claude.com/claude-code), as part of a 4-week AI Builder Sprint.
